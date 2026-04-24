import { prisma } from '../database/connection';
import { NotFoundError } from '../utils/errorHandler';

export async function getAllPrograms() {
  return prisma.program.findMany({
    orderBy: { startDate: 'asc' },
    include: {
      cohort: { select: { name: true } },
      _count: { select: { applications: true } },
    },
  });
}

export async function getProgramById(programId: string) {
  const program = await prisma.program.findUnique({
    where: { id: programId },
    include: {
      cohort: true,
      _count: { select: { applications: true } },
    },
  });

  if (!program) throw new NotFoundError('Program not found');
  return program;
}

export async function getCohortMembers(programId: string) {
  const program = await prisma.program.findUnique({
    where: { id: programId },
    include: {
      cohort: {
        include: {
          students: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              businessName: true,
              businessIdea: true,
              profileImage: true,
              businessMetrics: true,
              city: true,
            },
          },
        },
      },
    },
  });

  if (!program) throw new NotFoundError('Program not found');
  return program.cohort?.students || [];
}
