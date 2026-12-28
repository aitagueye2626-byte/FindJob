import { Request, Response, NextFunction } from 'express';
import * as recruiterService from '../services/recruiterService';

export async function dashboardHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await recruiterService.getRecruiterDashboard(req.user!.id);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function getCompanyHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const company = await recruiterService.getCompanyProfile(req.user!.id);
    res.status(200).json({ success: true, data: { company } });
  } catch (error) {
    next(error);
  }
}

export async function updateCompanyHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const company = await recruiterService.updateCompanyProfile(req.user!.id, req.body ?? {});
    res.status(200).json({
      success: true,
      message: 'Profil de votre entreprise mis à jour.',
      data: { company },
    });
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
    const jobs = await recruiterService.listRecruiterJobs(req.user!.id);
    res.status(200).json({ success: true, data: { jobs } });
  } catch (error) {
    next(error);
  }
}

export async function getJobHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const job = await recruiterService.getRecruiterJobById(req.user!.id, String(req.params.id));
    res.status(200).json({ success: true, data: { job } });
  } catch (error) {
    next(error);
  }
}

export async function createJobHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const job = await recruiterService.createRecruiterJob(req.user!.id, req.body ?? {});
    res.status(201).json({
      success: true,
      message:
        job.status === 'PUBLISHED'
          ? 'Votre offre a été publiée immédiatement.'
          : 'Votre offre a été enregistrée et est en attente de validation par un administrateur.',
      data: { job },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateJobHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const job = await recruiterService.updateRecruiterJob(
      req.user!.id,
      String(req.params.id),
      req.body ?? {}
    );
    res.status(200).json({
      success: true,
      message: "L'offre a été modifiée avec succès.",
      data: { job },
    });
  } catch (error) {
    next(error);
  }
}

export async function togglePauseJobHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const job = await recruiterService.togglePauseRecruiterJob(req.user!.id, String(req.params.id));
    res.status(200).json({
      success: true,
      message:
        job.status === 'PAUSED'
          ? "L'offre a été mise en pause."
          : "L'offre est de nouveau visible publiquement.",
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
    await recruiterService.deleteRecruiterJob(req.user!.id, String(req.params.id));
    res.status(200).json({ success: true, message: "L'offre a été supprimée." });
  } catch (error) {
    next(error);
  }
}

export async function listApplicationsHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const applications = await recruiterService.listRecruiterApplications(req.user!.id, {
      jobId: typeof req.query.jobId === 'string' ? req.query.jobId : undefined,
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
    });
    res.status(200).json({ success: true, data: { applications } });
  } catch (error) {
    next(error);
  }
}

export async function updateApplicationHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const application = await recruiterService.updateRecruiterApplication(
      req.user!.id,
      String(req.params.id),
      req.body ?? {}
    );
    res.status(200).json({
      success: true,
      message: 'Candidature mise à jour.',
      data: { application },
    });
  } catch (error) {
    next(error);
  }
}
