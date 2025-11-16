import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
  Request,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { ExamService } from './exam.service';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('exam')
@UseGuards(JwtAuthGuard)
export class ExamController {
  constructor(private readonly examService: ExamService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: { subjectName: string },
    @Request() req,
  ) {
    return this.examService.uploadFile(file, body.subjectName, req.user.id);
  }

  @Get('questions/:subjectId')
  getQuestionsBySubject(@Param('subjectId') subjectId: string) {
    return this.examService.getQuestionsBySubject(+subjectId);
  }

  @Post('submit')
  submitAnswers(@Body() body: { answers: { questionId: number; selected: number }[] }, @Request() req) {
    return this.examService.submitAnswers(req.user.id, body.answers);
  }

  @Get('results')
  getResults(@Request() req) {
    return this.examService.getResults(req.user.id);
  }
}
