import React, { useRef, useCallback, useState } from 'react';
import PowerSettingsNewIcon from '@mui/icons-material/PowerSettingsNew';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import SkipNextIcon from '@mui/icons-material/SkipNext';
import StopIcon from '@mui/icons-material/Stop';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';

interface BottomBarProps {
  robotStateLabel?: string;
  initialSpeed?: number;
}

function useSafePress(onPress: () => void, delay = 400, interval = 80) {
  const onPressRef = useRef(onPress);
  onPressRef.current = onPress;

  const delayTimer  = useRef<ReturnType<typeof setTimeout>  | null>(null);
  const repeatTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  const start = useCallback(() => {
    onPressRef.current();
    delayTimer.current = setTimeout(() => {
      repeatTimer.current = setInterval(() => {
        onPressRef.current();
      }, interval);
    }, delay);
  }, [delay, interval]);

  const stop = useCallback(() => {
    if (delayTimer.current)  clearTimeout(delayTimer.current);
    if (repeatTimer.current) clearInterval(repeatTimer.current);
    delayTimer.current  = null;
    repeatTimer.current = null;
  }, []);

  return { onMouseDown: start, onMouseUp: stop, onMouseLeave: stop, onTouchStart: start, onTouchEnd: stop };
}

const BottomBar: React.FC<BottomBarProps> = ({
  robotStateLabel = 'Off',
  initialSpeed = 100,
}) => {
  // ✅ 내부 state로 관리 — App.tsx props 연결 불필요
  const [speed, setSpeed] = useState(initialSpeed);
  const speedRef = useRef(speed);
  speedRef.current = speed;

  const decrease = useSafePress(() =>
    setSpeed(prev => Math.max(prev - 1, 0))
  );
  const increase = useSafePress(() =>
    setSpeed(prev => Math.min(prev + 1, 100))
  );

  const isOn = robotStateLabel !== 'Off';

  const ctrlBtn = (title: string, icon: React.ReactNode) => (
    <button title={title} style={{
      width: 38, height: 38,
      backgroundColor: '#37474f', color: '#b0bec5',
      border: 'none', borderRadius: 6, cursor: 'pointer',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      {icon}
    </button>
  );

  const speedBtnStyle: React.CSSProperties = {
    color: '#b0bec5', padding: 4,
    border: 'none', background: 'transparent',
    cursor: 'pointer', borderRadius: 4,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  };

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      backgroundColor: '#263238', height: 52,
      padding: '0 16px', borderTop: '1px solid #1a2327', flexShrink: 0,
    }}>

      {/* 좌측: 로봇 상태 */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 120 }}>
        <button title="Power" style={{
          width: 34, height: 34, borderRadius: '50%',
          border: `1px solid ${isOn ? '#4caf50' : '#546e7a'}`,
          background: 'transparent', color: isOn ? '#4caf50' : '#78909c',
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <PowerSettingsNewIcon style={{ fontSize: 18 }} />
        </button>
        <div>
          <div style={{ fontSize: 9, color: '#78909c', lineHeight: 1.4 }}>Robot State</div>
          <div style={{ fontSize: 12, color: '#eceff1', fontWeight: 500 }}>{robotStateLabel}</div>
        </div>
      </div>

      {/* 중앙: 재생 컨트롤 */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {ctrlBtn('Play', <PlayArrowIcon style={{ fontSize: 22 }} />)}
        {ctrlBtn('Step', <SkipNextIcon  style={{ fontSize: 22 }} />)}
        {ctrlBtn('Stop', <StopIcon      style={{ fontSize: 22 }} />)}
      </div>

      {/* 우측: 속도 조절 */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 6,
        backgroundColor: '#37474f', borderRadius: 8,
        padding: '5px 10px', minWidth: 120, justifyContent: 'center',
      }}>
        <button title="Decrease" style={speedBtnStyle}
          onMouseDown={decrease.onMouseDown}
          onMouseUp={decrease.onMouseUp}
          onMouseLeave={decrease.onMouseLeave}
          onTouchStart={decrease.onTouchStart}
          onTouchEnd={decrease.onTouchEnd}
        >
          <RemoveIcon style={{ fontSize: 16 }} />
        </button>

        <div style={{ textAlign: 'center', minWidth: 52 }}>
          <div style={{ fontSize: 9, color: '#78909c', lineHeight: 1.4 }}>Speed</div>
          <div style={{ fontSize: 13, color: '#eceff1', fontWeight: 600, lineHeight: 1 }}>
            {speed} %
          </div>
        </div>

        <button title="Increase" style={speedBtnStyle}
          onMouseDown={increase.onMouseDown}
          onMouseUp={increase.onMouseUp}
          onMouseLeave={increase.onMouseLeave}
          onTouchStart={increase.onTouchStart}
          onTouchEnd={increase.onTouchEnd}
        >
          <AddIcon style={{ fontSize: 16 }} />
        </button>
      </div>

    </div>
  );
};

export default BottomBar;