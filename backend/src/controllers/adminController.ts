import { Request, Response, NextFunction } from 'express';
import * as adminService from '../services/adminService';
import { AppError } from '../utils/AppError';

export async function dashboardHandler(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await adminService.getAdminDashboard();
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function listUsersHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const users = await adminService.listAdminUsers({
      q: typeof req.query.q === 'string' ? req.query.q : undefined,
      role: typeof req.query.role === 'string' ? req.query.role : undefined,
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
    });
    res.status(200).json({ success: true, data: { users } });
  } catch (error) {
    next(error);
  }
}

export async function updateUserHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await adminService.updateAdminUser(
      req.user!.id,
      String(req.params.id),
      req.body ?? {},
      req.ip
    );
    res.status(200).json({
      success: true,
      message: 'Informations utilisateur mises à jour.',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
}

export async function toggleUserStatusHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await adminService.toggleUserStatus(
      req.user!.id,
      String(req.params.id),
      req.ip
    );
    res.status(200).json({
      success: true,
      message:
        user.status === 'SUSPENDED'
          ? 'Le compte a été suspendu.'
          : 'Le compte a été réactivé.',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteUserHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await adminService.deleteAdminUser(req.user!.id, String(req.params.id), req.ip);
    res.status(200).json({ success: true, message: 'Compte utilisateur supprimé.' });
  } catch (error) {
    next(error);
  }
}

export async function listJobsHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const jobs = await adminService.listAdminJobs({
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
      sectorId: typeof req.query.sectorId === 'string' ? req.query.sectorId : undefined,
      companyId: typeof req.query.companyId === 'string' ? req.query.companyId : undefined,
      q: typeof req.query.q === 'string' ? req.query.q : undefined,
    });
    res.status(200).json({ success: true, data: { jobs } });
  } catch (error) {
    next(error);
  }
}

export async function moderateJobHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const job = await adminService.moderateAdminJob(
      req.user!.id,
      String(req.params.id),
      req.body ?? {},
      req.ip
    );
    res.status(200).json({
      success: true,
      message: "Décision appliquée sur l'offre.",
      data: { job },
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteJobHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await adminService.deleteAdminJob(req.user!.id, String(req.params.id), req.ip);
    res.status(200).json({ success: true, message: 'Offre supprimée.' });
  } catch (error) {
    next(error);
  }
}

export async function listCompaniesHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const companies = await adminService.listAdminCompanies({
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
      q: typeof req.query.q === 'string' ? req.query.q : undefined,
    });
    res.status(200).json({ success: true, data: { companies } });
  } catch (error) {
    next(error);
  }
}

export async function moderateCompanyHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const company = await adminService.moderateAdminCompany(
      req.user!.id,
      String(req.params.id),
      String(req.body?.verificationStatus ?? ''),
      req.ip
    );
    res.status(200).json({
      success: true,
      message: "Statut de l'entreprise mis à jour.",
      data: { company },
    });
  } catch (error) {
    next(error);
  }
}

export async function listReportsHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const reports = await adminService.listAdminReports(
      typeof req.query.status === 'string' ? req.query.status : undefined
    );
    res.status(200).json({ success: true, data: { reports } });
  } catch (error) {
    next(error);
  }
}

export async function handleReportHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const report = await adminService.handleAdminReport(
      req.user!.id,
      String(req.params.id),
      req.body ?? {},
      req.ip
    );
    res.status(200).json({
      success: true,
      message: 'Signalement traité et décision archivée.',
      data: { report },
    });
  } catch (error) {
    next(error);
  }
}

export async function analyticsHandler(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await adminService.getAdminReportsAnalytics();
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function getSettingsHandler(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await adminService.getPlatformSettingsData();
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function updateSettingsHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const settings = await adminService.updatePlatformSettings(
      req.user!.id,
      req.body?.settings ?? {},
      req.ip
    );
    res.status(200).json({
      success: true,
      message: 'Paramètres de la plateforme enregistrés.',
      data: { settings },
    });
  } catch (error) {
    next(error);
  }
}

export async function addReferentialHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const kind = String(req.params.kind);
    if (kind !== 'sector' && kind !== 'category' && kind !== 'skill') {
      throw new AppError('Type de référentiel inconnu.', 400);
    }
    const item = await adminService.addReferentialItem(
      req.user!.id,
      kind,
      String(req.body?.name ?? ''),
      req.ip
    );
    res.status(201).json({
      success: true,
      message: 'Élément ajouté au référentiel.',
      data: { item },
    });
  } catch (error) {
    next(error);
  }
}

export async function removeReferentialHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const kind = String(req.params.kind);
    if (kind !== 'sector' && kind !== 'category' && kind !== 'skill') {
      throw new AppError('Type de référentiel inconnu.', 400);
    }
    await adminService.removeReferentialItem(req.user!.id, kind, String(req.params.id), req.ip);
    res.status(200).json({ success: true, message: 'Élément supprimé du référentiel.' });
  } catch (error) {
    next(error);
  }
}
