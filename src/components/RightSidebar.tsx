import React, { useState } from 'react';
import { Tooltip, Select, MenuItem, FormControl, InputLabel } from '@mui/material';
import OpenWithIcon from '@mui/icons-material/OpenWith';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import FunctionsIcon from '@mui/icons-material/Functions';
import TerminalIcon from '@mui/icons-material/Terminal';
import GridOnIcon from '@mui/icons-material/GridOn';
import AdjustIcon from '@mui/icons-material/Adjust';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import SettingsEthernetIcon from '@mui/icons-material/SettingsEthernet';
import MoveTab from './MoveTab';
import JointsTab from './JointsTab';
import TCPTab from './TCPTab';
import SmartSkillsTab from './SmartskillsTab';
import ProgramTab from './ProgramTab';
import ConnectionPanel from './ConnectionPanel';


const sidebarItems = [
  { id: 'cc',      label: 'Connect' },
  { id: 'move',    label: 'Move'    },
  { id: 'program', label: 'Program' },
];

const getSidebarIcon = (id: string) => {
  if (id === 'cc')        return <SettingsEthernetIcon fontSize="small" />;
  if (id === 'move')      return <OpenWithIcon fontSize="small" />;
  if (id === 'program')   return <TerminalIcon fontSize="small" />;
  if (id === 'structure') return <AccountTreeIcon fontSize="small" />;

  return <FunctionsIcon fontSize="small" />;
};

const TABS = [
  { id: 'move',   label: 'Move',         Icon: OpenWithIcon    },
  { id: 'joints', label: 'Joints',       Icon: GridOnIcon      },
  { id: 'tcp',    label: 'TCP',          Icon: AdjustIcon      },
  { id: 'skills', label: 'Smart Skills', Icon: AutoFixHighIcon },
];

const panelStyle = (visible: boolean, width = 340): React.CSSProperties => ({
  width,
  height: '100%',
  backgroundColor: '#ffffff',
  borderLeft: '1px solid #e0e0e0',
  display: visible ? 'flex' : 'none',
  flexDirection: 'column',
  flexShrink: 0,
});

const RightSidebar: React.FC = () => {
  const [openPanel, setOpenPanel] = useState<string | null>('move');
  const [activeTab,  setActiveTab]  = useState('move');
  const [relativeTo, setRelativeTo] = useState('Base');
  const [activeTcp,  setActiveTcp]  = useState('Tool_flange');
  const [mode,       setMode]       = useState<'translate' | 'rotate'>('translate');

  const toggle = (id: string) =>
    setOpenPanel(prev => prev === id ? null : id);

  return (
    <div style={{ display: 'flex', height: '100%' }}>

      {/* ── Connection 패널 ── */}
      <div style={panelStyle(openPanel === 'cc', 330)}>
        <ConnectionPanel />
      </div>

      {/* ── Move 패널 ── */}
      <div style={panelStyle(openPanel === 'move',330)}>
        <div style={{
          display: 'flex', borderBottom: '1px solid #e0e0e0',
          backgroundColor: '#fafafa', flexShrink: 0,
        }}>
          {TABS.map(({ id, label, Icon }) => {
            const isActive = activeTab === id;
            return (
              <button key={id} onClick={() => setActiveTab(id)} style={{
                flex: 1, padding: '10px 4px 8px', border: 'none',
                borderBottom: isActive ? '2px solid #1976d2' : '2px solid transparent',
                background: 'transparent', cursor: 'pointer',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
                color: isActive ? '#1976d2' : '#757575', transition: 'all 0.15s',
              }}>
                <Icon style={{ fontSize: 18 }} />
                <span style={{ fontSize: 9, fontWeight: isActive ? 600 : 400, lineHeight: 1, whiteSpace: 'nowrap' }}>
                  {label}
                </span>
              </button>
            );
          })}
        </div>

        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: activeTab === 'move' ? 'flex' : 'none', flexDirection: 'column', padding: '16px 16px 8px', gap: 14 }}>
            <span style={{ fontSize: 20, fontWeight: 700, color: '#212121' }}>Move</span>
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
            <div style={{ display: 'flex', border: '1px solid #e0e0e0', borderRadius: 8, overflow: 'hidden' }}>
              {(['translate', 'rotate'] as const).map(m => (
                <button key={m} onClick={() => setMode(m)} style={{
                  flex: 1, padding: '8px 0', border: 'none',
                  background: mode === m ? '#1976d2' : '#ffffff',
                  color: mode === m ? '#ffffff' : '#424242',
                  fontSize: 13, fontWeight: mode === m ? 600 : 400,
                  cursor: 'pointer', transition: 'all 0.15s',
                }}>
                  {m === 'translate' ? 'Translate' : 'Rotate'}
                </button>
              ))}
            </div>
            <MoveTab />
          </div>

          <div style={{ display: activeTab === 'joints' ? 'flex' : 'none', flexDirection: 'column', flex: 1 }}>
            <JointsTab />
          </div>

          <div style={{ display: activeTab === 'tcp' ? 'flex' : 'none', flexDirection: 'column', flex: 1 }}>
            <TCPTab />
          </div>

          <div style={{ display: activeTab === 'skills' ? 'flex' : 'none', flexDirection: 'column', flex: 1 }}>
            <SmartSkillsTab />
          </div>
        </div>
      </div>

      {/* ── Program 패널 ── */}
      <div style={panelStyle(openPanel === 'program',330)}>
        <ProgramTab />
      </div>

      {/* ── 아이콘 사이드바 ── */}
      <div style={{
        width: 64, display: 'flex', flexDirection: 'column',
        alignItems: 'center', backgroundColor: '#ffffff',
        borderLeft: '1px solid #e0e0e0',
        paddingTop: 8, gap: 4,
        boxShadow: '-1px 0 3px rgba(0,0,0,0.06)',
        flexShrink: 0, height: '100%',
      }}>
        {sidebarItems.map((item) => {
          const isActive = openPanel === item.id;
          return (
            <Tooltip key={item.id} title={item.label} placement="left">
              <div
                onClick={() => toggle(item.id)}
                style={{
                  display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center',
                  width: 56, height: 56, borderRadius: 8,
                  cursor: 'pointer',
                  backgroundColor: isActive ? '#e3f2fd' : 'transparent',
                  borderLeft: isActive ? '3px solid #1976d2' : '3px solid transparent',
                  transition: 'all 0.15s ease',
                }}
              >
                <span style={{ color: isActive ? '#1976d2' : '#616161', display: 'flex' }}>
                  {getSidebarIcon(item.id)}
                </span>
                <span style={{
                  fontSize: 9,
                  color: isActive ? '#1976d2' : '#757575',
                  fontWeight: isActive ? 600 : 400,
                  textAlign: 'center', lineHeight: 1.2,
                  marginTop: 2, whiteSpace: 'pre-line',
                }}>
                  {item.label}
                </span>
              </div>
            </Tooltip>
          );
        })}
      </div>
    </div>
  );
};

export default RightSidebar;