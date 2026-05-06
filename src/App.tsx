import React, { useState, useMemo } from 'react';
import { ThemeProvider, createTheme, CssBaseline, Theme } from '@mui/material';
import { Provider } from 'jotai';

// import ApplicationPanel from './components/ApplicationPanel';
import OperatorPanel from './components/OperatorPanel';
import TopBar from './components/TopBar';
import LeftSidebar from './components/LeftSidebar';
import RightSidebar from './components/RightSidebar';
import TcpPanel from './components/TCPPanel';
import RobotScene from './components/RobotScene';
// import JointPanel from './components/JointPanel';
import BottomBar from './components/BottomBar';

const theme = createTheme({
  palette: {
    mode: 'light',
    background: { default: '#f5f5f5', paper: '#ffffff' },
    primary: { main: '#1976d2' },
    text: { primary: '#212121', secondary: '#616161' },
  },
  typography: { fontFamily: '"Roboto", sans-serif', fontSize: 12 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundColor: '#f5f5f5', margin: 0, padding: 0, overflow: 'hidden' },
      },
    },
  },
});

const useStyles = (theme: Theme): Record<string, React.CSSProperties> => ({
  root: {
    display: 'flex', flexDirection: 'column',
    height: '100vh', width: '100vw',
    backgroundColor: '#eeeeee', overflow: 'hidden',
    fontFamily: theme.typography.fontFamily as unknown as string,
  },
  middle:      { display: 'flex', flex: 1, overflow: 'hidden' },
  mainContent: { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', backgroundColor: '#f0f0f0' },
  contentRow:  { display: 'flex', flex: 1, overflow: 'hidden' },
});

export interface RobotState {
  tcpOffset: { name: string; x: number; y: number; z: number; rx: number; ry: number; rz: number };
  payload: number;
  cog: { x: number; y: number; z: number };
  position: { x: number; y: number; z: number };
  orientation: { rx: number; ry: number; rz: number };
  joints: { base: number; shoulder: number; elbow: number; wrist1: number; wrist2: number; wrist3: number };
  relativeToName: string;
  robotStateLabel: string;
  speed: number;
  preview: boolean;
  activeNav: string;
}

const App: React.FC = () => {
  const styles = useMemo(() => useStyles(theme), []);

  const [state, setState] = useState<RobotState>({
    tcpOffset: { name: 'Tool_flange', x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0 },
    payload: 0,
    cog: { x: 0, y: 0, z: 0 },
    position: { x: -144.0, y: -435.6, z: 202.0 },
    orientation: { rx: -0.07, ry: 178.55, rz: 2.23 },
    joints: { base: -91.71, shoulder: -98.96, elbow: -126.22, wrist1: -46.29, wrist2: 91.39, wrist3: -1.78 },
    relativeToName: 'Base',
    robotStateLabel: 'Off',
    speed: 100,
    preview: false,
    activeNav: '3D',
  });

  const updateState = <K extends keyof RobotState>(key: K, value: RobotState[K]) => {
    setState((prev) => ({ ...prev, [key]: value }));
  };

  const renderMainContent = () => {
    switch (state.activeNav) {
      // case 'Application':
      //   return <ApplicationPanel />;
      case 'Operator':
        return <OperatorPanel />;
      default:
        return (
          <div style={styles.contentRow}>
            <TcpPanel />
            <RobotScene />
            {/* <JointPanel
              preview={state.preview}
              onPreviewChange={(val: boolean) => updateState('preview', val)}
            /> */}
          </div>
        );
    }
  };

  return (
    <Provider>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <div style={styles.root}>
          <TopBar programName="Default program" />
          <div style={styles.middle}>
            <LeftSidebar
              activeNav={state.activeNav}
              onNavChange={(val: string) => updateState('activeNav', val)}
            />
            <div style={styles.mainContent}>
              {renderMainContent()}
            </div>
            <RightSidebar />
          </div>
          <BottomBar />
        </div>
      </ThemeProvider>
    </Provider>
  );
};

export default App;