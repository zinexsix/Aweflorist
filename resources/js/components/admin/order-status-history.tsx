import StatusBadge from '@/components/admin/status-badge';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { adminDateTime } from '@/lib/admin-format';
import type { AdminOrderStatusHistory } from '@/types/admin';

type Props = {
    histories: AdminOrderStatusHistory[];
};

/** Kartu "Riwayat status" di detail pesanan (US-32): terbaru di atas. */
export default function OrderStatusHistory({ histories }: Props) {
    return (
        <Card className="rounded-card border-line bg-surface shadow-card">
            <CardHeader>
                <CardTitle className="font-display text-xl font-normal text-brand-900">
                    Riwayat status
                </CardTitle>
                <CardDescription className="text-ink-muted">
                    Kapan dan oleh siapa status pesanan diubah.
                </CardDescription>
            </CardHeader>
            <CardContent>
                {histories.length === 0 ? (
                    <p className="text-sm text-ink-muted">
                        Belum ada riwayat status.
                    </p>
                ) : (
                    <ol className="flex flex-col gap-4">
                        {histories.map((history) => (
                            <li
                                key={history.id}
                                className="flex flex-col gap-2 border-l-2 border-brand-200 pl-4"
                            >
                                <div className="flex flex-wrap items-center gap-2">
                                    {history.from !== null && (
                                        <>
                                            <StatusBadge
                                                status={history.from.value}
                                                label={history.from.label}
                                            />
                                            <span
                                                aria-label="menjadi"
                                                className="text-ink-subtle"
                                            >
                                                →
                                            </span>
                                        </>
                                    )}
                                    <StatusBadge
                                        status={history.to.value}
                                        label={history.to.label}
                                    />
                                </div>
                                <p className="text-xs text-ink-subtle">
                                    {history.from === null
                                        ? 'Pesanan dibuat · '
                                        : ''}
                                    {adminDateTime(history.createdAt)} ·{' '}
                                    {history.changedBy ?? 'Lewat website'}
                                </p>
                                {history.note && (
                                    <p className="text-sm break-words text-ink">
                                        {history.note}
                                    </p>
                                )}
                            </li>
                        ))}
                    </ol>
                )}
            </CardContent>
        </Card>
    );
}
