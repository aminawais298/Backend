import { prisma } from '../database/connection';
import { NotFoundError } from '../utils/errorHandler';

export async function getStudentByUserId(userId: string) {
  const student = await prisma.student.findUnique({
    where: { userId },
    include: {
      user: { select: { email: true, emailVerified: true } },
      guardian: true,
      academicInfo: true,
      cohort: true,
      payments: { orderBy: { createdAt: 'desc' } },
      businessLogs: { orderBy: { month: 'asc' } },
      applications: {
        include: { program: true },
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!student) throw new NotFoundError('Student profile not found');
  return student;
}

export async function getStudentById(studentId: string) {
  const student = await prisma.student.findUnique({
    where: { id: studentId },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      businessName: true,
      businessIdea: true,
      profileImage: true,
      city: true,
      country: true,
      businessMetrics: true,
      cohort: { select: { name: true } },
    },
  });

  if (!student) throw new NotFoundError('Student not found');
  return student;
}

export async function updateStudent(userId: string, data: Record<string, unknown>) {
  const student = await prisma.student.findUnique({ where: { userId } });
  if (!student) throw new NotFoundError('Student not found');

  return prisma.student.update({
    where: { userId },
    data,
    include: { user: { select: { email: true } }, guardian: true, academicInfo: true },
  });
}

export async function getBusinessLogs(userId: string) {
  const student = await prisma.student.findUnique({ where: { userId } });
  if (!student) throw new NotFoundError('Student not found');

  return prisma.businessLog.findMany({
    where: { studentId: student.id },
    orderBy: { month: 'asc' },
  });
}

export async function createBusinessLog(userId: string, data: {
  month: number;
  revenue: number;
  customers: number;
  milestones?: string;
  challenges?: string;
  nextSteps?: string;
  notes?: string;
}) {
  const student = await prisma.student.findUnique({ where: { userId } });
  if (!student) throw new NotFoundError('Student not found');

  const log = await prisma.businessLog.create({
    data: { ...data, studentId: student.id },
  });

  // Update student business metrics
  const allLogs = await prisma.businessLog.findMany({ where: { studentId: student.id } });
  const totalRevenue = allLogs.reduce((sum, l) => sum + l.revenue, 0);
  const totalCustomers = allLogs.reduce((sum, l) => sum + l.customers, 0);

  await prisma.student.update({
    where: { id: student.id },
    data: {
      businessMetrics: {
        totalRevenue,
        totalCustomers,
        lastUpdated: new Date().toISOString(),
      },
    },
  });

  return log;
}

export async function getDashboardData(userId: string) {
  const student = await prisma.student.findUnique({
    where: { userId },
    include: {
      businessLogs: { orderBy: { month: 'asc' } },
      cohort: { include: { students: { select: { id: true, firstName: true, lastName: true, businessName: true, businessMetrics: true, profileImage: true } } } },
      applications: { include: { program: true }, orderBy: { createdAt: 'desc' } },
    },
  });

  if (!student) throw new NotFoundError('Student not found');

  const currentApp = student.applications[0];
  const program = currentApp?.program;
  const monthsCompleted = student.businessLogs.length;
  const progressPercentage = program ? Math.round((monthsCompleted / (program.duration || 12)) * 100) : 0;

  const totalRevenue = student.businessLogs.reduce((sum, l) => sum + l.revenue, 0);
  const totalCustomers = student.businessLogs.reduce((sum, l) => sum + l.customers, 0);

  const lastLog = student.businessLogs[student.businessLogs.length - 1];
  const prevLog = student.businessLogs[student.businessLogs.length - 2];
  const monthlyGrowth = lastLog && prevLog && prevLog.revenue > 0
    ? Math.round(((lastLog.revenue - prevLog.revenue) / prevLog.revenue) * 100)
    : 0;

  const cohortStudents = student.cohort?.students || [];
  const cohortRevenues = cohortStudents.map((s) => {
    const metrics = s.businessMetrics as { totalRevenue?: number } | null;
    return metrics?.totalRevenue || 0;
  });
  const avgCohortRevenue = cohortRevenues.length > 0
    ? Math.round(cohortRevenues.reduce((a, b) => a + b, 0) / cohortRevenues.length)
    : 0;

  const sortedCohort = [...cohortStudents].sort((a, b) => {
    const aMetrics = a.businessMetrics as { totalRevenue?: number } | null;
    const bMetrics = b.businessMetrics as { totalRevenue?: number } | null;
    return (bMetrics?.totalRevenue || 0) - (aMetrics?.totalRevenue || 0);
  });
  const yourRank = sortedCohort.findIndex((s) => s.id === student.id) + 1;

  return {
    overview: {
      enrolledProgram: program?.name || 'Not enrolled',
      monthsCompleted,
      progressPercentage,
      currentMonth: monthsCompleted + 1,
      studentName: `${student.firstName} ${student.lastName}`,
    },
    businessMetrics: {
      totalRevenue,
      totalCustomers,
      monthlyGrowth,
      targetRevenue: 200000,
      targetAchievement: Math.round((totalRevenue / 200000) * 100),
    },
    cohortStats: {
      totalStudents: cohortStudents.length,
      averageRevenue: avgCohortRevenue,
      yourRank: yourRank || 0,
    },
    cohortNetwork: sortedCohort.slice(0, 12).map((s) => ({
      id: s.id,
      name: `${s.firstName} ${s.lastName}`,
      businessName: s.businessName || 'Building...',
      profileImage: s.profileImage,
      revenue: (s.businessMetrics as { totalRevenue?: number } | null)?.totalRevenue || 0,
    })),
    recentLogs: student.businessLogs.slice(-3).reverse(),
    businessLogChart: student.businessLogs.map((l) => ({
      month: `Month ${l.month}`,
      revenue: l.revenue,
      customers: l.customers,
    })),
  };
}
