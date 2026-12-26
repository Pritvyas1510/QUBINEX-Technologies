import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';

export const RESUME_MIMES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

export const IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp']);

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB per file
    files: 4,
  },
});

export function handleUploadErrors(
  err: unknown,
  _req: Request,
  res: Response,
  next: NextFunction
): void {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.status(400).json({ error: 'Uploaded file exceeds the 5 MB limit.' });
      return;
    }
    res.status(400).json({ error: 'File upload error. Please check your attachments.' });
    return;
  }
  next(err);
}
