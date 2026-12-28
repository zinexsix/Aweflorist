import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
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
import { status as ordersStatus } from '@/routes/admin/orders';
import type { Option } from '@/types/admin';

const FINAL_STATUSES = ['selesai', 'dibatalkan'];

type Props = {
    orderNumber: string;
    current: Option;
    statuses: Option[];
};

/** Formulir ubah status pesanan di detail pesanan (US-22). */
export default function OrderStatusForm({
    orderNumber,
    current,
    statuses,
}: Props) {
    const [confirmingCancel, setConfirmingCancel] = useState(false);
    const form = useForm({ order_status: current.value, note: '' });
    const isFinal = FINAL_STATUSES.includes(current.value);

    const save = () => {
        form.patch(ordersStatus(orderNumber).url, {
            preserveScroll: true,
            onFinish: () => setConfirmingCancel(false),
        });
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (form.data.order_status === 'dibatalkan') {
            setConfirmingCancel(true);

            return;
        }

        save();
    };

    if (isFinal) {
        return (
            <Notice className="mt-4">
                Pesanan sudah {current.label.toLowerCase()}; status tidak bisa
                diubah lagi.
            </Notice>
        );
    }

    return (
        <form
            onSubmit={submit}
            className="mt-4 grid gap-3 border-t border-line pt-4"
        >
            <FormField
                label="Ubah status pesanan"
                required
                error={form.errors.order_status}
                className="w-full sm:w-64"
            >
                {(field) => (
                    <Select
                        value={form.data.order_status}
                        onValueChange={(value) =>
                            form.setData('order_status', value)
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
                            {statuses.map((status) => (
                                <SelectItem
                                    key={status.value}
                                    value={status.value}
                                >
                                    {status.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                )}
            </FormField>
            {/* US-32: catatan opsional yang ikut tersimpan di riwayat status. */}
            <FormField
                label="Catatan (opsional)"
                hint="maks. 255 karakter"
                error={form.errors.note}
            >
                {(field) => (
                    <textarea
                        {...field}
                        id={field.id}
                        rows={2}
                        maxLength={255}
                        value={form.data.note}
                        onChange={(event) =>
                            form.setData('note', event.target.value)
                        }
                    />
                )}
            </FormField>
            <BrandButton
                type="submit"
                className="w-full sm:w-fit"
                disabled={
                    form.processing || form.data.order_status === current.value
                }
            >
                Simpan Status
            </BrandButton>

            <Dialog open={confirmingCancel} onOpenChange={setConfirmingCancel}>
                <DialogContent className="rounded-card border-line shadow-lift">
                    <DialogHeader>
                        <DialogTitle className="font-display text-xl font-normal text-brand-900">
                            Batalkan pesanan?
                        </DialogTitle>
                        <DialogDescription className="text-ink-muted">
                            Pesanan {orderNumber} akan berstatus Dibatalkan dan
                            statusnya tidak bisa diubah lagi.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setConfirmingCancel(false)}
                        >
                            Kembali
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            disabled={form.processing}
                            onClick={save}
                        >
                            Ya, batalkan pesanan
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </form>
    );
}
