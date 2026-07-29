import { create } from 'zustand';
import { GameState, Player, Stock, Fund, BondIssue, NewsEvent } from '../types/game';

interface GameStore {
  view: 'menu' | 'lobby' | 'room' | 'game' | 'gameover';
  playerId: string;
  playerName: string;
  roomId: string;
  gameState: GameState | null;
  stocks: Stock[];
  funds: Fund[];
  bonds: BondIssue[];
  economyIndex: number;
  inflation: number;
  interestRate: number;
  messages: { playerId: string; playerName: string; message: string; time: number }[];
  error: string | null;
  notification: string | null;

  setView: (view: GameStore['view']) => void;
  setPlayerInfo: (id: string, name: string) => void;
  setRoomId: (id: string) => void;
  setGameState: (state: GameState | null) => void;
  setEconomy: (data: { stocks: Stock[]; funds: Fund[]; bonds: BondIssue[]; economyIndex: number; inflation: number; interestRate: number }) => void;
  addMessage: (msg: { playerId: string; playerName: string; message: string }) => void;
  setError: (error: string | null) => void;
  setNotification: (msg: string | null) => void;
}

export const useGameStore = create<GameStore>((set) => ({
  view: 'menu',
  playerId: '',
  playerName: '',
  roomId: '',
  gameState: null,
  stocks: [],
  funds: [],
  bonds: [],
  economyIndex: 100,
  inflation: 2,
  interestRate: 3,
  messages: [],
  error: null,
  notification: null,

  setView: (view) => set({ view }),
  setPlayerInfo: (id, name) => set({ playerId: id, playerName: name }),
  setRoomId: (id) => set({ roomId: id }),
  setGameState: (state) => {
    if (state) {
      set({
        gameState: state,
        stocks: state.stocks,
        funds: state.funds,
        bonds: state.bondIssues,
        economyIndex: state.economyIndex,
        inflation: state.inflation,
        interestRate: state.interestRate,
      });
    } else {
      set({ gameState: null });
    }
  },
  setEconomy: (data) => set({
    stocks: data.stocks,
    funds: data.funds,
    bonds: data.bonds,
    economyIndex: data.economyIndex,
    inflation: data.inflation,
    interestRate: data.interestRate,
  }),
  addMessage: (msg) => set((s) => ({
    messages: [...s.messages.slice(-49), { ...msg, time: Date.now() }],
  })),
  setError: (error) => set({ error }),
  setNotification: (msg) => {
    set({ notification: msg });
    if (msg) setTimeout(() => set({ notification: null }), 3000);
  },
}));

export function getMe(): Player | null {
  const { gameState, playerId } = useGameStore.getState();
  if (!gameState) return null;
  return gameState.players.find((p) => p.id === playerId) || null;
}