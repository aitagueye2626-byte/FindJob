import { Router } from 'express';
import { Role } from '@prisma/client';
import { authenticate, authorize } from '../middlewares/authMiddleware';
import { uploadCvPdf } from '../middlewares/uploadMiddleware';
import {
  addEducationHandler,
  addExperienceHandler,
  applyToJobHandler,
  dashboardHandler,
  deleteEducationHandler,
  deleteExperienceHandler,
  getProfileHandler,
  listApplicationsHandler,
  updateProfileHandler,
  uploadCvHandler,
} from '../controllers/candidateController';

const router = Router();

// Toutes les routes /api/candidate/* sont réservées au rôle CANDIDATE
router.use(authenticate, authorize(Role.CANDIDATE));

router.get('/dashboard', dashboardHandler);

router.get('/profile', getProfileHandler);
router.put('/profile', updateProfileHandler);

router.post('/experiences', addExperienceHandler);
router.delete('/experiences/:id', deleteExperienceHandler);

router.post('/educations', addEducationHandler);
router.delete('/educations/:id', deleteEducationHandler);

router.post('/cv', uploadCvPdf.single('cv'), uploadCvHandler);

router.get('/applications', listApplicationsHandler);
router.post('/applications', applyToJobHandler);

export default router;
