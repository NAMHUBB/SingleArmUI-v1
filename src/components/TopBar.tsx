import React, { useState, useRef, useEffect } from 'react';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import MenuIcon from '@mui/icons-material/Menu';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import SettingsIcon from '@mui/icons-material/Settings';
import RefreshIcon from '@mui/icons-material/Refresh';
import PowerSettingsNewIcon from '@mui/icons-material/PowerSettingsNew';

interface TopBarProps {
  programName: string;
}

interface MenuItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  color?: string;
}

const menuItems: MenuItem[] = [
  { id: 'system',   label: 'System Manager', icon: <ManageAccountsIcon style={{ fontSize: 20, color: '#424242' }} /> },
  { id: 'about',    label: 'About',          icon: <InfoOutlinedIcon   style={{ fontSize: 20, color: '#424242' }} /> },
  { id: 'settings', label: 'Settings',       icon: <SettingsIcon       style={{ fontSize: 20, color: '#424242' }} /> },
  { id: 'reload',   label: 'Reload',         icon: <RefreshIcon        style={{ fontSize: 20, color: '#424242' }} /> },
  { id: 'shutdown', label: 'Shutdown',       icon: <PowerSettingsNewIcon style={{ fontSize: 20, color: '#e53935' }} />, color: '#e53935' },
];

const TopBar: React.FC<TopBarProps> = ({ programName }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const handleMenuClick = (id: string) => {
    setMenuOpen(false);
    if (id === 'reload') window.location.reload();
  };

  return (
    <div style={{ position: 'relative', zIndex: 100 }} ref={menuRef}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #e0e0e0',
        height: 52,
        paddingLeft: 8,
        paddingRight: 12,
        boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
      }}>
        <button
          onClick={() => setMenuOpen((prev) => !prev)}
          style={{
            background: menuOpen ? '#f0f0f0' : 'transparent',
            border: 'none', borderRadius: 8,
            width: 36, height: 36,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', color: '#424242', transition: 'background 0.15s',
          }}
        >
          <MenuIcon style={{ fontSize: 22 }} />
        </button>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <span style={{ fontSize: 10, color: '#9e9e9e', lineHeight: 1.2 }}>Program name</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <FolderOpenIcon style={{ fontSize: 16, color: '#616161' }} />
            <span style={{ fontSize: 14, fontWeight: 600, color: '#212121' }}>{programName}</span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center' }}>
          <button style={{
            background: 'transparent', border: 'none', borderRadius: 8,
            width: 36, height: 36,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', color: '#424242',
          }}>
            <ShieldOutlinedIcon style={{ fontSize: 20 }} />
          </button>
        </div>
      </div>

      {menuOpen && (
        <div style={{
          position: 'absolute', top: 56, left: 8,
          backgroundColor: '#ffffff', borderRadius: 12,
          boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
          border: '1px solid #e0e0e0', minWidth: 220,
          overflow: 'hidden', zIndex: 200,
        }}>
          {menuItems.map((item) => (  // ✅ idx 제거
            <div key={item.id}>
              {item.id === 'shutdown' && (
                <div style={{ height: 1, backgroundColor: '#f0f0f0' }} />
              )}
              <div
                onClick={() => handleMenuClick(item.id)}
                onMouseEnter={() => setHovered(item.id)}
                onMouseLeave={() => setHovered(null)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '12px 20px', cursor: 'pointer',
                  backgroundColor: hovered === item.id ? '#f5f5f5' : '#ffffff',
                  transition: 'background 0.12s',
                }}
              >
                {item.icon}
                <span style={{ fontSize: 14, fontWeight: 500, color: item.color ?? '#212121' }}>
                  {item.label}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TopBar;