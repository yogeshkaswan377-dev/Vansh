import { v2 as cloudinary } from "cloudinary";
import { env } from "../env.js";

let configured = false;

function ensureConfigured(): void {
  if (configured) return;
  if (
    !env.CLOUDINARY_CLOUD_NAME ||
    !env.CLOUDINARY_API_KEY ||
    !env.CLOUDINARY_API_SECRET
  ) {
    throw new Error(
      "Cloudinary env vars not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET."
    );
  }
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  configured = true;
}

export function avatarPublicId(treeId: string, personId: string): string {
  return `vansh/avatars/${treeId}/${personId}`;
}

export async function uploadAvatar(params: {
  buffer: Buffer;
  treeId: string;
  personId: string;
}): Promise<{ publicId: string; url: string }> {
  ensureConfigured();
  const publicId = avatarPublicId(params.treeId, params.personId);

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        public_id: publicId,
        overwrite: true,
        resource_type: "image",
        transformation: [
          { width: 400, height: 400, crop: "fill", gravity: "face" },
          { quality: "auto", fetch_format: "webp" },
        ],
      },
      (error, result) => {
        if (error || !result) {
          reject(error ?? new Error("Cloudinary upload failed"));
          return;
        }
        resolve({ publicId: result.public_id, url: result.secure_url });
      }
    );
    stream.end(params.buffer);
  });
}

export async function deleteAvatar(publicId: string): Promise<void> {
  ensureConfigured();
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch {
    // Non-fatal — old asset may not exist or may already be deleted
  }
}