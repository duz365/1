import { useState } from 'react';
import { useGameStore, getMe } from '../hooks/useGame';

export default function DiceRoller() {
  const gameState = useGameStore((s) => s.gameState);
  const roomId = useGameStore((s) => s.roomId);
  const me = getMe();
  const [rolling, setRolling] = useState(false);

  if (!gameState || !me) return null;

  const currentPlayer = gameState.players[gameState.currentPlayerIndex];
  const isMyTurn = currentPlayer?.id === me?.id;
  const currentSpace = gameState.board[me.position];
  const socket = (window as any).__socket;

  const handleRoll = () => {
    if (!isMyTurn) return;
    setRolling(true);
    socket?.emit('game_action', { roomId, action: 'roll_dice', payload: {} });
    setTimeout(() => setRolling(false), 500);
  };

  const handleBuy = () => {
    if (currentSpace?.price) {
      socket?.emit('game_action', { roomId, action: 'buy_property', payload: { spaceId: currentSpace.id } });
    }
  };

  const handleEndTurn = () => {
    socket?.emit('game_action', { roomId, action: 'end_turn', payload: {} });
  };

  const handlePayJail = () => {
    socket?.emit('game_action', { roomId, action: 'pay_jail', payload: {} });
  };

  const canBuy = currentSpace && (currentSpace.type === 'property' || currentSpace.type === 'railroad' || currentSpace.type === 'utility')
    && currentSpace.price && !gameState.players.some(p => p.properties.includes(currentSpace.id));

  return (
    <div className="p-3 border-b border-gray-700">
      <div className="text-xs text-gray-400 mb-2 font-bold">操作</div>
      {me.lastAction && (
        <div className="text-xs text-yellow-300 mb-2 bg-gray-700/50 p-1.5 rounded">{me.lastAction}</div>
      )}
      <div className="flex gap-2 flex-wrap">
        {isMyTurn && !me.inJail && (
          <button onClick={handleRoll} disabled={rolling}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-bold transition disabled:opacity-50">
            {rolling ? '掷骰中...' : '掷骰子'}
          </button>
        )}
        {isMyTurn && me.inJail && (
          <>
            <button onClick={handleRoll} className="px-4 py-2 bg-orange-600 hover:bg-orange-500 rounded-lg text-sm font-bold transition">掷骰子(出狱)</button>
            <button onClick={handlePayJail} className="px-4 py-2 bg-red-600 hover:bg-red-500 rounded-lg text-sm transition">交$500出狱</button>
          </>
        )}
        {isMyTurn && canBuy && me.money >= (currentSpace.price || 0) && (
          <button onClick={handleBuy} className="px-4 py-2 bg-green-600 hover:bg-green-500 rounded-lg text-sm font-bold transition">
            购买 ${currentSpace.price?.toLocaleString()}
          </button>
        )}
        {isMyTurn && (
          <button onClick={handleEndTurn} className="px-4 py-2 bg-gray-600 hover:bg-gray-500 rounded-lg text-sm transition">结束回合</button>
        )}
      </div>
      {gameState.dice && (
        <div className="flex gap-3 mt-3 justify-center">
          {gameState.dice.map((d, i) => (
            <div key={i} className="w-10 h-10 bg-white text-black rounded-lg flex items-center justify-center text-xl font-bold shadow">{d}</div>
          ))}
        </div>
      )}
    </div>
  );
}