import React from 'react';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import RobotScene from './RobotScene';

const OperatorPanel: React.FC = () => {
  return (
    <div style={{ flex: 1, backgroundColor: '#f0f2f4', padding: 20, display: 'flex', flexDirection: 'column', gap: 16, overflow: 'hidden' }}>

      {/* 상단 행: 로봇 정보 + UR 로고 */}
      <div style={{ display: 'flex', gap: 16 }}>

        {/* 로봇 이름 + 상태 카드 */}
        <div style={{ backgroundColor: '#ffffff', borderRadius: 12, border: '1px solid #e0e0e0', padding: '16px 24px', display: 'flex', gap: 40, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={{ fontSize: 11, color: '#9e9e9e', fontWeight: 500 }}>Robot Name</span>
            <span style={{ fontSize: 18, fontWeight: 700, color: '#1a1a1a' }}>e-Series UR10e</span>
          </div>
          <div style={{ width: 1, backgroundColor: '#f0f0f0' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={{ fontSize: 11, color: '#9e9e9e', fontWeight: 500 }}>Status</span>
            <span style={{ fontSize: 18, fontWeight: 700, color: '#e53935' }}>Stopped</span>
          </div>
        </div>

        {/* Universal Robots 로고 카드 */}
        <div style={{ flex: 1, backgroundColor: '#ffffff', borderRadius: 12, border: '1px solid #e0e0e0', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {/* UR 로고 SVG */}
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
              <rect width="40" height="40" rx="6" fill="#1a3a5c" />
              <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold" fontFamily="Arial">ROB</text>
            </svg>
            <span style={{ fontSize: 22, fontWeight: 700, color: '#1a3a5c', letterSpacing: 1 }}>ROBOTICS LAB</span>
          </div>
        </div>
      </div>

      {/* 중간 행: Configuration + Status + 3D 뷰 */}
      <div style={{ flex: 1, display: 'flex', gap: 16, overflow: 'hidden' }}>

        {/* 왼쪽 컬럼 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: 340 }}>

          {/* Configuration 카드 */}
          <div style={{ backgroundColor: '#ffffff', borderRadius: 12, border: '1px solid #e0e0e0', padding: '16px 20px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
            <span style={{ fontSize: 15, fontWeight: 700, color: '#1a1a1a', display: 'block', marginBottom: 12 }}>
              Configuration
            </span>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, backgroundColor: '#fffde7', border: '1px solid #fff176', borderRadius: 8, padding: '10px 12px' }}>
              <InfoOutlinedIcon style={{ fontSize: 18, color: '#f9a825', marginTop: 1, flexShrink: 0 }} />
              <span style={{ fontSize: 12, color: '#5d4037', lineHeight: 1.5 }}>
                Program is invalid. Complete the yellow program-nodes before configuring the program.
              </span>
            </div>
          </div>

          {/* Status 카드 */}
          <div style={{ backgroundColor: '#ffffff', borderRadius: 12, border: '1px solid #e0e0e0', padding: '16px 20px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
            {/* 헤더 */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <span style={{ fontSize: 15, fontWeight: 700, color: '#1a1a1a' }}>Status</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: '#9e9e9e' }}>Value</span>
            </div>
            <div style={{ borderTop: '1px solid #f0f0f0' }} />
            {/* 빈 상태 */}
            <div style={{ padding: '20px 0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: 12, color: '#bdbdbd' }}>No status data</span>
            </div>
          </div>
        </div>

        {/* 오른쪽: 3D 뷰 */}
        <div style={{ flex: 1, backgroundColor: '#ffffff', borderRadius: 12, border: '1px solid #e0e0e0', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <RobotScene />
        </div>
      </div>

    </div>
  );
};

export default OperatorPanel;