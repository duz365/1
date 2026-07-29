import { useGameStore } from '../hooks/useGame';
import { Player } from '../types/game';

export default function GameOverPanel() {
  const gameState = useGameStore((s) => s.gameState);
  const setView = useGameStore((s) => s.setView);

  if (!gameState || gameState.phase !== 'finished') return null;

  const rankings = [...gameState.players]
    .sort((a, b) => b.netWorth - a.netWorth);

  return (
    <div className="absolute inset-0 bg-black/70 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-2xl p-8 w-[500px] max-h-[80vh] overflow-y-auto shadow-2xl">
        <h2 className="text-3xl font-bold text-yellow-400 text-center mb-6">游戏结束!</h2>

        {rankings[0] && !rankings[0].bankrupt && (
          <div className="text-center mb-6">
            <span className="text-2xl">冠军</span>
            <div className="text-xl font-bold mt-1" style={{ color: rankings[0].color }}>
              {rankings[0].name}
            </div>
            <div className="text-green-400 text-lg">
              净资产: ${rankings[0].netWorth.toLocaleString()}
            </div>
          </div>
        )}

        <div className="space-y-2 mb-6">
          {rankings.map((p, i) => (
            <div key={p.id}
              className={`flex items-center gap-3 p-3 rounded-lg ${p.bankrupt ? 'bg-red-900/30' : 'bg-gray-700/50'}`}>
              <span className="text-xl font-bold w-8 text-center">
                {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
              </span>
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: p.color }} />
              <span className="flex-1 font-bold">{p.name}</span>
              <span className="text-green-400 font-mono">${p.netWorth.toLocaleString()}</span>
              {p.bankrupt && <span className="text-red-400 text-sm">破产</span>}
            </div>
          ))}
        </div>

        <button
          className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-lg font-bold transition"
          onClick={() => {
            setView('menu');
            window.location.reload();
          }}>
          返回大厅
        </button>
      </div>
    </div>
  );
}