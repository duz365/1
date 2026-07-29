import { useState, useRef, useEffect } from 'react';
import { useGameStore } from '../hooks/useGame';

export default function ChatBox() {
  const messages = useGameStore((s) => s.messages);
  const roomId = useGameStore((s) => s.roomId);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const socket = (window as any).__socket;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const send = () => {
    if (!input.trim()) return;
    socket?.emit('game_action', { roomId, action: 'send_chat', payload: { message: input.trim() } });
    setInput('');
  };

  const chatMessages = messages.filter((m) => m.playerId !== '').slice(-15);

  return (
    <div className="h-full flex flex-col p-2">
      <div className="text-xs text-gray-400 font-bold mb-1">聊天</div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto text-xs space-y-0.5">
        {chatMessages.map((m, i) => (
          <div key={i} className="flex gap-1">
            <span className="text-gray-500 shrink-0">[{m.playerName}]</span>
            <span className="text-gray-300 break-all">{m.message}</span>
          </div>
        ))}
        {chatMessages.length === 0 && (
          <div className="text-gray-600 text-center mt-4">暂无消息</div>
        )}
      </div>
      <div className="flex gap-1 mt-1">
        <input className="flex-1 px-2 py-1 rounded bg-gray-700 text-white text-xs border border-gray-600 outline-none"
          value={input} onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') send(); }}
          placeholder="输入消息..." maxLength={100} />
        <button className="px-3 py-1 bg-blue-600 hover:bg-blue-500 rounded text-xs"
          onClick={send}>发送</button>
      </div>
    </div>
  );
}