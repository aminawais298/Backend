import { Response, NextFunction } from 'express';
import * as applicationService from '../services/applicationService';
import { AuthRequest } from '../types';
import { UnauthorizedError } from '../utils/errorHandler';

export async function submitApplication(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new UnauthorizedError();
    const result = await applicationService.submitApplication(req.user.userId, req.body);
    res.status(201).json({ success: true, data: result, message: 'Application submitted successfully' });
  } catch (err) { next(err); }
}

export async function getMyApplications(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new UnauthorizedError();
    const apps = await applicationService.getMyApplications(req.user.userId);
    res.json({ success: true, data: apps });
  } catch (err) { next(err); }
}

export async function getApplicationById(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new UnauthorizedError();
    const app = await applicationService.getApplicationById(req.params.applicationId, req.user.userId);
    res.json({ success: true, data: app });
  } catch (err) { next(err); }
}
