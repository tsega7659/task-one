# TODO List for Automated Exam Generator Backend

## 1. Update Prisma Schema ✅
- Add models: User (with roles), Subject, Question, Answer, Result.

## 2. Install Dependencies ✅
- Install: @nestjs/jwt, @nestjs/passport, passport-jwt, bcrypt, @types/bcrypt, multer, mammoth (for .docx), pdf-parse (for .pdf), class-validator, class-transformer.

## 3. Create Auth Module
- Implement JWT-based authentication with login endpoint.

## 4. Expand Exam Module
- Add file upload endpoint for admin.
- Implement parsing logic to extract MCQs from .docx/.pdf files.
- Save parsed questions to DB under subjects.

## 5. Create Subjects Module
- Implement CRUD operations for subjects (admin only).

## 6. Create Results Module
- Track student submissions and calculate scores.

## 7. Seed Database
- Populate with one admin and two students (credentials: admin@example.com/pass123, student1@example.com/pass123, student2@example.com/pass123).

## 8. Implement APIs
- Admin: Upload file, view subjects/questions.
- Students: Get subjects, take quiz, submit answers, view results.
- Ensure questions are grouped by subject.

## 9. Followup Steps
- Run `npx prisma migrate dev` to apply schema changes.
- Run `npx prisma db seed` to populate initial data.
- Test endpoints with Postman.
- Verify parsing with sample files.

## Progress Tracking
- [x] Create PrismaService and PrismaModule
- [x] Implement Auth Module
- [x] Create Subjects Module
- [x] Expand Exam Module
- [x] Create Results Module (integrated in ExamService)
- [x] Seed Database
- [x] Implement APIs
- [x] Followup Steps
