import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { SubjectsModule } from './modules/subjects/subjects.module';
import { ExamModule } from './modules/exam/exam.module';

@Module({
  imports: [AuthModule, PrismaModule, SubjectsModule, ExamModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
