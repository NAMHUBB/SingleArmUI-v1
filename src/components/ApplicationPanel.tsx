// import React from 'react';
// import ViewInArIcon from '@mui/icons-material/ViewInAr';
// import GridOnIcon from '@mui/icons-material/GridOn';
// import PrecisionManufacturingIcon from '@mui/icons-material/PrecisionManufacturing';
// import SettingsInputHdmiIcon from '@mui/icons-material/SettingsInputHdmi';
// import WarningAmberIcon from '@mui/icons-material/WarningAmber';
// import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
// import AccountTreeIcon from '@mui/icons-material/AccountTree';

// interface AppCard {
//   id: string;
//   title: string;
//   subtitle: string;
//   icon: React.ReactNode;
// }

// const appCards: AppCard[] = [
//   { id: 'mounting',      title: 'Mounting',       subtitle: 'Rotation, Tilt',                                        icon: <ViewInArIcon style={{ fontSize: 52, color: '#1a3a5c' }} /> },
//   { id: 'frames',        title: 'Frames',          subtitle: 'Position, references',                                  icon: <AccountTreeIcon style={{ fontSize: 52, color: '#1a3a5c' }} /> },
//   { id: 'grids',         title: 'Grids',           subtitle: 'Layouts',                                               icon: <GridOnIcon style={{ fontSize: 52, color: '#1a3a5c' }} /> },
//   { id: 'endEffectors',  title: 'End Effectors',   subtitle: 'TCP, Position, Orientation',                            icon: <PrecisionManufacturingIcon style={{ fontSize: 52, color: '#1a3a5c' }} /> },
//   { id: 'communication', title: 'Communication',   subtitle: 'Digital, Analog, IOs.',                                 icon: <SettingsInputHdmiIcon style={{ fontSize: 52, color: '#1a3a5c' }} /> },
//   { id: 'safety',        title: 'Safety',          subtitle: 'Safety Planes, IOs, Joint limits',                      icon: <WarningAmberIcon style={{ fontSize: 52, color: '#1a3a5c' }} /> },
//   { id: 'smartSkills',   title: 'Smart Skills',    subtitle: 'Configuration and setup',                               icon: <AutoFixHighIcon style={{ fontSize: 52, color: '#1a3a5c' }} /> },
// ];

// const cardStyle: React.CSSProperties = {
//   width: 200,
//   height: 180,
//   backgroundColor: '#ffffff',
//   borderRadius: 12,
//   border: '1px solid #e0e0e0',
//   display: 'flex',
//   flexDirection: 'column',
//   alignItems: 'flex-start',
//   justifyContent: 'flex-end',
//   padding: '16px 20px 20px',
//   cursor: 'pointer',
//   boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
//   transition: 'box-shadow 0.18s ease, transform 0.18s ease',
//   gap: 4,
//   position: 'relative',
// };

// const ApplicationPanel: React.FC = () => {
//   const [hovered, setHovered] = React.useState<string | null>(null);

//   return (
//     <div style={{ flex: 1, backgroundColor: '#f5f4f0', padding: '28px 32px', overflowY: 'auto' }}>
//       <span style={{ fontSize: 24, fontWeight: 700, color: '#1a1a1a', display: 'block', marginBottom: 24 }}>
//         Application
//       </span>

//       <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
//         {appCards.map((card) => (
//           <div
//             key={card.id}
//             style={{
//               ...cardStyle,
//               boxShadow: hovered === card.id
//                 ? '0 6px 20px rgba(0,0,0,0.12)'
//                 : '0 1px 4px rgba(0,0,0,0.06)',
//               transform: hovered === card.id ? 'translateY(-2px)' : 'none',
//             }}
//             onMouseEnter={() => setHovered(card.id)}
//             onMouseLeave={() => setHovered(null)}
//           >
//             <div style={{ position: 'absolute', top: 24, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
//               {card.icon}
//             </div>

//             <span style={{ fontSize: 16, fontWeight: 700, color: '#1a1a1a', lineHeight: 1.3 }}>
//               {card.title}
//             </span>
//             <span style={{ fontSize: 12, color: '#757575', lineHeight: 1.4 }}>
//               {card.subtitle}
//             </span>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// };

// export default ApplicationPanel;