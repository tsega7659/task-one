import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import * as mammoth from 'mammoth';
import * as pdfParse from 'pdf-parse';

@Injectable()
export class ExamService {
  constructor(private prisma: PrismaService) {}

  async uploadFile(file: Express.Multer.File, subjectName: string, userId: number) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (user.role !== 'ADMIN') {
      throw new ForbiddenException('Only admins can upload files');
    }

    let subject = await this.prisma.subject.findUnique({
      where: { name: subjectName },
    });
    if (!subject) {
      subject = await this.prisma.subject.create({ data: { name: subjectName } });
    }

    const text = await this.parseFile(file);
    const questions = this.extractQuestions(text);

    for (const q of questions) {
      await this.prisma.question.create({
        data: {
          text: q.question,
          options: q.options,
          correct: q.correct,
          subjectId: subject.id,
        },
      });
    }

    return { message: 'Questions uploaded successfully', count: questions.length };
  }

  private async parseFile(file: Express.Multer.File): Promise<string> {
    if (file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      const result = await mammoth.extractRawText({ buffer: file.buffer });
      return result.value;
    } else if (file.mimetype === 'application/pdf') {
      const data = await (pdfParse as any)(file.buffer);
      return data.text;
    } else {
      throw new Error('Unsupported file type');
    }
  }

  private extractQuestions(text: string): { question: string; options: string[]; correct: number }[] {
    // Simple parsing logic - assumes format like:
    // Question: What is 2+2?
    // A) 3
    // B) 4
    // C) 5
    // D) 6
    // Correct: B
    const questions: { question: string; options: string[]; correct: number }[] = [];
    const lines = text.split('\n').map(line => line.trim()).filter(line => line);
    let i = 0;
    while (i < lines.length) {
      if (lines[i].startsWith('Question:')) {
        const question = lines[i].replace('Question:', '').trim();
        i++;
        const options: string[] = [];
        while (i < lines.length && /^[A-D]\)/.test(lines[i])) {
          options.push(lines[i].substring(3).trim());
          i++;
        }
        let correct = -1;
        if (i < lines.length && lines[i].startsWith('Correct:')) {
          const correctLetter = lines[i].replace('Correct:', '').trim();
          correct = ['A', 'B', 'C', 'D'].indexOf(correctLetter);
          i++;
        }
        if (options.length === 4 && correct !== -1) {
          questions.push({ question, options, correct });
        }
      } else {
        i++;
      }
    }
    return questions;
  }

  async getQuestionsBySubject(subjectId: number) {
    return this.prisma.question.findMany({
      where: { subjectId },
    });
  }

  async submitAnswers(userId: number, answers: { questionId: number; selected: number }[]) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (user.role !== 'STUDENT') {
      throw new ForbiddenException('Only students can submit answers');
    }

    let score = 0;
    const total = answers.length;

    for (const answer of answers) {
      const question = await this.prisma.question.findUnique({
        where: { id: answer.questionId },
      });
      if (question.correct === answer.selected) {
        score++;
      }
      await this.prisma.answer.upsert({
        where: {
          questionId_userId: {
            questionId: answer.questionId,
            userId,
          },
        },
        update: { selected: answer.selected },
        create: {
          questionId: answer.questionId,
          userId,
          selected: answer.selected,
        },
      });
    }

    await this.prisma.result.create({
      data: {
        userId,
        score,
        total,
      },
    });

    return { score, total };
  }

  async getResults(userId: number) {
    return this.prisma.result.findMany({
      where: { userId },
      orderBy: { id: 'desc' },
    });
  }
}
