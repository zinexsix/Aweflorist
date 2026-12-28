import { router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import StatusBadge from '@/components/admin/status-badge';
import { BrandButton } from '@/components/florify/brand-button';
import { Notice } from '@/components/florify/empty-state';
import { FormField } from '@/components/florify/form-field';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { adminDate, adminDateTime, adminRupiah } from '@/lib/admin-format';
import { paymentStatus as ordersPaymentStatus } from '@/routes/admin/orders';
import {
    store as paymentsStore,
    verify as paymentsVerify,
} from '@/routes/admin/payments';
import type { AdminPayment, Option } from '@/types/admin';

type Props = {
    orderNumber: string;
    orderTotal: number | null;
    isCancelled: boolean;
    currentStatus: Option;
    payments: AdminPayment[];
    paymentMethods: Option[];
    paymentStatuses: Option[];
};

/** Tanggal hari ini (zona waktu perangkat) dalam format YYYY-MM-DD. */
function today(): string {
    return new Date().toLocaleDateString('en-CA');
}

/** Bagian pembayaran di detail pesanan (US-26). */
export default function OrderPayments({
    orderNumber,
    orderTotal,
    isCancelled,
    currentStatus,
    payments,
    paymentMethods,
    paymentStatuses,
}: Props) {
    const totalPaid = payments.reduce(
        (sum, payment) => sum + payment.amount,
        0,
    );
    const overpaid = orderTotal !== null && totalPaid > orderTotal;

    const record = useForm({
        amount: '',
        paid_at: today(),
        method: paymentMethods[0]?.value ?? '',
        notes: '',
    });

    const status = useForm({ payment_status: currentStatus.value });

    const submitPayment = (event: FormEvent) => {
        event.preventDefault();
        record.post(paymentsStore(orderNumber).url, {
            preserveScroll: true,
            onSuccess: () => record.reset('amount', 'notes'),
        });
    };

    const submitStatus = (event: FormEvent) => {
        event.preventDefault();
        status.patch(ordersPaymentStatus(orderNumber).url, {
            preserveScroll: true,
        });
    };

    return (
        <Card className="rounded-card border-line bg-surface shadow-card">
            <CardHeader>
                <CardTitle className="font-display text-xl font-normal text-brand-900">
                    Pembayaran
                </CardTitle>
                <CardDescription className="text-ink-muted">
                    Mencatat pembayaran tidak mengubah status pembayaran. Ubah
                    statusnya sendiri setelah dicek.
                </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-6">
                {payments.length === 0 ? (
                    <p className="text-sm text-ink-muted">
                        Belum ada pembayaran yang dicatat.
                    </p>
                ) : (
                    <ul className="divide-y divide-line rounded-lg border border-line">
                        {payments.map((payment) => (
                            <li
                                key={payment.id}
                                className="flex flex-wrap items-start justify-between gap-3 p-4"
                            >
                                <div className="min-w-0 space-y-1">
                                    <p className="font-medium text-ink">
                                        {adminRupiah(payment.amount)}
                                    </p>
                                    <p className="text-sm text-ink-muted">
                                        {adminDate(payment.paidAt)} ·{' '}
                                        {payment.method.label}
                                        {payment.recordedBy &&
                                            ` · dicatat ${payment.recordedBy}`}
                                    </p>
                                    {payment.notes && (
                                        <p className="text-sm text-ink">
                                            {payment.notes}
                                        </p>
                                    )}
                                    {payment.verifiedAt && (
                                        <p className="text-xs text-ink-subtle">
                                            Diverifikasi{' '}
                                            {adminDateTime(payment.verifiedAt)}
                                        </p>
                                    )}
                                </div>
                                <div className="flex items-center gap-2">
                                    <StatusBadge
                                        status={
                                            payment.isVerified
                                                ? 'terverifikasi'
                                                : 'belum_diverifikasi'
                                        }
                                        label={
                                            payment.isVerified
                                                ? 'Terverifikasi'
                                                : 'Belum diverifikasi'
                                        }
                                    />
                                    {!payment.isVerified && (
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            className="rounded-full"
                                            onClick={() =>
                                                router.patch(
                                                    paymentsVerify(payment.id)
                                                        .url,
                                                    {},
                                                    { preserveScroll: true },
                                                )
                                            }
                                        >
                                            Verifikasi
                                        </Button>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>
                )}

                <dl className="grid gap-2 text-sm sm:grid-cols-2">
                    <div className="flex justify-between gap-3 sm:flex-col sm:justify-start">
                        <dt className="text-ink-muted">Total dibayar</dt>
                        <dd className="font-display text-lg font-semibold text-brand-900">
                            {adminRupiah(totalPaid)}
                        </dd>
                    </div>
                    <div className="flex justify-between gap-3 sm:flex-col sm:justify-start">
                        <dt className="text-ink-muted">Total pesanan</dt>
                        <dd className="font-display text-lg font-semibold text-brand-900">
                            {adminRupiah(orderTotal)}
                        </dd>
                    </div>
                </dl>
                {overpaid && (
                    <div role="status">
                        <Notice>
                            Perhatian: total dibayar melebihi total pesanan.
                            Periksa kembali nominal yang dicatat.
                        </Notice>
                    </div>
                )}

                <form
                    onSubmit={submitStatus}
                    className="flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-start"
                >
                    <FormField
                        label="Status pembayaran"
                        required
                        error={status.errors.payment_status}
                        className="w-full sm:w-64"
                    >
                        {(field) => (
                            <Select
                                value={status.data.payment_status}
                                onValueChange={(value) =>
                                    status.setData('payment_status', value)
                                }
                            >
                                <SelectTrigger
                                    id={field.id}
                                    aria-invalid={field['aria-invalid']}
                                    aria-describedby={field['aria-describedby']}
                                    className={field.className}
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {paymentStatuses.map((option) => (
                                        <SelectItem
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        )}
                    </FormField>
                    <BrandButton
                        type="submit"
                        disabled={
                            status.processing ||
                            status.data.payment_status === currentStatus.value
                        }
                    >
                        Simpan Status Pembayaran
                    </BrandButton>
                </form>

                {isCancelled ? (
                    <Notice className="border-t border-line">
                        Pesanan dibatalkan; pembayaran baru tidak bisa dicatat.
                    </Notice>
                ) : (
                    <form
                        onSubmit={submitPayment}
                        className="grid gap-4 border-t border-line pt-4 sm:grid-cols-2"
                    >
                        <h3 className="font-display text-lg font-normal text-brand-900 sm:col-span-2">
                            Catat pembayaran
                        </h3>
                        <FormField
                            label="Nominal (Rp)"
                            required
                            error={record.errors.amount}
                        >
                            {(field) => (
                                <input
                                    {...field}
                                    id={field.id}
                                    type="number"
                                    inputMode="numeric"
                                    min={1000}
                                    max={100000000}
                                    step={1}
                                    value={record.data.amount}
                                    onChange={(event) =>
                                        record.setData(
                                            'amount',
                                            event.target.value,
                                        )
                                    }
                                />
                            )}
                        </FormField>
                        <FormField
                            label="Tanggal bayar"
                            required
                            error={record.errors.paid_at}
                        >
                            {(field) => (
                                <input
                                    {...field}
                                    id={field.id}
                                    type="date"
                                    max={today()}
                                    value={record.data.paid_at}
                                    onChange={(event) =>
                                        record.setData(
                                            'paid_at',
                                            event.target.value,
                                        )
                                    }
                                />
                            )}
                        </FormField>
                        <FormField
                            label="Metode"
                            required
                            error={record.errors.method}
                        >
                            {(field) => (
                                <Select
                                    value={record.data.method}
                                    onValueChange={(value) =>
                                        record.setData('method', value)
                                    }
                                >
                                    <SelectTrigger
                                        id={field.id}
                                        aria-invalid={field['aria-invalid']}
                                        aria-describedby={
                                            field['aria-describedby']
                                        }
                                        className={field.className}
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {paymentMethods.map((option) => (
                                            <SelectItem
                                                key={option.value}
                                                value={option.value}
                                            >
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}
                        </FormField>
                        <FormField
                            label="Catatan"
                            hint="opsional, mis. nama pengirim"
                            error={record.errors.notes}
                        >
                            {(field) => (
                                <input
                                    {...field}
                                    id={field.id}
                                    value={record.data.notes}
                                    maxLength={500}
                                    onChange={(event) =>
                                        record.setData(
                                            'notes',
                                            event.target.value,
                                        )
                                    }
                                />
                            )}
                        </FormField>
                        <div className="sm:col-span-2">
                            <BrandButton
                                type="submit"
                                disabled={record.processing}
                            >
                                Catat Pembayaran
                            </BrandButton>
                        </div>
                    </form>
                )}
            </CardContent>
        </Card>
    );
}
