import { useRef, useCallback } from 'react';

interface UseLongPressOptions {
  onPress: () => void;
  delay?: number;   // 첫 반복까지 대기 시간 (ms)
  interval?: number; // 반복 간격 (ms)
}

export const useLongPress = ({ onPress, delay = 400, interval = 80 }: UseLongPressOptions) => {
  const delayTimer  = useRef<ReturnType<typeof setTimeout>  | null>(null);
  const repeatTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  const start = useCallback(() => {
    onPress(); // 첫 번째 즉시 실행

    delayTimer.current = setTimeout(() => {
      repeatTimer.current = setInterval(() => {
        onPress();
      }, interval);
    }, delay);
  }, [onPress, delay, interval]);

  const stop = useCallback(() => {
    if (delayTimer.current)  clearTimeout(delayTimer.current);
    if (repeatTimer.current) clearInterval(repeatTimer.current);
    delayTimer.current  = null;
    repeatTimer.current = null;
  }, []);

  return {
    onMouseDown: start,
    onMouseUp:   stop,
    onMouseLeave: stop,
    onTouchStart: start,
    onTouchEnd:   stop,
  };
};