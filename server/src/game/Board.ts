import { BoardSpace } from '../../shared/types';
import { v4 as uuid } from 'uuid';

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 800;
const CORNER_W = 100;
const CORNER_H = 100;
const SIDE_W = 60;  // 侧边格子宽度
const SIDE_H = 100; // 侧边格子高度
const TOP_W = 100;
const TOP_H = 60;

const BOARD_CONFIG = CANVAS_WIDTH;
const MARGIN = 0;

const generateBoard = (): BoardSpace[] => {
  const spaces: BoardSpace[] = [];

  // 底边 (→ 从左到右)  0-10  index 0=GO(左下角) ... 10=Jail(右下角)
  // X from left to right

  // 特殊 + 经济格子定义数据
  const rawSpaces: Omit<BoardSpace, 'id' | 'x' | 'y' | 'width' | 'height'>[] = [
    { name: 'GO', nameCN: '起点', type: 'go' },
    { name: 'Mediterranean Ave', nameCN: '地中海大道', type: 'property', price: 60, rent: [2, 10, 30, 90, 160, 250], houseCost: 50, color: 'brown', mortgage: 30 },
    { name: 'Community Chest', nameCN: '社区基金', type: 'chance' },
    { name: 'Baltic Ave', nameCN: '波罗的海大道', type: 'property', price: 60, rent: [4, 20, 60, 180, 320, 450], houseCost: 50, color: 'brown', mortgage: 30 },
    { name: 'Stock Exchange', nameCN: '📈 股票交易所', type: 'stock_exchange' },
    { name: 'Reading Railroad', nameCN: '阅读铁路', type: 'railroad', price: 200, rent: [25, 50, 100, 200], mortgage: 100 },
    { name: 'Oriental Ave', nameCN: '东方大道', type: 'property', price: 100, rent: [6, 30, 90, 270, 400, 550], houseCost: 50, color: 'light_blue', mortgage: 50 },
    { name: 'Fate', nameCN: '命运', type: 'fate' },
    { name: 'Vermont Ave', nameCN: '佛蒙特大道', type: 'property', price: 100, rent: [6, 30, 90, 270, 400, 550], houseCost: 50, color: 'light_blue', mortgage: 50 },
    { name: 'Central Bank', nameCN: '🏦 中央银行', type: 'central_bank' },
    { name: 'Connecticut Ave', nameCN: '康涅狄格大道', type: 'property', price: 120, rent: [8, 40, 100, 300, 450, 600], houseCost: 50, color: 'light_blue', mortgage: 60 },
    // index 11: Jail (右下角)
    { name: 'Jail', nameCN: '监狱/探视', type: 'jail' },
    // 左边 (↓ 从下到上) 12-20
    { name: 'St. Charles Pl', nameCN: '圣查尔斯广场', type: 'property', price: 140, rent: [10, 50, 150, 450, 625, 750], houseCost: 100, color: 'pink', mortgage: 70 },
    { name: 'Electric Company', nameCN: '⚡ 电力公司', type: 'utility', price: 150, rent: [4, 10], mortgage: 75 },
    { name: 'States Ave', nameCN: '州立大道', type: 'property', price: 140, rent: [10, 50, 150, 450, 625, 750], houseCost: 100, color: 'pink', mortgage: 70 },
    { name: 'Virginia Ave', nameCN: '弗吉尼亚大道', type: 'property', price: 160, rent: [12, 60, 180, 500, 700, 900], houseCost: 100, color: 'pink', mortgage: 80 },
    { name: 'Fund Market', nameCN: '📊 基金市场', type: 'fund_market' },
    { name: 'Pennsylvania Railroad', nameCN: '宾夕法尼亚铁路', type: 'railroad', price: 200, rent: [25, 50, 100, 200], mortgage: 100 },
    { name: 'St. James Pl', nameCN: '圣詹姆斯广场', type: 'property', price: 180, rent: [14, 70, 200, 550, 750, 950], houseCost: 100, color: 'orange', mortgage: 90 },
    { name: 'Community Chest', nameCN: '社区基金', type: 'chance' },
    { name: 'Tennessee Ave', nameCN: '田纳西大道', type: 'property', price: 180, rent: [14, 70, 200, 550, 750, 950], houseCost: 100, color: 'orange', mortgage: 90 },
    { name: 'IPO Market', nameCN: '🚀 IPO市场', type: 'ipo_market' },
    { name: 'New York Ave', nameCN: '纽约大道', type: 'property', price: 200, rent: [16, 80, 220, 600, 800, 1000], houseCost: 100, color: 'orange', mortgage: 100 },
    // index 22: Free Parking (左上角)
    { name: 'Free Parking', nameCN: '免费停车', type: 'free_parking' },
    // 顶边 (← 从右到左) 23-32
    { name: 'Kentucky Ave', nameCN: '肯塔基大道', type: 'property', price: 220, rent: [18, 90, 250, 700, 875, 1050], houseCost: 150, color: 'red', mortgage: 110 },
    { name: 'Fate', nameCN: '命运', type: 'fate' },
    { name: 'Indiana Ave', nameCN: '印第安纳大道', type: 'property', price: 220, rent: [18, 90, 250, 700, 875, 1050], houseCost: 150, color: 'red', mortgage: 110 },
    { name: 'Illinois Ave', nameCN: '伊利诺伊大道', type: 'property', price: 240, rent: [20, 100, 300, 750, 925, 1100], houseCost: 150, color: 'red', mortgage: 120 },
    { name: 'Bond Market', nameCN: '📜 债券市场', type: 'bond_market' },
    { name: 'B&O Railroad', nameCN: 'B&O铁路', type: 'railroad', price: 200, rent: [25, 50, 100, 200], mortgage: 100 },
    { name: 'Atlantic Ave', nameCN: '大西洋大道', type: 'property', price: 260, rent: [22, 110, 330, 800, 975, 1150], houseCost: 150, color: 'yellow', mortgage: 130 },
    { name: 'Real Estate Market', nameCN: '🏠 房产市场', type: 'real_estate_market' },
    { name: 'Ventnor Ave', nameCN: '文特诺大道', type: 'property', price: 260, rent: [22, 110, 330, 800, 975, 1150], houseCost: 150, color: 'yellow', mortgage: 130 },
    { name: 'Water Works', nameCN: '💧 自来水厂', type: 'utility', price: 150, rent: [4, 10], mortgage: 75 },
    { name: 'Marvin Gardens', nameCN: '马文花园', type: 'property', price: 280, rent: [24, 120, 360, 850, 1025, 1200], houseCost: 150, color: 'yellow', mortgage: 140 },
    // index 33: Go To Jail (右上角)
    { name: 'Go To Jail', nameCN: '进监狱', type: 'go_to_jail' },
    // 右边 (↑ 从下到上) 34-39
    { name: 'Pacific Ave', nameCN: '太平洋大道', type: 'property', price: 300, rent: [26, 130, 390, 900, 1100, 1275], houseCost: 200, color: 'green', mortgage: 150 },
    { name: 'North Carolina Ave', nameCN: '北卡罗来纳大道', type: 'property', price: 300, rent: [26, 130, 390, 900, 1100, 1275], houseCost: 200, color: 'green', mortgage: 150 },
    { name: 'Commodity Market', nameCN: '🛢️ 大宗商品', type: 'commodity_market' },
    { name: 'Pennsylvania Ave', nameCN: '宾夕法尼亚大道', type: 'property', price: 320, rent: [28, 150, 450, 1000, 1200, 1400], houseCost: 200, color: 'green', mortgage: 160 },
    { name: 'News Event', nameCN: '📰 财经新闻', type: 'news_event' },
    { name: 'Park Place', nameCN: '公园广场', type: 'property', price: 350, rent: [35, 175, 500, 1100, 1300, 1500], houseCost: 200, color: 'dark_blue', mortgage: 175 },
    { name: 'Tax', nameCN: '💸 税务', type: 'tax', taxAmount: 100 },
    { name: 'Boardwalk', nameCN: '木板路', type: 'property', price: 400, rent: [50, 200, 600, 1400, 1700, 2000], houseCost: 200, color: 'dark_blue', mortgage: 200 },
  ];

  rawSpaces.forEach((s, i) => {
    let x = 0, y = 0, w = 0, h = 0;

    if (i === 0) { /* GO 左下 */
      x = 0; y = BOARD_CONFIG - CORNER_H; w = CORNER_W; h = CORNER_H;
    } else if (i <= 10) { /* 底边 */
      const idx = i - 1;
      x = CORNER_W + idx * TOP_W; y = BOARD_CONFIG - TOP_H; w = TOP_W; h = TOP_H;
    } else if (i === 11) { /* Jail 右下 */
      x = BOARD_CONFIG - CORNER_W; y = BOARD_CONFIG - CORNER_H; w = CORNER_W; h = CORNER_H;
    } else if (i <= 21) { /* 左边 */
      const idx = i - 12;
      x = 0; y = BOARD_CONFIG - CORNER_H - (idx + 1) * SIDE_H; w = SIDE_W; h = SIDE_H;
    } else if (i === 22) { /* Free Parking 左上 */
      x = 0; y = 0; w = CORNER_W; h = CORNER_H;
    } else if (i <= 32) { /* 顶边 */
      const idx = i - 23;
      x = CORNER_W + idx * TOP_W; y = 0; w = TOP_W; h = TOP_H;
    } else if (i === 33) { /* Go To Jail 右上 */
      x = BOARD_CONFIG - CORNER_W; y = 0; w = CORNER_W; h = CORNER_H;
    } else if (i <= 41) { /* 右边 */
      const idx = i - 34;
      x = BOARD_CONFIG - SIDE_W; y = CORNER_H + idx * SIDE_H; w = SIDE_W; h = SIDE_H;
    }

    spaces.push({ ...s, id: i, x, y, width: w, height: h });
  });

  return spaces;
};

export const DEFAULT_BOARD = generateBoard();