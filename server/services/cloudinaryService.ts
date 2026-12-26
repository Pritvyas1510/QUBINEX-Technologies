import { v2 as cloudinary } from 'cloudinary';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

export const UPLOAD_ROOT = path.resolve(process.cwd(), 'uploads');

const ALLOWED_FOLDERS = new Set(['resumes', 'photos', 'signatures', 'projects']);

const MIME_TO_EXT: Record<string, string> = {
  'application/pdf': '.pdf',
  'application/msword': '.doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
};

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim()
  );
}

function configureCloudinary() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME?.trim(),
    api_key: process.env.CLOUDINARY_API_KEY?.trim(),
    api_secret: process.env.CLOUDINARY_API_SECRET?.trim(),
    secure: true,
  });
}

export interface StoredFileResult {
  url: string;
  publicId: string;
  provider: 'cloudinary' | 'local';
}

export async function uploadBufferToStorage(params: {
  buffer: Buffer;
  mimeType: string;
  folder: 'resumes' | 'photos' | 'signatures' | 'projects';
  resourceType: 'image' | 'raw';
}): Promise<StoredFileResult> {
  const { buffer, mimeType, folder, resourceType } = params;
  if (!ALLOWED_FOLDERS.has(folder)) {
    throw new Error('Invalid upload folder');
  }
  const ext = MIME_TO_EXT[mimeType];
  if (!ext) {
    throw new Error('Unsupported file format');
  }

  const fileId = crypto.randomUUID();

  if (isCloudinaryConfigured()) {
    configureCloudinary();
    const result = await new Promise<{ secure_url: string; public_id: string }>(
      (resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: `qubinex/${folder}`,
            public_id: fileId,
            resource_type: resourceType,
          },
          (error, uploaded) => {
            if (error || !uploaded) {
              reject(error ?? new Error('Cloudinary upload failed'));
              return;
            }
            resolve({
              secure_url: uploaded.secure_url,
              public_id: uploaded.public_id,
            });
          }
        );
        stream.end(buffer);
      }
    );
    return {
      url: result.secure_url,
      publicId: result.public_id,
      provider: 'cloudinary',
    };
  }

  // Confined local fallback for preview before Cloudinary credentials are added
  const targetDir = path.resolve(UPLOAD_ROOT, folder);
  if (!targetDir.startsWith(UPLOAD_ROOT + path.sep)) {
    throw new Error('Invalid storage path');
  }
  await fs.promises.mkdir(targetDir, { recursive: true });
  const filename = `${fileId}${ext}`;
  const fullPath = path.resolve(targetDir, filename);
  if (!fullPath.startsWith(targetDir + path.sep)) {
    throw new Error('Invalid file path');
  }
  await fs.promises.writeFile(fullPath, buffer);
  return {
    url: `/api/uploads/${folder}/${filename}`,
    publicId: `${folder}/${filename}`,
    provider: 'local',
  };
}

export function resolveSafeUploadPath(folder: string, filename: string): string | null {
  if (!ALLOWED_FOLDERS.has(folder)) return null;
  if (!/^[0-9a-f-]{36}\.(pdf|doc|docx|png|jpg|webp)$/i.test(filename)) return null;
  const resolved = path.resolve(UPLOAD_ROOT, folder, filename);
  if (!resolved.startsWith(UPLOAD_ROOT + path.sep)) return null;
  return resolved;
}

export function matchesMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (!buffer || buffer.length < 4) return false;
  switch (mimeType) {
    case 'application/pdf':
      return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
    case 'application/msword':
      return (
        buffer.length >= 8 &&
        buffer[0] === 0xd0 &&
        buffer[1] === 0xcf &&
        buffer[2] === 0x11 &&
        buffer[3] === 0xe0
      );
    case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      return buffer[0] === 0x50 && buffer[1] === 0x4b && buffer[2] === 0x03 && buffer[3] === 0x04;
    case 'image/png':
      return (
        buffer.length >= 8 &&
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47
      );
    case 'image/jpeg':
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case 'image/webp':
      return (
        buffer.length >= 12 &&
        buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buffer.subarray(8, 12).toString('ascii') === 'WEBP'
      );
    default:
      return false;
  }
}
