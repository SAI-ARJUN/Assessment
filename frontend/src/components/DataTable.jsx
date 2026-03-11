/* ============================================================
   DataTable Component
   ============================================================
   Props:
     columns : Array<{ key: string, label: string }>
     data    : Array<Object>
   ============================================================ */

import { useState, useMemo } from 'react';
import './DataTable.css';

/**
 * Reusable DataTable component.
 *
 * @param {{ columns: {key: string, label: string}[], data: object[] }} props
 */
function DataTable({ columns = [], data = [] }) {
    const [filterText, setFilterText] = useState('');
    const [sortKey, setSortKey] = useState(null);
    const [sortDir, setSortDir] = useState('asc'); // 'asc' | 'desc'

    // ── Handle column header click ──────────────────────────
    const handleSort = (key) => {
        if (sortKey === key) {
            // Toggle direction on same column
            setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
        } else {
            setSortKey(key);
            setSortDir('asc');
        }
    };

    // ── Filter then sort (memoised for performance) ─────────
    const processedData = useMemo(() => {
        let result = [...data];

        // Filter: check every column value for the search term
        if (filterText.trim()) {
            const lower = filterText.toLowerCase();
            result = result.filter((row) =>
                columns.some((col) =>
                    String(row[col.key] ?? '').toLowerCase().includes(lower)
                )
            );
        }

        // Sort
        if (sortKey) {
            result.sort((a, b) => {
                const valA = a[sortKey] ?? '';
                const valB = b[sortKey] ?? '';

                // Numeric sort if both values are numbers
                if (!isNaN(valA) && !isNaN(valB)) {
                    return sortDir === 'asc'
                        ? Number(valA) - Number(valB)
                        : Number(valB) - Number(valA);
                }

                // String sort
                const strA = String(valA).toLowerCase();
                const strB = String(valB).toLowerCase();
                if (strA < strB) return sortDir === 'asc' ? -1 : 1;
                if (strA > strB) return sortDir === 'asc' ? 1 : -1;
                return 0;
            });
        }

        return result;
    }, [data, columns, filterText, sortKey, sortDir]);

    // ── Sort indicator icon ─────────────────────────────────
    const getSortIcon = (key) => {
        if (sortKey !== key) return <span className="sort-icon neutral">⇅</span>;
        return (
            <span className="sort-icon active">
                {sortDir === 'asc' ? '↑' : '↓'}
            </span>
        );
    };

    // ── Render ──────────────────────────────────────────────
    return (
        <div className="datatable-wrapper">
            {/* Search / Filter */}
            <div className="datatable-toolbar">
                <input
                    id="datatable-filter"
                    type="text"
                    className="datatable-filter-input"
                    placeholder="🔍  Search across all columns…"
                    value={filterText}
                    onChange={(e) => setFilterText(e.target.value)}
                    aria-label="Filter table"
                />
                <span className="datatable-count">
                    {processedData.length} / {data.length} rows
                </span>
            </div>

            {/* Table */}
            <div className="datatable-scroll">
                <table className="datatable" role="table">
                    <thead>
                        <tr>
                            {columns.map((col) => (
                                <th
                                    key={col.key}
                                    onClick={() => handleSort(col.key)}
                                    className={`sortable-header ${sortKey === col.key ? 'active-sort' : ''}`}
                                    aria-sort={
                                        sortKey === col.key
                                            ? sortDir === 'asc' ? 'ascending' : 'descending'
                                            : 'none'
                                    }
                                >
                                    {col.label} {getSortIcon(col.key)}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {processedData.length > 0 ? (
                            processedData.map((row, idx) => (
                                <tr key={row.id ?? idx} className="datatable-row">
                                    {columns.map((col) => (
                                        <td key={col.key}>{row[col.key] ?? '—'}</td>
                                    ))}
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={columns.length} className="datatable-empty">
                                    No results found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default DataTable;
