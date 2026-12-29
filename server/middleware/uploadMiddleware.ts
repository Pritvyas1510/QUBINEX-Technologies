import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import path from 'node:path';

export const RESUME_MIMES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

export const IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp']);

const MIME_BY_EXT: Record<string, string> = {
  '.pdf': 'application/pdf', '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
};
export const upload = multer({
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype || file.mimetype === 'application/octet-stream') {
      file.mimetype = MIME_BY_EXT[path.extname(file.originalname).toLowerCase()] || file.mimetype;
    }
    cb(null, true); // controllers still check actual file signatures and allowed field MIME
  },
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB per file
    files: 4,
    fields: 20,
    fieldSize: 16 * 1024,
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
