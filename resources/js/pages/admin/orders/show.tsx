import { Link } from '@inertiajs/react';
import { ArrowLeft, MessageCircle } from 'lucide-react';
import AdminPage from '@/components/admin/admin-page';
import OrderPayments from '@/components/admin/order-payments';
import OrderStatusHistory from '@/components/admin/order-status-history';
import OrderStatusForm from '@/components/admin/order-status-form';
import StatusBadge from '@/components/admin/status-badge';
import { BrandButton } from '@/components/florify/brand-button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    adminDate,
    adminDateTime,
    adminRupiah,
    customerWhatsappUrl,
} from '@/lib/admin-format';
import { dashboard as adminDashboard } from '@/routes/admin';
import { show as customRequestsShow } from '@/routes/admin/custom-requests';
import {
    index as ordersIndex,
    show as ordersShow,
} from '@/routes/admin/orders';
import type {
    AdminOrderDetail,
    AdminOrderStatusHistory,
    AdminPayment,
    Option,
} from '@/types/admin';

type Props = {
    order: AdminOrderDetail;
    statuses: Option[];
    statusHistories: AdminOrderStatusHistory[];
    payments: AdminPayment[];
    paymentMethods: Option[];
    paymentStatuses: Option[];
};

function Detail({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) {
    return (
        <div className="flex flex-col gap-1">
            <dt className="text-xs font-semibold text-ink-subtle">{label}</dt>
            <dd className="text-sm text-ink">{children}</dd>
        </div>
    );
}

/**
 * Detail pesanan admin (US-21).
 * US-22 (Nabila) menambah formulir status, US-26 (Nabila) menambah bagian pembayaran,
 * masing-masing di bawah penandanya.
 */
export default function OrderShow({
    order,
    statuses,
    statusHistories,
    payments,
    paymentMethods,
    paymentStatuses,
}: Props) {
    const followUpMessage = `Halo ${order.customer.name}, kami dari AweFlorist ingin mengonfirmasi pesanan nomor ${order.orderNumber}.`;

    return (
        <AdminPage
            title={`Pesanan ${order.orderNumber}`}
            description={`Masuk ${adminDateTime(order.createdAt)}`}
            breadcrumbs={[
                { title: 'Dashboard', href: adminDashboard() },
                { title: 'Pesanan', href: ordersIndex() },
                {
                    title: order.orderNumber,
                    href: ordersShow(order.orderNumber),
                },
            ]}
            actions={
                <BrandButton asChild variant="outline">
                    <Link href={ordersIndex()}>
                        <ArrowLeft className="size-4" aria-hidden="true" />
                        Kembali ke daftar
                    </Link>
                </BrandButton>
            }
        >
            <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                <div className="flex min-w-0 flex-col gap-6">
                    <Card className="rounded-card border-line bg-surface shadow-card">
                        <CardHeader>
                            <CardTitle className="font-display text-xl font-normal text-brand-900">
                                Status
                            </CardTitle>
                            <CardDescription className="text-ink-muted">
                                Status pesanan dan status pembayaran dicatat
                                terpisah.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <dl className="grid gap-4 sm:grid-cols-3">
                                <Detail label="Status pesanan">
                                    <StatusBadge
                                        status={order.status.value}
                                        label={order.status.label}
                                    />
                                </Detail>
                                <Detail label="Status pembayaran">
                                    <StatusBadge
                                        status={order.paymentStatus.value}
                                        label={order.paymentStatus.label}
                                    />
                                </Detail>
                                <Detail label="Tindak lanjut">
                                    {order.needsFollowUp
                                        ? 'Perlu ditindaklanjuti'
                                        : 'Tidak ada'}
                                </Detail>
                            </dl>

                            {/* US-22: form status */}
                            <OrderStatusForm
                                key={order.status.value}
                                orderNumber={order.orderNumber}
                                current={order.status}
                                statuses={statuses}
                            />
                        </CardContent>
                    </Card>

                    <Card className="rounded-card border-line bg-surface shadow-card">
                        <CardHeader>
                            <CardTitle className="font-display text-xl font-normal text-brand-900">
                                Rincian pesanan
                            </CardTitle>
                            <CardDescription className="text-ink-muted">
                                Nama dan harga produk sesuai saat pesanan
                                dibuat.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-4">
                            <ul className="divide-y divide-line rounded-lg border border-line">
                                {order.items.map((item) => (
                                    <li
                                        key={item.id}
                                        className="flex flex-wrap items-start justify-between gap-3 p-4"
                                    >
                                        <div className="min-w-0 space-y-1">
                                            <p className="font-medium text-ink">
                                                {item.name}
                                            </p>
                                            <p className="text-sm text-ink-muted">
                                                {item.quantity} ×{' '}
                                                {adminRupiah(item.unitPrice)}
                                            </p>
                                            {/* Item buket custom memang tidak punya produk katalog. */}
                                            {item.productSlug === null &&
                                                order.customRequestNumber ===
                                                    null && (
                                                    <p className="text-xs text-ink-subtle">
                                                        Produk sudah dihapus
                                                        dari katalog.
                                                    </p>
                                                )}
                                            {item.productActive === false && (
                                                <p className="text-xs text-ink-subtle">
                                                    Produk sedang nonaktif.
                                                </p>
                                            )}
                                        </div>
                                        <p className="font-medium whitespace-nowrap text-ink">
                                            {adminRupiah(item.subtotal)}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                            <div className="flex items-baseline justify-between gap-3">
                                <span className="text-sm font-medium text-ink-muted">
                                    Total
                                </span>
                                <span className="font-display text-xl font-semibold text-brand-900">
                                    {adminRupiah(order.totalAmount)}
                                </span>
                            </div>
                            {order.notes && (
                                <div className="rounded-card bg-brand-50 p-4 text-sm text-ink">
                                    <span className="font-medium">
                                        Catatan pelanggan:{' '}
                                    </span>
                                    {order.notes}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* US-26: pembayaran */}
                    <OrderPayments
                        key={order.paymentStatus.value}
                        orderNumber={order.orderNumber}
                        orderTotal={order.totalAmount}
                        isCancelled={order.status.value === 'dibatalkan'}
                        currentStatus={order.paymentStatus}
                        payments={payments}
                        paymentMethods={paymentMethods}
                        paymentStatuses={paymentStatuses}
                    />
                </div>

                <div className="flex min-w-0 flex-col gap-6">
                    <Card className="rounded-card border-line bg-surface shadow-card">
                        <CardHeader>
                            <CardTitle className="font-display text-xl font-normal text-brand-900">
                                Pelanggan
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-4">
                            <dl className="grid gap-4">
                                <Detail label="Nama">
                                    {order.customer.name}
                                </Detail>
                                <Detail label="Nomor WhatsApp">
                                    {order.customer.phone}
                                </Detail>
                                {order.customer.email && (
                                    <Detail label="Email">
                                        {order.customer.email}
                                    </Detail>
                                )}
                                <Detail label="Tanggal dibutuhkan">
                                    {adminDate(order.neededAt)}
                                </Detail>
                            </dl>
                            <BrandButton asChild variant="outline">
                                <a
                                    href={customerWhatsappUrl(
                                        order.customer.phone,
                                        followUpMessage,
                                    )}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <MessageCircle
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    Chat pelanggan di WhatsApp
                                </a>
                            </BrandButton>
                        </CardContent>
                    </Card>

                    {/* US-32: riwayat status, di bawah kartu Pelanggan */}
                    <OrderStatusHistory histories={statusHistories} />

                    {/* US-31: asal pesanan dari buket custom */}
                    {order.customRequestNumber !== null && (
                        <Card className="rounded-card border-line bg-surface shadow-card">
                            <CardHeader>
                                <CardTitle className="font-display text-xl font-normal text-brand-900">
                                    Asal pesanan
                                </CardTitle>
                                <CardDescription className="text-ink-muted">
                                    Pesanan ini dibuat dari permintaan buket
                                    custom.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <BrandButton asChild variant="outline">
                                    <Link
                                        href={customRequestsShow(
                                            order.customRequestNumber,
                                        )}
                                    >
                                        Lihat permintaan{' '}
                                        {order.customRequestNumber}
                                    </Link>
                                </BrandButton>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </AdminPage>
    );
}
