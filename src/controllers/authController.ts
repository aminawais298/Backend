import { Request, Response, NextFunction } from 'express';
import * as authService from '../services/authService';
import { AuthRequest } from '../types';
import { verifyRefreshToken } from '../utils/jwt';
import { UnauthorizedError } from '../utils/errorHandler';

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await authService.registerUser(req.body);
    res.status(201).json({ success: true, data: result, message: 'Account created successfully' });
  } catch (err) { next(err); }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await authService.loginUser(req.body);
    res.json({ success: true, data: result, message: 'Login successful' });
  } catch (err) { next(err); }
}

export async function logout(req: AuthRequest, res: Response) {
  res.json({ success: true, message: 'Logged out successfully' });
}

export async function refreshToken(req: Request, res: Response, next: NextFunction) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) throw new UnauthorizedError('Refresh token required');
    const payload = verifyRefreshToken(refreshToken);
    const tokens = await authService.refreshTokens(payload.userId);
    res.json({ success: true, data: tokens });
  } catch (err) { next(err); }
}

export async function getMe(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new UnauthorizedError();
    res.json({ success: true, data: req.user });
  } catch (err) { next(err); }
}
