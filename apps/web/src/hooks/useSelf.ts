import { useCallback, useEffect, useState } from "react";

function selfKey(userId: string, treeId: string) {
  return `vansh:self:${userId}:${treeId}`;
}
function currentTreeKey(userId: string) {
  return `vansh:currentTree:${userId}`;
}

export function useSelf(userId: string | undefined, treeId: string | undefined) {
  const [selfId, setSelfId] = useState<string | null>(null);

  useEffect(() => {
    if (!userId || !treeId) return;
    const v = localStorage.getItem(selfKey(userId, treeId));
    setSelfId(v);
  }, [userId, treeId]);

  const saveSelf = useCallback(
    (personId: string) => {
      if (!userId || !treeId) return;
      localStorage.setItem(selfKey(userId, treeId), personId);
      setSelfId(personId);
    },
    [userId, treeId]
  );

  const clearSelf = useCallback(() => {
    if (!userId || !treeId) return;
    localStorage.removeItem(selfKey(userId, treeId));
    setSelfId(null);
  }, [userId, treeId]);

  // Re-check if self exists in provided persons (auto-clear if deleted)
  const validateSelf = useCallback(
    (persons: { id: string }[] | undefined) => {
      if (!selfId || !persons) return;
      const exists = persons.some((p) => p.id === selfId);
      if (!exists) clearSelf();
    },
    [selfId, clearSelf]
  );

  return { selfId, saveSelf, clearSelf, validateSelf };
}

export function rememberCurrentTree(userId: string, treeId: string) {
  localStorage.setItem(currentTreeKey(userId), treeId);
}

export function getCurrentTree(userId: string): string | null {
  return localStorage.getItem(currentTreeKey(userId));
}