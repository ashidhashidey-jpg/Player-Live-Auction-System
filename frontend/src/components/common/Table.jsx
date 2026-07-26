import EmptyState from './EmptyState';
import { SkeletonTableRow } from './Skeleton';

/**
 * Generic table renderer.
 * `columns`: [{ key, header, render?: (row) => node, className? }]
 * `data`: array of row objects (each should have a stable `_id` or `id`)
 */
const Table = ({ columns, data = [], loading = false, emptyTitle = 'No records found', emptyDescription }) => {
  return (
    <div className="overflow-x-auto rounded-xl2 border border-primary-100/70">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-primary-100 bg-primary-50/50">
            {columns.map((col) => (
              <th key={col.key} className="whitespace-nowrap px-4 py-3 font-semibold text-ink-soft">
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-primary-100/70">
          {loading &&
            Array.from({ length: 5 }).map((_, i) => <SkeletonTableRow key={i} cols={columns.length} />)}

          {!loading && data.length === 0 && (
            <tr>
              <td colSpan={columns.length}>
                <EmptyState title={emptyTitle} description={emptyDescription} />
              </td>
            </tr>
          )}

          {!loading &&
            data.map((row) => (
              <tr key={row?._id || row?.id || Math.random()}className="hover:bg-primary-50/40 transition-colors">
                {columns.map((col) => (
                  <td key={col.key} className={`px-4 py-3 text-ink ${col.className || ''}`}>
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
