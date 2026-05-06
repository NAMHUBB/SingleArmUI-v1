import React, { useEffect, useRef, useState } from "react";
import EditIcon from "@mui/icons-material/Edit";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import RefreshIcon from "@mui/icons-material/Refresh";
import CheckIcon from "@mui/icons-material/Check";
import { useSetAtom } from "jotai";
import { useLongPress } from "../hooks/useLongPress";
import { targetJointAnglesAtom, isJoggingRef, currentJointAnglesRef } from "../state/ui";

interface Joint { key: string; label: string; value: number; min: number; max: number; }

const URDF_JOINT_MAP: Record<string, string> = {
  base:"shoulder_pan_joint", shoulder:"shoulder_lift_joint", elbow:"elbow_joint",
  wrist1:"wrist_1_joint", wrist2:"wrist_2_joint", wrist3:"wrist_3_joint",
};
const D2R = Math.PI / 180;

const initialJoints: Joint[] = [
  { key:"base",     label:"Base",     value:  0, min:-360, max:360 },
  { key:"shoulder", label:"Shoulder", value:-90, min:-360, max:360 },
  { key:"elbow",    label:"Elbow",    value: 90, min:-360, max:360 },
  { key:"wrist1",   label:"Wrist 1",  value:-90, min:-360, max:360 },
  { key:"wrist2",   label:"Wrist 2",  value:-90, min:-360, max:360 },
  { key:"wrist3",   label:"Wrist 3",  value:  0, min:-360, max:360 },
];

function toRadMap(joints: Joint[]): Record<string, number> {
  const map: Record<string, number> = {};
  joints.forEach(j => { const k = URDF_JOINT_MAP[j.key]; if (k) map[k] = j.value * D2R; });
  return map;
}

const JointGauge: React.FC<{ value: number; min: number; max: number }> = ({ value, min, max }) => {
  const size = 44, r = 18, cx = 22, cy = 22;
  const circumference = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} style={{ transform:"rotate(-90deg)" }}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#e0e0e0" strokeWidth={3} />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#e53935" strokeWidth={3}
        strokeDasharray={circumference}
        strokeDashoffset={circumference * (1 - (value - min) / (max - min))}
        strokeLinecap="round"
      />
    </svg>
  );
};

const roundBtnStyle: React.CSSProperties = {
  width:40, height:40, borderRadius:"50%", border:"1.5px solid #d0d0d0",
  backgroundColor:"#ffffff", display:"flex", alignItems:"center",
  justifyContent:"center", cursor:"pointer", flexShrink:0,
};

const iconBtnStyle = (active = false): React.CSSProperties => ({
  width: 28, height: 28, borderRadius: 6,
  border: '1px solid #e0e0e0',
  backgroundColor: active ? '#e8f5e9' : '#fafafa',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  cursor: 'pointer', transition: 'all 0.15s',
  color: active ? '#43a047' : '#757575',
});

interface JointButtonsProps {
  jointKey: string;
  onUpdate: (key: string, delta: number) => void;
  onStart:  () => void;
  onStop:   () => void;
}

const JointButtons: React.FC<JointButtonsProps> = ({ jointKey, onUpdate, onStart, onStop }) => {
  const [isMinusPressed, setIsMinusPressed] = useState(false);
  const [isPlusPressed,  setIsPlusPressed]  = useState(false);
  const minusPress = useLongPress({ onPress: () => onUpdate(jointKey, -1.0) });
  const plusPress  = useLongPress({ onPress: () => onUpdate(jointKey, +1.0) });

  return (
    <>
      <button style={{ ...roundBtnStyle, backgroundColor: isMinusPressed ? "#d0d0d0":"#ffffff", transition:"all 0.1s" }}
        onMouseDown={() => { setIsMinusPressed(true);  onStart(); minusPress.onMouseDown(); }}
        onMouseUp={() =>   { setIsMinusPressed(false); onStop();  minusPress.onMouseUp();   }}
        onMouseLeave={() =>{ setIsMinusPressed(false); onStop();  minusPress.onMouseLeave();}}
        onTouchStart={() =>{ setIsMinusPressed(true);  onStart(); minusPress.onTouchStart();}}
        onTouchEnd={() =>  { setIsMinusPressed(false); onStop();  minusPress.onTouchEnd();  }}
      >
        <RemoveIcon style={{ fontSize:18, color:"#424242" }} />
      </button>
      <button style={{ ...roundBtnStyle, backgroundColor: isPlusPressed ? "#d0d0d0":"#ffffff", transition:"all 0.1s" }}
        onMouseDown={() => { setIsPlusPressed(true);  onStart(); plusPress.onMouseDown(); }}
        onMouseUp={() =>   { setIsPlusPressed(false); onStop();  plusPress.onMouseUp();   }}
        onMouseLeave={() =>{ setIsPlusPressed(false); onStop();  plusPress.onMouseLeave();}}
        onTouchStart={() =>{ setIsPlusPressed(true);  onStart(); plusPress.onTouchStart();}}
        onTouchEnd={() =>  { setIsPlusPressed(false); onStop();  plusPress.onTouchEnd();  }}
      >
        <AddIcon style={{ fontSize:18, color:"#424242" }} />
      </button>
    </>
  );
};

const JointsTab: React.FC = () => {
  const [joints, setJoints]   = useState<Joint[]>(initialJoints);
  const [editing, setEditing] = useState<string | null>(null);
  const [editVal, setEditVal] = useState("");
  const [copied,  setCopied]  = useState(false);
  const setTargetAngles       = useSetAtom(targetJointAnglesAtom);
  const rafRef     = useRef<number | null>(null);
  const refreshTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setTargetAngles(toRadMap(initialJoints));
  }, [setTargetAngles]);

  // 컴포넌트 언마운트 시 타이머 정리
  useEffect(() => {
    return () => {
      if (refreshTimer.current) clearTimeout(refreshTimer.current);
    };
  }, []);

  const syncAtom = (updated: Joint[]) => {
    if (rafRef.current !== null) return;
    rafRef.current = requestAnimationFrame(() => {
      setTargetAngles(toRadMap(updated));
      rafRef.current = null;
    });
  };

  const update = (key: string, delta: number) => {
    setJoints(prev => {
      const next = prev.map(j =>
        j.key === key
          ? { ...j, value: Math.min(j.max, Math.max(j.min, parseFloat((j.value + delta).toFixed(2)))) }
          : j
      );
      syncAtom(next);
      return next;
    });
  };

  const commitEdit = (key: string) => {
    const parsed = parseFloat(editVal);
    if (!isNaN(parsed)) {
      setJoints(prev => {
        const next = prev.map(j =>
          j.key === key ? { ...j, value: Math.min(j.max, Math.max(j.min, parsed)) } : j
        );
        setTargetAngles(toRadMap(next));
        return next;
      });
    }
    setEditing(null);
  };

  // 새로고침 — lerp 활성화 후 초기값으로 부드럽게 이동
  const handleRefresh = () => {
    if (refreshTimer.current) clearTimeout(refreshTimer.current);

    isJoggingRef.current = true;
    setJoints(initialJoints);
    setTargetAngles(toRadMap(initialJoints));

    // LERP=0.12 기준 ~800ms면 99% 수렴
    refreshTimer.current = setTimeout(() => {
      isJoggingRef.current = false;
    }, 800);
  };

  // 복사
  const handleCopy = () => {
    const text = joints.map(j => `${j.label}: ${j.value.toFixed(2)} °`).join('\n');
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  const handleStart = () => { isJoggingRef.current = true; };
  const handleStop  = () => {
    isJoggingRef.current = false;
    setTargetAngles({ ...currentJointAnglesRef.current });
    if (rafRef.current !== null) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
  };

  return (
    <div style={{ flex:1, display:"flex", flexDirection:"column", padding:"16px 16px 8px", overflowY:"auto", gap:4 }}>

      {/* 헤더 */}
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:8 }}>
        <span style={{ fontSize:20, fontWeight:700, color:"#212121" }}>Joints</span>
        <div style={{ display:"flex", gap:6 }}>
          <button style={iconBtnStyle()} onClick={handleRefresh} title="초기값으로 리셋">
            <RefreshIcon style={{ fontSize:15 }} />
          </button>
          <button style={iconBtnStyle(copied)} onClick={handleCopy} title="클립보드에 복사">
            {copied
              ? <CheckIcon       style={{ fontSize:15 }} />
              : <ContentCopyIcon style={{ fontSize:15 }} />}
          </button>
        </div>
      </div>

      {joints.map(joint => (
        <div key={joint.key} style={{ marginBottom:12 }}>
          <span style={{ fontSize:13, fontWeight:600, color:"#424242", display:"block", marginBottom:6 }}>
            {joint.label}
          </span>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <JointGauge value={joint.value} min={joint.min} max={joint.max} />

            {editing === joint.key ? (
              <input autoFocus value={editVal}
                onChange={e => setEditVal(e.target.value)}
                onBlur={() => commitEdit(joint.key)}
                onKeyDown={e => { if (e.key === "Enter") commitEdit(joint.key); }}
                style={{
                  flex:1, height:40, border:"1.5px solid #1976d2", borderRadius:8,
                  padding:"0 10px", fontSize:13, fontWeight:500, color:"#212121",
                  outline:"none", fontFamily:'"Roboto Mono", monospace',
                }}
              />
            ) : (
              <div style={{
                flex:1, height:40, border:"1.5px solid #e0e0e0", borderRadius:8,
                padding:"0 10px", display:"flex", alignItems:"center", justifyContent:"space-between",
                backgroundColor:"#fafafa", cursor:"text",
              }}
                onClick={() => { setEditing(joint.key); setEditVal(String(joint.value)); }}
              >
                <div style={{ display:"flex", flexDirection:"column" }}>
                  <span style={{ fontSize:10, color:"#9e9e9e", lineHeight:1 }}>{joint.label}</span>
                  <span style={{ fontSize:13, fontWeight:500, color:"#212121", fontFamily:'"Roboto Mono", monospace' }}>
                    {joint.value.toFixed(2)} °
                  </span>
                </div>
                <EditIcon style={{ fontSize:16, color:"#9e9e9e" }} />
              </div>
            )}

            <JointButtons jointKey={joint.key} onUpdate={update} onStart={handleStart} onStop={handleStop} />
          </div>
        </div>
      ))}
    </div>
  );
};

export default JointsTab;