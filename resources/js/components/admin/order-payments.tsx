import { router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import StatusBadge from '@/components/admin/status-badge';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
        <Card>
            <CardHeader>
                <CardTitle>Pembayaran</CardTitle>
                <CardDescription>
                    Mencatat pembayaran tidak mengubah status pembayaran. Ubah
                    statusnya sendiri setelah dicek.
                </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-6">
                {payments.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        Belum ada pembayaran yang dicatat.
                    </p>
                ) : (
                    <ul className="divide-y divide-border rounded-lg border border-border">
                        {payments.map((payment) => (
                            <li
                                key={payment.id}
                                className="flex flex-wrap items-start justify-between gap-3 p-4"
                            >
                                <div className="min-w-0 space-y-1">
                                    <p className="font-medium">
                                        {adminRupiah(payment.amount)}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {adminDate(payment.paidAt)} ·{' '}
                                        {payment.method.label}
                                        {payment.recordedBy &&
                                            ` · dicatat ${payment.recordedBy}`}
                                    </p>
                                    {payment.notes && (
                                        <p className="text-sm">
                                            {payment.notes}
                                        </p>
                                    )}
                                    {payment.verifiedAt && (
                                        <p className="text-xs text-muted-foreground">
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
                        <dt className="text-muted-foreground">Total dibayar</dt>
                        <dd className="font-semibold">
                            {adminRupiah(totalPaid)}
                        </dd>
                    </div>
                    <div className="flex justify-between gap-3 sm:flex-col sm:justify-start">
                        <dt className="text-muted-foreground">Total pesanan</dt>
                        <dd className="font-semibold">
                            {adminRupiah(orderTotal)}
                        </dd>
                    </div>
                </dl>
                {overpaid && (
                    <p
                        role="status"
                        className="rounded-lg border border-border bg-muted p-3 text-sm"
                    >
                        Perhatian: total dibayar melebihi total pesanan. Periksa
                        kembali nominal yang dicatat.
                    </p>
                )}

                <form
                    onSubmit={submitStatus}
                    className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-end"
                >
                    <div className="grid w-full gap-2 sm:w-64">
                        <Label htmlFor="payment-status">
                            Status pembayaran
                        </Label>
                        <Select
                            value={status.data.payment_status}
                            onValueChange={(value) =>
                                status.setData('payment_status', value)
                            }
                        >
                            <SelectTrigger
                                id="payment-status"
                                className="w-full"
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
                        <InputError message={status.errors.payment_status} />
                    </div>
                    <Button
                        type="submit"
                        disabled={
                            status.processing ||
                            status.data.payment_status === currentStatus.value
                        }
                    >
                        Simpan Status Pembayaran
                    </Button>
                </form>

                {isCancelled ? (
                    <p className="border-t border-border pt-4 text-sm text-muted-foreground">
                        Pesanan dibatalkan; pembayaran baru tidak bisa dicatat.
                    </p>
                ) : (
                    <form
                        onSubmit={submitPayment}
                        className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2"
                    >
                        <h3 className="text-sm font-semibold sm:col-span-2">
                            Catat pembayaran
                        </h3>
                        <div className="grid gap-2">
                            <Label htmlFor="payment-amount">Nominal (Rp)</Label>
                            <Input
                                id="payment-amount"
                                type="number"
                                inputMode="numeric"
                                min={1000}
                                step={1}
                                value={record.data.amount}
                                onChange={(event) =>
                                    record.setData('amount', event.target.value)
                                }
                            />
                            <InputError message={record.errors.amount} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="payment-date">Tanggal bayar</Label>
                            <Input
                                id="payment-date"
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
                            <InputError message={record.errors.paid_at} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="payment-method">Metode</Label>
                            <Select
                                value={record.data.method}
                                onValueChange={(value) =>
                                    record.setData('method', value)
                                }
                            >
                                <SelectTrigger
                                    id="payment-method"
                                    className="w-full"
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
                            <InputError message={record.errors.method} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="payment-notes">
                                Catatan{' '}
                                <span className="font-normal text-muted-foreground">
                                    (opsional, mis. nama pengirim)
                                </span>
                            </Label>
                            <Input
                                id="payment-notes"
                                value={record.data.notes}
                                maxLength={500}
                                onChange={(event) =>
                                    record.setData('notes', event.target.value)
                                }
                            />
                            <InputError message={record.errors.notes} />
                        </div>
                        <div className="sm:col-span-2">
                            <Button type="submit" disabled={record.processing}>
                                Catat Pembayaran
                            </Button>
                        </div>
                    </form>
                )}
            </CardContent>
        </Card>
    );
}
