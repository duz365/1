export interface Player {
  id: string;
  name: string;
  color: string;
  position: number;
  money: number;
  properties: number[];
  houses: Record<number, number>;
  stocks: Record<string, number>;
  funds: Record<string, number>;
  bonds: BondHolding[];
  bankDeposits: number;
  bankLoans: number;
  inJail: boolean;
  jailTurns: number;
  bankrupt: boolean;
  netWorth: number;
  lastAction: string;
}

export interface BondHolding {
  bondId: string;
  faceValue: number;
  couponRate: number;
  maturityTurns: number;
  purchasePrice: number;
}

export interface BoardSpace {
  id: number;
  name: string;
  nameCN: string;
  type: string;
  price?: number;
  rent?: number[];
  houseCost?: number;
  color?: string;
  mortgage?: number;
  taxAmount?: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Stock {
  symbol: string;
  name: string;
  nameCN: string;
  sector: string;
  basePrice: number;
  currentPrice: number;
  volatility: number;
  priceHistory: number[];
  change: number;
  changePercent: number;
  totalShares: number;
  availableShares: number;
}

export interface Fund {
  symbol: string;
  name: string;
  nameCN: string;
  type: string;
  holdings: Record<string, number>;
  currentPrice: number;
  basePrice: number;
  priceHistory: number[];
  change: number;
  changePercent: number;
}

export interface BondIssue {
  id: string;
  name: string;
  issuer: string;
  faceValue: number;
  couponRate: number;
  maturityTurns: number;
  currentPrice: number;
  available: number;
}

export interface NewsEvent {
  id: string;
  title: string;
  description: string;
  impact: Record<string, any>;
  duration: number;
}

export interface GameState {
  roomId: string;
  phase: string;
  players: Player[];
  currentPlayerIndex: number;
  board: BoardSpace[];
  stocks: Stock[];
  funds: Fund[];
  bondIssues: BondIssue[];
  activeNews: NewsEvent[];
  turnNumber: number;
  dice: [number, number];
  economyIndex: number;
  inflation: number;
  interestRate: number;
  roundCount: number;
  winner: string | null;
  startedAt: number;
}