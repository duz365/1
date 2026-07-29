import { useGameStore, getMe } from '../hooks/useGame';
import { Player } from '../types/game';

export default function PlayerPanel() {
  const gameState = useGameStore((s) => s.gameState);
  if (!gameState) return null;

  const me = getMe();
  const isMyTurn = gameState.currentPlayerIndex === gameState.players.indexOf(me as Player);

  return (
    <div className="p-3 border-b border-gray-700">
      <div className="text-xs text-gray-400 mb-2 font-bold">玩家列表</div>
      <div className="space-y-1">
        {gameState.players.map((p, i) => (
          <div key={p.id} className={`flex items-center gap-2 p-1.5 rounded text-xs ${p.bankrupt ? 'opacity-40' : ''} ${i === gameState.currentPlayerIndex ? 'bg-blue-900/40 ring-1 ring-blue-500' : ''}`}>
            <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: p.color }} />
            <span className="truncate flex-1 font-medium">{p.name}</span>
            <span className="text-green-400 font-mono shrink-0">${p.money.toLocaleString()}</span>
            {p.bankrupt && <span className="text-red-400 text-xs">破产</span>}
          </div>
        ))}
      </div>
      {me && (
        <div className="mt-2 text-xs text-gray-500">
          {isMyTurn ? (
            <span className="text-yellow-400 animate-pulse">轮到你行动</span>
          ) : (
            <span>等待其他玩家...</span>
          )}
        </div>
      )}
    </div>
  );
}