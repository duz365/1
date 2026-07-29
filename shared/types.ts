// ==================== 共享类型定义 ====================

// 棋盘格子类型
export type SpaceType =
  | 'property'
  | 'railroad'
  | 'utility'
  | 'tax'
  | 'chance'
  | 'fate'
  | 'go'
  | 'jail'
  | 'free_parking'
  | 'go_to_jail'
  | 'stock_exchange'
  | 'fund_market'
  | 'bond_market'
  | 'bank'
  | 'real_estate_market'
  | 'commodity_market'
  | 'ipo_market'
  | 'news_event'
  | 'central_bank'
  | 'forex_market';

// 地产颜色组
export type ColorGroup =
  | 'brown'
  | 'light_blue'
  | 'pink'
  | 'orange'
  | 'red'
  | 'yellow'
  | 'green'
  | 'dark_blue';

// 棋盘格子
export interface BoardSpace {
  id: number;
  name: string;
  nameCN: string;
  type: SpaceType;
  price?: number;           // 购买价格
  rent?: number[];          // 租金等级 [空地, 1栋, 2栋, 3栋, 4栋, 酒店]
  houseCost?: number;       // 建房成本
  color?: ColorGroup;
  mortgage?: number;        // 抵押价值
  taxAmount?: number;        // 税款
  x: number;                // Canvas坐标
  y: number;
  width: number;
  height: number;
}

// 玩家状态
export interface Player {
  id: string;
  name: string;
  color: string;
  position: number;         // 当前格子索引
  money: number;
  properties: number[];     // 拥有的格子ID
  houses: Record<number, number>; // 格子ID -> 房屋数量 (0-5, 5=酒店)
  stocks: Record<string, number>; // 股票代码 -> 持有数量
  funds: Record<string, number>;  // 基金代码 -> 持有份额
  bonds: BondHolding[];     // 持有的债券
  bankDeposits: number;     // 银行存款
  bankLoans: number;        // 银行贷款
  inJail: boolean;
  jailTurns: number;
  bankrupt: boolean;
  netWorth: number;         // 净资产
  lastAction: string;
}

// 债券
export interface BondHolding {
  bondId: string;
  faceValue: number;
  couponRate: number;
  maturityTurns: number;    // 剩余到期回合
  purchasePrice: number;
}

// 股票定义
export interface Stock {
  symbol: string;
  name: string;
  nameCN: string;
  sector: string;
  basePrice: number;
  currentPrice: number;
  volatility: number;       // 波动率
  priceHistory: number[];   // 历史价格
  change: number;           // 今日涨跌额
  changePercent: number;    // 今日涨跌幅
  totalShares: number;
  availableShares: number;
}

// 基金定义
export interface Fund {
  symbol: string;
  name: string;
  nameCN: string;
  type: 'index' | 'sector' | 'mixed' | 'bond_fund' | 'money_market';
  holdings: Record<string, number>; // 股票代码 -> 权重
  currentPrice: number;
  basePrice: number;
  priceHistory: number[];
  change: number;
  changePercent: number;
}

// 债券发行
export interface BondIssue {
  id: string;
  name: string;
  issuer: 'government' | 'corporate';
  faceValue: number;
  couponRate: number;
  maturityTurns: number;
  currentPrice: number;
  available: number;
}

// 新闻事件
export interface NewsEvent {
  id: string;
  title: string;
  description: string;
  impact: {
    stocks?: Record<string, number>;  // 股票影响 (%)
    funds?: Record<string, number>;
    bonds?: Record<string, number>;
    economy?: number;                  // 全局经济影响
    inflation?: number;
    interestRate?: number;
  };
  duration: number; // 持续回合数
}

// 交易订单
export interface TradeOrder {
  id: string;
  playerId: string;
  type: 'buy' | 'sell';
  assetType: 'stock' | 'fund' | 'bond';
  symbol: string;
  quantity: number;
  price: number;            // 限价 (0=市价)
  filled: number;
  status: 'open' | 'partial' | 'filled' | 'cancelled';
  timestamp: number;
}

// 交易记录
export interface Transaction {
  id: string;
  playerId: string;
  type: string;
  description: string;
  amount: number;
  timestamp: number;
}

// 游戏状态
export type GamePhase = 'waiting' | 'playing' | 'finished';

export interface GameState {
  roomId: string;
  phase: GamePhase;
  players: Player[];
  currentPlayerIndex: number;
  board: BoardSpace[];
  stocks: Stock[];
  funds: Fund[];
  bondIssues: BondIssue[];
  activeNews: NewsEvent[];
  turnNumber: number;
  dice: [number, number];
  economyIndex: number;     // 经济指数 (100=基准)
  inflation: number;        // 通胀率 (%)
  interestRate: number;     // 基准利率 (%)
  roundCount: number;
  winner: string | null;
  startedAt: number;
}

// Socket 事件定义
export interface ServerToClientEvents {
  room_created: (data: { roomId: string }) => void;
  room_joined: (data: { roomId: string; players: Player[] }) => void;
  player_joined: (player: Player) => void;
  player_left: (playerId: string) => void;
  game_started: (state: GameState) => void;
  game_state: (state: GameState) => void;
  dice_rolled: (data: { playerId: string; dice: [number, number]; newPosition: number }) => void;
  turn_change: (data: { currentPlayerIndex: number; turnNumber: number }) => void;
  player_update: (player: Player) => void;
  economy_update: (data: { stocks: Stock[]; funds: Fund[]; bonds: BondIssue[]; economyIndex: number; inflation: number; interestRate: number }) => void;
  news_event: (event: NewsEvent) => void;
  trade_executed: (trade: TradeOrder) => void;
  game_over: (data: { winner: Player; rankings: Player[] }) => void;
  chat_message: (data: { playerId: string; playerName: string; message: string }) => void;
  player_bankrupt: (playerId: string) => void;
  error: (message: string) => void;
}

export interface ClientToServerEvents {
  create_room: (data: { playerName: string }) => void;
  join_room: (data: { roomId: string; playerName: string }) => void;
  start_game: (data: { roomId: string }) => void;
  roll_dice: (data: { roomId: string }) => void;
  buy_property: (data: { roomId: string; spaceId: number }) => void;
  auction_property: (data: { roomId: string; spaceId: number; bid: number }) => void;
  build_house: (data: { roomId: string; spaceId: number }) => void;
  sell_house: (data: { roomId: string; spaceId: number }) => void;
  mortgage_property: (data: { roomId: string; spaceId: number }) => void;
  unmortgage_property: (data: { roomId: string; spaceId: number }) => void;
  trade_stock: (data: { roomId: string; symbol: string; quantity: number; action: 'buy' | 'sell' }) => void;
  trade_fund: (data: { roomId: string; symbol: string; quantity: number; action: 'buy' | 'sell' }) => void;
  trade_bond: (data: { roomId: string; bondId: string; quantity: number; action: 'buy' | 'sell' }) => void;
  bank_deposit: (data: { roomId: string; amount: number }) => void;
  bank_withdraw: (data: { roomId: string; amount: number }) => void;
  bank_loan: (data: { roomId: string; amount: number }) => void;
  bank_repay: (data: { roomId: string; amount: number }) => void;
  send_chat: (data: { roomId: string; message: string }) => void;
  end_turn: (data: { roomId: string }) => void;
  pay_jail: (data: { roomId: string }) => void;
}