import { useState } from "react";

export function usePagination(initialPage = 1, pageSize = 20) {
  const [page, setPage] = useState(initialPage);

  const next = () => setPage((p) => p + 1);
  const prev = () => setPage((p) => Math.max(1, p - 1));

  return { page, pageSize, next, prev, setPage };
}