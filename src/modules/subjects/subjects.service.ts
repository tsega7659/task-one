import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class SubjectsService {
  constructor(private prisma: PrismaService) {}

  async create(name: string, userId: number) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (user.role !== 'ADMIN') {
      throw new ForbiddenException('Only admins can create subjects');
    }
    return this.prisma.subject.create({ data: { name } });
  }

  async findAll() {
    return this.prisma.subject.findMany({
      include: { questions: true },
    });
  }

  async findOne(id: number) {
    return this.prisma.subject.findUnique({
      where: { id },
      include: { questions: true },
    });
  }

  async update(id: number, name: string, userId: number) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (user.role !== 'ADMIN') {
      throw new ForbiddenException('Only admins can update subjects');
    }
    return this.prisma.subject.update({
      where: { id },
      data: { name },
    });
  }

  async remove(id: number, userId: number) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (user.role !== 'ADMIN') {
      throw new ForbiddenException('Only admins can delete subjects');
    }
    return this.prisma.subject.delete({ where: { id } });
  }
}
