import { useRef, useEffect, useCallback } from 'react';
import { useGameStore } from '../hooks/useGame';
import { BoardSpace } from '../types/game';

const CANVAS_SIZE = 800;
const SCALE = 0.85;

const COLOR_MAP: Record<string, string> = {
  brown: '#8B4513', light_blue: '#87CEEB', pink: '#FF69B4',
  orange: '#FFA500', red: '#FF0000', yellow: '#FFD700',
  green: '#008000', dark_blue: '#0000FF',
};

const SPACE_LABELS: Record<string, string> = {
  go: '起点', jail: '监狱', free_parking: '免费停车', go_to_jail: '→监狱',
  chance: '?', fate: '!', tax: '税', stock_exchange: '股票', fund_market: '基金',
  bond_market: '债券', bank: '银行', central_bank: '央行',
  real_estate_market: '房产', commodity_market: '商品', ipo_market: 'IPO',
  news_event: '新闻', property: '', railroad: '铁路', utility: '公共',
};

export default function GameBoard() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameState = useGameStore((s) => s.gameState);
  const playerId = useGameStore((s) => s.playerId);
  const setNotification = useGameStore((s) => s.setNotification);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !gameState) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = CANVAS_SIZE * SCALE;
    canvas.width = size;
    canvas.height = size;
    ctx.clearRect(0, 0, size, size);

    const board = gameState.board;
    const players = gameState.players;

    board.forEach((space) => {
      const sx = space.x * SCALE;
      const sy = space.y * SCALE;
      const sw = space.width * SCALE;
      const sh = space.height * SCALE;

      ctx.fillStyle = '#1a2332';
      ctx.fillRect(sx, sy, sw, sh);
      ctx.strokeStyle = '#334';
      ctx.lineWidth = 0.5;
      ctx.strokeRect(sx, sy, sw, sh);

      if (space.type === 'property' && space.color) {
        const color = COLOR_MAP[space.color] || '#888';
        ctx.fillStyle = color;
        const bandH = Math.min(8, sh * 0.2);
        ctx.fillRect(sx, sy, bandH < sw ? sw : bandH, bandH < sw ? bandH : sh);
      }

      ctx.fillStyle = '#fff';
      ctx.font = '7px sans-serif';
      ctx.textAlign = 'center';
      const cx = sx + sw / 2;
      const cy = sy + sh / 2;

      const label = SPACE_LABELS[space.type] || space.nameCN || space.type;
      if (space.type === 'property') {
        ctx.fillStyle = '#ccc';
        ctx.font = '6px sans-serif';
        ctx.fillText(space.nameCN, cx, cy - 6);
        if (space.price) {
          ctx.fillStyle = '#8f8';
          ctx.font = '5px sans-serif';
          ctx.fillText('$' + space.price, cx, cy + 8);
        }
      } else {
        ctx.fillText(label, cx, cy);
      }
    });

    players.forEach((player) => {
      if (player.bankrupt) return;
      const space = board[player.position];
      const sx = space.x * SCALE;
      const sy = space.y * SCALE;
      const sw = space.width * SCALE;
      const sh = space.height * SCALE;

      const countOnSpace = players.filter((p) => !p.bankrupt && p.position === player.position).indexOf(player);
      const offsetX = (countOnSpace % 3) * 8 - 8;
      const offsetY = Math.floor(countOnSpace / 3) * 8 - 4;

      const px = sx + sw / 2 + offsetX;
      const py = sy + sh / 2 + offsetY;

      ctx.fillStyle = player.color;
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = player.id === playerId ? '#fff' : '#000';
      ctx.lineWidth = player.id === playerId ? 2 : 1;
      ctx.stroke();

      ctx.fillStyle = '#fff';
      ctx.font = '6px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(player.name.charAt(0), px, py - 10);
    });

    board.forEach((space) => {
      const owner = players.find((p) => p.properties.includes(space.id));
      if (owner) {
        const sx = space.x * SCALE;
        const sy = space.y * SCALE;
        const houses = owner.houses[space.id] || 0;

        ctx.fillStyle = owner.color;
        ctx.fillRect(sx + 2, sy + space.height * SCALE - 10, 10, 4);

        for (let i = 0; i < Math.min(houses, 4); i++) {
          ctx.fillStyle = '#0a0';
          ctx.fillRect(sx + 14 + i * 7, sy + 4, 5, 5);
        }
        if (houses === 5) {
          ctx.fillStyle = '#f00';
          ctx.fillRect(sx + 14, sy + 4, 5, 8);
        }
      }
    });
  }, [gameState, playerId]);

  useEffect(() => {
    draw();
  }, [draw]);

  const handleClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || !gameState) return;
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (canvas.width / rect.width);
    const my = (e.clientY - rect.top) * (canvas.height / rect.height);

    for (const space of gameState.board) {
      const sx = space.x * SCALE;
      const sy = space.y * SCALE;
      const sw = space.width * SCALE;
      const sh = space.height * SCALE;
      if (mx >= sx && mx <= sx + sw && my >= sy && my <= sy + sh) {
        const typeLabels: Record<string, string> = {
          stock_exchange: '📈 股票交易所', fund_market: '📊 基金市场',
          bond_market: '📜 债券市场', central_bank: '🏦 中央银行',
          real_estate_market: '🏠 房产市场', commodity_market: '🛢️ 大宗商品',
          ipo_market: '🚀 IPO市场', news_event: '📰 财经新闻',
          property: space.nameCN, railroad: space.nameCN, utility: space.nameCN,
          tax: '💸 税务', chance: '❓ 机会', fate: '⚠️ 命运',
          go: '起点', jail: '监狱', free_parking: '免费停车', go_to_jail: '进监狱',
        };
        const tip = typeLabels[space.type] || space.nameCN;
        setNotification(`${tip} (格#${space.id})`);
        break;
      }
    }
  }, [gameState, setNotification]);

  return (
    <canvas ref={canvasRef} className="board-canvas rounded-lg shadow-2xl cursor-pointer"
      onClick={handleClick} style={{ maxWidth: '100%', maxHeight: '100%' }}
    />
  );
}