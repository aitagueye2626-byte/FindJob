import { Router } from 'express';
import { Role } from '@prisma/client';
import { authenticate, authorize } from '../middlewares/authMiddleware';
import {
  createJobHandler,
  dashboardHandler,
  deleteJobHandler,
  getCompanyHandler,
  getJobHandler,
  listApplicationsHandler,
  listJobsHandler,
  togglePauseJobHandler,
  updateApplicationHandler,
  updateCompanyHandler,
  updateJobHandler,
} from '../controllers/recruiterController';

const router = Router();

// Toutes les routes /api/recruiter/* sont réservées au rôle RECRUITER
router.use(authenticate, authorize(Role.RECRUITER));

router.get('/dashboard', dashboardHandler);

router.get('/company', getCompanyHandler);
router.put('/company', updateCompanyHandler);

router.get('/jobs', listJobsHandler);
router.post('/jobs', createJobHandler);
router.get('/jobs/:id', getJobHandler);
router.put('/jobs/:id', updateJobHandler);
router.patch('/jobs/:id/pause', togglePauseJobHandler);
router.delete('/jobs/:id', deleteJobHandler);

router.get('/applications', listApplicationsHandler);
router.patch('/applications/:id', updateApplicationHandler);

export default router;
