import { isWorkerRuntime } from '../config/database.ts';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

export const UPLOAD_ROOT = path.resolve(process.cwd(), 'uploads');

const ALLOWED_FOLDERS = new Set([
  'resumes',
  'photos',
  'signatures',
  'projects',
]);

const MIME_TO_EXT: Record<string, string> = {
  'application/pdf': '.pdf',
  'application/msword': '.doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
    '.docx',
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
};

export interface StoredFileResult {
  url: string;
  publicId: string;
  provider: 'cloudinary' | 'local';
}

// Check Cloudinary configuration
export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim()
  );
}

// Generate a unique folder for each career application
export function createCareerApplicationFolder(
  fullName: string
): string {
  const slug =
    fullName
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60)
      .replace(/-+$/g, '') || 'applicant';

  const applicationId = crypto.randomUUID();

  return `qubinex/careers/${slug}-${applicationId}`;
}

// Upload file to Cloudinary or local storage
export async function uploadBufferToStorage(params: {
  buffer: Buffer;
  mimeType: string;
  folder: 'resumes' | 'photos' | 'signatures' | 'projects';
  resourceType: 'image' | 'raw';
  applicationFolder?: string;
}): Promise<StoredFileResult> {
  const {
    buffer,
    mimeType,
    folder,
    resourceType,
    applicationFolder,
  } = params;

  // Validate folder
  if (!ALLOWED_FOLDERS.has(folder)) {
    throw new Error('Invalid upload folder');
  }

  // Validate file extension
  const ext = MIME_TO_EXT[mimeType];

  if (!ext) {
    throw new Error('Unsupported file format');
  }

  // Generate unique file ID
  const fileId = crypto.randomUUID();

  // Cloudinary storage
  if (isCloudinaryConfigured()) {
    const cloudName =
      process.env.CLOUDINARY_CLOUD_NAME!.trim();

    const apiKey =
      process.env.CLOUDINARY_API_KEY!.trim();

    const secret =
      process.env.CLOUDINARY_API_SECRET!.trim();

    const fields: Record<string, string> = {
      public_id:
        resourceType === 'raw' ? fileId + ext : fileId,

      timestamp: String(Math.floor(Date.now() / 1000)),
    };

    // Career application folder management
    if (applicationFolder && folder !== 'projects') {
      const fileLabel =
        folder === 'resumes'
          ? 'resume'
          : folder === 'photos'
            ? 'photo'
            : 'signature';

      const subFolder =
        folder === 'resumes'
          ? mimeType === 'application/pdf'
            ? 'pdf'
            : 'documents'
          : 'images';

      // Cloudinary Media Library folder
      fields.asset_folder =
        `${applicationFolder}/${subFolder}`;

      // Proper readable file name
      fields.display_name = `${fileLabel}${ext}`;

      // Unique public ID
      fields.public_id =
        resourceType === 'raw'
          ? `${fileLabel}-${fileId}${ext}`
          : `${fileLabel}-${fileId}`;
    } else {
      // Existing project and other upload folders
      fields.folder = `qubinex/${folder}`;
    }

    // Generate Cloudinary signature
    const signature = crypto
      .createHash('sha1')
      .update(
        Object.entries(fields)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([key, value]) => `${key}=${value}`)
          .join('&') + secret
      )
      .digest('hex');

    // Create multipart form
    const form = new FormData();

    form.append(
      'file',
      new Blob([new Uint8Array(buffer)], {
        type: mimeType,
      }),
      fields.display_name || fileId + ext
    );

    // Append Cloudinary upload parameters
    for (const [key, value] of Object.entries(fields)) {
      form.append(key, value);
    }

    form.append('api_key', apiKey);
    form.append('signature', signature);

    // Upload file
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(
        cloudName
      )}/${resourceType}/upload`,
      {
        method: 'POST',
        body: form,
        signal: AbortSignal.timeout(30_000),
      }
    );

    // Handle upload errors
    if (!response.ok) {
      console.error('Cloudinary upload failed:', {
        status: response.status,
        statusText: response.statusText,
        resourceType,
        folder,
      });

      throw new Error(
        `Cloudinary upload failed (HTTP ${response.status})`
      );
    }

    // Parse Cloudinary response
    const result = (await response.json()) as {
      secure_url?: string;
      public_id?: string;
    };

    if (!result.secure_url || !result.public_id) {
      throw new Error('Invalid Cloudinary response');
    }

    return {
      url: result.secure_url,
      publicId: result.public_id,
      provider: 'cloudinary',
    };
  }

  // Cloudflare Workers require persistent cloud storage
  if (isWorkerRuntime()) {
    throw new Error(
      'Cloudinary is required for persistent Worker uploads'
    );
  }

  // Local storage fallback
  const targetDir = path.resolve(UPLOAD_ROOT, folder);

  if (!targetDir.startsWith(UPLOAD_ROOT + path.sep)) {
    throw new Error('Invalid storage path');
  }

  await fs.promises.mkdir(targetDir, {
    recursive: true,
  });

  const filename = `${fileId}${ext}`;

  const fullPath = path.resolve(
    targetDir,
    filename
  );

  if (!fullPath.startsWith(targetDir + path.sep)) {
    throw new Error('Invalid file path');
  }

  // Save file locally
  await fs.promises.writeFile(fullPath, buffer);

  return {
    url: `/api/uploads/${folder}/${filename}`,
    publicId: `${folder}/${filename}`,
    provider: 'local',
  };
}

// Resolve local upload paths securely
export function resolveSafeUploadPath(
  folder: string,
  filename: string
): string | null {
  if (!ALLOWED_FOLDERS.has(folder)) {
    return null;
  }

  const validFilename =
    /^[0-9a-f-]{36}\.(pdf|doc|docx|png|jpg|webp)$/i;

  if (!validFilename.test(filename)) {
    return null;
  }

  const resolved = path.resolve(
    UPLOAD_ROOT,
    folder,
    filename
  );

  if (!resolved.startsWith(UPLOAD_ROOT + path.sep)) {
    return null;
  }

  return resolved;
}

// Validate actual file content
export function matchesMagicBytes(
  buffer: Buffer,
  mimeType: string
): boolean {
  if (!buffer || buffer.length < 4) {
    return false;
  }

  switch (mimeType) {
    // PDF validation
    case 'application/pdf':
      return (
        buffer.subarray(0, 5).toString('ascii') === '%PDF-'
      );

    // DOC validation
    case 'application/msword':
      return (
        buffer.length >= 8 &&
        buffer[0] === 0xd0 &&
        buffer[1] === 0xcf &&
        buffer[2] === 0x11 &&
        buffer[3] === 0xe0
      );

    // DOCX validation
    case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      return (
        buffer[0] === 0x50 &&
        buffer[1] === 0x4b &&
        buffer[2] === 0x03 &&
        buffer[3] === 0x04
      );

    // PNG validation
    case 'image/png':
      return (
        buffer.length >= 8 &&
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47
      );

    // JPEG validation
    case 'image/jpeg':
      return (
        buffer[0] === 0xff &&
        buffer[1] === 0xd8 &&
        buffer[2] === 0xff
      );

    // WEBP validation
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