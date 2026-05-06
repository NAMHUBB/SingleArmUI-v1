import Tooltip from '@mui/material/Tooltip';
// import AppsIcon from '@mui/icons-material/Apps';
// import CodeIcon from '@mui/icons-material/Code';
import ViewInArIcon from '@mui/icons-material/ViewInAr';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined'; // ✅ PersonOutline → PersonOutlined

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

const navItems: NavItem[] = [
  // { id: 'Application', label: 'Application', icon: <AppsIcon style={{ fontSize: 22 }} /> },
  { id: '3D',          label: '3D',          icon: <ViewInArIcon style={{ fontSize: 22 }} /> },
  { id: 'Operator',    label: 'Operator',    icon: <PersonOutlinedIcon style={{ fontSize: 22 }} /> }, // ✅
];

interface LeftSidebarProps {
  activeNav: string;
  onNavChange: (id: string) => void;
}

const LeftSidebar: React.FC<LeftSidebarProps> = ({ activeNav, onNavChange }) => {
  const containerStyle: React.CSSProperties = {
    width: 64,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRight: '1px solid #e0e0e0',
    paddingTop: 8,
    paddingBottom: 8,
    gap: 4,
    boxShadow: '1px 0 3px rgba(0,0,0,0.06)',
  };

  return (
    <div style={containerStyle}>
      {navItems.map((item) => {
        const isActive = activeNav === item.id;
        const itemStyle: React.CSSProperties = {
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          width: 56,
          height: 56,
          borderRadius: 8,
          cursor: 'pointer',
          backgroundColor: isActive ? '#e3f2fd' : 'transparent',
          borderLeft: isActive ? '3px solid #1976d2' : '3px solid transparent',
          transition: 'all 0.15s ease',
        };
        const iconWrapperStyle: React.CSSProperties = {
          color: isActive ? '#1976d2' : '#757575',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        };
        const labelStyle: React.CSSProperties = {
          fontSize: 9,
          fontWeight: isActive ? 600 : 400,
          color: isActive ? '#1976d2' : '#757575',
          marginTop: 4,
          lineHeight: 1,
          textAlign: 'center' as const,
        };

        return (
          <Tooltip key={item.id} title={item.label} placement="right">
            <div onClick={() => onNavChange(item.id)} style={itemStyle}>
              <div style={iconWrapperStyle}>{item.icon}</div>
              <div style={labelStyle}>{item.label}</div>
            </div>
          </Tooltip>
        );
      })}
    </div>
  );
};

export default LeftSidebar;