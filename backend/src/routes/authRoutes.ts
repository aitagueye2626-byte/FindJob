import { Router } from 'express';
import {
  forgotPasswordHandler,
  loginHandler,
  logoutHandler,
  meHandler,
  registerCandidateHandler,
  registerRecruiterHandler,
  resetPasswordHandler,
} from '../controllers/authController';
import { authenticate } from '../middlewares/authMiddleware';

const router = Router();

// Inscriptions publiques (uniquement Candidat ou Recruteur — jamais Admin)
router.post('/register/candidate', registerCandidateHandler);
router.post('/register/recruiter', registerRecruiterHandler);

// Connexion / Déconnexion
router.post('/login', loginHandler);
router.post('/logout', authenticate, logoutHandler);

// Récupération du profil actuellement connecté via son token JWT
router.get('/me', authenticate, meHandler);

// Mot de passe oublié & Réinitialisation
router.post('/forgot-password', forgotPasswordHandler);
router.post('/reset-password', resetPasswordHandler);

export default router;
