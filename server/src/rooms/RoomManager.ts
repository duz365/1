import { GameEngine } from '../game/GameEngine';
import { Server as SocketServer, Socket } from 'socket.io';
import { v4 as uuid } from 'uuid';

interface Room {
  id: string;
  engine: GameEngine;
  players: Map<string, Socket>;
  hostId: string;
  economicTimer: ReturnType<typeof setInterval> | null;
}

export class RoomManager {
  private rooms: Map<string, Room> = new Map();
  private io: SocketServer;

  constructor(io: SocketServer) {
    this.io = io;
  }

  createRoom(playerName: string, socket: Socket): { roomId: string; player: any } {
    const roomId = uuid().substring(0, 6).toUpperCase();
    const engine = new GameEngine(roomId);
    const player = engine.addPlayer(playerName);

    const room: Room = {
      id: roomId,
      engine,
      players: new Map([[player.id, socket]]),
      hostId: player.id,
      economicTimer: null,
    };

    engine.setCallbacks({
      onStateChange: (state) => {
        this.io.to(roomId).emit('game_state', state);
      },
      onEconomyUpdate: (data) => {
        this.io.to(roomId).emit('economy_update', data);
      },
      onNewsEvent: (event) => {
        this.io.to(roomId).emit('news_event', event);
      },
      onChatMessage: (playerId, playerName, msg) => {
        this.io.to(roomId).emit('chat_message', { playerId, playerName, message: msg });
      },
      onGameOver: (data) => {
        this.io.to(roomId).emit('game_over', data);
        this.stopEconomicTimer(roomId);
      },
    });

    this.rooms.set(roomId, room);
    socket.join(roomId);

    return { roomId, player };
  }

  joinRoom(roomId: string, playerName: string, socket: Socket): { player: any } | { error: string } {
    const room = this.rooms.get(roomId);
    if (!room) return { error: '房间不存在' };
    if (room.engine.phase !== 'waiting') return { error: '游戏已开始' };
    if (room.engine.players.length >= 6) return { error: '房间已满' };

    const player = room.engine.addPlayer(playerName);
    room.players.set(player.id, socket);
    socket.join(roomId);

    this.io.to(roomId).emit('player_joined', player);

    return { player };
  }

  leaveRoom(roomId: string, playerId: string) {
    const room = this.rooms.get(roomId);
    if (!room) return;

    const socket = room.players.get(playerId);
    if (socket) {
      socket.leave(roomId);
      room.players.delete(playerId);
    }

    room.engine.removePlayer(playerId);
    this.io.to(roomId).emit('player_left', playerId);

    if (room.players.size === 0) {
      this.stopEconomicTimer(roomId);
      this.rooms.delete(roomId);
    }
  }

  startGame(roomId: string, playerId: string): { state: any } | { error: string } {
    const room = this.rooms.get(roomId);
    if (!room) return { error: '房间不存在' };
    if (room.hostId !== playerId) return { error: '只有房主可以开始游戏' };
    if (room.engine.players.length < 2) return { error: '至少需要2名玩家' };

    const state = room.engine.startGame();
    this.io.to(roomId).emit('game_started', state);

    this.startEconomicTimer(roomId);

    return { state };
  }

  handleAction(roomId: string, playerId: string, action: string, data: any): any {
    const room = this.rooms.get(roomId);
    if (!room) return { error: '房间不存在' };
    const engine = room.engine;

    let result: any;

    switch (action) {
      case 'roll_dice': {
        result = engine.roll(playerId);
        this.io.to(roomId).emit('dice_rolled', {
          playerId,
          dice: engine.dice,
          newPosition: engine.getPlayer(playerId)?.position || 0,
        });
        break;
      }
      case 'buy_property': {
        result = engine.buyProperty(playerId, data.spaceId);
        break;
      }
      case 'build_house': {
        result = engine.buildHouse(playerId, data.spaceId);
        break;
      }
      case 'sell_house': {
        result = engine.sellHouse(playerId, data.spaceId);
        break;
      }
      case 'mortgage_property': {
        result = engine.mortgageProperty(playerId, data.spaceId);
        break;
      }
      case 'unmortgage_property': {
        result = engine.unmortgageProperty(playerId, data.spaceId);
        break;
      }
      case 'trade_stock': {
        result = engine.tradeStock(playerId, data.symbol, data.quantity, data.action);
        break;
      }
      case 'trade_fund': {
        result = engine.tradeFund(playerId, data.symbol, data.quantity, data.action);
        break;
      }
      case 'trade_bond': {
        result = engine.tradeBond(playerId, data.bondId, data.quantity, data.action);
        break;
      }
      case 'bank_deposit': {
        result = engine.bankDeposit(playerId, data.amount);
        break;
      }
      case 'bank_withdraw': {
        result = engine.bankWithdraw(playerId, data.amount);
        break;
      }
      case 'bank_loan': {
        result = engine.bankLoan(playerId, data.amount);
        break;
      }
      case 'bank_repay': {
        result = engine.bankRepay(playerId, data.amount);
        break;
      }
      case 'pay_jail': {
        result = engine.payJail(playerId);
        break;
      }
      case 'end_turn': {
        engine.nextTurn();
        const state = engine.getState();
        this.io.to(roomId).emit('turn_change', {
          currentPlayerIndex: engine.currentPlayerIndex,
          turnNumber: engine.turnNumber,
        });
        this.io.to(roomId).emit('game_state', state);
        result = { ok: true };
        break;
      }
      case 'send_chat': {
        const player = engine.getPlayer(playerId);
        if (player) {
          this.io.to(roomId).emit('chat_message', {
            playerId,
            playerName: player.name,
            message: data.message,
          });
        }
        result = { ok: true };
        break;
      }
      default:
        result = { error: '未知操作' };
    }

    if (result && !result.force) {
      const state = engine.getState();
      this.io.to(roomId).emit('game_state', state);

      const player = engine.getPlayer(playerId);
      if (player) {
        this.io.to(roomId).emit('player_update', player);
      }
    }

    return result;
  }

  getRoomState(roomId: string): any {
    const room = this.rooms.get(roomId);
    return room ? room.engine.getState() : null;
  }

  private startEconomicTimer(roomId: string) {
    const room = this.rooms.get(roomId);
    if (!room || room.economicTimer) return;

    room.economicTimer = setInterval(() => {
      const r = this.rooms.get(roomId);
      if (!r || r.engine.phase !== 'playing') {
        this.stopEconomicTimer(roomId);
        return;
      }
      r.engine.economicTick();
    }, 5000);
  }

  private stopEconomicTimer(roomId: string) {
    const room = this.rooms.get(roomId);
    if (room?.economicTimer) {
      clearInterval(room.economicTimer);
      room.economicTimer = null;
    }
  }

  getAvailableRooms() {
    const rooms: { id: string; playerCount: number; phase: string }[] = [];
    for (const [id, room] of this.rooms) {
      if (room.engine.phase === 'waiting') {
        rooms.push({
          id,
          playerCount: room.engine.players.length,
          phase: room.engine.phase,
        });
      }
    }
    return rooms;
  }
}