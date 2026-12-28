/**
 * Classe d'erreur applicative permettant de transporter un code HTTP précis
 * (400 = mauvaise requête, 401 = non connecté, 403 = interdit, 404 = introuvable, 409 = conflit)
 * depuis un Service ou un Validateur jusqu'au middleware `errorHandler`.
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly errors?: Record<string, string>;

  constructor(message: string, statusCode = 400, errors?: Record<string, string>) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.errors = errors;
  }
}
