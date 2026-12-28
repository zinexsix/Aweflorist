import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, MessageCircle } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import AdminPage from '@/components/admin/admin-page';
import StatusBadge from '@/components/admin/status-badge';
import { BrandButton } from '@/components/florify/brand-button';
import { Notice } from '@/components/florify/empty-state';
import { FormField } from '@/components/florify/form-field';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { formatRupiah } from '@/lib/format';
import { dashboard as adminDashboard } from '@/routes/admin';
import {
    approval as customRequestsApproval,
    convert as customRequestsConvert,
    index as customRequestsIndex,
} from '@/routes/admin/custom-requests';
import { show as ordersShow } from '@/routes/admin/orders';
import type { AdminCustomRequestDetail } from '@/types/admin';

type Props = {
    request: AdminCustomRequestDetail;
};

const decisions = [
    { value: 'disetujui', label: 'Setujui' },
    { value: 'ditolak', label: 'Tolak' },
];

function formatDate(isoDate: string): string {
    if (!isoDate) {
        return '-';
    }

    return new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'long',
    }).format(new Date(`${isoDate}T00:00:00`));
}

export default function CustomRequestsShow({ request }: Props) {
    const form = useForm({
        approval_status:
            request.approvalStatus === 'ditolak' ? 'ditolak' : 'disetujui',
        approval_note: request.approvalNote ?? '',
        total_price: request.totalPrice?.toString() ?? '',
        down_payment: request.downPayment?.toString() ?? '',
    });

    // US-31: tombol "Jadikan pesanan" dan dialog konfirmasinya.
    const [confirmingConvert, setConfirmingConvert] = useState(false);
    // Galat syarat konversi dikirim server dengan kunci `conversion`; tidak ada data yang dikirim.
    const convertForm = useForm<{ conversion?: string }>({});

    const approving = form.data.approval_status === 'disetujui';
    const total = Number(form.data.total_price) || 0;
    const remaining = total - (Number(form.data.down_payment) || 0);
    const pending = 'Menunggu persetujuan';
    // Setelah dijadikan pesanan, keputusan dan harganya terkunci.
    const locked = request.orderNumber !== null;

    const submit = (event: FormEvent) => {
        event.preventDefault();

        form.patch(customRequestsApproval(request.requestNumber).url, {
            preserveScroll: true,
        });
    };

    const convert = () => {
        convertForm.post(customRequestsConvert(request.requestNumber).url, {
            preserveScroll: true,
            onFinish: () => setConfirmingConvert(false),
        });
    };

    // Urutan mengikuti formulir kertas AweFlorist (doc/revisi/REVISI_FORM_CUSTOM.md).
    const details = [
        { label: 'Nomor permintaan', value: request.requestNumber },
        { label: 'Nama', value: request.customerName },
        { label: 'Tanggal pesan', value: formatDate(request.orderDate) },
        { label: 'Jenis buket', value: request.bouquetType },
        { label: 'Warna wrapping', value: request.themeColor },
        {
            label: 'Total harga',
            value:
                request.totalPrice === null
                    ? pending
                    : formatRupiah(request.totalPrice),
        },
        {
            label: 'DP',
            value:
                request.totalPrice === null
                    ? pending
                    : formatRupiah(request.downPayment ?? 0),
        },
        {
            label: 'Sisa pembayaran',
            value:
                request.remainingPayment === null
                    ? pending
                    : formatRupiah(request.remainingPayment),
        },
        { label: 'Tanggal ambil', value: formatDate(request.neededAt) },
        {
            label: 'Nomor WhatsApp',
            value: request.customerPhone || '-',
        },
        { label: 'Email', value: request.customerEmail || '-' },
        { label: 'Perkiraan anggaran', value: formatRupiah(request.budget) },
        { label: 'Model acuan', value: request.productName || '-' },
        { label: 'Status', value: request.statusLabel },
    ];

    return (
        <AdminPage
            title="Detail Buket Custom"
            description="Periksa permintaan lalu ambil keputusan persetujuan."
            breadcrumbs={[
                { title: 'Dashboard', href: adminDashboard() },
                { title: 'Buket Custom', href: customRequestsIndex() },
                { title: request.requestNumber, href: customRequestsIndex() },
            ]}
            actions={
                <BrandButton asChild variant="outline">
                    <Link href={customRequestsIndex().url}>
                        <ArrowLeft />
                        Kembali
                    </Link>
                </BrandButton>
            }
        >
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
                <div className="grid gap-6">
                    <section className="grid content-start gap-4 rounded-card border border-line bg-surface p-5 shadow-card">
                        <div className="flex flex-wrap items-center gap-2">
                            <h2 className="font-display text-xl font-normal text-brand-900">
                                Formulir Pesanan Buket
                            </h2>
                            <StatusBadge
                                status={request.approvalStatus}
                                label={request.approvalLabel}
                            />
                        </div>
                        <dl className="grid gap-4 sm:grid-cols-2">
                            {details.map((item) => (
                                <div key={item.label} className="grid gap-1">
                                    <dt className="text-xs font-semibold text-ink-subtle">
                                        {item.label}
                                    </dt>
                                    <dd className="text-sm break-words text-ink">
                                        {item.value}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                        {request.cardMessage && (
                            <div className="grid gap-1">
                                <p className="text-xs font-semibold text-ink-subtle">
                                    Pesan kartu ucapan
                                </p>
                                <p className="text-sm whitespace-pre-wrap text-ink">
                                    {request.cardMessage}
                                </p>
                            </div>
                        )}
                        {request.notes && (
                            <div className="grid gap-1">
                                <p className="text-xs font-semibold text-ink-subtle">
                                    Catatan pelanggan
                                </p>
                                <p className="text-sm whitespace-pre-wrap text-ink">
                                    {request.notes}
                                </p>
                            </div>
                        )}
                        <BrandButton asChild variant="outline">
                            <a
                                href={request.whatsappUrl}
                                target="_blank"
                                rel="noreferrer"
                            >
                                <MessageCircle />
                                Hubungi Pelanggan
                            </a>
                        </BrandButton>
                    </section>

                    {request.referenceImageUrl && (
                        <section className="grid gap-3 rounded-card border border-line bg-surface p-5 shadow-card">
                            <h2 className="font-display text-xl font-normal text-brand-900">
                                Gambar referensi
                            </h2>
                            <a
                                href={request.referenceImageUrl}
                                target="_blank"
                                rel="noreferrer"
                            >
                                <img
                                    src={request.referenceImageUrl}
                                    alt="Gambar referensi buket custom"
                                    className="max-h-96 w-full rounded-media border border-line object-contain"
                                />
                                <p className="mt-2 text-sm text-ink-muted hover:underline">
                                    Klik untuk melihat ukuran penuh
                                </p>
                            </a>
                        </section>
                    )}
                </div>

                <div className="grid gap-6">
                    {/* US-31: jadikan pesanan */}
                    {(request.canConvert || locked) && (
                        <section className="grid gap-4 rounded-card border border-line bg-surface p-5 shadow-card">
                            <div className="grid gap-1">
                                <h2 className="font-display text-xl font-normal text-brand-900">
                                    Pesanan
                                </h2>
                                <p className="text-sm text-ink-muted">
                                    Pesanan dibutuhkan agar pembayaran dan
                                    progresnya bisa dicatat.
                                </p>
                            </div>
                            {locked ? (
                                <Notice>
                                    Sudah dijadikan pesanan{' '}
                                    <Link
                                        href={ordersShow(request.orderNumber!)}
                                        className="font-semibold underline underline-offset-2"
                                    >
                                        {request.orderNumber}
                                    </Link>
                                    .
                                </Notice>
                            ) : (
                                <>
                                    {convertForm.errors.conversion && (
                                        <p
                                            role="alert"
                                            className="text-sm text-destructive"
                                        >
                                            {convertForm.errors.conversion}
                                        </p>
                                    )}
                                    <BrandButton
                                        type="button"
                                        onClick={() =>
                                            setConfirmingConvert(true)
                                        }
                                    >
                                        Jadikan pesanan
                                    </BrandButton>
                                </>
                            )}
                        </section>
                    )}

                    <section className="grid gap-4 rounded-card border border-line bg-surface p-5 shadow-card">
                        <div className="grid gap-1">
                            <h2 className="font-display text-xl font-normal text-brand-900">
                                Keputusan persetujuan
                            </h2>
                            <p className="text-sm text-ink-muted">
                                Persetujuan mengubah status permintaan menjadi
                                Disepakati atau Dibatalkan.
                            </p>
                        </div>
                        {locked ? (
                            <Notice>
                                Permintaan sudah dijadikan pesanan, jadi
                                keputusan dan harganya tidak bisa diubah. Ubah
                                perkembangannya di halaman pesanan.
                            </Notice>
                        ) : (
                            <form onSubmit={submit} className="grid gap-4">
                                <FormField
                                    label="Keputusan"
                                    required
                                    error={form.errors.approval_status}
                                >
                                    {(field) => (
                                        <Select
                                            value={form.data.approval_status}
                                            onValueChange={(value) =>
                                                form.setData(
                                                    'approval_status',
                                                    value,
                                                )
                                            }
                                        >
                                            <SelectTrigger
                                                id={field.id}
                                                aria-invalid={
                                                    field['aria-invalid']
                                                }
                                                aria-describedby={
                                                    field['aria-describedby']
                                                }
                                                className={field.className}
                                            >
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {decisions.map((decision) => (
                                                    <SelectItem
                                                        key={decision.value}
                                                        value={decision.value}
                                                    >
                                                        {decision.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    )}
                                </FormField>
                                {approving && (
                                    <>
                                        <FormField
                                            label="Total harga (Rp)"
                                            required
                                            error={form.errors.total_price}
                                        >
                                            {(field) => (
                                                <input
                                                    {...field}
                                                    id={field.id}
                                                    type="number"
                                                    inputMode="numeric"
                                                    min={10000}
                                                    max={100000000}
                                                    step={1000}
                                                    value={
                                                        form.data.total_price
                                                    }
                                                    onChange={(event) =>
                                                        form.setData(
                                                            'total_price',
                                                            event.target.value,
                                                        )
                                                    }
                                                />
                                            )}
                                        </FormField>
                                        <FormField
                                            label="DP (Rp)"
                                            hint="boleh kosong"
                                            error={form.errors.down_payment}
                                        >
                                            {(field) => (
                                                <input
                                                    {...field}
                                                    id={field.id}
                                                    type="number"
                                                    inputMode="numeric"
                                                    min={0}
                                                    step={1000}
                                                    value={
                                                        form.data.down_payment
                                                    }
                                                    onChange={(event) =>
                                                        form.setData(
                                                            'down_payment',
                                                            event.target.value,
                                                        )
                                                    }
                                                />
                                            )}
                                        </FormField>
                                        <p
                                            className="text-sm"
                                            aria-live="polite"
                                        >
                                            <span className="text-ink-muted">
                                                Sisa pembayaran:{' '}
                                            </span>
                                            <span
                                                className={
                                                    remaining < 0
                                                        ? 'font-semibold text-destructive'
                                                        : 'font-semibold text-brand-900'
                                                }
                                            >
                                                {formatRupiah(remaining)}
                                            </span>
                                        </p>
                                    </>
                                )}
                                <FormField
                                    label="Catatan"
                                    hint="wajib saat menolak"
                                    required={!approving}
                                    error={form.errors.approval_note}
                                >
                                    {(field) => (
                                        <textarea
                                            {...field}
                                            id={field.id}
                                            rows={4}
                                            maxLength={500}
                                            value={form.data.approval_note}
                                            onChange={(event) =>
                                                form.setData(
                                                    'approval_note',
                                                    event.target.value,
                                                )
                                            }
                                        />
                                    )}
                                </FormField>
                                <BrandButton
                                    type="submit"
                                    disabled={form.processing}
                                >
                                    Simpan Keputusan
                                </BrandButton>
                            </form>
                        )}
                    </section>

                    <section className="grid gap-3 rounded-card border border-line bg-surface p-5 text-sm shadow-card">
                        <h2 className="font-display text-xl font-normal text-brand-900">
                            Riwayat persetujuan
                        </h2>
                        <p>
                            <span className="text-ink-muted">
                                Waktu keputusan:{' '}
                            </span>
                            <span className="text-ink">
                                {request.approvedAt || 'Belum ada'}
                            </span>
                        </p>
                        <p>
                            <span className="text-ink-muted">Catatan: </span>
                            <span className="text-ink">
                                {request.approvalNote || '-'}
                            </span>
                        </p>
                    </section>
                </div>
            </div>

            <Dialog
                open={confirmingConvert}
                onOpenChange={setConfirmingConvert}
            >
                <DialogContent className="rounded-card border-line shadow-lift">
                    <DialogHeader>
                        <DialogTitle className="font-display text-xl font-normal text-brand-900">
                            Jadikan pesanan?
                        </DialogTitle>
                        <DialogDescription className="text-ink-muted">
                            Permintaan {request.requestNumber} akan dijadikan
                            pesanan senilai{' '}
                            {formatRupiah(request.totalPrice ?? 0)}. Setelah itu
                            keputusan dan harganya tidak bisa diubah lagi.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setConfirmingConvert(false)}
                        >
                            Kembali
                        </Button>
                        <Button
                            type="button"
                            disabled={convertForm.processing}
                            onClick={convert}
                        >
                            Ya, jadikan pesanan
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AdminPage>
    );
}
