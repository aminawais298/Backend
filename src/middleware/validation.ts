import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { ValidationError } from '../utils/errorHandler';

export function validate(schema: Joi.ObjectSchema) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
      const details = error.details.map((d) => ({ field: d.path.join('.'), message: d.message }));
      next(new ValidationError('Validation failed', details));
      return;
    }
    next();
  };
}

export const schemas = {
  register: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(8).required(),
    firstName: Joi.string().min(2).required(),
    lastName: Joi.string().min(2).required(),
    phone: Joi.string().min(10).required(),
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  }),

  application: Joi.object({
    programId: Joi.string().uuid().required(),
    studentInfo: Joi.object({
      firstName: Joi.string().required(),
      lastName: Joi.string().required(),
      phone: Joi.string().required(),
      dateOfBirth: Joi.string().isoDate().required(),
      gender: Joi.string().valid('Male', 'Female', 'Other').required(),
      nationality: Joi.string().required(),
      religion: Joi.string().optional(),
      cnicNumber: Joi.string().optional(),
      postalAddress: Joi.string().required(),
      streetOrArea: Joi.string().optional(),
      city: Joi.string().required(),
      country: Joi.string().required(),
      currentOccupation: Joi.string().optional(),
      experienceYears: Joi.number().min(0).optional(),
    }).required(),
    guardianInfo: Joi.object({
      firstName: Joi.string().required(),
      lastName: Joi.string().required(),
      relationship: Joi.string().required(),
      phone: Joi.string().required(),
      email: Joi.string().email().optional(),
      address: Joi.string().optional(),
    }).required(),
    academicInfo: Joi.object({
      previousQualification: Joi.string().required(),
      institution: Joi.string().required(),
      graduationYear: Joi.number().integer().min(1990).max(2030).optional(),
      gpa: Joi.number().min(0).max(4).optional(),
      field: Joi.string().optional(),
    }).required(),
    businessIdea: Joi.string().min(50).required(),
    businessName: Joi.string().required(),
    paymentMethod: Joi.string().valid('CARD', 'BANK_TRANSFER', 'JAZZ_CASH', 'EASY_PAISA').required(),
  }),

  businessLog: Joi.object({
    month: Joi.number().integer().min(1).max(12).required(),
    revenue: Joi.number().min(0).required(),
    customers: Joi.number().integer().min(0).required(),
    milestones: Joi.string().optional(),
    challenges: Joi.string().optional(),
    nextSteps: Joi.string().optional(),
    notes: Joi.string().optional(),
  }),

  updateStudent: Joi.object({
    firstName: Joi.string().optional(),
    lastName: Joi.string().optional(),
    phone: Joi.string().optional(),
    postalAddress: Joi.string().optional(),
    city: Joi.string().optional(),
    country: Joi.string().optional(),
    businessName: Joi.string().optional(),
    businessIdea: Joi.string().optional(),
    currentOccupation: Joi.string().optional(),
    experienceYears: Joi.number().optional(),
    profileImage: Joi.string().uri().optional(),
  }),
};
