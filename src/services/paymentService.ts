import { prisma } from '../database/connection';
import { NotFoundError } from '../utils/errorHandler';

export async function initiatePayment(userId: string, applicationId: string, paymentMethod: string) {
  const student = await prisma.student.findUnique({ where: { userId } });
  if (!student) throw new NotFoundError('Student not found');

  const payment = await prisma.payment.findFirst({
    where: { studentId: student.id, status: 'PENDING' },
  });

  if (!payment) throw new NotFoundError('No pending payment found');

  // In production: integrate with Stripe/JazzCash here
  // For now, return mock payment info
  return {
    paymentId: payment.id,
    status: 'PENDING',
    amount: payment.amount,
    paymentMethod,
    instructions: paymentMethod === 'BANK_TRANSFER'
      ? { bankName: 'HBL', accountTitle: 'Intellorium Business School', accountNumber: '1234567890', iban: 'PK36HABB0000001234567890' }
      : paymentMethod === 'JAZZ_CASH'
      ? { mobileAccount: '0300-1234567', accountTitle: 'Intellorium' }
      : { message: 'Card payment gateway coming soon' },
  };
}

export async function getMyPayments(userId: string) {
  const student = await prisma.student.findUnique({ where: { userId } });
  if (!student) throw new NotFoundError('Student not found');

  return prisma.payment.findMany({
    where: { studentId: student.id },
    orderBy: { createdAt: 'desc' },
  });
}

export async function confirmPayment(paymentId: string, transactionId: string) {
  return prisma.payment.update({
    where: { id: paymentId },
    data: {
      status: 'COMPLETED',
      amountPaid: await prisma.payment.findUnique({ where: { id: paymentId } }).then((p) => p?.amount || 0),
      transactionId,
      paymentDate: new Date(),
    },
  });
}
