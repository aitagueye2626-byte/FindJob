import { Router, Request, Response, NextFunction } from 'express';
import { JobStatus, Role } from '@prisma/client';
import { prisma } from '../config/prisma';
import { authenticate, authorize } from '../middlewares/authMiddleware';
import { AppError } from '../utils/AppError';

const router = Router();

// Toutes les routes de favoris nécessitent d'être connecté en tant que CANDIDATE
router.use(authenticate, authorize(Role.CANDIDATE));

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const favorites = await prisma.favorite.findMany({
      where: { userId: req.user!.id },
      include: {
        job: {
          include: {
            company: {
              select: {
                id: true,
                name: true,
                logoUrl: true,
                city: true,
                country: true,
                verificationStatus: true,
                sector: true,
              },
            },
            category: true,
            skills: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.status(200).json({
      success: true,
      data: { favorites },
    });
  } catch (error) {
    next(error);
  }
});

router.post('/:jobId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const jobId = String(req.params.jobId);
    const job = await prisma.job.findFirst({
      where: { id: jobId, status: JobStatus.PUBLISHED },
    });

    if (!job) {
      throw new AppError('Offre introuvable.', 404);
    }

    const favorite = await prisma.favorite.upsert({
      where: {
        userId_jobId: {
          userId: req.user!.id,
          jobId,
        },
      },
      update: {},
      create: {
        userId: req.user!.id,
        jobId,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Offre ajoutée à vos favoris.',
      data: { favorite },
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:jobId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const jobId = String(req.params.jobId);
    await prisma.favorite.deleteMany({
      where: {
        userId: req.user!.id,
        jobId,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Offre retirée de vos favoris.',
    });
  } catch (error) {
    next(error);
  }
});

export default router;
