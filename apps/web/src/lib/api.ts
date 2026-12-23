import type {
  ApiResponse,
  TreeDisplayDTO,
  PersonDTO,
  TreeCreateInput,
  TreeUpdateInput,
  PersonCreateInput,
  PersonUpdateInput,
} from "@vansh/shared-types";

export class ApiClientError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public fields?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  // FormData needs the browser to set Content-Type (multipart boundary)
  // — do NOT force application/json in that case.
  const isFormData = init?.body instanceof FormData;
  const headers: Record<string, string> = isFormData
    ? { ...((init?.headers as Record<string, string>) ?? {}) }
    : {
        "Content-Type": "application/json",
        ...((init?.headers as Record<string, string>) ?? {}),
      };

  const res = await fetch(path, {
    ...init,
    credentials: "include",
    headers,
  });

  if (res.status === 204) return undefined as T;

  let body: ApiResponse<T> | null = null;
  try {
    body = await res.json();
  } catch {
    // ignore
  }

  if (!res.ok || !body || body.success === false) {
    const err = body && body.success === false ? body.error : null;
    throw new ApiClientError(
      res.status,
      err?.code ?? "UNKNOWN",
      err?.message ?? `HTTP ${res.status}`,
      err?.fields,
    );
  }

  return body.data;
}

/* ---------- Trees ---------- */
export const treesApi = {
  list: () => request<TreeDisplayDTO[]>("/api/v1/trees"),
  create: (input: TreeCreateInput) =>
    request<TreeDisplayDTO>("/api/v1/trees", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  get: (treeId: string) => request<TreeDisplayDTO>(`/api/v1/trees/${treeId}`),
  update: (treeId: string, input: TreeUpdateInput) =>
    request<TreeDisplayDTO>(`/api/v1/trees/${treeId}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    }),
  delete: (treeId: string) =>
    request<void>(`/api/v1/trees/${treeId}`, { method: "DELETE" }),
};

/* ---------- Persons ---------- */
export const personsApi = {
  list: (treeId: string, selfId?: string) => {
    const qs = selfId ? `?selfId=${selfId}` : "";
    return request<PersonDTO[]>(`/api/v1/trees/${treeId}/persons${qs}`);
  },
  get: (treeId: string, personId: string, selfId?: string) => {
    const qs = selfId ? `?selfId=${selfId}` : "";
    return request<PersonDTO>(
      `/api/v1/trees/${treeId}/persons/${personId}${qs}`,
    );
  },
  create: (treeId: string, input: PersonCreateInput) =>
    request<PersonDTO>(`/api/v1/trees/${treeId}/persons`, {
      method: "POST",
      body: JSON.stringify(input),
    }),
  update: (treeId: string, personId: string, input: PersonUpdateInput) =>
    request<PersonDTO>(`/api/v1/trees/${treeId}/persons/${personId}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    }),
  delete: (treeId: string, personId: string) =>
    request<void>(`/api/v1/trees/${treeId}/persons/${personId}`, {
      method: "DELETE",
    }),
};

/* ---------- Phase 3a/3b: Relations ---------- */

export interface CalculateRelationInput {
  treeId: string;
  personAId: string;
  personBId: string;
}

/**
 * Server-side relation calculation.
 * NOTE: CalculatorModal computes client-side via @vansh/relation-engine
 * (instant, no round-trip). This function is kept for future server-verified
 * flows (e.g., export/share verification).
 */
export async function calculateRelationApi(
  input: CalculateRelationInput,
): Promise<unknown> {
  return request(`/api/v1/trees/${input.treeId}/relations/calculate`, {
    method: "POST",
    body: JSON.stringify({
      personAId: input.personAId,
      personBId: input.personBId,
    }),
  });
}

/* ---------- Phase 3a/3b: Invites ---------- */

export interface InviteDetails {
  tree: { id: string; name: string; description?: string };
  role: "editor" | "viewer";
  expiresAt: string;
}

export async function validateInviteApi(token: string): Promise<InviteDetails> {
  return request<InviteDetails>(`/api/v1/invites/${token}`);
}

export interface AcceptInviteResult {
  treeId: string;
  role: "owner" | "editor" | "viewer";
  alreadyMember: boolean;
}

export async function acceptInviteApi(
  token: string,
): Promise<AcceptInviteResult> {
  return request<AcceptInviteResult>(`/api/v1/invites/${token}/accept`, {
    method: "POST",
  });
}

export interface CreateInviteResult {
  token: string;
  role: "editor" | "viewer";
  expiresAt: string;
  inviteUrl: string;
}

export async function createInviteApi(
  treeId: string,
  role: "editor" | "viewer",
): Promise<CreateInviteResult> {
  return request<CreateInviteResult>(`/api/v1/trees/${treeId}/invites`, {
    method: "POST",
    body: JSON.stringify({ role }),
  });
}

/* ---------- Phase 3a/3b: Photos ---------- */

export async function uploadPersonPhotoApi(
  treeId: string,
  personId: string,
  file: File,
): Promise<{ photoUrl: string }> {
  const formData = new FormData();
  formData.append("photo", file);
  // Content-Type handled by request() — browser sets multipart boundary
  return request<{ photoUrl: string }>(
    `/api/v1/trees/${treeId}/persons/${personId}/photo`,
    {
      method: "POST",
      body: formData,
    },
  );
}
