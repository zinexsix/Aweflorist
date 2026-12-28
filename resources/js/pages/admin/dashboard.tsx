import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    ClipboardList,
    Flower2,
    ReceiptText,
    Wallet,
} from 'lucide-react';
import type { ReactNode } from 'react';
import AdminPage from '@/components/admin/admin-page';
import AdminTable, {
    type AdminTableColumn,
} from '@/components/admin/admin-table';
import StatusBadge from '@/components/admin/status-badge';
import { BrandButton } from '@/components/florify/brand-button';
import { Eyebrow } from '@/components/florify/section';
import { FlowerMark } from '@/components/florify/logo';
import { toneBackground, toneFor } from '@/components/florify/tones';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { adminDate } from '@/lib/admin-format';
import { cn } from '@/lib/utils';
import { dashboard as adminDashboard } from '@/routes/admin';
import {
    index as ordersIndex,
    show as ordersShow,
} from '@/routes/admin/orders';
import type { AdminDashboardStats, AdminOrderRow } from '@/types/admin';

type Props = {
    stats: AdminDashboardStats;
    followUps: AdminOrderRow[];
    customRequestsUrl: string | null;
};

function StatCard({
    title,
    value,
    hint,
    icon,
    href,
    highlighted = false,
}: {
    title: string;
    value: number;
    hint: string;
    icon: ReactNode;
    href?: string | null;
    highlighted?: boolean;
}) {
    const body = (
        <Card
            className={cn(
                'h-full gap-3 rounded-card border-line px-5 py-5 shadow-card',
                highlighted && 'border-brand-300 bg-brand-100/60 shadow-lift',
                href && 'transition-colors hover:border-brand-700',
            )}
        >
            <CardHeader className="flex flex-row items-center justify-between gap-2 p-0">
                <CardTitle className="font-display text-base font-normal text-brand-900">
                    {title}
                </CardTitle>
                <span
                    className={cn(
                        'inline-flex size-11 shrink-0 items-center justify-center rounded-full text-brand-700',
                        toneBackground[toneFor(title)],
                    )}
                    aria-hidden="true"
                >
                    {icon}
                </span>
            </CardHeader>
            <CardContent className="space-y-1 p-0">
                <p
                    className={cn(
                        'font-display font-semibold text-brand-900 tabular-nums',
                        highlighted ? 'text-4xl' : 'text-3xl',
                    )}
                >
                    {value}
                </p>
                <p className="text-xs leading-relaxed text-ink-muted">{hint}</p>
            </CardContent>
        </Card>
    );

    return href ? (
        <Link
            href={href}
            className="rounded-card focus-visible:ring-4 focus-visible:ring-brand-700/30 focus-visible:outline-none"
        >
            {body}
        </Link>
    ) : (
        body
    );
}

/** Dashboard admin: ringkasan dan daftar tindak lanjut (US-23). */
export default function Dashboard({
    stats,
    followUps,
    customRequestsUrl,
}: Props) {
    const followUpUrl = ordersIndex.url({ query: { tindak_lanjut: 1 } });

    const columns: AdminTableColumn<AdminOrderRow>[] = [
        {
            header: 'Nomor pesanan',
            cell: (order) => (
                <Link
                    href={ordersShow(order.orderNumber)}
                    className="font-medium whitespace-nowrap text-brand-700 underline decoration-brand-300 underline-offset-4 hover:decoration-brand-700 focus-visible:ring-2 focus-visible:ring-brand-700/40 focus-visible:outline-none"
                >
                    {order.orderNumber}
                </Link>
            ),
        },
        {
            header: 'Pelanggan',
            cell: (order) => (
                <span className="block min-w-28">{order.customerName}</span>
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
            header: 'Status',
            cell: (order) => (
                <div className="flex flex-col items-start gap-1">
                    <StatusBadge
                        status={order.status.value}
                        label={order.status.label}
                    />
                    <StatusBadge
                        status={order.paymentStatus.value}
                        label={order.paymentStatus.label}
                    />
                </div>
            ),
        },
    ];

    return (
        <AdminPage
            title="Dashboard"
            description="Ringkasan pesanan dan pekerjaan yang perlu ditindaklanjuti."
            breadcrumbs={[{ title: 'Dashboard', href: adminDashboard() }]}
        >
            <section className="relative isolate overflow-hidden rounded-panel bg-brand-100 px-6 py-8 sm:px-8 md:px-10 md:py-10">
                <FlowerMark
                    className="pointer-events-none absolute -top-10 -right-10 -z-10 size-56 text-brand-300/60"
                    strokeWidth={0.9}
                />
                <div className="flex max-w-2xl flex-col items-start gap-3">
                    <Eyebrow>AweFlorist · Panel admin</Eyebrow>
                    <h2 className="font-display text-[1.75rem] leading-tight font-normal text-brand-900 md:text-3xl">
                        Selamat datang di Florify
                    </h2>
                    <p className="text-sm leading-relaxed text-ink-muted md:text-base">
                        Pantau pesanan yang masuk, persetujuan buket custom, dan
                        pembayaran yang perlu ditindaklanjuti dari satu tempat.
                    </p>
                    <BrandButton asChild className="mt-1">
                        <Link href={followUpUrl}>
                            Lihat tindak lanjut
                            <ArrowRight className="size-4" aria-hidden="true" />
                        </Link>
                    </BrandButton>
                </div>
            </section>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Perlu tindak lanjut"
                    value={stats.needsFollowUp}
                    hint="Belum dikonfirmasi atau belum lunas"
                    icon={<ClipboardList className="size-5" />}
                    href={followUpUrl}
                    highlighted
                />
                <StatCard
                    title="Belum lunas"
                    value={stats.unpaid}
                    hint="Belum dibayar atau baru DP"
                    icon={<Wallet className="size-5" />}
                />
                <StatCard
                    title="Custom menunggu persetujuan"
                    value={stats.customPending}
                    hint="Permintaan buket custom baru"
                    icon={<Flower2 className="size-5" />}
                    href={customRequestsUrl}
                />
                <StatCard
                    title="Pesanan bulan ini"
                    value={stats.ordersThisMonth}
                    hint="Sejak tanggal 1 bulan ini"
                    icon={<ReceiptText className="size-5" />}
                    href={ordersIndex.url()}
                />
            </div>

            <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                <Card className="min-w-0 rounded-card border-line bg-surface shadow-card">
                    <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1.5">
                            <CardTitle className="font-display text-xl font-normal text-brand-900">
                                Tindak lanjut terdekat
                            </CardTitle>
                            <CardDescription className="text-ink-muted">
                                5 pesanan dengan tanggal dibutuhkan paling
                                dekat.
                            </CardDescription>
                        </div>
                        <BrandButton asChild variant="outline">
                            <Link href={followUpUrl}>
                                Lihat semua
                                <ArrowRight
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </Link>
                        </BrandButton>
                    </CardHeader>
                    <CardContent>
                        <AdminTable
                            columns={columns}
                            rows={followUps}
                            rowKey={(order) => order.orderNumber}
                            emptyText="Tidak ada pesanan yang perlu ditindaklanjuti."
                        />
                    </CardContent>
                </Card>

                <Card className="min-w-0 rounded-card border-line bg-surface shadow-card">
                    <CardHeader>
                        <CardTitle className="font-display text-xl font-normal text-brand-900">
                            Pesanan per status
                        </CardTitle>
                        <CardDescription className="text-ink-muted">
                            Semua pesanan yang tercatat.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ul className="divide-y divide-line">
                            {stats.ordersByStatus.map((status) => (
                                <li key={status.value}>
                                    <Link
                                        href={ordersIndex.url({
                                            query: { status: status.value },
                                        })}
                                        className="flex items-center justify-between gap-3 rounded-lg py-2.5 text-brand-700 hover:text-brand-900 focus-visible:ring-2 focus-visible:ring-brand-700/40 focus-visible:outline-none"
                                    >
                                        <StatusBadge
                                            status={status.value}
                                            label={status.label}
                                        />
                                        <span className="font-display text-lg font-semibold text-brand-900 tabular-nums">
                                            {status.count}
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>
            </div>
        </AdminPage>
    );
}
