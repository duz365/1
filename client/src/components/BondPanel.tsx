import { useState } from 'react';
import { useGameStore, getMe } from '../hooks/useGame';

export default function BondPanel() {
  const bonds = useGameStore((s) => s.bonds);
  const roomId = useGameStore((s) => s.roomId);
  const me = getMe();
  const [expanded, setExpanded] = useState(false);
  const [tradeId, setTradeId] = useState('');
  const [tradeQty, setTradeQty] = useState(1);
  const [tradeAction, setTradeAction] = useState<'buy' | 'sell'>('buy');
  const socket = (window as any).__socket;

  const handleTrade = () => {
    if (!tradeId) return;
    socket?.emit('game_action', { roomId, action: 'trade_bond', payload: { bondId: tradeId, quantity: tradeQty, action: tradeAction } });
  };

  return (
    <div className="border-b border-gray-700">
      <div className="p-3 cursor-pointer select-none flex justify-between items-center" onClick={() => setExpanded(!expanded)}>
        <span className="text-xs text-gray-400 font-bold">📜 债券市场</span>
        <span className="text-xs text-gray-500">{expanded ? '收起' : '展开'}</span>
      </div>
      {expanded && (
        <div className="px-3 pb-3">
          <div className="max-h-36 overflow-y-auto space-y-1 mb-3">
            {bonds.map((b) => (
              <div key={b.id}
                className={`flex items-center gap-2 p-1.5 rounded text-xs cursor-pointer transition ${tradeId === b.id ? 'bg-blue-900/50 ring-1 ring-blue-500' : 'hover:bg-gray-700/50'}`}
                onClick={() => { setTradeId(b.id); setTradeQty(1); }}
              >
                <span className="font-mono font-bold w-16 shrink-0 truncate">{b.id}</span>
                <span className="truncate flex-1">{b.name}</span>
                <span className="font-mono shrink-0">${b.currentPrice.toFixed(0)}</span>
                <span className="text-xs text-gray-400 shrink-0">{b.couponRate}%</span>
                <span className="text-xs text-gray-500 shrink-0">余{b.available}</span>
              </div>
            ))}
          </div>
          {tradeId && (
            <div className="bg-gray-700/50 rounded p-2">
              <div className="flex gap-1 mb-2">
                <button className={`px-2 py-1 rounded text-xs ${tradeAction === 'buy' ? 'bg-green-600' : 'bg-gray-600'}`}
                  onClick={() => setTradeAction('buy')}>买入</button>
                <button className={`px-2 py-1 rounded text-xs ${tradeAction === 'sell' ? 'bg-red-600' : 'bg-gray-600'}`}
                  onClick={() => setTradeAction('sell')}>卖出</button>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono">{tradeId}</span>
                <input type="number" className="w-20 px-2 py-1 rounded bg-gray-600 text-white text-xs" min={1}
                  value={tradeQty} onChange={(e) => setTradeQty(parseInt(e.target.value) || 1)} />
                <button className="px-3 py-1 bg-blue-600 hover:bg-blue-500 rounded text-xs font-bold"
                  onClick={handleTrade}>确认</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}