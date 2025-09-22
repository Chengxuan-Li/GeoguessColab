import { PrismaClient } from '@prisma/client';
import { CsvExportData, CsvContenderData, CsvRoundData } from '@geoguesscolab/shared';
import { calculateHaversineDistance } from '@geoguesscolab/shared';

export class ExportService {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  async exportSessionToCSV(sessionKey: string): Promise<string | null> {
    const sessionData = await this.getSessionData(sessionKey);
    if (!sessionData) {
      return null;
    }

    const csvRows: string[] = [];
    
    // Header row
    csvRows.push('Contender,Round,Question Title,Answer Lat,Answer Lng,Guess Lat,Guess Lng,Distance (km),Points Awarded,Round Score Total,Total Score');

    // Data rows
    for (const contender of sessionData.contenders) {
      for (const roundResult of contender.roundResults) {
        csvRows.push([
          contender.nickname,
          roundResult.roundIndex + 1,
          sessionData.rounds[roundResult.roundIndex]?.questionTitle || '',
          sessionData.rounds[roundResult.roundIndex]?.answerLat || 0,
          sessionData.rounds[roundResult.roundIndex]?.answerLng || 0,
          roundResult.guessLat,
          roundResult.guessLng,
          roundResult.distanceKm,
          roundResult.pointsAwarded,
          contender.roundResults.slice(0, roundResult.roundIndex + 1).reduce((sum, r) => sum + r.pointsAwarded, 0),
          contender.totalPoints,
        ].join(','));
      }
    }

    return csvRows.join('\n');
  }

  async exportSessionToJSON(sessionKey: string): Promise<CsvExportData | null> {
    const sessionData = await this.getSessionData(sessionKey);
    if (!sessionData) {
      return null;
    }

    return sessionData;
  }

  private async getSessionData(sessionKey: string): Promise<CsvExportData | null> {
    const session = await this.prisma.session.findUnique({
      where: { key: sessionKey },
      include: {
        contenders: {
          include: {
            guesses: {
              include: {
                round: {
                  include: {
                    question: true,
                  },
                },
              },
            },
          },
        },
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

    const rounds: CsvRoundData[] = session.rounds.map(round => ({
      roundIndex: round.roundIndex,
      questionTitle: round.question.title || undefined,
      answerLat: round.question.answerLat,
      answerLng: round.question.answerLng,
      startedAt: round.startedAt,
      endedAt: round.endedAt || new Date(),
    }));

    const contenders: CsvContenderData[] = session.contenders.map(contender => {
      const roundResults = contender.guesses.map(guess => {
        const round = session.rounds.find(r => r.id === guess.roundId);
        if (!round) {
          return {
            roundIndex: 0,
            guessLat: guess.lat,
            guessLng: guess.lng,
            distanceKm: 0,
            pointsAwarded: 0,
          };
        }

        const distanceKm = calculateHaversineDistance(
          { lat: guess.lat, lng: guess.lng },
          { lat: round.question.answerLat, lng: round.question.answerLng }
        );

        const pointsAwarded = Math.max(0, Math.round(1000 * Math.exp(-distanceKm / 50)));

        return {
          roundIndex: round.roundIndex,
          guessLat: guess.lat,
          guessLng: guess.lng,
          distanceKm: Math.round(distanceKm * 100) / 100,
          pointsAwarded,
        };
      });

      const totalPoints = roundResults.reduce((sum, result) => sum + result.pointsAwarded, 0);
      const averageDistance = roundResults.length > 0 
        ? roundResults.reduce((sum, result) => sum + result.distanceKm, 0) / roundResults.length 
        : 0;

      return {
        nickname: contender.nickname,
        totalPoints,
        roundsPlayed: roundResults.length,
        averageDistance: Math.round(averageDistance * 100) / 100,
        roundResults,
      };
    });

    return {
      sessionKey: session.key,
      sessionId: session.id,
      totalRounds: session.rounds.length,
      startedAt: session.createdAt,
      endedAt: session.updatedAt,
      contenders,
      rounds,
    };
  }
}
