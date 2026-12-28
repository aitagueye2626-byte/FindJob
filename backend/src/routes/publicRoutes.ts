import { Router } from 'express';
import {
  getCompanyHandler,
  getJobHandler,
  listCompaniesHandler,
  listJobsHandler,
  publicStatsHandler,
} from '../controllers/publicJobController';

const router = Router();

// Statistiques publiques & catégories avec compteurs
router.get('/public/stats', publicStatsHandler);

// Offres d'emploi publiées
router.get('/jobs', listJobsHandler);
router.get('/jobs/:id', getJobHandler);

// Annuaire et fiches détaillées des entreprises
router.get('/companies', listCompaniesHandler);
router.get('/companies/:id', getCompanyHandler);

export default router;
