import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

(window as any).__socket = null;

const socketUrl = import.meta.env.DEV ? 'http://localhost:3001' : '';
const setupSocket = () => {
  import('socket.io-client').then(({ io }) => {
    const socket = io(socketUrl, { transports: ['websocket', 'polling'] });
    (window as any).__socket = socket;

    socket.on('connect', () => {
      console.log('[Socket] Connected:', socket.id);
    });

    ReactDOM.createRoot(document.getElementById('root')!).render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
  });
};

setupSocket();