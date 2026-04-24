import { Response, NextFunction } from 'express';
import * as studentService from '../services/studentService';
import { AuthRequest } from '../types';
import { UnauthorizedError } from '../utils/errorHandler';

export async function getStudentDashboard(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await studentService.getDashboardData(req.user.userId);
    res.json({ success: true, data });
  } catch (err) { next(err); }
}
