import { Request, Response, NextFunction } from 'express';
import * as publicJobService from '../services/publicJobService';

export async function publicStatsHandler(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await publicJobService.getPublicStats();
    res.status(200).json({ success: true, data });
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
    const jobs = await publicJobService.listPublishedJobs({
      q: typeof req.query.q === 'string' ? req.query.q : undefined,
      city: typeof req.query.city === 'string' ? req.query.city : undefined,
      categoryId: typeof req.query.categoryId === 'string' ? req.query.categoryId : undefined,
      contractType: typeof req.query.contractType === 'string' ? req.query.contractType : undefined,
      experienceLevel:
        typeof req.query.experienceLevel === 'string' ? req.query.experienceLevel : undefined,
      minSalary: req.query.minSalary ? Number(req.query.minSalary) : undefined,
      sort:
        req.query.sort === 'oldest' || req.query.sort === 'salary_desc'
          ? req.query.sort
          : 'recent',
    });

    res.status(200).json({
      success: true,
      data: { jobs },
    });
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
    const job = await publicJobService.getPublishedJobById(String(req.params.id));
    res.status(200).json({
      success: true,
      data: { job },
    });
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
    const companies = await publicJobService.listPublicCompanies(
      typeof req.query.q === 'string' ? req.query.q : undefined,
      typeof req.query.sectorId === 'string' ? req.query.sectorId : undefined,
      typeof req.query.city === 'string' ? req.query.city : undefined
    );

    res.status(200).json({
      success: true,
      data: { companies },
    });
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
    const company = await publicJobService.getPublicCompanyById(String(req.params.id));
    res.status(200).json({
      success: true,
      data: { company },
    });
  } catch (error) {
    next(error);
  }
}
