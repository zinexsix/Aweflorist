import { Link } from '@inertiajs/react';
import { ArrowLeft, MessageCircle } from 'lucide-react';
import AdminPage from '@/components/admin/admin-page';
import AdminTable, {
    type AdminTableColumn,
} from '@/components/admin/admin-table';
import StatusBadge from '@/components/admin/status-badge';
import { buttonVariants } from '@/components/ui/button';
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
                        className="font-medium whitespace-nowrap underline decoration-muted-foreground/50 underline-offset-4 hover:decoration-foreground"
                    >
                        {order.orderNumber}
                    </Link>
                    <p className="text-xs whitespace-nowrap text-muted-foreground">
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
                <span className="whitespace-nowrap">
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
                        className="font-medium whitespace-nowrap underline decoration-muted-foreground/50 underline-offset-4 hover:decoration-foreground"
                    >
                        {request.requestNumber}
                    </Link>
                    <p className="text-xs whitespace-nowrap text-muted-foreground">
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
                <Link
                    href={customersIndex()}
                    className={buttonVariants({ variant: 'outline' })}
                >
                    <ArrowLeft className="size-4" aria-hidden="true" />
                    Kembali ke daftar
                </Link>
            }
        >
            <Card>
                <CardHeader>
                    <CardTitle>Pelanggan</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <dl className="grid gap-4 sm:grid-cols-3">
                        <div className="flex flex-col gap-1">
                            <dt className="text-xs font-medium text-muted-foreground">
                                Nomor WhatsApp
                            </dt>
                            <dd className="text-sm">{customer.phone}</dd>
                        </div>
                        {customer.email && (
                            <div className="flex flex-col gap-1">
                                <dt className="text-xs font-medium text-muted-foreground">
                                    Email
                                </dt>
                                <dd className="text-sm break-all">
                                    {customer.email}
                                </dd>
                            </div>
                        )}
                        <div className="flex flex-col gap-1">
                            <dt className="text-xs font-medium text-muted-foreground">
                                Jumlah pesanan
                            </dt>
                            <dd className="text-sm">
                                {customer.orders.length}
                            </dd>
                        </div>
                    </dl>
                    <a
                        href={customerWhatsappUrl(
                            customer.phone,
                            `Halo ${customer.name}, kami dari AweFlorist.`,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={buttonVariants({ variant: 'outline' })}
                    >
                        <MessageCircle className="size-4" aria-hidden="true" />
                        Chat di WhatsApp
                    </a>
                </CardContent>
            </Card>

            <section className="flex flex-col gap-3">
                <h2 className="text-base font-semibold">Pesanan</h2>
                <AdminTable
                    columns={orderColumns}
                    rows={customer.orders}
                    rowKey={(order) => order.orderNumber}
                    emptyText="Pelanggan ini belum pernah memesan."
                />
            </section>

            <section className="flex flex-col gap-3">
                <h2 className="text-base font-semibold">Buket custom</h2>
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
