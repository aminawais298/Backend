import { prisma } from '../database/connection';
import { NotFoundError, ValidationError } from '../utils/errorHandler';
import { ApplicationBody } from '../types';

export async function submitApplication(userId: string, body: ApplicationBody) {
  const student = await prisma.student.findUnique({ where: { userId } });
  if (!student) throw new NotFoundError('Student profile not found');

  const program = await prisma.program.findUnique({ where: { id: body.programId } });
  if (!program) throw new NotFoundError('Program not found');

  if (program.currentStudents >= program.maxStudents) {
    throw new ValidationError('This program is full. No spots available.');
  }

  const existing = await prisma.application.findFirst({
    where: { studentId: student.id, programId: body.programId },
  });
  if (existing) throw new ValidationError('You have already applied to this program');

  const result = await prisma.$transaction(async (tx) => {
    // Update student info
    await tx.student.update({
      where: { id: student.id },
      data: {
        ...body.studentInfo,
        dateOfBirth: new Date(body.studentInfo.dateOfBirth),
        businessName: body.businessName,
        businessIdea: body.businessIdea,
        applicationStatus: 'SUBMITTED',
      },
    });

    // Upsert guardian
    await tx.guardian.upsert({
      where: { studentId: student.id },
      create: { ...body.guardianInfo, studentId: student.id },
      update: body.guardianInfo,
    });

    // Upsert academic info
    await tx.academicInfo.upsert({
      where: { studentId: student.id },
      create: { ...body.academicInfo, studentId: student.id },
      update: body.academicInfo,
    });

    // Create application
    const application = await tx.application.create({
      data: {
        studentId: student.id,
        programId: body.programId,
        status: 'SUBMITTED',
      },
    });

    // Create payment record
    const payment = await tx.payment.create({
      data: {
        studentId: student.id,
        amount: program.fee,
        paymentType: 'TUITION',
        status: 'PENDING',
        paymentMethod: body.paymentMethod as 'CARD' | 'BANK_TRANSFER' | 'JAZZ_CASH' | 'EASY_PAISA',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    // Increment program student count
    await tx.program.update({
      where: { id: body.programId },
      data: { currentStudents: { increment: 1 } },
    });

    return { application, payment };
  });

  return {
    applicationId: result.application.id,
    status: result.application.status,
    paymentId: result.payment.id,
    amount: result.payment.amount,
    message: 'Application submitted successfully! Please complete your payment to confirm enrollment.',
  };
}

export async function getMyApplications(userId: string) {
  const student = await prisma.student.findUnique({ where: { userId } });
  if (!student) throw new NotFoundError('Student not found');

  return prisma.application.findMany({
    where: { studentId: student.id },
    include: { program: { select: { name: true, startDate: true, fee: true } } },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getApplicationById(applicationId: string, userId: string) {
  const student = await prisma.student.findUnique({ where: { userId } });
  if (!student) throw new NotFoundError('Student not found');

  const application = await prisma.application.findFirst({
    where: { id: applicationId, studentId: student.id },
    include: {
      program: true,
      student: { include: { guardian: true, academicInfo: true } },
    },
  });

  if (!application) throw new NotFoundError('Application not found');
  return application;
}
