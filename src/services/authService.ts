import { prisma } from '../database/connection';
import { hashPassword, comparePassword, validatePasswordStrength } from '../utils/password';
import { generateToken, generateRefreshToken } from '../utils/jwt';
import { ConflictError, UnauthorizedError, ValidationError } from '../utils/errorHandler';
import { RegisterBody, LoginBody } from '../types';

export async function registerUser(body: RegisterBody) {
  const { email, password, firstName, lastName, phone } = body;

  const strengthCheck = validatePasswordStrength(password);
  if (!strengthCheck.valid) throw new ValidationError(strengthCheck.message!);

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) throw new ConflictError('An account with this email already exists');

  const hashedPassword = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      role: 'STUDENT',
      student: {
        create: {
          firstName,
          lastName,
          phone,
        },
      },
    },
    include: { student: true },
  });

  const payload = { userId: user.id, email: user.email, role: user.role };
  const token = generateToken(payload);
  const refreshToken = generateRefreshToken(payload);

  return {
    token,
    refreshToken,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      firstName: user.student?.firstName,
      lastName: user.student?.lastName,
      studentId: user.student?.id,
    },
  };
}

export async function loginUser(body: LoginBody) {
  const { email, password } = body;

  const user = await prisma.user.findUnique({
    where: { email },
    include: { student: true },
  });

  if (!user) throw new UnauthorizedError('Invalid email or password');

  const passwordMatch = await comparePassword(password, user.password);
  if (!passwordMatch) throw new UnauthorizedError('Invalid email or password');

  const payload = { userId: user.id, email: user.email, role: user.role };
  const token = generateToken(payload);
  const refreshToken = generateRefreshToken(payload);

  const hasApplication = user.student
    ? await prisma.application.count({ where: { studentId: user.student.id } }) > 0
    : false;

  return {
    token,
    refreshToken,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      firstName: user.student?.firstName,
      lastName: user.student?.lastName,
      studentId: user.student?.id,
      applicationStatus: user.student?.applicationStatus,
    },
    redirectUrl: hasApplication ? '/dashboard' : '/apply',
  };
}

export async function refreshTokens(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new UnauthorizedError('User not found');

  const payload = { userId: user.id, email: user.email, role: user.role };
  const token = generateToken(payload);
  const refreshToken = generateRefreshToken(payload);

  return { token, refreshToken };
}
