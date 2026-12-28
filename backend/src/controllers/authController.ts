import { Request, Response, NextFunction } from 'express';
import * as authService from '../services/authService';
import {
  validateLogin,
  validateRegisterCandidate,
  validateRegisterRecruiter,
} from '../validators/authValidator';

export async function registerCandidateHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const input = validateRegisterCandidate(req.body ?? {});
    const result = await authService.registerCandidate(input);

    res.status(201).json({
      success: true,
      message: 'Compte candidat créé avec succès.',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function registerRecruiterHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const input = validateRegisterRecruiter(req.body ?? {});
    const result = await authService.registerRecruiter(input);

    res.status(201).json({
      success: true,
      message: 'Compte recruteur et profil entreprise créés avec succès.',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function loginHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const input = validateLogin(req.body ?? {});
    const result = await authService.login(input);

    res.status(200).json({
      success: true,
      message: 'Connexion réussie.',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function meHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await authService.getAuthenticatedUser(req.user!.id);

    res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (error) {
    next(error);
  }
}

export function logoutHandler(_req: Request, res: Response): void {
  res.status(200).json({
    success: true,
    message: 'Déconnexion effectuée avec succès.',
  });
}

export async function forgotPasswordHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await authService.requestPasswordReset(req.body?.email);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
}

export async function resetPasswordHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await authService.resetPassword(req.body?.token, req.body?.password);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
}
