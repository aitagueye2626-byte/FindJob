import { Router } from 'express';
import { Role } from '@prisma/client';
import { authenticate, authorize } from '../middlewares/authMiddleware';
import {
  addReferentialHandler,
  analyticsHandler,
  dashboardHandler,
  deleteJobHandler,
  deleteUserHandler,
  getSettingsHandler,
  handleReportHandler,
  listCompaniesHandler,
  listJobsHandler,
  listReportsHandler,
  listUsersHandler,
  moderateCompanyHandler,
  moderateJobHandler,
  removeReferentialHandler,
  toggleUserStatusHandler,
  updateSettingsHandler,
  updateUserHandler,
} from '../controllers/adminController';

const router = Router();

// Double protection obligatoire : authentification JWT + rôle strict ADMIN
router.use(authenticate, authorize(Role.ADMIN));

router.get('/dashboard', dashboardHandler);

router.get('/users', listUsersHandler);
router.put('/users/:id', updateUserHandler);
router.patch('/users/:id/status', toggleUserStatusHandler);
router.delete('/users/:id', deleteUserHandler);

router.get('/jobs', listJobsHandler);
router.patch('/jobs/:id/moderate', moderateJobHandler);
router.delete('/jobs/:id', deleteJobHandler);

router.get('/companies', listCompaniesHandler);
router.patch('/companies/:id/moderate', moderateCompanyHandler);

router.get('/reports', listReportsHandler);
router.patch('/reports/:id', handleReportHandler);

router.get('/analytics', analyticsHandler);

router.get('/settings', getSettingsHandler);
router.put('/settings', updateSettingsHandler);
router.post('/referentials/:kind', addReferentialHandler);
router.delete('/referentials/:kind/:id', removeReferentialHandler);

export default router;
