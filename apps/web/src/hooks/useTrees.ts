import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { treesApi } from "@/lib/api";
import type { TreeCreateInput, TreeUpdateInput } from "@vansh/shared-types";

export function useTrees() {
  return useQuery({
    queryKey: ["trees"],
    queryFn: () => treesApi.list(),
  });
}

export function useTree(treeId: string | undefined) {
  return useQuery({
    queryKey: ["tree", treeId],
    queryFn: () => treesApi.get(treeId!),
    enabled: !!treeId,
  });
}

export function useCreateTree() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: TreeCreateInput) => treesApi.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["trees"] }),
  });
}

export function useUpdateTree(treeId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: TreeUpdateInput) => treesApi.update(treeId, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["trees"] });
      qc.invalidateQueries({ queryKey: ["tree", treeId] });
    },
  });
}

export function useDeleteTree() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (treeId: string) => treesApi.delete(treeId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["trees"] }),
  });
}