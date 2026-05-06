import React, { useState } from 'react';
import { useAtom } from 'jotai';
import { robotEndpointAtom } from '../state/ui';
import { dataConnectedAtom } from '../state/message';
import { connect, disconnect } from '@kuyoonjo/tauri-plugin-tcp';

const CONNECTION_ID = 'data';

const ConnectionPanel: React.FC = () => {
  const [endpoint, setEndpoint]           = useAtom(robotEndpointAtom);
  const [dataConnected, setDataConnected] = useAtom(dataConnectedAtom);
  const [input, setInput]                 = useState(endpoint);
  const [error, setError]                 = useState('');

  const [ip, port] = input.split(':');

  const handleConnect = async () => {
    setError('');
    try {
      if (dataConnected) {
        await disconnect(CONNECTION_ID);
        setDataConnected(false);
        return;
      }
      setEndpoint(input);
      await connect(CONNECTION_ID, input);
      setDataConnected(true);
    } catch (e) {
      setError('연결 실패: IP/Port를 확인해주세요.');
      setDataConnected(false);
    }
  };

  const inputStyle = (disabled: boolean): React.CSSProperties => ({
    height: 36, border: '1.5px solid #e0e0e0', borderRadius: 8,
    padding: '0 12px', fontSize: 13, color: '#212121',
    backgroundColor: disabled ? '#f5f5f5' : '#fafafa',
    outline: 'none', fontFamily: '"Roboto Mono", monospace',
    width: '100%', boxSizing: 'border-box',
  });

  return (
    <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <span style={{ fontSize: 20, fontWeight: 700, color: '#212121' }}>Connection</span>

      {/* IP 입력 — 숫자와 . 만 허용 */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 11, color: '#9e9e9e' }}>IP</span>
        <input
          value={ip ?? ''}
          onChange={e => {
            const val = e.target.value.replace(/[^0-9.]/g, '');
            setInput(`${val}:${port ?? '30002'}`);
          }}
          placeholder="192.168.1.100"
          disabled={dataConnected}
          style={inputStyle(dataConnected)}
          onFocus={e => { e.target.style.borderColor = '#1976d2'; }}
          onBlur={e  => { e.target.style.borderColor = '#e0e0e0'; }}
        />
      </div>

      {/* Port 입력 — 숫자만 허용 */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 11, color: '#9e9e9e' }}>Port</span>
        <input
          value={port ?? '30002'}
          onChange={e => {
            const val = e.target.value.replace(/[^0-9]/g, '');
            setInput(`${ip ?? '192.168.1.100'}:${val}`);
          }}
          placeholder="30002"
          disabled={dataConnected}
          style={inputStyle(dataConnected)}
          onFocus={e => { e.target.style.borderColor = '#1976d2'; }}
          onBlur={e  => { e.target.style.borderColor = '#e0e0e0'; }}
        />
      </div>

      {/* 연결 상태 표시 */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '8px 12px', borderRadius: 8,
        backgroundColor: dataConnected ? '#e8f5e9' : '#fafafa',
        border: `1px solid ${dataConnected ? '#a5d6a7' : '#e0e0e0'}`,
      }}>
        <div style={{
          width: 8, height: 8, borderRadius: '50%',
          backgroundColor: dataConnected ? '#43a047' : '#bdbdbd',
        }} />
        <span style={{ fontSize: 12, color: dataConnected ? '#2e7d32' : '#9e9e9e' }}>
          {dataConnected ? `연결됨 — ${endpoint}` : '연결 안 됨'}
        </span>
      </div>

      {/* 오류 메시지 */}
      {error && (
        <span style={{ fontSize: 11, color: '#c62828' }}>{error}</span>
      )}

      {/* 연결 / 해제 버튼 */}
      <button
        onClick={handleConnect}
        style={{
          height: 38, borderRadius: 8, border: 'none',
          backgroundColor: dataConnected ? '#ffebee' : '#1976d2',
          color: dataConnected ? '#c62828' : '#ffffff',
          fontSize: 13, fontWeight: 600, cursor: 'pointer',
          transition: 'all 0.15s',
        }}
      >
        {dataConnected ? '연결 해제' : '연결'}
      </button>
    </div>
  );
};

export default ConnectionPanel;