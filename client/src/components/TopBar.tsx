import { useGameStore } from '../hooks/useGame';

export default function TopBar() {
  const gameState = useGameStore((s) => s.gameState);
  const economyIndex = useGameStore((s) => s.economyIndex);
  const inflation = useGameStore((s) => s.inflation);
  const interestRate = useGameStore((s) => s.interestRate);
  const notification = useGameStore((s) => s.notification);
  const playerId = useGameStore((s) => s.playerId);
  const roomId = useGameStore((s) => s.roomId);

  const me = gameState?.players.find((p) => p.id === playerId);
  const currentPlayer = gameState?.players[gameState.currentPlayerIndex];

  return (
    <div className="h-12 bg-gray-800 border-b border-gray-700 flex items-center px-4 shrink-0">
      <div className="flex items-center gap-4 text-sm">
        <span className="font-bold text-yellow-400">大富翁</span>
        <span className="text-gray-400">房间: <span className="text-white font-mono">{roomId}</span></span>
        {gameState && (
          <>
            <span className="text-gray-400">回合: <span className="text-white">{gameState.turnNumber}</span></span>
            <span className={`px-2 py-0.5 rounded text-xs ${economyIndex >= 100 ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}>
              经济指数: {economyIndex.toFixed(1)}
            </span>
            <span className="text-gray-400">
              通胀: <span className={inflation > 5 ? 'text-red-400' : 'text-green-400'}>{inflation.toFixed(1)}%</span>
            </span>
            <span className="text-gray-400">
              利率: <span className="text-blue-400">{interestRate.toFixed(2)}%</span>
            </span>
            {currentPlayer && (
              <span className="text-gray-400">
                当前: <span style={{ color: currentPlayer.color }}>{currentPlayer.name}</span>
              </span>
            )}
          </>
        )}
      </div>

      {me && (
        <div className="ml-auto flex items-center gap-3 text-sm">
          <span className="text-gray-400">
            <span style={{ color: me.color }}>{me.name}</span>
          </span>
          <span className="text-green-400 font-mono">${me.money.toLocaleString()}</span>
          <span className="text-gray-500">净资产: ${me.netWorth.toLocaleString()}</span>
        </div>
      )}

      {notification && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 z-50 toast-enter">
          <div className="bg-yellow-500 text-black px-6 py-2 rounded-lg font-bold text-sm shadow-lg">
            {notification}
          </div>
        </div>
      )}
    </div>
  );
}