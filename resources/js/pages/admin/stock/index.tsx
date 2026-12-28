import { useForm } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import AdminPage from '@/components/admin/admin-page';
import AdminTable, {
    type AdminTableColumn,
} from '@/components/admin/admin-table';
import FilterBar from '@/components/admin/filter-bar';
import Pagination from '@/components/admin/pagination';
import StatusBadge from '@/components/admin/status-badge';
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
import { dashboard as adminDashboard } from '@/routes/admin';
import { index as stockIndex, store as stockStore } from '@/routes/admin/stock';
import type {
    AdminStockMovement,
    AdminStockRow,
    Paginated,
} from '@/types/admin';

type Props = {
    products: Paginated<AdminStockRow>;
    movements: AdminStockMovement[];
    filters: { q: string };
};

export default function StockIndex({ products, movements, filters }: Props) {
    const [selected, setSelected] = useState<AdminStockRow | null>(null);
    const form = useForm({ quantity_change: '', reason: '' });

    const openDialog = (product: AdminStockRow) => {
        form.reset();
        setSelected(product);
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (!selected) {
            return;
        }

        form.post(stockStore(selected.id).url, {
            preserveScroll: true,
            onSuccess: () => setSelected(null),
        });
    };

    const productColumns: AdminTableColumn<AdminStockRow>[] = [
        {
            header: 'Produk',
            cell: (product) => (
                <div className="min-w-48 space-y-0.5">
                    <p className="font-medium text-ink">{product.name}</p>
                    <p className="text-xs text-ink-subtle">
                        {product.category}
                    </p>
                </div>
            ),
        },
        {
            header: 'Stok',
            cell: (product) =>
                product.stock === null ? (
                    <span className="text-ink-subtle">Tidak dikelola</span>
                ) : (
                    <span className="font-medium text-ink">
                        {product.stock}
                    </span>
                ),
        },
        {
            header: 'Status',
            cell: (product) => (
                <StatusBadge
                    status={product.isActive ? 'aktif' : 'nonaktif'}
                    label={product.isActive ? 'Aktif' : 'Nonaktif'}
                />
            ),
        },
        {
            header: 'Aksi',
            cell: (product) => (
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-full"
                    onClick={() => openDialog(product)}
                >
                    <Plus />
                    Ubah Stok
                </Button>
            ),
        },
    ];

    const movementColumns: AdminTableColumn<AdminStockMovement>[] = [
        {
            header: 'Waktu',
            cell: (movement) => (
                <span className="whitespace-nowrap">{movement.createdAt}</span>
            ),
        },
        { header: 'Produk', cell: (movement) => movement.productName },
        {
            header: 'Perubahan',
            cell: (movement) => (
                <span
                    className={
                        movement.quantityChange > 0
                            ? 'font-medium text-success'
                            : 'font-medium text-destructive'
                    }
                >
                    {movement.quantityChange > 0 ? '+' : ''}
                    {movement.quantityChange}
                </span>
            ),
        },
        { header: 'Stok setelah', cell: (movement) => movement.stockAfter },
        { header: 'Alasan', cell: (movement) => movement.reason },
        {
            header: 'Admin',
            cell: (movement) => movement.userName ?? '—',
        },
    ];

    return (
        <AdminPage
            title="Stok"
            description="Catat barang masuk dan keluar beserta alasannya."
            breadcrumbs={[
                { title: 'Dashboard', href: adminDashboard() },
                { title: 'Stok', href: stockIndex() },
            ]}
        >
            <FilterBar
                action={stockIndex.url()}
                q={filters.q}
                placeholder="Cari nama produk..."
            />

            <AdminTable
                columns={productColumns}
                rows={products.data}
                emptyText="Tidak ada produk yang cocok dengan pencarian."
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-ink-muted">
                    {products.total === 0
                        ? 'Tidak ada produk.'
                        : `Menampilkan ${products.from}–${products.to} dari ${products.total} produk.`}
                </p>
                <Pagination links={products.links} />
            </div>

            <section className="grid gap-3">
                <div>
                    <h2 className="font-display text-xl font-normal text-brand-900">
                        Riwayat pergerakan
                    </h2>
                    <p className="text-sm text-ink-muted">
                        20 pergerakan terbaru.
                    </p>
                </div>
                <AdminTable
                    columns={movementColumns}
                    rows={movements}
                    emptyText="Belum ada pergerakan stok."
                />
            </section>

            <Dialog
                open={selected !== null}
                onOpenChange={(open) => !open && setSelected(null)}
            >
                <DialogContent className="rounded-card border-line shadow-lift">
                    <form onSubmit={submit} className="grid gap-4">
                        <DialogHeader>
                            <DialogTitle className="font-display text-xl font-normal text-brand-900">
                                Ubah Stok
                            </DialogTitle>
                            <DialogDescription className="text-ink-muted">
                                {selected
                                    ? `Produk ${selected.name}. Gunakan angka negatif untuk stok keluar.`
                                    : ''}
                            </DialogDescription>
                        </DialogHeader>
                        <FormField
                            label="Jumlah perubahan"
                            required
                            error={form.errors.quantity_change}
                        >
                            {(field) => (
                                <input
                                    {...field}
                                    id={field.id}
                                    type="number"
                                    step="1"
                                    value={form.data.quantity_change}
                                    onChange={(event) =>
                                        form.setData(
                                            'quantity_change',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="Misalnya 10 atau -3"
                                />
                            )}
                        </FormField>
                        <FormField
                            label="Alasan"
                            required
                            error={form.errors.reason}
                        >
                            {(field) => (
                                <input
                                    {...field}
                                    id={field.id}
                                    value={form.data.reason}
                                    onChange={(event) =>
                                        form.setData(
                                            'reason',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="Misalnya Restok atau Rusak"
                                    autoComplete="off"
                                />
                            )}
                        </FormField>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setSelected(null)}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                Simpan
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AdminPage>
    );
}
