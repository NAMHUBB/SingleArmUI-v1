import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// 전역 텍스트 선택 비활성화
const style = document.createElement('style');
style.textContent = '* { user-select: none; -webkit-user-select: none; }';
document.head.appendChild(style);

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);