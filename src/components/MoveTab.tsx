import { useCallback, useRef, useState } from "react";
import { useSetAtom } from "jotai";
import { targetJointAnglesAtom, isJoggingRef, currentJointAnglesRef } from "../state/ui";
import { fk, ikStep, clamp } from "../utils/RobotKinematics";
import { useLongPress } from "../hooks/useLongPress";

interface MoveTabProps { onClose?: () => void; }

const STEP = 0.01;
const KEYS = [
  "shoulder_pan_joint","shoulder_lift_joint","elbow_joint",
  "wrist_1_joint","wrist_2_joint","wrist_3_joint",
];
const AXES: { label: string; color: string; index: 0|1|2 }[] = [
  { label:"X", color:"#e53935", index:0 },
  { label:"Y", color:"#43a047", index:1 },
  { label:"Z", color:"#1e88e5", index:2 },
];

interface AxisRowProps {
  label: string; color: string;
  onMinus: () => void; onPlus: () => void;
  onStart: () => void; onStop:  () => void;
}

const AxisRow: React.FC<AxisRowProps> = ({ label, color, onMinus, onPlus, onStart, onStop }) => {
  const [minusPressed, setMinusPressed] = useState(false);
  const [plusPressed,  setPlusPressed]  = useState(false);
  const minus = useLongPress({ onPress: onMinus });
  const plus  = useLongPress({ onPress: onPlus });

  const btnStyle = (pressed: boolean): React.CSSProperties => ({
    width:52, height:52, borderRadius:"50%",
    border:`2px solid ${color}`,
    background: pressed ? color : "transparent",
    display:"flex", alignItems:"center", justifyContent:"center",
    cursor:"pointer", fontSize:22, fontWeight:700,
    color: pressed ? "#ffffff" : color,
    transform: pressed ? "scale(0.93)" : "scale(1)",
    transition:"all 0.08s ease",
    boxShadow: pressed ? `0 0 0 4px ${color}22` : "none",
  });

  return (
    <div style={{ display:"flex", alignItems:"center", gap:40, marginBottom:20 }}>
      <span style={{ width:20, fontSize:18, fontWeight:700, color, marginRight:10 }}>{label}</span>
      <button style={btnStyle(minusPressed)}
        onMouseDown={() => { setMinusPressed(true);  onStart(); minus.onMouseDown(); }}
        onMouseUp={() =>   { setMinusPressed(false); onStop();  minus.onMouseUp();   }}
        onMouseLeave={() =>{ setMinusPressed(false); onStop();  minus.onMouseLeave();}}
        onTouchStart={() =>{ setMinusPressed(true);  onStart(); minus.onTouchStart();}}
        onTouchEnd={() =>  { setMinusPressed(false); onStop();  minus.onTouchEnd();  }}
      >−</button>
      <button style={btnStyle(plusPressed)}
        onMouseDown={() => { setPlusPressed(true);  onStart(); plus.onMouseDown(); }}
        onMouseUp={() =>   { setPlusPressed(false); onStop();  plus.onMouseUp();   }}
        onMouseLeave={() =>{ setPlusPressed(false); onStop();  plus.onMouseLeave();}}
        onTouchStart={() =>{ setPlusPressed(true);  onStart(); plus.onTouchStart();}}
        onTouchEnd={() =>  { setPlusPressed(false); onStop();  plus.onTouchEnd();  }}
      >+</button>
    </div>
  );
};

const MoveTab: React.FC<MoveTabProps> = () => {
  const setTargetAngles = useSetAtom(targetJointAnglesAtom);
  const rafRef = useRef<number | null>(null);

  const computeNext = useCallback((
    prev: Record<string, number>, axisIndex: 0|1|2, dir: 1|-1
  ): Record<string, number> => {
    const q = KEYS.map(k => prev[k] ?? 0);
    const p = fk(q);
    const dp: [number,number,number] = [0,0,0];
    dp[axisIndex] = dir * STEP;
    const target: [number,number,number] = [p[0]+dp[0], p[1]+dp[1], p[2]+dp[2]];
    let qNext = [...q];
    for (let i = 0; i < 5; i++) {
      const err: [number,number,number] = [
        target[0]-fk(qNext)[0],
        target[1]-fk(qNext)[1],
        target[2]-fk(qNext)[2],
      ];
      qNext = ikStep(qNext, err);
    }
    qNext = clamp(qNext);
    const next: Record<string,number> = {};
    KEYS.forEach((k,i) => { next[k] = qNext[i]; });
    return next;
  }, []);

  const jog = useCallback((axisIndex: 0|1|2, dir: 1|-1) => {
    if (rafRef.current !== null) return;
    rafRef.current = requestAnimationFrame(() => {
      setTargetAngles(prev => computeNext(prev, axisIndex, dir));
      rafRef.current = null;
    });
  }, [setTargetAngles, computeNext]);

  const handleStart = useCallback(() => {
    isJoggingRef.current = true;
  }, []);

  const handleStop = useCallback(() => {
    isJoggingRef.current = false;
    // ✅ target을 현재 smoothed 위치로 즉시 덮어쓰기 → lerp 거리 = 0 → 즉시 정지
    setTargetAngles({ ...currentJointAnglesRef.current });
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, [setTargetAngles]);

  return (
    <div style={{ display:"flex", flexDirection:"column", paddingTop:8, paddingLeft:40 }}>
      {AXES.map(({ label, color, index }) => (
        <AxisRow key={label} label={label} color={color}
          onMinus={() => jog(index, -1)}
          onPlus={()  => jog(index, +1)}
          onStart={handleStart}
          onStop={handleStop}
        />
      ))}
      <div style={{ fontSize:11, color:"#9e9e9e", marginTop:4, paddingLeft:160 }}>
        1회 이동: {STEP * 1000} mm
      </div>
    </div>
  );
};

export default MoveTab;