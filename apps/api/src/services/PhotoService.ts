import { AppError } from "../middleware/error.middleware.js";
import { PersonRepository } from "../repositories/person.repository.js";
import { TreeAccessRepository } from "../repositories/treeAccess.repository.js";
import {
  uploadAvatar,
  deleteAvatar,
  avatarPublicId,
} from "../lib/cloudinary.js";

const personRepo = new PersonRepository();
const treeAccessRepo = new TreeAccessRepository();

const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 2 * 1024 * 1024; // 2MB

export const PhotoService = {
  async uploadPhoto(params: {
    treeId: string;
    personId: string;
    userId: string;
    buffer: Buffer;
    mimetype: string;
    size: number;
  }): Promise<{ photoUrl: string }> {
    const access = await treeAccessRepo.findByTreeAndUser(
      params.treeId,
      params.userId,
    );
    if (!access) throw new AppError(404, "NOT_FOUND", "Tree not found");
    if (access.role === "viewer") {
      throw new AppError(403, "FORBIDDEN", "Viewers cannot upload photos");
    }

    if (!ALLOWED_MIME.has(params.mimetype)) {
      throw new AppError(
        400,
        "VALIDATION_ERROR",
        "Only JPG, PNG, and WebP images are allowed",
      );
    }
    if (params.size > MAX_BYTES) {
      throw new AppError(400, "VALIDATION_ERROR", "Image must be under 2MB");
    }

    const person = await personRepo.findByIdInTree(
      params.personId,
      params.treeId,
    );
    if (!person) throw new AppError(404, "NOT_FOUND", "Person not found");

    // Best-effort cleanup of previous avatar before overwrite
    if (person.photoUrl) {
      await deleteAvatar(avatarPublicId(params.treeId, params.personId));
    }

    const { url } = await uploadAvatar({
      buffer: params.buffer,
      treeId: params.treeId,
      personId: params.personId,
    });

    await personRepo.updatePhotoUrl(params.personId, url);

    return { photoUrl: url };
  },
};
