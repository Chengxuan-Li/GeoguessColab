import { PrismaClient } from '@prisma/client';
import { Question, PaginatedResponse } from '@geoguesscolab/shared';

export interface QuestionQuery {
  page: number;
  limit: number;
  active?: boolean;
  search?: string;
}

export class QuestionService {
  private prisma: PrismaClient | null = null;

  constructor() {
    // Initialize PrismaClient lazily to ensure environment variables are loaded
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

  async getQuestions(query: QuestionQuery): Promise<PaginatedResponse<Question>> {
    const { page, limit, active, search } = query;
    const skip = (page - 1) * limit;

    const where: any = {};
    
    if (active !== undefined) {
      where.active = active;
    }
    
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { hint: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [questions, total] = await Promise.all([
      this.getPrisma().question.findMany({
        where,
        skip,
        take: limit,
        orderBy: [
          { active: 'desc' },
          { orderIndex: 'asc' },
          { createdAt: 'desc' },
        ],
      }),
      this.getPrisma().question.count({ where }),
    ]);

    return {
      data: questions.map(this.mapToQuestion),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getQuestionById(id: string): Promise<Question | null> {
    const question = await this.getPrisma().question.findUnique({
      where: { id },
    });

    return question ? this.mapToQuestion(question) : null;
  }

  async createQuestion(data: Partial<Question>): Promise<Question> {
    const question = await this.getPrisma().question.create({
      data: {
        imageUrl: data.imageUrl!,
        answerLat: data.answerLat!,
        answerLng: data.answerLng!,
        title: data.title,
        hint: data.hint,
        active: data.active ?? true,
        orderIndex: data.orderIndex,
      },
    });

    return this.mapToQuestion(question);
  }

  async updateQuestion(id: string, data: Partial<Question>): Promise<Question | null> {
    const question = await this.getPrisma().question.update({
      where: { id },
      data: {
        ...(data.imageUrl && { imageUrl: data.imageUrl }),
        ...(data.answerLat !== undefined && { answerLat: data.answerLat }),
        ...(data.answerLng !== undefined && { answerLng: data.answerLng }),
        ...(data.title !== undefined && { title: data.title }),
        ...(data.hint !== undefined && { hint: data.hint }),
        ...(data.active !== undefined && { active: data.active }),
        ...(data.orderIndex !== undefined && { orderIndex: data.orderIndex }),
      },
    });

    return this.mapToQuestion(question);
  }

  async updateQuestionImage(id: string, imageUrl: string): Promise<Question | null> {
    const question = await this.getPrisma().question.update({
      where: { id },
      data: { imageUrl },
    });

    return this.mapToQuestion(question);
  }

  async deleteQuestion(id: string): Promise<boolean> {
    try {
      await this.getPrisma().question.delete({
        where: { id },
      });
      return true;
    } catch (error) {
      return false;
    }
  }

  async getActiveQuestions(): Promise<Question[]> {
    const questions = await this.getPrisma().question.findMany({
      where: { active: true },
      orderBy: [
        { orderIndex: 'asc' },
        { createdAt: 'asc' },
      ],
    });

    return questions.map(this.mapToQuestion);
  }

  async getRandomQuestion(): Promise<Question | null> {
    const questions = await this.getActiveQuestions();
    
    if (questions.length === 0) {
      return null;
    }

    const randomIndex = Math.floor(Math.random() * questions.length);
    return questions[randomIndex];
  }

  async getOrderedQuestion(orderIndex: number): Promise<Question | null> {
    const question = await this.getPrisma().question.findFirst({
      where: {
        active: true,
        orderIndex,
      },
      orderBy: { createdAt: 'asc' },
    });

    return question ? this.mapToQuestion(question) : null;
  }

  async reorderQuestions(questionIds: string[]): Promise<void> {
    const updates = questionIds.map((id, index) =>
      this.getPrisma().question.update({
        where: { id },
        data: { orderIndex: index },
      })
    );

    await Promise.all(updates);
  }

  async toggleQuestionActive(id: string): Promise<Question | null> {
    const question = await this.getPrisma().question.findUnique({
      where: { id },
    });

    if (!question) {
      return null;
    }

    const updatedQuestion = await this.getPrisma().question.update({
      where: { id },
      data: { active: !question.active },
    });

    return this.mapToQuestion(updatedQuestion);
  }

  private mapToQuestion(question: any): Question {
    return {
      id: question.id,
      imageUrl: question.imageUrl,
      answerLat: question.answerLat,
      answerLng: question.answerLng,
      title: question.title,
      hint: question.hint,
      active: question.active,
      orderIndex: question.orderIndex,
      createdAt: question.createdAt,
      updatedAt: question.updatedAt,
    };
  }
}
