import crypto from "node:crypto";
import { Types } from "mongoose";
import { AppError } from "../middleware/error.middleware.js";
import { InviteRepository } from "../repositories/invite.repository.js";
import { TreeAccessRepository } from "../repositories/treeAccess.repository.js";
import { TreeRepository } from "../repositories/tree.repository.js";
import { env } from "../env.js";

const treeAccessRepo = new TreeAccessRepository();
const treeRepo = new TreeRepository();

const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function sha256(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex");
}

export const InviteService = {
  async createInvite(params: {
    treeId: string;
    userId: string;
    role: "editor" | "viewer";
  }) {
    const access = await treeAccessRepo.findByTreeAndUser(
      params.treeId,
      params.userId,
    );
    if (!access) throw new AppError(404, "NOT_FOUND", "Tree not found");
    if (access.role !== "owner") {
      throw new AppError(403, "FORBIDDEN", "Only owner can create invites");
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = sha256(rawToken);
    const expiresAt = new Date(Date.now() + INVITE_TTL_MS);

    await InviteRepository.create({
      tokenHash,
      treeId: params.treeId,
      role: params.role,
      createdBy: params.userId,
      expiresAt,
    });

    return {
      token: rawToken,
      role: params.role,
      expiresAt,
      inviteUrl: `${env.CLIENT_ORIGIN}/invite/${rawToken}`,
    };
  },

  async validateInvite(rawToken: string) {
    const tokenHash = sha256(rawToken);
    const invite = await InviteRepository.findByTokenHash(tokenHash);
    if (!invite) throw new AppError(404, "NOT_FOUND", "Invite not found");
    if (invite.usedAt)
      throw new AppError(400, "INVITE_USED", "Invite already used");
    if (invite.expiresAt < new Date())
      throw new AppError(400, "INVITE_EXPIRED", "Invite expired");

    const tree = await treeRepo.findById(invite.treeId.toString());
    if (!tree) throw new AppError(404, "NOT_FOUND", "Tree no longer exists");

    return {
      tree: {
        id: tree._id.toString(),
        name: tree.name,
        description: tree.description,
      },
      role: invite.role,
      expiresAt: invite.expiresAt,
    };
  },

  async acceptInvite(rawToken: string, userId: string) {
    const tokenHash = sha256(rawToken);
    const invite = await InviteRepository.findByTokenHash(tokenHash);
    if (!invite) throw new AppError(404, "NOT_FOUND", "Invite not found");

    const treeId = invite.treeId.toString();

    // Idempotent check FIRST: if user already has access, return success
    // regardless of invite state (used/expired). This makes accept idempotent.
    const existing = await treeAccessRepo.findByTreeAndUser(treeId, userId);
    if (existing) {
      await InviteRepository.markUsed(invite._id.toString(), userId);
      return {
        treeId,
        role: existing.role,
        alreadyMember: true,
      };
    }

    // New member — validate invite strictly
    if (invite.usedAt)
      throw new AppError(400, "INVITE_USED", "Invite already used");
    if (invite.expiresAt < new Date())
      throw new AppError(400, "INVITE_EXPIRED", "Invite expired");

    await treeAccessRepo.create({
      treeId: new Types.ObjectId(treeId),
      userId,
      role: invite.role,
    });
    await InviteRepository.markUsed(invite._id.toString(), userId);

    return {
      treeId,
      role: invite.role,
      alreadyMember: false,
    };
  },
};
