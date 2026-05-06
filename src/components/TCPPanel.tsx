import React from 'react';
import { useAtomValue } from 'jotai';
import { jointAnglesAtom } from '../state/ui';
import { fkFull } from '../utils/RobotKinematics';

const KEYS = [
  "shoulder_pan_joint","shoulder_lift_joint","elbow_joint",
  "wrist_1_joint","wrist_2_joint","wrist_3_joint",
];

const JOINT_LABELS = ['Base', 'Shoulder', 'Elbow', 'Wrist 1', 'Wrist 2', 'Wrist 3'];

const SectionTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontWeight: 700, fontSize: 11, color: '#212121', marginBottom: 6 }}>
    {children}
  </div>
);

const ColoredRow: React.FC<{ label: string; value: string; color: string }> = ({ label, value, color }) => (
  <div style={{
    display: 'flex', justifyContent: 'space-between',
    fontSize: 11, lineHeight: 1.7, fontFamily: '"Roboto Mono", monospace',
  }}>
    <span style={{ color: '#9e9e9e' }}>{label}:</span>
    <span style={{ color, fontWeight: 500 }}>{value}</span>
  </div>
);

const JointRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div style={{
    display: 'flex', justifyContent: 'space-between',
    fontSize: 11, lineHeight: 1.7, fontFamily: '"Roboto Mono", monospace',
  }}>
    <span style={{ color: '#424242' }}>{label}</span>
    <span style={{ color: '#616161' }}>{value}</span>
  </div>
);

const Divider = () => (
  <hr style={{ borderColor: '#eeeeee', width: '100%', margin: 0 }} />
);

const TcpPanel: React.FC = () => {
  const jointAngles = useAtomValue(jointAnglesAtom);
  const q = KEYS.map(k => jointAngles[k] ?? 0);
  const { position, rpyDeg } = fkFull(q);

  return (
    <div style={{
      width: 180,
      backgroundColor: '#ffffff',
      borderRight: '1px solid #e0e0e0',
      padding: 12,
      display: 'flex',
      flexDirection: 'column',
      gap: 12,
      overflowY: 'auto',
      boxShadow: '1px 0 3px rgba(0,0,0,0.04)',
    }}>
      <div>
        <SectionTitle>TCP Offset</SectionTitle>
        <div style={{ fontSize: 10, color: '#757575' }}>Name: Tool_flange</div>
      </div>

      <Divider />

      <div>
        <SectionTitle>Position</SectionTitle>
        <ColoredRow label="X"  value={`${position[0].toFixed(1)} mm`} color="#f44336" />
        <ColoredRow label="Y"  value={`${position[1].toFixed(1)} mm`} color="#4caf50" />
        <ColoredRow label="Z"  value={`${position[2].toFixed(1)} mm`} color="#2196f3" />
      </div>

      <Divider />

      <div>
        <SectionTitle>Orientation</SectionTitle>
        <ColoredRow label="RX" value={`${rpyDeg[0].toFixed(2)} °`} color="#f44336" />
        <ColoredRow label="RY" value={`${rpyDeg[1].toFixed(2)} °`} color="#4caf50" />
        <ColoredRow label="RZ" value={`${rpyDeg[2].toFixed(2)} °`} color="#2196f3" />
      </div>

      <Divider />

      <div>
        <SectionTitle>Joints</SectionTitle>
        {KEYS.map((key, i) => (
          <JointRow
            key={key}
            label={JOINT_LABELS[i]}
            value={`${((jointAngles[key] ?? 0) * (180 / Math.PI)).toFixed(2)} °`}
          />
        ))}
      </div>
    </div>
  );
};

export default TcpPanel;