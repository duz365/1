import { useState } from 'react';
import { useGameStore, getMe } from '../hooks/useGame';

export default function BankPanel() {
  const me = getMe();
  const roomId = useGameStore((s) => s.roomId);
  const interestRate = useGameStore((s) => s.interestRate);
  const [expanded, setExpanded] = useState(false);
  const [amount, setAmount] = useState(1000);
  const socket = (window as any).__socket;

  if (!me) return null;

  const actions = [
    { key: 'bank_deposit', label: '存款', cls: 'bg-green-600' },
    { key: 'bank_withdraw', label: '取款', cls: 'bg-yellow-600' },
    { key: 'bank_loan', label: '贷款', cls: 'bg-red-600' },
    { key: 'bank_repay', label: '还款', cls: 'bg-blue-600' },
  ];

  const handle = (action: string) => {
    socket?.emit('game_action', { roomId, action, payload: { amount } });
  };

  return (
    <div className="border-b border-gray-700">
      <div className="p-3 cursor-pointer select-none flex justify-between items-center" onClick={() => setExpanded(!expanded)}>
        <span className="text-xs text-gray-400 font-bold">🏦 银行</span>
        <span className="text-xs text-gray-500">{expanded ? '收起' : '展开'}</span>
      </div>
      {expanded && (
        <div className="px-3 pb-3">
          <div className="text-xs text-gray-400 mb-2">
            存款: <span className="text-green-400">${me.bankDeposits.toLocaleString()}</span>
            {" | "}贷款: <span className="text-red-400">${me.bankLoans.toLocaleString()}</span>
            {" | "}现金: <span className="text-white">${me.money.toLocaleString()}</span>
            {" | "}利率: <span className="text-blue-400">{interestRate}%</span>
          </div>
          <div className="flex items-center gap-2 mb-2">
            <input type="number" className="w-24 px-2 py-1 rounded bg-gray-600 text-white text-xs"
              value={amount} onChange={(e) => setAmount(parseInt(e.target.value) || 0)} min={1} />
            <span className="text-xs text-gray-500">金额</span>
          </div>
          <div className="flex gap-1 flex-wrap">
            {actions.map((a) => (
              <button key={a.key} onClick={() => handle(a.key)}
                className={`px-2 py-1 rounded text-xs text-white ${a.cls} hover:opacity-80 transition`}>
                {a.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}