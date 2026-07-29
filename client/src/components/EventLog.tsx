import { useRef, useEffect } from 'react';
import { useGameStore, getMe } from '../hooks/useGame';

export default function EventLog() {
  const gameState = useGameStore((s) => s.gameState);
  const messages = useGameStore((s) => s.messages);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const me = getMe();
  const players = gameState?.players || [];

  const recentEvents = messages.slice(-20);

  return (
    <div className="h-full flex flex-col p-2">
      <div className="text-xs text-gray-400 font-bold mb-1">事件日志</div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto text-xs space-y-0.5">
        {recentEvents.map((m, i) => (
          <div key={i} className="text-gray-300">
            <span className="text-gray-500">{new Date(m.time).toLocaleTimeString()}</span>
            {' '}
            <span className="text-gray-400">[{m.playerName}]</span>
            {' '}
            <span>{m.message}</span>
          </div>
        ))}
        {recentEvents.length === 0 && (
          <div className="text-gray-600 text-center mt-4">暂无事件</div>
        )}
      </div>
      <div className="text-xs text-gray-500 mt-1">
        玩家行动记录显示在此处
      </div>
    </div>
  );
}