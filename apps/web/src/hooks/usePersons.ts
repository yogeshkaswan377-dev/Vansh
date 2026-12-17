import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { personsApi, ApiClientError } from "@/lib/api";
import type {
  PersonCreateInput,
  PersonUpdateInput,
  PersonDTO,
} from "@vansh/shared-types";

export function usePersons(treeId: string | undefined, selfId?: string) {
  return useQuery({
    queryKey: ["persons", treeId, selfId ?? "none"],
    queryFn: () => personsApi.list(treeId!, selfId),
    enabled: !!treeId,
    // Don't retry 400s — avoid infinite loop of failed selfId queries
    retry: (failureCount, error) => {
      if (error instanceof ApiClientError && error.status === 400) return false;
      return failureCount < 2;
    },
  });
}

export function useCreatePerson(treeId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: PersonCreateInput) => personsApi.create(treeId, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["persons", treeId] });
      qc.invalidateQueries({ queryKey: ["tree", treeId] });
    },
  });
}

export function useUpdatePerson(treeId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      personId,
      input,
    }: {
      personId: string;
      input: PersonUpdateInput;
    }) => personsApi.update(treeId, personId, input),
    onMutate: async ({ personId, input }) => {
      const key = ["persons", treeId];
      await qc.cancelQueries({ queryKey: key });
      const snapshots = qc.getQueriesData<PersonDTO[]>({ queryKey: key });
      qc.setQueriesData<PersonDTO[]>({ queryKey: key }, (old) =>
        old?.map((p) =>
          p.id === personId ? ({ ...p, ...input } as PersonDTO) : p,
        ),
      );
      return { snapshots };
    },
    onError: (_err, _vars, ctx) => {
      ctx?.snapshots?.forEach(([key, data]) => qc.setQueryData(key, data));
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ["persons", treeId] });
      qc.invalidateQueries({ queryKey: ["tree", treeId] });
    },
  });
}

export function useDeletePerson(treeId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (personId: string) => personsApi.delete(treeId, personId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["persons", treeId] });
      qc.invalidateQueries({ queryKey: ["tree", treeId] });
    },
  });
}
