import { Request, Response, NextFunction } from 'express';
import { Role, UserStatus } from '@prisma/client';
import { prisma } from '../config/prisma';
import { AppError } from '../utils/AppError';
import { verifyToken } from '../utils/jwt';

/**
 * Informations de l'utilisateur authentifié attachées à `req.user`.
 */
export interface AuthenticatedUser {
  id: string;
  email: string;
  role: Role;
}

// Extension du type Express.Request en TypeScript pour reconnaître `req.user`
declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

/**
 * Middleware 1 : Vérifie que l'utilisateur est bien connecté avec un JWT valide
 * ET que son compte est toujours actif en base de données.
 */
export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Authentification requise. Veuillez vous connecter.', 401);
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new AppError('Jeton d’authentification manquant.', 401);
    }

    let payload;
    try {
      payload = verifyToken(token);
    } catch {
      throw new AppError('Session expirée ou jeton invalide. Veuillez vous reconnecter.', 401);
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, email: true, role: true, status: true },
    });

    if (!user) {
      throw new AppError('Compte utilisateur introuvable.', 401);
    }

    if (user.status === UserStatus.SUSPENDED) {
      throw new AppError(
        'Votre compte a été suspendu par un administrateur. Contactez le support.',
        403
      );
    }

    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
    };

    next();
  } catch (error) {
    next(error);
  }
}

/**
 * Middleware 2 : Vérifie que le rôle de l'utilisateur figure dans la liste autorisée.
 * Exemple d'utilisation : `router.get('/admin/stats', authenticate, authorize(Role.ADMIN), ...)`
 */
export function authorize(...allowedRoles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError('Authentification requise.', 401));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(
        new AppError(
          'Accès refusé : vous ne disposez pas des permissions nécessaires pour cette action.',
          403
        )
      );
      return;
    }

    next();
  };
}
