import { Request, Response, NextFunction } from 'express';
import * as paymentService from '../services/paymentService';
import { AuthRequest } from '../types';
import { UnauthorizedError } from '../utils/errorHandler';

export async function initiatePayment(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new UnauthorizedError();
    const { applicationId, paymentMethod } = req.body;
    const result = await paymentService.initiatePayment(req.user.userId, applicationId, paymentMethod);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
}

export async function getMyPayments(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new UnauthorizedError();
    const payments = await paymentService.getMyPayments(req.user.userId);
    res.json({ success: true, data: payments });
  } catch (err) { next(err); }
}

export async function webhookHandler(req: Request, res: Response, next: NextFunction) {
  try {
    // Handle payment provider webhooks
    const { paymentId, transactionId, status } = req.body;
    if (status === 'success' && paymentId && transactionId) {
      await paymentService.confirmPayment(paymentId, transactionId);
    }
    res.json({ success: true });
  } catch (err) { next(err); }
}
