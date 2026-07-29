import { useEffect } from 'react';
import { useGameStore } from './hooks/useGame';
import { useSocket } from './hooks/useSocket';
import { GameState, Player, NewsEvent } from './types/game';
import Lobby from './components/Lobby';
import GameBoard from './components/GameBoard';
import PlayerPanel from './components/PlayerPanel';
import StockPanel from './components/StockPanel';
import FundPanel from './components/FundPanel';
import BondPanel from './components/BondPanel';
import BankPanel from './components/BankPanel';
import AssetDashboard from './components/AssetDashboard';
import DiceRoller from './components/DiceRoller';
import EventLog from './components/EventLog';
import ChatBox from './components/ChatBox';
import GameOverPanel from './components/GameOverPanel';
import TopBar from './components/TopBar';

export default function App() {
  const { on, emit } = useSocket();
  const view = useGameStore((s) => s.view);
  const setView = useGameStore((s) => s.setView);
  const setPlayerInfo = useGameStore((s) => s.setPlayerInfo);
  const setRoomId = useGameStore((s) => s.setRoomId);
  const setGameState = useGameStore((s) => s.setGameState);
  const setEconomy = useGameStore((s) => s.setEconomy);
  const addMessage = useGameStore((s) => s.addMessage);
  const setError = useGameStore((s) => s.setError);
  const setNotification = useGameStore((s) => s.setNotification);

  useEffect(() => {
    const unsubs: (() => void)[] = [];

    unsubs.push(on('room_created', (data: { roomId: string; player: Player }) => {
      setPlayerInfo(data.player.id, data.player.name);
      setRoomId(data.roomId);
      setView('room');
    }));

    unsubs.push(on('room_joined', (data: { roomId: string; player: Player; state: GameState }) => {
      setPlayerInfo(data.player.id, data.player.name);
      setRoomId(data.roomId);
      setGameState(data.state);
      setView('room');
    }));

    unsubs.push(on('player_joined', (player: Player) => {
      addMessage({ playerId: '', playerName: '系统', message: `${player.name} 加入房间` });
    }));

    unsubs.push(on('player_left', (playerId: string) => {
      addMessage({ playerId: '', playerName: '系统', message: '玩家离开房间' });
    }));

    unsubs.push(on('game_started', (state: GameState) => {
      setGameState(state);
      setView('game');
      setNotification('游戏开始！');
    }));

    unsubs.push(on('game_state', (state: GameState) => {
      setGameState(state);
      if (state.phase === 'finished') {
        setView('gameover');
      }
    }));

    unsubs.push(on('economy_update', setEconomy));

    unsubs.push(on('news_event', (event: NewsEvent) => {
      addMessage({ playerId: '', playerName: '财经新闻', message: `${event.title}: ${event.description}` });
      setNotification(`📰 ${event.title}`);
    }));

    unsubs.push(on('chat_message', addMessage));

    unsubs.push(on('dice_rolled', (data: { playerId: string; dice: [number, number]; newPosition: number }) => {
    }));

    unsubs.push(on('turn_change', (data: { currentPlayerIndex: number; turnNumber: number }) => {
    }));

    unsubs.push(on('player_update', () => {}));

    unsubs.push(on('player_bankrupt', (playerId: string) => {}));

    unsubs.push(on('game_over', (data: { winner: Player; rankings: Player[] }) => {
      setView('gameover');
      setNotification('游戏结束！');
    }));

    unsubs.push(on('error', (message: string) => {
      setError(message);
      setTimeout(() => setError(null), 4000);
    }));

    return () => unsubs.forEach((u) => u());
  }, []);

  if (view === 'menu') {
    return <Lobby />;
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-gray-900 text-white overflow-hidden">
      <TopBar />
      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 flex items-center justify-center p-2">
          {view === 'game' || view === 'room' ? <GameBoard /> : null}
        </div>
        <div className="w-[380px] bg-gray-800 border-l border-gray-700 flex flex-col overflow-hidden side-panel">
          {view === 'room' ? (
            <div className="p-4 text-center text-gray-400 mt-20">
              等待房主开始游戏...
            </div>
          ) : null}
          {view === 'game' ? (
            <div className="flex-1 flex flex-col overflow-hidden">
              <DiceRoller />
              <PlayerPanel />
              <div className="flex-1 overflow-y-auto">
                <StockPanel />
                <FundPanel />
                <BondPanel />
                <BankPanel />
                <AssetDashboard />
              </div>
            </div>
          ) : null}
        </div>
      </div>
      <div className="h-36 bg-gray-800 border-t border-gray-700 flex">
        <div className="flex-1">
          <EventLog />
        </div>
        <div className="w-[380px] border-l border-gray-700">
          <ChatBox />
        </div>
      </div>
      {view === 'gameover' ? <GameOverPanel /> : null}
    </div>
  );
}