import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { AppError } from '../utils/AppError';

/**
 * Dossier privé de stockage des CV PDF (non exposé publiquement par Express).
 */
export const CV_UPLOAD_DIR = process.env.VERCEL
  ? '/tmp/findjob-cvs'
  : path.resolve(__dirname, '../../uploads/cvs');

if (!fs.existsSync(CV_UPLOAD_DIR)) {
  fs.mkdirSync(CV_UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, CV_UPLOAD_DIR);
  },
  filename: (_req, _file, cb) => {
    const safeName = `cv-${crypto.randomUUID()}.pdf`;
    cb(null, safeName);
  },
});

export const uploadCvPdf = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 Mo maximum
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const isPdf = file.mimetype === 'application/pdf' && ext === '.pdf';

    if (!isPdf) {
      cb(new AppError('Seuls les fichiers au format PDF (.pdf) sont autorisés.', 400));
      return;
    }

    cb(null, true);
  },
});
