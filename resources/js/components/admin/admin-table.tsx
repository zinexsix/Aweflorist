import { EmptyState } from '@/components/florify/empty-state';
import type { ReactNode } from 'react';

export type AdminTableColumn<T> = {
    header: ReactNode;
    cell: (row: T) => ReactNode;
    headerClassName?: string;
    cellClassName?: string;
};

type AdminTableProps<T> = {
    columns: AdminTableColumn<T>[];
    rows: T[];
    emptyText?: string;
    rowKey?: (row: T, index: number) => string | number;
};

export default function AdminTable<T>({
    columns,
    rows,
    emptyText = 'Belum ada data.',
    rowKey,
}: AdminTableProps<T>) {
    if (rows.length === 0) {
        return (
            <EmptyState
                title={emptyText}
                className="px-4 py-10 sm:px-6 sm:py-14"
            />
        );
    }

    return (
        <div className="w-full overflow-x-auto rounded-card border border-line bg-surface shadow-card">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead className="bg-brand-100/70 text-xs font-semibold tracking-wide text-brand-900 uppercase">
                    <tr>
                        {columns.map((column, index) => (
                            <th
                                key={index}
                                scope="col"
                                className={[
                                    'px-4 py-3 whitespace-nowrap',
                                    column.headerClassName,
                                ]
                                    .filter(Boolean)
                                    .join(' ')}
                            >
                                {column.header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-line bg-surface">
                    {rows.map((row, rowIndex) => (
                        <tr
                            key={rowKey ? rowKey(row, rowIndex) : rowIndex}
                            className="hover:bg-brand-50/70"
                        >
                            {columns.map((column, columnIndex) => (
                                <td
                                    key={columnIndex}
                                    className={[
                                        'px-4 py-3 align-middle',
                                        column.cellClassName,
                                    ]
                                        .filter(Boolean)
                                        .join(' ')}
                                >
                                    {column.cell(row)}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
