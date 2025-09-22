import { PrismaClient } from '@prisma/client';
import { 
  Round, 
  RoundResult, 
  ContenderResult,
  SessionSnapshot 
} from '@geoguesscolab/shared';
import { calculateGuessScore } from '@geoguesscolab/shared';
import { SessionService } from './SessionService';
import { QuestionService } from './QuestionService';

export class GameService {
  private prisma: PrismaClient | null = null;
  private sessionService: SessionService;
  private questionService: QuestionService;
  private activeTimers: Map<string, NodeJS.Timeout> = new Map();

  constructor() {
    // Initialize PrismaClient lazily to ensure environment variables are loaded
    this.sessionService = new SessionService();
    this.questionService = new QuestionService();
  }

  private getPrisma(): PrismaClient {
    if (!this.prisma) {
      // Import config dynamically to ensure it's loaded
      const { config } = require('../config');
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

  async startRound(sessionId: string): Promise<{
    sessionKey: string;
    roundIndex: number;
    totalRounds: number;
    imageUrl: string;
    durationSec: number;
  }> {
    // Get session
    const session = await this.getPrisma().session.findUnique({
      where: { id: sessionId },
      include: {
        settings: true,
        rounds: {
          include: {
            question: true,
          },
          orderBy: { roundIndex: 'desc' },
        },
      },
    });

    if (!session) {
      throw new Error('Session not found');
    }

    if (session.status !== 'LOBBY' && session.status !== 'REVEAL') {
      throw new Error('Cannot start round in current session status');
    }

    if (session.currentRoundIndex >= session.settings.roundsTotal) {
      throw new Error('All rounds completed');
    }

    // Select question based on settings
    let question;
    if (session.settings.selectionMode === 'ordered') {
      question = await this.questionService.getOrderedQuestion(session.currentRoundIndex);
    } else {
      question = await this.questionService.getRandomQuestion();
    }

    if (!question) {
      throw new Error('No questions available');
    }

    // Create round
    const round = await this.getPrisma().round.create({
      data: {
        sessionId: session.id,
        questionId: question.id,
        roundIndex: session.currentRoundIndex,
        startedAt: new Date(),
      },
    });

    // Update session status and round index
    await this.getPrisma().session.update({
      where: { id: session.id },
      data: {
        status: 'IN_ROUND',
        currentRoundIndex: session.currentRoundIndex + 1,
      },
    });

    return {
      sessionKey: session.key,
      roundIndex: round.roundIndex,
      totalRounds: session.settings.roundsTotal,
      imageUrl: question.imageUrl,
      durationSec: session.settings.roundDurationSec,
    };
  }

  async submitGuess(
    sessionId: string, 
    contenderId: string, 
    lat: number, 
    lng: number
  ): Promise<{ success: boolean; message?: string; timeRemaining?: number }> {
    // Get current round
    const session = await this.getPrisma().session.findUnique({
      where: { key: sessionId },
      include: {
        settings: true,
        rounds: {
          include: {
            question: true,
          },
          orderBy: { roundIndex: 'desc' },
        },
      },
    });

    if (!session) {
      return { success: false, message: 'Session not found' };
    }

    if (session.status !== 'IN_ROUND') {
      return { success: false, message: 'Round not active' };
    }

    const currentRound = session.rounds[0];
    if (!currentRound) {
      return { success: false, message: 'No active round' };
    }

    // Check if round has ended
    const roundStartTime = currentRound.startedAt.getTime();
    const roundEndTime = roundStartTime + (session.settings.roundDurationSec * 1000);
    const now = Date.now();

    if (now >= roundEndTime) {
      return { success: false, message: 'Round has ended' };
    }

    const timeRemaining = Math.max(0, Math.floor((roundEndTime - now) / 1000));

    // Check if contender exists in session
    const contender = await this.getPrisma().contender.findFirst({
      where: {
        sessionId: session.id,
        id: contenderId,
      },
    });

    if (!contender) {
      return { success: false, message: 'Contender not found in session' };
    }

    // Upsert guess (update if exists, create if not)
    await this.getPrisma().guess.upsert({
      where: {
        roundId_contenderId: {
          roundId: currentRound.id,
          contenderId: contender.id,
        },
      },
      update: {
        lat,
        lng,
        submittedAt: new Date(),
      },
      create: {
        roundId: currentRound.id,
        contenderId: contender.id,
        lat,
        lng,
        submittedAt: new Date(),
      },
    });

    return { success: true, timeRemaining };
  }

  async endRound(sessionKey: string): Promise<RoundResult> {
    const session = await this.getPrisma().session.findUnique({
      where: { key: sessionKey },
      include: {
        settings: true,
        rounds: {
          include: {
            question: true,
            guesses: {
              include: {
                contender: true,
              },
            },
          },
          orderBy: { roundIndex: 'desc' },
        },
      },
    });

    if (!session) {
      throw new Error('Session not found');
    }

    const currentRound = session.rounds[0];
    if (!currentRound) {
      throw new Error('No active round');
    }

    // End the round
    await this.getPrisma().round.update({
      where: { id: currentRound.id },
      data: { endedAt: new Date() },
    });

    // Calculate results for each contender
    const results: ContenderResult[] = [];
    
    for (const guess of currentRound.guesses) {
      const { distanceKm, points } = calculateGuessScore(
        { lat: guess.lat, lng: guess.lng },
        { lat: currentRound.question.answerLat, lng: currentRound.question.answerLng }
      );

      // Update contender's total score
      await this.getPrisma().contender.update({
        where: { id: guess.contender.id },
        data: { scoreTotal: { increment: points } },
      });

      results.push({
        contenderId: guess.contender.id,
        nickname: guess.contender.nickname,
        guess: { lat: guess.lat, lng: guess.lng },
        distanceKm: Math.round(distanceKm * 100) / 100,
        pointsAwarded: points,
        roundScoreTotal: guess.contender.scoreTotal + points,
      });
    }

    // Update session status
    await this.getPrisma().session.update({
      where: { id: session.id },
      data: { status: 'REVEAL' },
    });

    // Clear any active timer
    const timer = this.activeTimers.get(sessionKey);
    if (timer) {
      clearTimeout(timer);
      this.activeTimers.delete(sessionKey);
    }

    return {
      roundIndex: currentRound.roundIndex,
      question: {
        id: currentRound.question.id,
        imageUrl: currentRound.question.imageUrl,
        answerLat: currentRound.question.answerLat,
        answerLng: currentRound.question.answerLng,
        title: currentRound.question.title,
        hint: currentRound.question.hint,
        active: currentRound.question.active,
        orderIndex: currentRound.question.orderIndex,
        createdAt: currentRound.question.createdAt,
        updatedAt: currentRound.question.updatedAt,
      },
      truth: {
        lat: currentRound.question.answerLat,
        lng: currentRound.question.answerLng,
      },
      results,
    };
  }

  startRoundTimer(
    sessionKey: string, 
    durationSec: number, 
    onTick: (timeRemaining: number) => void
  ): void {
    // Clear any existing timer
    const existingTimer = this.activeTimers.get(sessionKey);
    if (existingTimer) {
      clearInterval(existingTimer);
    }

    let timeRemaining = durationSec;
    
    const timer = setInterval(() => {
      timeRemaining--;
      onTick(timeRemaining);
      
      if (timeRemaining <= 0) {
        clearInterval(timer);
        this.activeTimers.delete(sessionKey);
      }
    }, 1000);

    this.activeTimers.set(sessionKey, timer);
  }

  async nextRound(sessionKey: string): Promise<void> {
    const session = await this.getPrisma().session.findUnique({
      where: { key: sessionKey },
    });

    if (!session) {
      throw new Error('Session not found');
    }

    // Update session back to lobby status for next round
    await this.getPrisma().session.update({
      where: { id: session.id },
      data: { status: 'LOBBY' },
    });
  }

  async endGame(sessionKey: string): Promise<void> {
    const session = await this.getPrisma().session.findUnique({
      where: { key: sessionKey },
    });

    if (!session) {
      throw new Error('Session not found');
    }

    // Update session to finished status
    await this.getPrisma().session.update({
      where: { id: session.id },
      data: { status: 'FINISHED' },
    });

    // Clear any active timer
    const timer = this.activeTimers.get(sessionKey);
    if (timer) {
      clearTimeout(timer);
      this.activeTimers.delete(sessionKey);
    }
  }

  cleanup(): void {
    // Clear all active timers
    for (const timer of this.activeTimers.values()) {
      clearTimeout(timer);
    }
    this.activeTimers.clear();
  }
}
