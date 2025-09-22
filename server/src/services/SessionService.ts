import { PrismaClient } from '@prisma/client';
import { 
  Session, 
  SessionStatus, 
  GameSettings, 
  Contender, 
  LeaderboardEntry,
  SessionSnapshot 
} from '@geoguesscolab/shared';
import { generateSessionKey, generateUniqueNickname } from '@geoguesscolab/shared';
import { config } from '../config';

export class SessionService {
  private prisma: PrismaClient | null = null;

  constructor() {
    // Initialize PrismaClient lazily to ensure environment variables are loaded
  }

  private getPrisma(): PrismaClient {
    if (!this.prisma) {
      this.prisma = new PrismaClient({
        datasources: {
          db: {
            url: config.databaseUrl
          }
        }
      });
    }
    return this.prisma;
  }

  async createNewSession(key?: string, settings?: Partial<GameSettings>): Promise<Session> {
    const sessionKey = key || generateSessionKey(config.sessionKeyLength);
    
    // Create new session (don't check for existing ones)
    const defaultSettings: GameSettings = {
      roundsTotal: 5,
      roundDurationSec: 60,
      selectionMode: 'random',
      allowReguess: true,
      ...settings,
    };

    const session = await this.getPrisma().session.create({
      data: {
        key: sessionKey,
        status: 'LOBBY',
        currentRoundIndex: 0,
        settings: {
          create: defaultSettings,
        },
      },
      include: {
        settings: true,
        contenders: true,
      },
    });

    return this.mapToSession(session);
  }

  async createOrJoinSession(key?: string, settings?: Partial<GameSettings>): Promise<Session> {
    const sessionKey = key || generateSessionKey(config.sessionKeyLength);
    
    // Check if session already exists
    let session = await this.getPrisma().session.findUnique({
      where: { key: sessionKey },
      include: {
        settings: true,
        contenders: true,
      },
    });

    if (session) {
      // Session exists, return it
      return this.mapToSession(session);
    }

    // Create new session
    const defaultSettings: GameSettings = {
      roundsTotal: 5,
      roundDurationSec: 60,
      selectionMode: 'random',
      allowReguess: true,
      ...settings,
    };

    session = await this.getPrisma().session.create({
      data: {
        key: sessionKey,
        status: 'LOBBY',
        currentRoundIndex: 0,
        settings: {
          create: defaultSettings,
        },
      },
      include: {
        settings: true,
        contenders: true,
      },
    });

    return this.mapToSession(session);
  }

  async getSessionByKey(key: string): Promise<SessionSnapshot | null> {
    const session = await this.getPrisma().session.findUnique({
      where: { key },
      include: {
        settings: true,
        contenders: true,
        rounds: {
          include: {
            question: true,
          },
          orderBy: { roundIndex: 'asc' },
        },
      },
    });

    if (!session) {
      return null;
    }

    const leaderboard = await this.getLeaderboard(key);
    const currentRound = session.rounds.find(round => round.roundIndex === session.currentRoundIndex);

    return {
      session: this.mapToSession(session),
      contenders: session.contenders.map(this.mapToContender),
      currentRound: currentRound ? {
        id: currentRound.id,
        sessionId: currentRound.sessionId,
        questionId: currentRound.questionId,
        roundIndex: currentRound.roundIndex,
        startedAt: currentRound.startedAt,
        endedAt: currentRound.endedAt,
      } : undefined,
      leaderboard,
    };
  }

  async getSessionById(id: string): Promise<SessionSnapshot | null> {
    const session = await this.getPrisma().session.findUnique({
      where: { id },
      include: {
        settings: true,
        contenders: true,
        rounds: {
          include: {
            question: true,
          },
          orderBy: { roundIndex: 'asc' },
        },
      },
    });

    if (!session) {
      return null;
    }

    const leaderboard = await this.getLeaderboard(session.key);
    const currentRound = session.rounds.find(round => round.roundIndex === session.currentRoundIndex);

    return {
      session: this.mapToSession(session),
      contenders: session.contenders.map(this.mapToContender),
      currentRound: currentRound ? {
        id: currentRound.id,
        sessionId: currentRound.sessionId,
        questionId: currentRound.questionId,
        roundIndex: currentRound.roundIndex,
        startedAt: currentRound.startedAt,
        endedAt: currentRound.endedAt,
      } : undefined,
      leaderboard,
    };
  }

  async getMostRecentActiveSession(): Promise<Session | null> {
    const session = await this.getPrisma().session.findFirst({
      where: {
        status: {
          in: ['LOBBY', 'IN_ROUND', 'REVEAL']
        }
      },
      orderBy: {
        updatedAt: 'desc'
      }
    });

    return session ? this.mapToSession(session) : null;
  }

  async joinSession(key: string, nickname: string): Promise<Contender> {
    const session = await this.getPrisma().session.findUnique({
      where: { key },
      include: { contenders: true },
    });

    if (!session) {
      throw new Error('Session not found');
    }

    // Allow joining during any status, but only participate in rounds if in LOBBY
    if (session.status === 'FINISHED') {
      throw new Error('Cannot join finished session');
    }

    // Generate unique nickname if needed
    const existingNicknames = session.contenders.map(c => c.nickname);
    const uniqueNickname = generateUniqueNickname(nickname, existingNicknames);

    const contender = await this.getPrisma().contender.create({
      data: {
        sessionId: session.id,
        nickname: uniqueNickname,
        connected: true,
        scoreTotal: 0,
      },
    });

    return this.mapToContender(contender);
  }

  async updateSessionSettings(key: string, settings: Partial<GameSettings>): Promise<Session> {
    const session = await this.getPrisma().session.findUnique({
      where: { key },
      include: { settings: true },
    });

    if (!session) {
      throw new Error('Session not found');
    }

    if (session.status !== 'LOBBY') {
      throw new Error('Cannot update settings during active game');
    }

    const updatedSession = await this.getPrisma().session.update({
      where: { key },
      data: {
        settings: {
          update: settings,
        },
      },
      include: {
        settings: true,
        contenders: true,
      },
    });

    return this.mapToSession(updatedSession);
  }

  async updateSessionStatus(key: string, status: SessionStatus): Promise<Session> {
    const session = await this.getPrisma().session.update({
      where: { key },
      data: { status },
      include: {
        settings: true,
        contenders: true,
      },
    });

    return this.mapToSession(session);
  }

  async getLeaderboard(key: string): Promise<LeaderboardEntry[]> {
    const session = await this.getPrisma().session.findUnique({
      where: { key },
      include: {
        contenders: {
          include: {
            guesses: {
              include: {
                round: true,
              },
            },
          },
        },
        rounds: {
          include: {
            guesses: true,
          },
        },
      },
    });

    if (!session) {
      throw new Error('Session not found');
    }

    const leaderboard: LeaderboardEntry[] = session.contenders.map(contender => {
      const roundsPlayed = session.rounds.filter(round => 
        round.guesses.some(guess => guess.contenderId === contender.id)
      ).length;

      const distances = contender.guesses.map(guess => {
        const round = session.rounds.find(r => r.id === guess.roundId);
        if (!round) return 0;
        
        // Calculate distance (this would use the scoring utility in real implementation)
        return 0; // Placeholder
      });

      const averageDistance = distances.length > 0 
        ? distances.reduce((sum, dist) => sum + dist, 0) / distances.length 
        : 0;

      return {
        contenderId: contender.id,
        nickname: contender.nickname,
        totalPoints: contender.scoreTotal,
        roundsPlayed,
        averageDistance,
      };
    });

    return leaderboard.sort((a, b) => b.totalPoints - a.totalPoints);
  }

  async updateContenderConnection(contenderId: string, connected: boolean): Promise<void> {
    await this.getPrisma().contender.update({
      where: { id: contenderId },
      data: { connected },
    });
  }

  private mapToSession(session: any): Session {
    return {
      id: session.id,
      key: session.key,
      status: session.status as SessionStatus,
      settings: session.settings || {
        roundsTotal: 5,
        roundDurationSec: 60,
        selectionMode: 'random',
        allowReguess: true,
      },
      currentRoundIndex: session.currentRoundIndex,
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
    };
  }

  private mapToContender(contender: any): Contender {
    return {
      id: contender.id,
      sessionId: contender.sessionId,
      nickname: contender.nickname,
      connected: contender.connected,
      scoreTotal: contender.scoreTotal,
      createdAt: contender.createdAt,
      updatedAt: contender.updatedAt,
    };
  }
}
