import { Suspense, useRef, useCallback, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Environment, GizmoHelper, GizmoViewport } from "@react-three/drei";
import * as THREE from "three";
import { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { useAtomValue, useSetAtom } from "jotai";
import { jointAnglesAtom, targetJointAnglesAtom, isJoggingRef, currentJointAnglesRef } from "../state/ui";
import GridFloor from "./GridFloor";
import RobotLoader from "./RobotLoader";

const ROBOT_CENTER  = new THREE.Vector3(0.25, 0.6, 0.1);
const INITIAL_CAM   = new THREE.Vector3(1.5,  1.2, 1.0);
const LERP          = 0.12;
const SNAP          = 0.00005;
const CAM_LERP      = 0.1;
const CAM_SNAP      = 0.001;


// ── JointSmoother ────────────────────────────────────────────────
const JointSmoother: React.FC = () => {
  const target      = useAtomValue(targetJointAnglesAtom);
  const setSmoothed = useSetAtom(jointAnglesAtom);
  const cur         = useRef<Record<string, number>>({ ...target });

  useFrame(() => {
    const jogging = isJoggingRef.current;
    let dirty = false;
    const next = cur.current;

    for (const key of Object.keys(target)) {
      const t = target[key] ?? 0;
      const c = next[key] ?? 0;
      const d = t - c;

      if (!jogging || Math.abs(d) < SNAP) {
        if (c !== t) { next[key] = t; dirty = true; }
      } else {
        next[key] = c + d * LERP;
        dirty = true;
      }
    }

    currentJointAnglesRef.current = { ...next };
    if (dirty) setSmoothed({ ...next });
  });

  return null;
};

// ── OrbitInit ────────────────────────────────────────────────────
interface OrbitInitProps {
  orbitRef: React.MutableRefObject<OrbitControlsImpl | null>;
}

const OrbitInit: React.FC<OrbitInitProps> = ({ orbitRef }) => {
  const { camera } = useThree();

  useEffect(() => {
    const controls = orbitRef.current;
    if (!controls) return;
    controls.target.copy(ROBOT_CENTER);
    camera.position.copy(INITIAL_CAM);
    controls.update();
  }, [orbitRef, camera]);

  return null;
};

// ── CameraAnimator ───────────────────────────────────────────────
interface CameraAnimatorProps {
  targetPos:  React.MutableRefObject<THREE.Vector3 | null>;
  targetLook: React.MutableRefObject<THREE.Vector3 | null>;
  orbitRef:   React.MutableRefObject<OrbitControlsImpl | null>;
}

const CameraAnimator: React.FC<CameraAnimatorProps> = ({ targetPos, targetLook, orbitRef }) => {
  const { camera } = useThree();

  useFrame(() => {
    if (!targetPos.current || !targetLook.current) return;
    const controls = orbitRef.current;
    if (!controls) return;

    camera.position.lerp(targetPos.current, CAM_LERP);
    controls.target.lerp(targetLook.current, CAM_LERP);
    controls.update();

    const posClose  = camera.position.distanceTo(targetPos.current)  < CAM_SNAP;
    const lookClose = controls.target.distanceTo(targetLook.current) < CAM_SNAP;

    if (posClose && lookClose) {
      camera.position.copy(targetPos.current);
      controls.target.copy(targetLook.current);
      controls.update();
      targetPos.current  = null;
      targetLook.current = null;
    }
  });

  return null;
};

// ── RobotScene ───────────────────────────────────────────────────
export default function RobotScene() {
  const orbitRef   = useRef<OrbitControlsImpl>(null);
  const targetPos  = useRef<THREE.Vector3 | null>(null);
  const targetLook = useRef<THREE.Vector3 | null>(null);

  const moveTo = useCallback((pos: THREE.Vector3, look: THREE.Vector3) => {
    targetPos.current  = pos.clone();
    targetLook.current = look.clone();
  }, []);

  const resetView = useCallback(() => {
    moveTo(INITIAL_CAM, ROBOT_CENTER);
  }, [moveTo]);

  return (
    <div style={{ flex:1, height:"100%", backgroundColor:"#f0f2f4", position:"relative", overflow:"hidden" }}>
      <Canvas
        camera={{ position: [1.5, 1.2, 1.0], fov:50, near:0.01, far:100 }}
        style={{ width:"100%", height:"100%" }}
        shadows
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 5, 3]} intensity={1.2} castShadow />
        <pointLight position={[-2, 3, -2]} intensity={0.4} color="#e3f2fd" />

        <Suspense fallback={null}>
          <GridFloor />
          <RobotLoader />
          <Environment preset="studio" />
        </Suspense>

        <JointSmoother />

        <OrbitControls
          ref={orbitRef}
          makeDefault
          minDistance={0.5}
          maxDistance={10}
          mouseButtons={{
            LEFT:   THREE.MOUSE.ROTATE,
            MIDDLE: THREE.MOUSE.PAN,
            RIGHT:  THREE.MOUSE.PAN,
          }}
          screenSpacePanning
          zoomSpeed={1.0}
          rotateSpeed={0.5}
          panSpeed={0.5}
        />

        <OrbitInit orbitRef={orbitRef} />

        <CameraAnimator
          targetPos={targetPos}
          targetLook={targetLook}
          orbitRef={orbitRef}
        />

        <GizmoHelper alignment="bottom-left" margin={[80, 80]}>
          <GizmoViewport
            axisColors={['#e53935', '#43a047', '#1e88e5']}
            labelColor="#ffffff"
            hideNegativeAxes={false}
          />
        </GizmoHelper>
      </Canvas>

      <button
        onClick={resetView}
        title="초기 뷰로 이동"
        style={{
          position:'absolute', bottom:68, left:68,
          width:20, height:20, borderRadius:'50%',
          backgroundColor:'#ffffff', border:'2px solid #9e9e9e',
          cursor:'pointer', zIndex:20, padding:0,
          boxShadow:'0 1px 4px rgba(0,0,0,0.3)', transition:'all 0.15s',
        }}
        onMouseEnter={e => {
          (e.target as HTMLButtonElement).style.backgroundColor = '#e3f2fd';
          (e.target as HTMLButtonElement).style.borderColor     = '#1976d2';
        }}
        onMouseLeave={e => {
          (e.target as HTMLButtonElement).style.backgroundColor = '#ffffff';
          (e.target as HTMLButtonElement).style.borderColor     = '#9e9e9e';
        }}
      />
    </div>
  );
}