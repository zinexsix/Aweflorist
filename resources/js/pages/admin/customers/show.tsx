import { Link } from '@inertiajs/react';
import { ArrowLeft, MessageCircle } from 'lucide-react';
import AdminPage from '@/components/admin/admin-page';
import AdminTable, {
    type AdminTableColumn,
} from '@/components/admin/admin-table';
import StatusBadge from '@/components/admin/status-badge';
import { BrandButton } from '@/components/florify/brand-button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    adminDate,
    adminDateTime,
    adminRupiah,
    customerWhatsappUrl,
} from '@/lib/admin-format';
import { dashboard as adminDashboard } from '@/routes/admin';
import { show as customRequestsShow } from '@/routes/admin/custom-requests';
import {
    index as customersIndex,
    show as customersShow,
} from '@/routes/admin/customers';
import { show as ordersShow } from '@/routes/admin/orders';
import type { AdminCustomerDetail, AdminOrderRow } from '@/types/admin';

type Props = {
    customer: AdminCustomerDetail;
};

type CustomRow = AdminCustomerDetail['customRequests'][number];

/** Detail pelanggan: semua pesanan dan permintaan buket custom (US-27). */
export default function CustomerShow({ customer }: Props) {
    const orderColumns: AdminTableColumn<AdminOrderRow>[] = [
        {
            header: 'Nomor pesanan',
            cell: (order) => (
                <div className="space-y-0.5">
                    <Link
                        href={ordersShow(order.orderNumber)}
                        className="font-display font-semibold whitespace-nowrap text-brand-700 underline decoration-brand-300 underline-offset-4 hover:decoration-brand-700 focus-visible:ring-2 focus-visible:ring-brand-700/40 focus-visible:outline-none"
                    >
                        {order.orderNumber}
                    </Link>
                    <p className="text-xs whitespace-nowrap text-ink-subtle">
                        Masuk {adminDateTime(order.createdAt)}
                    </p>
                </div>
            ),
        },
        {
            header: 'Produk',
            cell: (order) => (
                <span className="block min-w-36">{order.itemsSummary}</span>
            ),
        },
        {
            header: 'Dibutuhkan',
            cell: (order) => (
                <span className="whitespace-nowrap">
                    {adminDate(order.neededAt)}
                </span>
            ),
        },
        {
            header: 'Total',
            cell: (order) => (
                <span className="font-display font-semibold whitespace-nowrap text-brand-900">
                    {adminRupiah(order.totalAmount)}
                </span>
            ),
        },
        {
            header: 'Status pesanan',
            cell: (order) => (
                <StatusBadge
                    status={order.status.value}
                    label={order.status.label}
                />
            ),
        },
        {
            header: 'Pembayaran',
            cell: (order) => (
                <StatusBadge
                    status={order.paymentStatus.value}
                    label={order.paymentStatus.label}
                />
            ),
        },
    ];

    const customColumns: AdminTableColumn<CustomRow>[] = [
        {
            header: 'Nomor',
            cell: (request) => (
                <div className="space-y-0.5">
                    <Link
                        href={customRequestsShow(request.requestNumber)}
                        className="font-display font-semibold whitespace-nowrap text-brand-700 underline decoration-brand-300 underline-offset-4 hover:decoration-brand-700 focus-visible:ring-2 focus-visible:ring-brand-700/40 focus-visible:outline-none"
                    >
                        {request.requestNumber}
                    </Link>
                    <p className="text-xs whitespace-nowrap text-ink-subtle">
                        Masuk {adminDateTime(request.createdAt)}
                    </p>
                </div>
            ),
        },
        { header: 'Jenis buket', cell: (request) => request.bouquetType },
        {
            header: 'Anggaran',
            cell: (request) => (
                <span className="whitespace-nowrap">
                    {adminRupiah(request.budget)}
                </span>
            ),
        },
        {
            header: 'Persetujuan',
            cell: (request) => (
                <StatusBadge
                    status={request.approvalStatus}
                    label={request.approvalLabel}
                />
            ),
        },
    ];

    return (
        <AdminPage
            title={customer.name}
            description="Riwayat pesanan dan permintaan buket custom."
            breadcrumbs={[
                { title: 'Dashboard', href: adminDashboard() },
                { title: 'Pelanggan', href: customersIndex() },
                { title: customer.name, href: customersShow(customer.id) },
            ]}
            actions={
                <BrandButton asChild variant="outline">
                    <Link href={customersIndex()}>
                        <ArrowLeft className="size-4" aria-hidden="true" />
                        Kembali ke daftar
                    </Link>
                </BrandButton>
            }
        >
            <Card className="rounded-card border-line bg-surface shadow-card">
                <CardHeader>
                    <CardTitle className="font-display text-xl font-normal text-brand-900">
                        Pelanggan
                    </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <dl className="grid gap-4 sm:grid-cols-3">
                        <div className="flex flex-col gap-1">
                            <dt className="text-xs font-semibold text-ink-subtle">
                                Nomor WhatsApp
                            </dt>
                            <dd className="text-sm text-ink">
                                {customer.phone}
                            </dd>
                        </div>
                        {customer.email && (
                            <div className="flex flex-col gap-1">
                                <dt className="text-xs font-semibold text-ink-subtle">
                                    Email
                                </dt>
                                <dd className="text-sm break-all text-ink">
                                    {customer.email}
                                </dd>
                            </div>
                        )}
                        <div className="flex flex-col gap-1">
                            <dt className="text-xs font-semibold text-ink-subtle">
                                Jumlah pesanan
                            </dt>
                            <dd className="text-sm text-ink">
                                {customer.orders.length}
                            </dd>
                        </div>
                    </dl>
                    <BrandButton asChild variant="outline">
                        <a
                            href={customerWhatsappUrl(
                                customer.phone,
                                `Halo ${customer.name}, kami dari AweFlorist.`,
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <MessageCircle
                                className="size-4"
                                aria-hidden="true"
                            />
                            Chat di WhatsApp
                        </a>
                    </BrandButton>
                </CardContent>
            </Card>

            <section className="flex flex-col gap-3">
                <h2 className="font-display text-xl font-normal text-brand-900">
                    Pesanan
                </h2>
                <AdminTable
                    columns={orderColumns}
                    rows={customer.orders}
                    rowKey={(order) => order.orderNumber}
                    emptyText="Pelanggan ini belum pernah memesan."
                />
            </section>

            <section className="flex flex-col gap-3">
                <h2 className="font-display text-xl font-normal text-brand-900">
                    Buket custom
                </h2>
                <AdminTable
                    columns={customColumns}
                    rows={customer.customRequests}
                    rowKey={(request) => request.requestNumber}
                    emptyText="Belum ada permintaan buket custom."
                />
            </section>
        </AdminPage>
    );
}
