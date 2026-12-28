import jwt, { SignOptions } from 'jsonwebtoken';
import { Role } from '@prisma/client';
import { env } from '../config/env';

/**
 * Contenu minimal stocké à l'intérieur du jeton JWT.
 * On n'y met jamais de données sensibles (jamais de mot de passe).
 */
export interface JwtPayloadData {
  userId: string;
  role: Role;
}

export function signToken(payload: JwtPayloadData): string {
  const options: SignOptions = {
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
  };

  return jwt.sign(payload, env.jwtSecret, options);
}

export function verifyToken(token: string): JwtPayloadData {
  return jwt.verify(token, env.jwtSecret) as JwtPayloadData;
}
