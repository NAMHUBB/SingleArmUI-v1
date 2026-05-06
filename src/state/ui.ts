import { atom } from "jotai";
import { Object3D } from "three";

export const armObjectAtom = atom<Object3D | null>(null);
export default armObjectAtom;

const INITIAL: Record<string, number> = {
  shoulder_pan_joint:   0,
  shoulder_lift_joint: -Math.PI / 2,
  elbow_joint:          Math.PI / 2,
  wrist_1_joint:       -Math.PI / 2,
  wrist_2_joint:       -Math.PI / 2,
  wrist_3_joint:        0,
};

export const jointAnglesAtom       = atom<Record<string, number>>({ ...INITIAL });
export const targetJointAnglesAtom = atom<Record<string, number>>({ ...INITIAL });

export const isJoggingRef = { current: false };
export const currentJointAnglesRef: { current: Record<string, number> } = {
  current: { ...INITIAL },
};

export const isOperatingAtom = atom<boolean>(false);

export const codeAtom = atom<string>(
`movej([θ1, θ2, θ3, θ4, θ5, θ6])  # 관절 각도로 이동
movel([x, y, z, rx, ry, rz])  # 직선으로 이동
movep([x, y, z, rx, ry, rz])  # 곡선으로 이동
sleep(1.0)                     # 1초 대기
`
);

// ✅ 추가
export const robotEndpointAtom = atom<string>('192.168.1.100:30002');