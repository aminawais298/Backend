import { Response, NextFunction } from 'express';
import * as studentService from '../services/studentService';
import { AuthRequest } from '../types';
import { UnauthorizedError } from '../utils/errorHandler';

export async function getMyProfile(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new UnauthorizedError();
    const student = await studentService.getStudentByUserId(req.user.userId);
    res.json({ success: true, data: student });
  } catch (err) { next(err); }
}

export async function updateMyProfile(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new UnauthorizedError();
    const student = await studentService.updateStudent(req.user.userId, req.body);
    res.json({ success: true, data: student, message: 'Profile updated successfully' });
  } catch (err) { next(err); }
}

export async function getMyDashboard(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new UnauthorizedError();
    const dashboard = await studentService.getDashboardData(req.user.userId);
    res.json({ success: true, data: dashboard });
  } catch (err) { next(err); }
}

export async function getMyBusinessLogs(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new UnauthorizedError();
    const logs = await studentService.getBusinessLogs(req.user.userId);
    res.json({ success: true, data: logs });
  } catch (err) { next(err); }
}

export async function createBusinessLog(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new UnauthorizedError();
    const log = await studentService.createBusinessLog(req.user.userId, req.body);
    res.status(201).json({ success: true, data: log, message: 'Business log added successfully' });
  } catch (err) { next(err); }
}

export async function getStudentProfile(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const student = await studentService.getStudentById(req.params.studentId);
    res.json({ success: true, data: student });
  } catch (err) { next(err); }
}
