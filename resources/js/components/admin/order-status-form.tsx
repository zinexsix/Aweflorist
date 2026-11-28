import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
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
    const form = useForm({ order_status: current.value });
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
            <p className="mt-4 text-sm text-muted-foreground">
                Pesanan sudah {current.label.toLowerCase()}; status tidak bisa
                diubah lagi.
            </p>
        );
    }

    return (
        <form
            onSubmit={submit}
            className="mt-4 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-end"
        >
            <div className="grid w-full gap-2 sm:w-64">
                <Label htmlFor="order-status">Ubah status pesanan</Label>
                <Select
                    value={form.data.order_status}
                    onValueChange={(value) =>
                        form.setData('order_status', value)
                    }
                >
                    <SelectTrigger id="order-status" className="w-full">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {statuses.map((status) => (
                            <SelectItem key={status.value} value={status.value}>
                                {status.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <InputError message={form.errors.order_status} />
            </div>
            <Button
                type="submit"
                disabled={
                    form.processing || form.data.order_status === current.value
                }
            >
                Simpan Status
            </Button>

            <Dialog open={confirmingCancel} onOpenChange={setConfirmingCancel}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Batalkan pesanan?</DialogTitle>
                        <DialogDescription>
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
