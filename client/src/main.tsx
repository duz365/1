import React from 'react';
import ReactDOM from 'react-dom/client';
import { io } from 'socket.io-client';
import App from './App';
import './index.css';

const socketUrl = import.meta.env.DEV ? 'http://localhost:3001' : '';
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