import { storagePut } from "./storage";
import { nanoid } from "nanoid";

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export interface UploadImageResult {
  key: string;
  url: string;
  mimeType: string;
  size: number;
}

/**
 * Upload and validate an image file
 * @param buffer Image file buffer
 * @param mimeType MIME type of the image
 * @param certificateId ID of the certificate for organization
 * @returns Upload result with key and URL
 */
export async function uploadCertificateImage(
  buffer: Buffer,
  mimeType: string,
  certificateId: number
): Promise<UploadImageResult> {
  // Validate MIME type
  if (!ALLOWED_MIME_TYPES.includes(mimeType)) {
    throw new Error(
      `Invalid image type. Allowed types: ${ALLOWED_MIME_TYPES.join(", ")}`
    );
  }

  // Validate file size
  if (buffer.length > MAX_FILE_SIZE) {
    throw new Error(
      `File size exceeds maximum allowed size of ${MAX_FILE_SIZE / 1024 / 1024}MB`
    );
  }

  // Generate unique filename
  const timestamp = Date.now();
  const randomId = nanoid(8);
  const extension = mimeType.split("/")[1];
  const filename = `cert-${certificateId}-${timestamp}-${randomId}.${extension}`;

  // Upload to storage
  const { key, url } = await storagePut(
    `certificates/images/${filename}`,
    buffer,
    mimeType
  );

  return {
    key,
    url,
    mimeType,
    size: buffer.length,
  };
}

/**
 * Validate image buffer (basic checks)
 * @param buffer Image buffer to validate
 * @returns true if valid, false otherwise
 */
export function isValidImageBuffer(buffer: Buffer): boolean {
  if (!buffer || buffer.length === 0) {
    return false;
  }

  // Check for common image file signatures
  const jpegSignature = Buffer.from([0xff, 0xd8, 0xff]);
  const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47]);
  const webpSignature = Buffer.from([0x52, 0x49, 0x46, 0x46]);

  const start = buffer.slice(0, 4);

  return (
    start.slice(0, 3).equals(jpegSignature) ||
    start.equals(pngSignature) ||
    (start.slice(0, 4).equals(webpSignature) &&
      buffer.slice(8, 12).toString() === "WEBP")
  );
}
