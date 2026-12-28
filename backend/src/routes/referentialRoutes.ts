import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../config/prisma';

const router = Router();

/**
 * GET /api/referentials
 * Renvoie les listes publiques de référence (secteurs, catégories d'offres, compétences)
 * utilisées dans les filtres et formulaires de la plateforme.
 */
router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const [sectors, categories, skills] = await Promise.all([
      prisma.sector.findMany({ orderBy: { name: 'asc' } }),
      prisma.jobCategory.findMany({ orderBy: { name: 'asc' } }),
      prisma.skill.findMany({ orderBy: { name: 'asc' } }),
    ]);

    res.status(200).json({
      success: true,
      data: { sectors, categories, skills },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
