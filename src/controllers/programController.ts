import { Request, Response, NextFunction } from 'express';
import * as programService from '../services/programService';

export async function getAllPrograms(req: Request, res: Response, next: NextFunction) {
  try {
    const programs = await programService.getAllPrograms();
    res.json({ success: true, data: programs });
  } catch (err) { next(err); }
}

export async function getProgramById(req: Request, res: Response, next: NextFunction) {
  try {
    const program = await programService.getProgramById(req.params.programId);
    res.json({ success: true, data: program });
  } catch (err) { next(err); }
}

export async function getCohortMembers(req: Request, res: Response, next: NextFunction) {
  try {
    const members = await programService.getCohortMembers(req.params.programId);
    res.json({ success: true, data: members });
  } catch (err) { next(err); }
}
