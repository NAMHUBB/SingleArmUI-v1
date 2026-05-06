import React, { useState } from 'react';
import { Select, MenuItem, FormControl, InputLabel } from '@mui/material';
import AlignVerticalBottomIcon from '@mui/icons-material/AlignVerticalBottom';
import SyncAltIcon from '@mui/icons-material/SyncAlt';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import DownloadingIcon from '@mui/icons-material/Downloading';
import UploadIcon from '@mui/icons-material/Upload';

interface Skill {
  id: string;
  label: string;
  IconComponent: React.ElementType;
}

// ✅ JSX 대신 컴포넌트 타입으로 저장
const skills: Skill[] = [
  { id: 'align-plane',   label: 'Align to Plane',          IconComponent: AlignVerticalBottomIcon },
  { id: 'align-z',       label: 'Align Z to Nearest Axis', IconComponent: SyncAltIcon },
  { id: 'center',        label: 'Center',                  IconComponent: RadioButtonUncheckedIcon },
  { id: 'move-contact',  label: 'Move into Contact',       IconComponent: DownloadingIcon },
  { id: 'retract',       label: 'Retract',                 IconComponent: UploadIcon },
];

const SmartSkillsTab: React.FC = () => {
  const [relativeTo, setRelativeTo] = useState('TCP');
  const [activeTcp, setActiveTcp]   = useState('Tool_flange');
  const [hovered, setHovered]       = useState<string | null>(null);
  const [active, setActive]         = useState<string | null>(null);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: 16, gap: 14, overflowY: 'auto' }}>

      <span style={{ fontSize: 20, fontWeight: 700, color: '#212121' }}>Smart Skills</span>

      <div style={{ display: 'flex', gap: 8 }}>
        <FormControl size="small" style={{ flex: 1 }}>
          <InputLabel style={{ fontSize: 11 }}>Relative To</InputLabel>
          <Select value={relativeTo} label="Relative To" onChange={(e) => setRelativeTo(e.target.value as string)} style={{ fontSize: 12 }}>
            <MenuItem value="TCP">TCP</MenuItem>
            <MenuItem value="Base">Base</MenuItem>
            <MenuItem value="Tool">Tool</MenuItem>
          </Select>
        </FormControl>
        <FormControl size="small" style={{ flex: 1 }}>
          <InputLabel style={{ fontSize: 11 }}>Active TCP</InputLabel>
          <Select value={activeTcp} label="Active TCP" onChange={(e) => setActiveTcp(e.target.value as string)} style={{ fontSize: 12 }}>
            <MenuItem value="Tool_flange">Tool_flange</MenuItem>
            <MenuItem value="TCP_1">TCP_1</MenuItem>
          </Select>
        </FormControl>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
        {skills.map(({ id, label, IconComponent }) => {
          const isActive  = active  === id;
          const isHovered = hovered === id;
          return (
            <div
              key={id}
              onMouseEnter={() => setHovered(id)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => setActive((prev) => (prev === id ? null : id))}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                padding: '20px 10px 16px',
                minHeight: 110,
                borderRadius: 12,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                border: `1.5px solid ${isActive ? '#1976d2' : isHovered ? '#b0bec5' : '#e0e0e0'}`,
                backgroundColor: isActive ? '#e3f2fd' : isHovered ? '#f0f4f8' : '#ffffff',
              }}
            >
              {/* ✅ 렌더 시점에 JSX 생성 */}
              <IconComponent style={{ fontSize: 40, color: isActive ? '#1976d2' : '#37474f' }} />
              <span style={{
                fontSize: 11,
                fontWeight: 500,
                color: isActive ? '#1976d2' : '#424242',
                textAlign: 'center',
                lineHeight: 1.3,
              }}>
                {label}
              </span>
            </div>
          );
        })}
      </div>

    </div>
  );
};

export default SmartSkillsTab;