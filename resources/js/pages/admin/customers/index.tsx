import { Link } from '@inertiajs/react';
import AdminPage from '@/components/admin/admin-page';
import AdminTable, {
    type AdminTableColumn,
} from '@/components/admin/admin-table';
import FilterBar from '@/components/admin/filter-bar';
import Pagination from '@/components/admin/pagination';
import { adminDateTime, adminRupiah } from '@/lib/admin-format';
import { dashboard as adminDashboard } from '@/routes/admin';
import {
    index as customersIndex,
    show as customersShow,
} from '@/routes/admin/customers';
import type { AdminCustomerRow, Paginated } from '@/types/admin';

type Props = {
    customers: Paginated<AdminCustomerRow>;
    filters: { q: string };
};

/** Daftar pelanggan dan ringkasan riwayat pesanannya (US-27). */
export default function CustomersIndex({ customers, filters }: Props) {
    const columns: AdminTableColumn<AdminCustomerRow>[] = [
        {
            header: 'Nama',
            cell: (customer) => (
                <Link
                    href={customersShow(customer.id)}
                    className="font-display font-semibold text-brand-700 underline decoration-brand-300 underline-offset-4 hover:decoration-brand-700 focus-visible:ring-2 focus-visible:ring-brand-700/40 focus-visible:outline-none"
                >
                    {customer.name}
                </Link>
            ),
        },
        {
            header: 'Nomor WhatsApp',
            cell: (customer) => (
                <span className="whitespace-nowrap">{customer.phone}</span>
            ),
        },
        {
            header: 'Jumlah pesanan',
            cell: (customer) => customer.ordersCount,
        },
        {
            header: 'Total belanja',
            cell: (customer) => (
                <span className="font-display font-semibold whitespace-nowrap text-brand-900">
                    {adminRupiah(customer.ordersTotal)}
                </span>
            ),
        },
        {
            header: 'Pesanan terakhir',
            cell: (customer) => (
                <span className="whitespace-nowrap">
                    {adminDateTime(customer.lastOrderAt)}
                </span>
            ),
        },
    ];

    return (
        <AdminPage
            title="Pelanggan"
            description="Riwayat pesanan setiap pelanggan."
            breadcrumbs={[
                { title: 'Dashboard', href: adminDashboard() },
                { title: 'Pelanggan', href: customersIndex() },
            ]}
        >
            <FilterBar
                action={customersIndex.url()}
                q={filters.q}
                placeholder="Cari nama atau nomor HP"
            />

            <p className="text-sm text-ink-muted" aria-live="polite">
                {customers.total > 0
                    ? `Menampilkan ${customers.from}–${customers.to} dari ${customers.total} pelanggan`
                    : 'Tidak ada pelanggan yang cocok.'}
            </p>

            <AdminTable
                columns={columns}
                rows={customers.data}
                rowKey={(customer) => customer.id}
                emptyText="Belum ada pelanggan yang cocok."
            />

            <Pagination links={customers.links} />
        </AdminPage>
    );
}
