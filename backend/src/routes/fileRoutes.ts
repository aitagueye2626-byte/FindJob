import { Router, Request, Response, NextFunction } from 'express';
import { authenticate } from '../middlewares/authMiddleware';
import { resolveProtectedCvFile } from '../services/candidateService';

const router = Router();

/**
 * GET /api/files/cv/:candidateId
 * Sert un CV PDF uniquement après vérification des droits (candidat propriétaire,
 * recruteur destinataire d'une candidature, ou administrateur).
 */
router.get(
  '/cv/:candidateId',
  authenticate,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { buffer, absolutePath, originalName } = await resolveProtectedCvFile(
        req.user!,
        String(req.params.candidateId)
      );

      const disposition = req.query.download === '1' ? 'attachment' : 'inline';
      const safeHeaderName = originalName.replace(/["\r\n]/g, '_');

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `${disposition}; filename="${safeHeaderName}"`);
      if (buffer) {
        res.send(buffer);
        return;
      }
      res.sendFile(absolutePath!);
    } catch (error) {
      next(error);
    }
  }
);

export default router;
