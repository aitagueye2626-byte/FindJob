import { Request, Response, NextFunction } from 'express';
import * as candidateService from '../services/candidateService';

export async function dashboardHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await candidateService.getCandidateDashboard(req.user!.id);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function getProfileHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const profile = await candidateService.getFullProfile(req.user!.id);
    res.status(200).json({ success: true, data: { profile } });
  } catch (error) {
    next(error);
  }
}

export async function updateProfileHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const profile = await candidateService.updateProfile(req.user!.id, req.body ?? {});
    res.status(200).json({
      success: true,
      message: 'Profil professionnel mis à jour.',
      data: { profile },
    });
  } catch (error) {
    next(error);
  }
}

export async function addExperienceHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const experience = await candidateService.addExperience(req.user!.id, req.body ?? {});
    res.status(201).json({
      success: true,
      message: 'Expérience ajoutée.',
      data: { experience },
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteExperienceHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await candidateService.deleteExperience(req.user!.id, String(req.params.id));
    res.status(200).json({ success: true, message: 'Expérience supprimée.' });
  } catch (error) {
    next(error);
  }
}

export async function addEducationHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const education = await candidateService.addEducation(req.user!.id, req.body ?? {});
    res.status(201).json({
      success: true,
      message: 'Formation ajoutée.',
      data: { education },
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteEducationHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await candidateService.deleteEducation(req.user!.id, String(req.params.id));
    res.status(200).json({ success: true, message: 'Formation supprimée.' });
  } catch (error) {
    next(error);
  }
}

export async function uploadCvHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const cv = await candidateService.saveUploadedCv(req.user!.id, req.file);
    res.status(200).json({
      success: true,
      message: 'Votre CV PDF a été enregistré avec succès.',
      data: { cv },
    });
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
    const applications = await candidateService.listMyApplications(req.user!.id);
    res.status(200).json({ success: true, data: { applications } });
  } catch (error) {
    next(error);
  }
}

export async function applyToJobHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const application = await candidateService.applyToJob(
      req.user!.id,
      String(req.body?.jobId ?? ''),
      req.body?.coverLetter ? String(req.body.coverLetter) : undefined
    );
    res.status(201).json({
      success: true,
      message: 'Votre candidature a été envoyée avec succès.',
      data: { application },
    });
  } catch (error) {
    next(error);
  }
}
