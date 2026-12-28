import { Router, Request, Response, NextFunction } from 'express';
import { ReportTargetType } from '@prisma/client';
import { prisma } from '../config/prisma';
import { authenticate } from '../middlewares/authMiddleware';
import { AppError } from '../utils/AppError';

const router = Router();

const VALID_TARGETS = Object.values(ReportTargetType) as string[];

/**
 * POST /api/reports
 * Permet à tout utilisateur connecté de signaler une annonce, une entreprise ou un compte.
 */
router.post('/', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const targetType = String(req.body?.targetType ?? '');
    const targetId = String(req.body?.targetId ?? '').trim();
    const reason = String(req.body?.reason ?? '').trim();
    const details = req.body?.details ? String(req.body.details).trim() : null;

    if (!VALID_TARGETS.includes(targetType) || !targetId || reason.length < 3) {
      throw new AppError('Veuillez préciser la cible et le motif du signalement.', 400);
    }

    const report = await prisma.report.create({
      data: {
        reporterId: req.user!.id,
        targetType: targetType as ReportTargetType,
        targetId,
        reason,
        details,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Votre signalement a été transmis aux administrateurs.',
      data: { report },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
