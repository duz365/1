import { useState } from 'react';
import { useGameStore, getMe } from '../hooks/useGame';

export default function AssetDashboard() {
  const me = getMe();
  const stocks = useGameStore((s) => s.stocks);
  const funds = useGameStore((s) => s.funds);
  const bonds = useGameStore((s) => s.bonds);
  const [expanded, setExpanded] = useState(false);

  if (!me) return null;

  let stockValue = 0;
  for (const [sym, qty] of Object.entries(me.stocks)) {
    const s = stocks.find((st) => st.symbol === sym);
    if (s) stockValue += s.currentPrice * qty;
  }
  let fundValue = 0;
  for (const [sym, qty] of Object.entries(me.funds)) {
    const f = funds.find((ft) => ft.symbol === sym);
    if (f) fundValue += f.currentPrice * qty;
  }
  let bondValue = 0;
  for (const b of me.bonds) {
    const bi = bonds.find((bt) => bt.id === b.bondId);
    if (bi) bondValue += bi.currentPrice;
  }

  const totalAssets = me.money + me.bankDeposits + stockValue + fundValue + bondValue - me.bankLoans;

  return (
    <div className="border-b border-gray-700">
      <div className="p-3 cursor-pointer select-none flex justify-between items-center" onClick={() => setExpanded(!expanded)}>
        <span className="text-xs text-gray-400 font-bold">💰 资产概览</span>
        <span className="text-xs text-gray-500">{expanded ? '收起' : '展开'}</span>
      </div>
      {expanded && (
        <div className="px-3 pb-3 text-xs space-y-1">
          {[
            ['现金', me.money, 'text-green-400'],
            ['存款', me.bankDeposits, 'text-blue-400'],
            ['股票', stockValue, 'text-yellow-400'],
            ['基金', fundValue, 'text-purple-400'],
            ['债券', bondValue, 'text-orange-400'],
            ['贷款', -me.bankLoans, 'text-red-400'],
            ['净资产', me.netWorth, 'text-white font-bold'],
          ].map(([label, value, cls]) => (
            <div key={label} className="flex justify-between">
              <span className="text-gray-400">{label}</span>
              <span className={cls as string}>${(value as number).toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}