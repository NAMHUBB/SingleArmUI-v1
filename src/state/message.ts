import { atom } from "jotai";

export interface RobotMessage {
  programState: number;   // 0: idle, 1: running, 2: moving
  jointMode:    number[]; // 6개 조인트 모드 (2 = fault)
}

const INITIAL_ROBOT_MESSAGE: RobotMessage = {
  programState: 0,
  jointMode:    [0, 0, 0, 0, 0, 0],
};

export const dataConnectedAtom = atom<boolean>(false);
export const robotMessageAtom  = atom<RobotMessage>(INITIAL_ROBOT_MESSAGE);