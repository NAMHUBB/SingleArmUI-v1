import React, { useEffect, useRef, useState } from "react";
import { useThree } from "@react-three/fiber";
import { useAtomValue } from "jotai";
import * as THREE from "three";
import { jointAnglesAtom } from "../state/ui";

const RobotLoader: React.FC = () => {
  const { scene }     = useThree();
  const jointAngles   = useAtomValue(jointAnglesAtom);
  const robotRef      = useRef<any>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let robot: any = null;

    const load = async () => {
      const URDFLoader = (await import("urdf-loader")).default;
      const manager    = new THREE.LoadingManager();
      const loader     = new URDFLoader(manager);

      loader.packages  = { ur_description: "/robot" };

      // ✅ 모든 메시 로드 완료 시 한번에 visible
      manager.onLoad = () => {
        if (robot) {
          robot.visible = true;
          robotRef.current = robot;
          setIsLoaded(true);
        }
      };

      loader.load(
        "/robot/ur10e.urdf",
        (r: any) => {
          r.rotation.x = -Math.PI / 2;
          r.visible    = false; // ✅ 로드 중 숨김
          scene.add(r);
          robot = r;
        },
        undefined,
        (err: any) => console.error("[RobotLoader] 로드 실패:", err)
      );
    };

    load();

    return () => {
      if (robotRef.current) {
        scene.remove(robotRef.current);
        robotRef.current = null;
        setIsLoaded(false);
      }
    };
  }, [scene]);

  useEffect(() => {
    const robot = robotRef.current;
    if (!robot || !isLoaded) return;

    Object.entries(jointAngles).forEach(([key, rad]) => {
      if (robot.joints[key]) {
        robot.joints[key].setJointValue(rad);
      }
    });
  }, [jointAngles, isLoaded]);

  return null;
};

export default RobotLoader;