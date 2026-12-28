import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';
import { env } from '../config/env';

/**
 * Middleware global de gestion des erreurs Express (toujours 4 paramètres).
 * Garantit que le client reçoit toujours une réponse JSON cohérente.
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors ? { errors: err.errors } : {}),
    });
    return;
  }

  if (env.nodeEnv === 'development') {
    console.error('[Erreur Serveur]', err);
  }

  res.status(500).json({
    success: false,
    message: 'Une erreur interne est survenue sur le serveur.',
  });
}
