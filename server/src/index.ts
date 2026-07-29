import express from 'express';
import http from 'http';
import { Server as SocketServer } from 'socket.io';
import cors from 'cors';
import path from 'path';
import { RoomManager } from './rooms/RoomManager';

const app = express();
const server = http.createServer(app);
const io = new SocketServer(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
});

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;
const roomManager = new RoomManager(io);

app.get('/api/rooms', (_req, res) => {
  res.json(roomManager.getAvailableRooms());
});

app.get('/api/room/:roomId', (req, res) => {
  const state = roomManager.getRoomState(req.params.roomId);
  if (!state) return res.status(404).json({ error: '房间不存在' });
  res.json(state);
});

const clientDistPath = path.resolve(process.cwd(), '..', 'client', 'dist');
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(clientDistPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

io.on('connection', (socket) => {
  console.log(`Player connected: ${socket.id}`);
  let currentRoomId: string | null = null;
  let currentPlayerId: string | null = null;

  socket.on('create_room', (data: { playerName: string }) => {
    const { roomId, player } = roomManager.createRoom(data.playerName, socket);
    currentRoomId = roomId;
    currentPlayerId = player.id;
    socket.emit('room_created', { roomId, player });
  });

  socket.on('join_room', (data: { roomId: string; playerName: string }) => {
    const result = roomManager.joinRoom(data.roomId, data.playerName, socket);
    if ('error' in result) {
      socket.emit('error', result.error);
      return;
    }
    currentRoomId = data.roomId;
    currentPlayerId = result.player.id;
    const state = roomManager.getRoomState(data.roomId);
    socket.emit('room_joined', { roomId: data.roomId, player: result.player, state });
  });

  socket.on('start_game', (data: { roomId: string }) => {
    if (!currentPlayerId) return;
    const result = roomManager.startGame(data.roomId, currentPlayerId);
    if ('error' in result) {
      socket.emit('error', result.error);
    }
  });

  socket.on('game_action', (data: { roomId: string; action: string; payload: any }) => {
    if (!currentPlayerId) return;
    const result = roomManager.handleAction(
      data.roomId,
      currentPlayerId,
      data.action,
      data.payload
    );
    if (result?.error) {
      socket.emit('error', result.error);
    }
  });

  socket.on('disconnect', () => {
    console.log(`Player disconnected: ${socket.id}`);
    if (currentRoomId && currentPlayerId) {
      roomManager.leaveRoom(currentRoomId, currentPlayerId);
    }
  });
});

server.listen(PORT, () => {
  console.log(`大富翁经济模拟 - 服务端运行在 port ${PORT}`);
});