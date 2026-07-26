import { useMemo, useState } from 'react';

/**
 * Simple client-side pagination over an already-fetched array.
 * For large collections, prefer server-side pagination (see admin/users endpoint),
 * but most of Auction11's lists (teams, players in one tournament) are small
 * enough that slicing client-side keeps things simple and fast.
 */
const usePagination = (items = [], pageSize = 10) => {
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));

  const paginated = useMemo(() => {
    const start = (page - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, page, pageSize]);

  const goToPage = (p) => setPage(Math.min(Math.max(1, p), totalPages));
  const nextPage = () => goToPage(page + 1);
  const prevPage = () => goToPage(page - 1);

  return { page, totalPages, paginated, goToPage, nextPage, prevPage, setPage };
};

export default usePagination;
