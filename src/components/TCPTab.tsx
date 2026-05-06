import React, { useState } from 'react';
import { Select, MenuItem, FormControl, InputLabel } from '@mui/material';
import { useAtomValue } from 'jotai';
import { jointAnglesAtom } from '../state/ui';
import { fkFull } from '../utils/RobotKinematics';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CheckIcon from '@mui/icons-material/Check';

const KEYS = [
  "shoulder_pan_joint","shoulder_lift_joint","elbow_joint",
  "wrist_1_joint","wrist_2_joint","wrist_3_joint",
];

const fieldStyle: React.CSSProperties = {
  flex: 1, minWidth: 0, height: 68,
  border: '1.5px solid #e0e0e0', borderRadius: 10,
  padding: '8px 10px', backgroundColor: '#fafafa',
  display: 'flex', flexDirection: 'column', justifyContent: 'center',
};
const labelStyle: React.CSSProperties = {
  fontSize: 10, color: '#9e9e9e', lineHeight: 1, marginBottom: 4,
};
const valueStyle: React.CSSProperties = {
  fontSize: 12, fontWeight: 500, color: '#424242',
  fontFamily: '"Roboto Mono", monospace', lineHeight: 1.4,
  wordBreak: 'break-all',
};

const iconBtnStyle = (active = false): React.CSSProperties => ({
  width: 28, height: 28, borderRadius: 6,
  border: '1px solid #e0e0e0',
  backgroundColor: active ? '#e8f5e9' : '#fafafa',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  cursor: 'pointer', transition: 'all 0.15s',
  color: active ? '#43a047' : '#757575',
});

const TCPTab: React.FC = () => {
  const [relativeTo, setRelativeTo] = useState('Base');
  const [activeTcp,  setActiveTcp]  = useState('Tool_flange');
  const [copied,     setCopied]     = useState(false);

  const jointAngles = useAtomValue(jointAnglesAtom);
  const q = KEYS.map(k => jointAngles[k] ?? 0);
  const { position, rpyDeg } = fkFull(q);

  const posFields = [
    { label: 'X',  value: `${position[0].toFixed(1)} mm` },
    { label: 'Y',  value: `${position[1].toFixed(1)} mm` },
    { label: 'Z',  value: `${position[2].toFixed(1)} mm` },
  ];
  const rpyFields = [
    { label: 'RX', value: `${rpyDeg[0].toFixed(2)} °` },
    { label: 'RY', value: `${rpyDeg[1].toFixed(2)} °` },
    { label: 'RZ', value: `${rpyDeg[2].toFixed(2)} °` },
  ];

  const handleCopy = () => {
    const text = [
      '[ Position ]',
      `X:  ${position[0].toFixed(1)} mm`,
      `Y:  ${position[1].toFixed(1)} mm`,
      `Z:  ${position[2].toFixed(1)} mm`,
      '',
      '[ Orientation ]',
      `RX: ${rpyDeg[0].toFixed(2)} °`,
      `RY: ${rpyDeg[1].toFixed(2)} °`,
      `RZ: ${rpyDeg[2].toFixed(2)} °`,
    ].join('\n');
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '16px', overflowY: 'auto', gap: 14 }}>

      {/* 헤더 */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 20, fontWeight: 700, color: '#212121' }}>TCP</span>
        <button style={iconBtnStyle(copied)} onClick={handleCopy} title="클립보드에 복사">
          {copied
            ? <CheckIcon        style={{ fontSize: 15 }} />
            : <ContentCopyIcon  style={{ fontSize: 15 }} />}
        </button>
      </div>

      {/* 드롭다운 */}
      <div style={{ display: 'flex', gap: 8 }}>
        <FormControl size="small" style={{ flex: 1 }}>
          <InputLabel style={{ fontSize: 11 }}>Relative To</InputLabel>
          <Select value={relativeTo} label="Relative To"
            onChange={e => setRelativeTo(e.target.value as string)} style={{ fontSize: 12 }}>
            <MenuItem value="Base">Base</MenuItem>
            <MenuItem value="Tool">Tool</MenuItem>
            <MenuItem value="World">World</MenuItem>
          </Select>
        </FormControl>
        <FormControl size="small" style={{ flex: 1 }}>
          <InputLabel style={{ fontSize: 11 }}>Active TCP</InputLabel>
          <Select value={activeTcp} label="Active TCP"
            onChange={e => setActiveTcp(e.target.value as string)} style={{ fontSize: 12 }}>
            <MenuItem value="Tool_flange">Tool_flange</MenuItem>
            <MenuItem value="TCP_1">TCP_1</MenuItem>
          </Select>
        </FormControl>
      </div>

      {/* Position */}
      <div>
        <div style={{ fontSize: 12, fontWeight: 600, color: '#424242', marginBottom: 8 }}>Position</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
          {posFields.map(({ label, value }) => (
            <div key={label} style={fieldStyle}>
              <span style={labelStyle}>{label}</span>
              <span style={valueStyle}>{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Orientation */}
      <div>
        <div style={{ fontSize: 12, fontWeight: 600, color: '#424242', marginBottom: 8 }}>Orientation</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
          {rpyFields.map(({ label, value }) => (
            <div key={label} style={fieldStyle}>
              <span style={labelStyle}>{label}</span>
              <span style={valueStyle}>{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TCPTab;