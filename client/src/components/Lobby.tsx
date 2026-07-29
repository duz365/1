import { useState } from 'react';

export default function Lobby() {
  const [name, setName] = useState('玩家');
  const [roomId, setRoomId] = useState('');
  const [showJoin, setShowJoin] = useState(false);

  const socket = (window as any).__socket;

  return (
    <div className="h-screen w-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900">
      <div className="text-center">
        <h1 className="text-5xl font-bold mb-2 text-yellow-400 drop-shadow-lg">大富翁</h1>
        <p className="text-xl text-gray-300 mb-8">经济模拟 · 多人联机</p>

        <div className="bg-gray-800/70 rounded-xl p-8 w-96 backdrop-blur-sm">
          <input
            className="w-full px-4 py-3 mb-4 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-blue-500 outline-none"
            placeholder="你的昵称" value={name} onChange={(e) => setName(e.target.value)} maxLength={10}
          />

          {!showJoin ? (
            <div className="space-y-3">
              <button className="w-full py-3 bg-green-600 hover:bg-green-500 rounded-lg font-bold text-lg transition"
                onClick={() => socket?.emit('create_room', { playerName: name || '玩家' })}>
                创建房间
              </button>
              <button className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-lg font-bold text-lg transition"
                onClick={() => setShowJoin(true)}>
                加入房间
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <input className="w-full px-4 py-3 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-blue-500 outline-none uppercase"
                placeholder="房间号 (如 ABC123)" value={roomId}
                onChange={(e) => setRoomId(e.target.value.toUpperCase())} maxLength={6}
              />
              <button className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-lg font-bold text-lg transition"
                onClick={() => { if (roomId) socket?.emit('join_room', { roomId, playerName: name || '玩家' }); }}>
                加入
              </button>
              <button className="w-full py-2 bg-gray-600 hover:bg-gray-500 rounded-lg transition"
                onClick={() => setShowJoin(false)}>
                返回
              </button>
            </div>
          )}
        </div>

        <p className="mt-6 text-gray-500 text-sm">支持 2-6 人同时游戏</p>
      </div>
    </div>
  );
}