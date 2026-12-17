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
    public fields?: Record<string, string>
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

async function request<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const res = await fetch(path, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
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
      err?.fields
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
      `/api/v1/trees/${treeId}/persons/${personId}${qs}`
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