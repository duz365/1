import { BoardSpace, Player, GameState, Stock, Fund, BondIssue, NewsEvent, TradeOrder, Transaction, BondHolding, GamePhase } from '../../shared/types';
import { DEFAULT_BOARD } from './Board';
import { rollDice, isDoubles, diceSum } from './Dice';
import { v4 as uuid } from 'uuid';

const STARTING_MONEY = 15000;
const GO_SALARY = 2000;
const MAX_TURNS = 200;

const PLAYER_COLORS = ['#FF4136', '#0074D9', '#2ECC40', '#FF851B', '#B10DC9', '#FFDC00'];

export class GameEngine {
  roomId: string;
  phase: GamePhase = 'waiting';
  players: Player[] = [];
  board: BoardSpace[];
  currentPlayerIndex = 0;
  turnNumber = 0;
  dice: [number, number] = [1, 1];
  doublesCount = 0;
  economyIndex = 100;
  inflation = 2;
  interestRate = 3;
  roundCount = 0;
  winner: string | null = null;
  startedAt = 0;

  stocks: Stock[] = [];
  funds: Fund[] = [];
  bondIssues: BondIssue[] = [];
  activeNews: NewsEvent[] = [];
  tradeOrders: TradeOrder[] = [];
  transactions: Transaction[] = [];

  pendingPropertyId: number | null = null;
  pendingAction: string | null = null;

  freeParkingMoney = 0;

  private onStateChange: (state: GameState) => void;
  private onEconomyUpdate: (data: any) => void;
  private onNewsEvent: (event: NewsEvent) => void;
  private onChatMessage: (playerId: string, playerName: string, msg: string) => void;
  private onGameOver: (data: any) => void;

  constructor(roomId: string) {
    this.roomId = roomId;
    this.board = DEFAULT_BOARD.map(s => ({ ...s }));
    this.initEconomy();

    this.onStateChange = () => {};
    this.onEconomyUpdate = () => {};
    this.onNewsEvent = () => {};
    this.onChatMessage = () => {};
    this.onGameOver = () => {};
  }

  setCallbacks(cbs: {
    onStateChange: (s: GameState) => void;
    onEconomyUpdate: (d: any) => void;
    onNewsEvent: (e: NewsEvent) => void;
    onChatMessage: (pid: string, pname: string, msg: string) => void;
    onGameOver: (d: any) => void;
  }) {
    Object.assign(this, cbs);
  }

  // ===== 经济初始化 =====
  initEconomy() {
    this.stocks = [
      { symbol: 'TECH', name: 'TechGiant', nameCN: '科技巨头', sector: '科技', basePrice: 150, currentPrice: 150, volatility: 2.5, priceHistory: [150], change: 0, changePercent: 0, totalShares: 10000, availableShares: 10000 },
      { symbol: 'BANK', name: 'GlobalBank', nameCN: '环球银行', sector: '金融', basePrice: 80, currentPrice: 80, volatility: 1.5, priceHistory: [80], change: 0, changePercent: 0, totalShares: 20000, availableShares: 20000 },
      { symbol: 'OIL', name: 'PetroCorp', nameCN: '石油公司', sector: '能源', basePrice: 120, currentPrice: 120, volatility: 2.0, priceHistory: [120], change: 0, changePercent: 0, totalShares: 15000, availableShares: 15000 },
      { symbol: 'MED', name: 'MediCare', nameCN: '医疗健康', sector: '医疗', basePrice: 200, currentPrice: 200, volatility: 1.8, priceHistory: [200], change: 0, changePercent: 0, totalShares: 8000, availableShares: 8000 },
      { symbol: 'AUTO', name: 'AutoMotor', nameCN: '汽车工业', sector: '制造', basePrice: 90, currentPrice: 90, volatility: 2.2, priceHistory: [90], change: 0, changePercent: 0, totalShares: 12000, availableShares: 12000 },
      { symbol: 'RETAIL', name: 'RetailKing', nameCN: '零售之王', sector: '消费', basePrice: 70, currentPrice: 70, volatility: 1.6, priceHistory: [70], change: 0, changePercent: 0, totalShares: 25000, availableShares: 25000 },
      { symbol: 'REAL', name: 'RealEstateCo', nameCN: '房地产集团', sector: '地产', basePrice: 110, currentPrice: 110, volatility: 2.8, priceHistory: [110], change: 0, changePercent: 0, totalShares: 10000, availableShares: 10000 },
      { symbol: 'FOOD', name: 'FoodEmpire', nameCN: '食品帝国', sector: '消费', basePrice: 95, currentPrice: 95, volatility: 1.2, priceHistory: [95], change: 0, changePercent: 0, totalShares: 18000, availableShares: 18000 },
      { symbol: 'GREEN', name: 'GreenEnergy', nameCN: '绿色能源', sector: '新能源', basePrice: 130, currentPrice: 130, volatility: 3.0, priceHistory: [130], change: 0, changePercent: 0, totalShares: 9000, availableShares: 9000 },
      { symbol: 'AI', name: 'AiPioneer', nameCN: 'AI先驱', sector: '科技', basePrice: 250, currentPrice: 250, volatility: 3.5, priceHistory: [250], change: 0, changePercent: 0, totalShares: 5000, availableShares: 5000 },
      { symbol: 'FASHION', name: 'FashionInc', nameCN: '时尚集团', sector: '消费', basePrice: 85, currentPrice: 85, volatility: 1.4, priceHistory: [85], change: 0, changePercent: 0, totalShares: 15000, availableShares: 15000 },
      { symbol: 'SPACE', name: 'SpaceXplor', nameCN: '太空探索', sector: '科技', basePrice: 300, currentPrice: 300, volatility: 4.0, priceHistory: [300], change: 0, changePercent: 0, totalShares: 3000, availableShares: 3000 },
      { symbol: 'PHARMA', name: 'PharmaCorp', nameCN: '制药集团', sector: '医疗', basePrice: 175, currentPrice: 175, volatility: 1.9, priceHistory: [175], change: 0, changePercent: 0, totalShares: 7000, availableShares: 7000 },
      { symbol: 'STEEL', name: 'SteelWorks', nameCN: '钢铁集团', sector: '制造', basePrice: 65, currentPrice: 65, volatility: 1.7, priceHistory: [65], change: 0, changePercent: 0, totalShares: 20000, availableShares: 20000 },
      { symbol: 'TELECOM', name: 'TeleComCo', nameCN: '电信通信', sector: '科技', basePrice: 100, currentPrice: 100, volatility: 1.5, priceHistory: [100], change: 0, changePercent: 0, totalShares: 14000, availableShares: 14000 },
      { symbol: 'GOLD', name: 'GoldMine', nameCN: '黄金矿业', sector: '资源', basePrice: 160, currentPrice: 160, volatility: 2.3, priceHistory: [160], change: 0, changePercent: 0, totalShares: 8000, availableShares: 8000 },
    ];

    this.funds = [
      { symbol: 'FINDEX', name: 'Index500', nameCN: '指数500基金', type: 'index', holdings: {}, currentPrice: 10, basePrice: 10, priceHistory: [10], change: 0, changePercent: 0 },
      { symbol: 'TECHF', name: 'TechStar', nameCN: '科技之星基金', type: 'sector', holdings: { TECH: 0.3, AI: 0.3, SPACE: 0.2, TELECOM: 0.2 }, currentPrice: 15, basePrice: 15, priceHistory: [15], change: 0, changePercent: 0 },
      { symbol: 'GROWTH', name: 'GrowthMix', nameCN: '成长混合基金', type: 'mixed', holdings: { TECH: 0.15, MED: 0.15, GREEN: 0.2, AI: 0.2, OIL: 0.15, GOLD: 0.15 }, currentPrice: 12, basePrice: 12, priceHistory: [12], change: 0, changePercent: 0 },
      { symbol: 'BONDF', name: 'BondFund', nameCN: '债券基金', type: 'bond_fund', holdings: {}, currentPrice: 8, basePrice: 8, priceHistory: [8], change: 0, changePercent: 0 },
      { symbol: 'CASHP', name: 'CashPlus', nameCN: '货币基金', type: 'money_market', holdings: {}, currentPrice: 5, basePrice: 5, priceHistory: [5], change: 0, changePercent: 0 },
      { symbol: 'ENERGYF', name: 'EnergyFund', nameCN: '能源基金', type: 'sector', holdings: { OIL: 0.4, GREEN: 0.4, GOLD: 0.2 }, currentPrice: 11, basePrice: 11, priceHistory: [11], change: 0, changePercent: 0 },
      { symbol: 'HEALTHF', name: 'HealthFund', nameCN: '健康医疗基金', type: 'sector', holdings: { MED: 0.4, PHARMA: 0.6 }, currentPrice: 14, basePrice: 14, priceHistory: [14], change: 0, changePercent: 0 },
    ];

    this.bondIssues = [
      { id: 'GOV-1', name: '国债2026', issuer: 'government', faceValue: 1000, couponRate: 3, maturityTurns: 20, currentPrice: 1000, available: 100 },
      { id: 'GOV-5', name: '国债2031', issuer: 'government', faceValue: 5000, couponRate: 4, maturityTurns: 30, currentPrice: 5000, available: 50 },
      { id: 'CORP-A', name: '科技巨头公司债', issuer: 'corporate', faceValue: 1000, couponRate: 6, maturityTurns: 15, currentPrice: 1000, available: 80 },
      { id: 'CORP-B', name: '环球银行公司债', issuer: 'corporate', faceValue: 2000, couponRate: 5, maturityTurns: 12, currentPrice: 2000, available: 60 },
      { id: 'CORP-C', name: '绿色能源公司债', issuer: 'corporate', faceValue: 1000, couponRate: 7, maturityTurns: 10, currentPrice: 1000, available: 40 },
    ];

    this.updateFundPrices();
  }

  updateFundPrices() {
    for (const fund of this.funds) {
      if (fund.type === 'money_market') {
        fund.priceHistory.push(fund.currentPrice);
        continue;
      }
      if (fund.type === 'bond_fund') {
        fund.currentPrice += (Math.random() - 0.5) * 0.1;
        fund.currentPrice = Math.max(7, Math.min(9, fund.currentPrice));
        fund.change = fund.currentPrice - (fund.priceHistory[fund.priceHistory.length - 1] || fund.currentPrice);
        fund.changePercent = (fund.change / fund.priceHistory[fund.priceHistory.length - 1]) * 100;
        fund.priceHistory.push(fund.currentPrice);
        continue;
      }

      let weightedPrice = 0;
      let totalWeight = 0;
      for (const [stockSymbol, weight] of Object.entries(fund.holdings)) {
        const stock = this.stocks.find(s => s.symbol === stockSymbol);
        if (stock) {
          weightedPrice += stock.currentPrice * weight;
          totalWeight += weight;
        }
      }
      if (totalWeight > 0) {
        fund.currentPrice = Number((weightedPrice / totalWeight / 10).toFixed(2));
      }
      if (fund.priceHistory.length > 0) {
        fund.change = fund.currentPrice - fund.priceHistory[fund.priceHistory.length - 1];
        fund.changePercent = (fund.change / fund.priceHistory[fund.priceHistory.length - 1]) * 100;
      }
      fund.priceHistory.push(fund.currentPrice);
    }
  }

  // ===== 玩家管理 =====
  addPlayer(name: string): Player {
    const player: Player = {
      id: uuid(),
      name,
      color: PLAYER_COLORS[this.players.length % PLAYER_COLORS.length],
      position: 0,
      money: STARTING_MONEY,
      properties: [],
      houses: {},
      stocks: {},
      funds: {},
      bonds: [],
      bankDeposits: 0,
      bankLoans: 0,
      inJail: false,
      jailTurns: 0,
      bankrupt: false,
      netWorth: STARTING_MONEY,
      lastAction: '',
    };
    this.players.push(player);
    return player;
  }

  removePlayer(playerId: string) {
    this.players = this.players.filter(p => p.id !== playerId);
  }

  getPlayer(playerId: string): Player | undefined {
    return this.players.find(p => p.id === playerId);
  }

  getCurrentPlayer(): Player {
    return this.players[this.currentPlayerIndex];
  }

  // ===== 游戏流程 =====
  startGame(): GameState {
    this.phase = 'playing';
    this.startedAt = Date.now();
    this.currentPlayerIndex = 0;
    this.turnNumber = 1;
    this.roundCount = 0;
    return this.getState();
  }

  getState(): GameState {
    return {
      roomId: this.roomId,
      phase: this.phase,
      players: this.players.map(p => ({ ...p })),
      currentPlayerIndex: this.currentPlayerIndex,
      board: this.board,
      stocks: this.stocks.map(s => ({ ...s })),
      funds: this.funds.map(f => ({ ...f })),
      bondIssues: this.bondIssues.map(b => ({ ...b })),
      activeNews: this.activeNews.map(n => ({ ...n })),
      turnNumber: this.turnNumber,
      dice: this.dice,
      economyIndex: this.economyIndex,
      inflation: this.inflation,
      interestRate: this.interestRate,
      roundCount: this.roundCount,
      winner: this.winner,
      startedAt: this.startedAt,
    };
  }

  roll(playerId: string): { dice: [number, number]; newPosition: number } | { error: string } {
    const player = this.getCurrentPlayer();
    if (player.id !== playerId) return { error: '不是你的回合' };
    if (this.phase !== 'playing') return { error: '游戏未开始' };
    if (player.bankrupt) {
      this.nextTurn();
      return { error: '已破产,跳过回合' };
    }

    if (player.inJail) {
      return this.handleJailTurn(player);
    }

    this.dice = rollDice();
    this.doublesCount = isDoubles(this.dice) ? this.doublesCount + 1 : 0;

    if (this.doublesCount >= 3) {
      player.inJail = true;
      player.position = 11;
      player.lastAction = '连续三次掷出同数，进监狱！';
      this.onChatMessage(player.id, '系统', `${player.name} 连续三次掷出同数，进监狱！`);
      return { dice: this.dice, newPosition: player.position };
    }

    const steps = diceSum(this.dice);
    const oldPos = player.position;
    player.position = (oldPos + steps) % this.board.length;

    if (player.position < oldPos && player.position !== 0) {
      player.money += GO_SALARY;
      player.lastAction = `经过起点，领取 $${GO_SALARY}`;
    }
    if (player.position === 0 && oldPos !== 0) {
      player.money += GO_SALARY * 2;
      player.lastAction = `到达起点，领取双倍工资 $${GO_SALARY * 2}`;
    }

    this.handleLanding(player);
    this.updateNetWorth();

    return { dice: this.dice, newPosition: player.position };
  }

  private handleJailTurn(player: Player): { dice: [number, number]; newPosition: number } | { error: string } {
    this.dice = rollDice();
    if (isDoubles(this.dice)) {
      player.inJail = false;
      player.jailTurns = 0;
      const steps = diceSum(this.dice);
      player.position = (11 + steps) % this.board.length;
      player.lastAction = '掷出同数，出狱！';
      this.handleLanding(player);
      return { dice: this.dice, newPosition: player.position };
    }
    player.jailTurns++;
    if (player.jailTurns >= 3) {
      player.money -= 500;
      player.inJail = false;
      player.jailTurns = 0;
      player.lastAction = '三回合未掷出同数，交 $500 出狱';
      const steps = diceSum(this.dice);
      player.position = (11 + steps) % this.board.length;
      this.handleLanding(player);
      return { dice: this.dice, newPosition: player.position };
    }
    player.lastAction = `在监狱中 (第${player.jailTurns}回合)`;
    return { dice: this.dice, newPosition: player.position };
  }

  private handleLanding(player: Player) {
    const space = this.board[player.position];

    switch (space.type) {
      case 'property':
      case 'railroad':
      case 'utility':
        this.handlePropertyLanding(player, space);
        break;
      case 'tax':
        this.handleTax(player, space);
        break;
      case 'chance':
        this.handleChance(player);
        break;
      case 'fate':
        this.handleFate(player);
        break;
      case 'go_to_jail':
        player.inJail = true;
        player.position = 11;
        player.lastAction = '进监狱了！';
        break;
      case 'stock_exchange':
        player.lastAction = '到达股票交易所，可以进行股票交易';
        break;
      case 'fund_market':
        player.lastAction = '到达基金市场，可以进行基金交易';
        break;
      case 'bond_market':
        player.lastAction = '到达债券市场，可以进行债券交易';
        break;
      case 'central_bank':
        player.lastAction = '到达中央银行，可以存取款和贷款';
        break;
      case 'real_estate_market':
        player.lastAction = '到达房产市场 - 地产价格波动中...';
        break;
      case 'commodity_market':
        player.lastAction = '到达大宗商品市场';
        break;
      case 'ipo_market':
        player.lastAction = '到达IPO市场 - 新股申购机会!';
        break;
      case 'news_event':
        this.generateNewsEvent();
        player.lastAction = '触发财经新闻事件！';
        break;
      case 'free_parking':
        if (this.freeParkingMoney > 0) {
          player.money += this.freeParkingMoney;
          player.lastAction = `获得免费停车基金 $${this.freeParkingMoney}`;
          this.freeParkingMoney = 0;
        } else {
          player.lastAction = '免费停车，休息一下';
        }
        break;
    }
  }

  private handlePropertyLanding(player: Player, space: BoardSpace) {
    const owner = this.players.find(p => p.properties.includes(space.id) && !p.bankrupt);

    if (!owner) {
      if (space.price && player.money >= space.price) {
        this.pendingPropertyId = space.id;
        this.pendingAction = 'buy_property';
        player.lastAction = `${space.nameCN} 待购买 ($${space.price})`;
      } else if (space.price) {
        this.pendingPropertyId = space.id;
        this.pendingAction = 'auction_property';
        player.lastAction = `${space.nameCN} 资金不足，需拍卖`;
      }
      return;
    }

    if (owner.id === player.id) {
      player.lastAction = `自己的地盘 ${space.nameCN}`;
      return;
    }

    let rent = space.rent ? space.rent[0] : 0;
    const houses = owner.houses[space.id] || 0;
    if (space.rent && houses > 0) {
      rent = space.rent[Math.min(houses, 5)];
    }

    player.money -= rent;
    owner.money += rent;
    player.lastAction = `支付租金 $${rent} 给 ${owner.name}`;

    if (player.money < 0) {
      this.handleBankruptcy(player);
    }
  }

  private handleTax(player: Player, space: BoardSpace) {
    const tax = space.taxAmount || 100;
    player.money -= tax;
    this.freeParkingMoney += tax;
    player.lastAction = `缴纳税款 $${tax}`;
    if (player.money < 0) this.handleBankruptcy(player);
  }

  private handleChance(player: Player) {
    const events = [
      { msg: '银行发放红包！获得 $1500', effect: () => { player.money += 1500; } },
      { msg: '股票红利！获得 $2000', effect: () => { player.money += 2000; } },
      { msg: '基金分红！获得 $1000', effect: () => { player.money += 1000; } },
      { msg: '继承遗产 $3000', effect: () => { player.money += 3000; } },
      { msg: '房屋维修费 $500', effect: () => { player.money -= 500; } },
      { msg: '医疗费用 $800', effect: () => { player.money -= 800; } },
      { msg: '股市大涨！所有股票涨 5%', effect: () => { this.stocks.forEach(s => { s.currentPrice *= 1.05; s.change = s.currentPrice * 0.05; s.changePercent = 5; }); } },
      { msg: '央行降息 0.5%', effect: () => { this.interestRate = Math.max(0.5, this.interestRate - 0.5); } },
      { msg: '前进到起点，领取 $2000', effect: () => { player.position = 0; player.money += GO_SALARY; } },
      { msg: '后退 3 格', effect: () => { player.position = (player.position - 3 + this.board.length) % this.board.length; } },
      { msg: '免费停车场获得 $1000', effect: () => { this.freeParkingMoney += 1000; } },
      { msg: '每位玩家给你 $200', effect: () => { this.players.forEach(p => { if (p.id !== player.id) { p.money -= 200; player.money += 200; } }); } },
    ];
    const event = events[Math.floor(Math.random() * events.length)];
    event.effect();
    player.lastAction = `社区基金: ${event.msg}`;
    this.onChatMessage(player.id, '社区基金', `${player.name}: ${event.msg}`);
  }

  private handleFate(player: Player) {
    const events = [
      { msg: '股市崩盘！所有股票跌 8%', effect: () => { this.stocks.forEach(s => { s.currentPrice *= 0.92; s.change = -s.currentPrice * 0.08; s.changePercent = -8; }); } },
      { msg: '央行加息 0.5%', effect: () => { this.interestRate = Math.min(10, this.interestRate + 0.5); } },
      { msg: '经济危机!通胀 +2%', effect: () => { this.inflation = Math.min(15, this.inflation + 2); this.economyIndex -= 3; } },
      { msg: '罚款 $1000', effect: () => { player.money -= 1000; } },
      { msg: '进监狱', effect: () => { player.inJail = true; player.position = 11; } },
      { msg: '被起诉赔偿 $2000', effect: () => { player.money -= 2000; } },
      { msg: '房产贬值,所有地产租金 -20% (本回合)', effect: () => {} },
      { msg: '经济复苏!通胀 -1%', effect: () => { this.inflation = Math.max(0, this.inflation - 1); this.economyIndex += 3; } },
      { msg: '丢失钱包 $500', effect: () => { player.money -= 500; } },
      { msg: '科技突破！科技股涨 10%', effect: () => { this.stocks.filter(s => s.sector === '科技').forEach(s => { s.currentPrice *= 1.10; s.changePercent = 10; }); } },
      { msg: '能源危机！能源股跌 10%', effect: () => { this.stocks.filter(s => s.sector === '能源').forEach(s => { s.currentPrice *= 0.90; s.changePercent = -10; }); } },
      { msg: '获得政府补贴 $2500', effect: () => { player.money += 2500; } },
    ];
    const event = events[Math.floor(Math.random() * events.length)];
    event.effect();
    player.lastAction = `命运: ${event.msg}`;
    this.onChatMessage(player.id, '命运', `${player.name}: ${event.msg}`);
  }

  generateNewsEvent() {
    const events: { title: string; description: string; effect: () => void }[] = [
      { title: '美联储加息', description: '央行宣布加息0.25%，市场震荡', effect: () => { this.interestRate += 0.25; this.stocks.forEach(s => s.currentPrice *= 0.97); } },
      { title: '科技突破', description: '突破性AI技术发布', effect: () => { this.stocks.filter(s => s.sector === '科技').forEach(s => s.currentPrice *= 1.08); } },
      { title: '石油危机', description: '中东局势紧张，油价飙升', effect: () => { const oil = this.stocks.find(s => s.symbol === 'OIL'); if (oil) oil.currentPrice *= 1.15; this.inflation += 1; } },
      { title: '房地产泡沫', description: '地产市场过热，警惕崩盘', effect: () => { const real = this.stocks.find(s => s.symbol === 'REAL'); if (real) real.currentPrice *= 1.10; } },
      { title: '贸易协定', description: '国际贸易协定签署，利好出口', effect: () => { this.economyIndex += 5; this.stocks.filter(s => s.sector === '制造').forEach(s => s.currentPrice *= 1.05); } },
      { title: '传染病爆发', description: '全球健康危机，医疗股大涨', effect: () => { this.stocks.filter(s => s.sector === '医疗').forEach(s => s.currentPrice *= 1.12); this.economyIndex -= 3; } },
      { title: '宽松货币', description: '央行量化宽松，流动性充裕', effect: () => { this.interestRate -= 0.5; this.stocks.forEach(s => s.currentPrice *= 1.03); } },
      { title: '养老金入市', description: '大规模养老金进场', effect: () => { this.economyIndex += 3; this.stocks.forEach(s => s.currentPrice *= 1.02); } },
      { title: '全球经济衰退', description: '世界银行下调增长预期', effect: () => { this.economyIndex -= 5; this.stocks.forEach(s => s.currentPrice *= 0.95); } },
      { title: '黄金避险', description: '市场恐慌，资金涌入黄金', effect: () => { const gold = this.stocks.find(s => s.symbol === 'GOLD'); if (gold) gold.currentPrice *= 1.10; } },
    ];

    const e = events[Math.floor(Math.random() * events.length)];
    e.effect();

    const news: NewsEvent = {
      id: uuid(),
      title: e.title,
      description: e.description,
      impact: {},
      duration: 3,
    };
    this.activeNews.push(news);
    this.onNewsEvent(news);
  }

  // ===== 游戏操作 =====
  buyProperty(playerId: string, spaceId: number): { ok: boolean; message: string } {
    const player = this.getPlayer(playerId);
    if (!player) return { ok: false, message: '玩家不存在' };
    const space = this.board[spaceId];
    if (!space || !space.price) return { ok: false, message: '此格不能购买' };

    const owner = this.players.find(p => p.properties.includes(spaceId));
    if (owner) return { ok: false, message: '已被购买' };

    if (player.money < space.price) return { ok: false, message: '资金不足' };

    player.money -= space.price;
    player.properties.push(spaceId);
    player.houses[spaceId] = 0;
    player.lastAction = `购买了 ${space.nameCN} ($${space.price})`;
    this.updateNetWorth();
    return { ok: true, message: `成功购买 ${space.nameCN}` };
  }

  buildHouse(playerId: string, spaceId: number): { ok: boolean; message: string } {
    const player = this.getPlayer(playerId);
    if (!player) return { ok: false, message: '玩家不存在' };
    const space = this.board[spaceId];
    if (!space || space.type !== 'property' || !space.houseCost) return { ok: false, message: '不能建房' };
    if (!player.properties.includes(spaceId)) return { ok: false, message: '不是你的地产' };

    const currentHouses = player.houses[spaceId] || 0;
    if (currentHouses >= 5) return { ok: false, message: '已建酒店，无法再建' };
    if (player.money < space.houseCost) return { ok: false, message: '资金不足' };

    const colorGroup = this.board.filter(s => s.color === space.color);
    const ownsAll = colorGroup.every(s => player.properties.includes(s.id));
    if (!ownsAll) return { ok: false, message: '需集齐同色组全部地产' };

    player.money -= space.houseCost;
    player.houses[spaceId] = currentHouses + 1;
    player.lastAction = `${space.nameCN} 建造 ${currentHouses + 1 === 5 ? '酒店' : `第${currentHouses + 1}栋房屋`} ($${space.houseCost})`;
    this.updateNetWorth();
    return { ok: true, message: '建房成功' };
  }

  sellHouse(playerId: string, spaceId: number): { ok: boolean; message: string } {
    const player = this.getPlayer(playerId);
    if (!player) return { ok: false, message: '玩家不存在' };
    const space = this.board[spaceId];
    if (!space || !space.houseCost) return { ok: false, message: '不能出售房屋' };

    const currentHouses = player.houses[spaceId] || 0;
    if (currentHouses <= 0) return { ok: false, message: '没有房屋可卖' };

    player.money += space.houseCost / 2;
    player.houses[spaceId] = currentHouses - 1;
    player.lastAction = `${space.nameCN} 出售房屋，获得 $${space.houseCost / 2}`;
    this.updateNetWorth();
    return { ok: true, message: '出售成功' };
  }

  mortgageProperty(playerId: string, spaceId: number): { ok: boolean; message: string } {
    const player = this.getPlayer(playerId);
    if (!player) return { ok: false, message: '玩家不存在' };
    const space = this.board[spaceId];
    if (!space || !space.mortgage) return { ok: false, message: '不能抵押' };
    if (!player.properties.includes(spaceId)) return { ok: false, message: '不是你的地产' };
    if ((player.houses[spaceId] || 0) > 0) return { ok: false, message: '先出售房屋再抵押' };

    player.money += space.mortgage;
    player.properties = player.properties.filter(id => id !== spaceId);
    player.lastAction = `${space.nameCN} 抵押获得 $${space.mortgage}`;
    this.updateNetWorth();
    return { ok: true, message: '抵押成功' };
  }

  unmortgageProperty(playerId: string, spaceId: number): { ok: boolean; message: string } {
    const player = this.getPlayer(playerId);
    if (!player) return { ok: false, message: '玩家不存在' };
    const space = this.board[spaceId];
    if (!space || !space.mortgage) return { ok: false, message: '不能赎回' };

    const cost = Math.ceil(space.mortgage * 1.1);
    if (player.money < cost) return { ok: false, message: '资金不足' };

    player.money -= cost;
    player.properties.push(spaceId);
    player.houses[spaceId] = 0;
    player.lastAction = `${space.nameCN} 赎回花费 $${cost}`;
    this.updateNetWorth();
    return { ok: true, message: '赎回成功' };
  }

  // ===== 经济操作 =====
  tradeStock(playerId: string, symbol: string, quantity: number, action: 'buy' | 'sell'): { ok: boolean; message: string } {
    const player = this.getPlayer(playerId);
    if (!player) return { ok: false, message: '玩家不存在' };

    const stock = this.stocks.find(s => s.symbol === symbol);
    if (!stock) return { ok: false, message: '股票不存在' };

    if (action === 'buy') {
      if (quantity > stock.availableShares) return { ok: false, message: '可购份额不足' };
      const cost = stock.currentPrice * quantity;
      if (player.money < cost) return { ok: false, message: '资金不足' };

      player.money -= cost;
      player.stocks[symbol] = (player.stocks[symbol] || 0) + quantity;
      stock.availableShares -= quantity;
      player.lastAction = `买入 ${stock.nameCN} x${quantity} @$${stock.currentPrice.toFixed(2)}`;
    } else {
      const holding = player.stocks[symbol] || 0;
      if (holding < quantity) return { ok: false, message: '持仓不足' };

      const proceeds = stock.currentPrice * quantity;
      player.money += proceeds;
      player.stocks[symbol] = holding - quantity;
      if (player.stocks[symbol] === 0) delete player.stocks[symbol];
      stock.availableShares += quantity;
      player.lastAction = `卖出 ${stock.nameCN} x${quantity} @$${stock.currentPrice.toFixed(2)}`;
    }
    this.updateNetWorth();
    return { ok: true, message: '交易成功' };
  }

  tradeFund(playerId: string, symbol: string, quantity: number, action: 'buy' | 'sell'): { ok: boolean; message: string } {
    const player = this.getPlayer(playerId);
    if (!player) return { ok: false, message: '玩家不存在' };

    const fund = this.funds.find(f => f.symbol === symbol);
    if (!fund) return { ok: false, message: '基金不存在' };

    if (action === 'buy') {
      const cost = fund.currentPrice * quantity;
      if (player.money < cost) return { ok: false, message: '资金不足' };
      player.money -= cost;
      player.funds[symbol] = (player.funds[symbol] || 0) + quantity;
      player.lastAction = `买入 ${fund.nameCN} x${quantity} @$${fund.currentPrice}`;
    } else {
      const holding = player.funds[symbol] || 0;
      if (holding < quantity) return { ok: false, message: '持仓不足' };
      const proceeds = fund.currentPrice * quantity;
      player.money += proceeds;
      player.funds[symbol] = holding - quantity;
      if (player.funds[symbol] === 0) delete player.funds[symbol];
      player.lastAction = `卖出 ${fund.nameCN} x${quantity} @$${fund.currentPrice}`;
    }
    this.updateNetWorth();
    return { ok: true, message: '交易成功' };
  }

  tradeBond(playerId: string, bondId: string, quantity: number, action: 'buy' | 'sell'): { ok: boolean; message: string } {
    const player = this.getPlayer(playerId);
    if (!player) return { ok: false, message: '玩家不存在' };

    const bond = this.bondIssues.find(b => b.id === bondId);
    if (!bond) return { ok: false, message: '债券不存在' };

    if (action === 'buy') {
      if (quantity > bond.available) return { ok: false, message: '可购额度不足' };
      const cost = bond.currentPrice * quantity;
      if (player.money < cost) return { ok: false, message: '资金不足' };

      player.money -= cost;
      for (let i = 0; i < quantity; i++) {
        player.bonds.push({
          bondId: bond.id,
          faceValue: bond.faceValue,
          couponRate: bond.couponRate,
          maturityTurns: bond.maturityTurns,
          purchasePrice: bond.currentPrice,
        });
      }
      bond.available -= quantity;
      player.lastAction = `买入 ${bond.name} x${quantity}`;
    } else {
      const holding = player.bonds.filter(b => b.bondId === bondId).length;
      if (holding < quantity) return { ok: false, message: '持仓不足' };

      let sold = 0;
      player.bonds = player.bonds.filter(b => {
        if (b.bondId === bondId && sold < quantity) { sold++; bond.available++; return false; }
        return true;
      });
      player.money += bond.currentPrice * quantity;
      player.lastAction = `卖出 ${bond.name} x${quantity}`;
    }
    this.updateNetWorth();
    return { ok: true, message: '交易成功' };
  }

  bankDeposit(playerId: string, amount: number): { ok: boolean; message: string } {
    const player = this.getPlayer(playerId);
    if (!player) return { ok: false, message: '玩家不存在' };
    if (player.money < amount) return { ok: false, message: '资金不足' };
    player.money -= amount;
    player.bankDeposits += amount;
    player.lastAction = `银行存款 $${amount} (利率 ${this.interestRate}%)`;
    this.updateNetWorth();
    return { ok: true, message: '存款成功' };
  }

  bankWithdraw(playerId: string, amount: number): { ok: boolean; message: string } {
    const player = this.getPlayer(playerId);
    if (!player) return { ok: false, message: '玩家不存在' };
    if (player.bankDeposits < amount) return { ok: false, message: '存款不足' };
    player.bankDeposits -= amount;
    player.money += amount;
    player.lastAction = `取款 $${amount}`;
    this.updateNetWorth();
    return { ok: true, message: '取款成功' };
  }

  bankLoan(playerId: string, amount: number): { ok: boolean; message: string } {
    const player = this.getPlayer(playerId);
    if (!player) return { ok: false, message: '玩家不存在' };
    const maxLoan = this.calculateLoanLimit(player);
    if (player.bankLoans + amount > maxLoan) return { ok: false, message: '超过贷款额度' };
    player.money += amount;
    player.bankLoans += amount;
    player.lastAction = `银行贷款 $${amount} (利率 ${this.interestRate + 2}%)`;
    this.updateNetWorth();
    return { ok: true, message: '贷款成功' };
  }

  bankRepay(playerId: string, amount: number): { ok: boolean; message: string } {
    const player = this.getPlayer(playerId);
    if (!player) return { ok: false, message: '玩家不存在' };
    if (player.money < amount) return { ok: false, message: '资金不足' };
    const repay = Math.min(amount, player.bankLoans);
    player.money -= repay;
    player.bankLoans -= repay;
    player.lastAction = `还款 $${repay}`;
    this.updateNetWorth();
    return { ok: true, message: '还款成功' };
  }

  calculateLoanLimit(player: Player): number {
    const assetValue = this.calculatePlayerNetWorth(player.id) || 5000;
    return Math.floor(assetValue * 0.5);
  }

  // ===== 经济Tick =====
  economicTick() {
    if (this.phase !== 'playing') return;

    for (const stock of this.stocks) {
      const baseChange = (Math.random() - 0.5) * 2 * stock.volatility;
      const econEffect = (this.economyIndex - 100) * 0.1;
      const totalChange = baseChange + econEffect;
      const changePct = totalChange / 100;

      stock.currentPrice = Math.max(5, stock.currentPrice * (1 + changePct));
      stock.currentPrice = Math.round(stock.currentPrice * 100) / 100;
      stock.change = Math.round((stock.currentPrice - (stock.priceHistory[stock.priceHistory.length - 1] || stock.basePrice)) * 100) / 100;
      stock.changePercent = Math.round((stock.change / (stock.priceHistory[stock.priceHistory.length - 1] || stock.basePrice)) * 10000) / 100;
      stock.priceHistory.push(stock.currentPrice);
      if (stock.priceHistory.length > 50) stock.priceHistory.shift();
    }

    this.economyIndex += (Math.random() - 0.5) * 2;
    this.economyIndex = Math.max(50, Math.min(150, this.economyIndex));

    this.inflation += (Math.random() - 0.5) * 0.2;
    this.inflation = Math.max(0, Math.min(15, this.inflation));

    this.interestRate += (Math.random() - 0.5) * 0.1;
    this.interestRate = Math.max(0.5, Math.min(10, Math.round(this.interestRate * 100) / 100));

    for (const bond of this.bondIssues) {
      bond.currentPrice = Math.round(bond.faceValue * (1 + (bond.couponRate - this.interestRate) / 100) * 100) / 100;
    }

    this.updateFundPrices();

    this.activeNews = this.activeNews.filter(n => {
      n.duration--;
      return n.duration > 0;
    });

    this.updateNetWorth();
  }

  // ===== 回合管理 =====
  nextTurn() {
    this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;

    let skipped = 0;
    while (this.getCurrentPlayer().bankrupt && skipped < this.players.length) {
      this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;
      skipped++;
    }

    if (this.currentPlayerIndex === 0) {
      this.roundCount++;
      this.processInterest();
    }

    this.turnNumber++;
    this.doublesCount = 0;

    this.checkGameOver();
  }

  payJail(playerId: string): { ok: boolean; message: string } {
    const player = this.getPlayer(playerId);
    if (!player) return { ok: false, message: '玩家不存在' };
    if (!player.inJail) return { ok: false, message: '不在监狱' };
    if (player.money < 500) return { ok: false, message: '资金不足' };
    player.money -= 500;
    player.inJail = false;
    player.jailTurns = 0;
    player.lastAction = '交 $500 保释金出狱';
    return { ok: true, message: '出狱成功' };
  }

  private processInterest() {
    for (const player of this.players) {
      if (player.bankrupt) continue;

      if (player.bankDeposits > 0) {
        const interest = Math.floor(player.bankDeposits * this.interestRate / 100 / 12);
        player.bankDeposits += interest;
      }

      if (player.bankLoans > 0) {
        const interest = Math.floor(player.bankLoans * (this.interestRate + 2) / 100 / 12);
        player.money -= interest;
        if (player.money < 0) this.handleBankruptcy(player);
      }

      for (const bond of player.bonds) {
        bond.maturityTurns--;
        player.money += Math.floor(bond.faceValue * bond.couponRate / 100 / 12);
        if (bond.maturityTurns <= 0) {
          player.money += bond.faceValue;
          player.bonds = player.bonds.filter(b => b !== bond);
        }
      }
    }
    this.updateNetWorth();
  }

  private handleBankruptcy(player: Player) {
    player.bankrupt = true;
    player.money = 0;
    player.lastAction = '破产！';
    this.onChatMessage(player.id, '系统', `${player.name} 破产了！`);

    for (const propId of player.properties) {
      player.houses[propId] = 0;
    }
    player.properties = [];
    player.houses = {};

    this.checkGameOver();
  }

  private checkGameOver() {
    const activePlayers = this.players.filter(p => !p.bankrupt);

    if (activePlayers.length <= 1) {
      this.phase = 'finished';
      this.winner = activePlayers[0]?.id || null;

      const rankings = this.players
        .map(p => ({ ...p, netWorth: this.calculatePlayerNetWorth(p.id) || 0 }))
        .sort((a, b) => b.netWorth - a.netWorth);

      this.onGameOver({
        winner: this.winner ? this.getPlayer(this.winner) : null,
        rankings,
      });
    }

    if (this.turnNumber >= MAX_TURNS) {
      this.phase = 'finished';
      const rankings = this.players
        .map(p => ({ ...p, netWorth: this.calculatePlayerNetWorth(p.id) || 0 }))
        .sort((a, b) => b.netWorth - a.netWorth);
      this.winner = rankings[0]?.id || null;
      this.onGameOver({
        winner: this.winner ? this.getPlayer(this.winner) : null,
        rankings,
      });
    }
  }

  calculatePlayerNetWorth(playerId: string): number {
    const p = this.getPlayer(playerId);
    if (!p) return 0;

    let worth = p.money + p.bankDeposits - p.bankLoans;

    for (const propId of p.properties) {
      const space = this.board[propId];
      if (space) worth += (space.mortgage || space.price || 0);
    }

    for (const [symbol, count] of Object.entries(p.stocks)) {
      const stock = this.stocks.find(s => s.symbol === symbol);
      if (stock) worth += stock.currentPrice * count;
    }

    for (const [symbol, count] of Object.entries(p.funds)) {
      const fund = this.funds.find(f => f.symbol === symbol);
      if (fund) worth += fund.currentPrice * count;
    }

    for (const bond of p.bonds) {
      const bi = this.bondIssues.find(b => b.id === bond.bondId);
      if (bi) worth += bi.currentPrice;
    }

    return Math.floor(worth);
  }

  updateNetWorth() {
    for (const player of this.players) {
      player.netWorth = this.calculatePlayerNetWorth(player.id);
    }
  }
}