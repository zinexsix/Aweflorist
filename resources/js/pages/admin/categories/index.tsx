import { useForm, router } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import AdminPage from '@/components/admin/admin-page';
import AdminTable, {
    type AdminTableColumn,
} from '@/components/admin/admin-table';
import { BrandButton } from '@/components/florify/brand-button';
import { FormField } from '@/components/florify/form-field';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { formatRupiah } from '@/lib/format';
import { dashboard as adminDashboard } from '@/routes/admin';
import {
    destroy as categoriesDestroy,
    index as categoriesIndex,
    store as categoriesStore,
    update as categoriesUpdate,
} from '@/routes/admin/categories';
import type { AdminCategoryRow } from '@/types/admin';

type Props = {
    categories: AdminCategoryRow[];
};

type PriceFieldsProps = {
    idPrefix: string;
    price: string;
    priceFrom: boolean;
    error?: string;
    onPriceChange: (value: string) => void;
    onPriceFromChange: (value: boolean) => void;
};

/** Harga kategori menentukan harga semua produk di dalamnya. */
function PriceFields({
    idPrefix,
    price,
    priceFrom,
    error,
    onPriceChange,
    onPriceFromChange,
}: PriceFieldsProps) {
    return (
        <div className="grid gap-2">
            <FormField
                label="Harga (Rp)"
                hint="Kosongkan jika dikonfirmasi admin. Semua produk di kategori ini ikut harga ini."
                error={error}
            >
                {(field) => (
                    <input
                        {...field}
                        id={field.id}
                        type="number"
                        inputMode="numeric"
                        min={1000}
                        max={100000000}
                        step={1000}
                        value={price}
                        onChange={(event) => onPriceChange(event.target.value)}
                        placeholder="Misalnya 15000"
                    />
                )}
            </FormField>
            <div className="flex items-center gap-3">
                <Checkbox
                    id={`${idPrefix}-price-from`}
                    className="size-5 rounded-md border-brand-300"
                    checked={priceFrom}
                    onCheckedChange={(checked) =>
                        onPriceFromChange(checked === true)
                    }
                />
                <Label htmlFor={`${idPrefix}-price-from`}>
                    Tampilkan sebagai “Mulai dari”
                </Label>
            </div>
        </div>
    );
}

function priceLabel(category: AdminCategoryRow): string {
    if (category.price === null) {
        return 'Dikonfirmasi admin';
    }

    return `${category.priceFrom ? 'Mulai ' : ''}${formatRupiah(category.price)}`;
}

export default function CategoriesIndex({ categories }: Props) {
    const [editing, setEditing] = useState<AdminCategoryRow | null>(null);
    const [deleting, setDeleting] = useState<AdminCategoryRow | null>(null);

    const createForm = useForm({
        name: '',
        description: '',
        price: '',
        price_from: false,
    });
    const editForm = useForm({
        id: 0,
        name: '',
        description: '',
        price: '',
        price_from: false,
    });

    useEffect(() => {
        if (editing) {
            editForm.reset();
            editForm.setData({
                id: editing.id,
                name: editing.name,
                description: editing.description ?? '',
                price: editing.price?.toString() ?? '',
                price_from: editing.priceFrom,
            });
        }
    }, [editing]);

    const submitCreate = (event: FormEvent) => {
        event.preventDefault();
        createForm.post(categoriesStore().url, {
            preserveScroll: true,
            onSuccess: () => createForm.reset(),
        });
    };

    const submitEdit = (event: FormEvent) => {
        event.preventDefault();
        editForm.put(categoriesUpdate(editForm.data.id).url, {
            preserveScroll: true,
            onSuccess: () => setEditing(null),
        });
    };

    const columns: AdminTableColumn<AdminCategoryRow>[] = [
        {
            header: 'Nama',
            cell: (category) => (
                <div className="space-y-1">
                    <span className="block font-medium text-ink">
                        {category.name}
                    </span>
                    <span className="text-xs text-ink-subtle">
                        {category.slug}
                    </span>
                </div>
            ),
        },
        {
            header: 'Harga',
            cell: (category) => priceLabel(category),
        },
        {
            header: 'Deskripsi',
            cell: (category) => category.description ?? '—',
        },
        {
            header: 'Produk',
            cell: (category) => `${category.productsCount} produk`,
        },
        {
            header: 'Aksi',
            cell: (category) => (
                <div className="flex gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="rounded-full"
                        onClick={() => setEditing(category)}
                    >
                        <Pencil />
                        Ubah
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="rounded-full"
                        onClick={() => setDeleting(category)}
                    >
                        <Trash2 />
                        Hapus
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <AdminPage
            title="Kategori"
            description="Setiap kategori punya satu harga; produk di dalamnya ikut harga itu."
            breadcrumbs={[
                { title: 'Dashboard', href: adminDashboard() },
                { title: 'Kategori', href: categoriesIndex() },
            ]}
        >
            <form
                onSubmit={submitCreate}
                className="grid max-w-3xl gap-4 rounded-card border border-line bg-surface p-5 shadow-card"
            >
                <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                    <FormField
                        label="Nama kategori"
                        required
                        error={createForm.errors.name}
                    >
                        {(field) => (
                            <input
                                {...field}
                                id={field.id}
                                value={createForm.data.name}
                                onChange={(event) =>
                                    createForm.setData(
                                        'name',
                                        event.target.value,
                                    )
                                }
                                placeholder="Misalnya Buket Rp15.000"
                                autoComplete="off"
                            />
                        )}
                    </FormField>
                    <FormField
                        label="Deskripsi"
                        error={createForm.errors.description}
                    >
                        {(field) => (
                            <textarea
                                {...field}
                                id={field.id}
                                rows={2}
                                value={createForm.data.description}
                                onChange={(event) =>
                                    createForm.setData(
                                        'description',
                                        event.target.value,
                                    )
                                }
                            />
                        )}
                    </FormField>
                </div>
                <PriceFields
                    idPrefix="create"
                    price={createForm.data.price}
                    priceFrom={createForm.data.price_from}
                    error={createForm.errors.price}
                    onPriceChange={(value) =>
                        createForm.setData('price', value)
                    }
                    onPriceFromChange={(value) =>
                        createForm.setData('price_from', value)
                    }
                />
                <div>
                    <BrandButton type="submit" disabled={createForm.processing}>
                        <Plus />
                        Tambah Kategori
                    </BrandButton>
                </div>
            </form>

            <AdminTable
                columns={columns}
                rows={categories}
                emptyText="Belum ada kategori."
            />

            <Dialog
                open={editing !== null}
                onOpenChange={(open) => !open && setEditing(null)}
            >
                <DialogContent className="rounded-card border-line shadow-lift">
                    <form onSubmit={submitEdit} className="grid gap-4">
                        <DialogHeader>
                            <DialogTitle className="font-display text-xl font-normal text-brand-900">
                                Ubah Kategori
                            </DialogTitle>
                            <DialogDescription className="text-ink-muted">
                                Slug kategori tetap dipertahankan. Mengubah
                                harga ikut mengubah harga semua produknya;
                                pesanan lama tidak berubah.
                            </DialogDescription>
                        </DialogHeader>
                        <FormField
                            label="Nama kategori"
                            required
                            error={editForm.errors.name}
                        >
                            {(field) => (
                                <input
                                    {...field}
                                    id={field.id}
                                    value={editForm.data.name}
                                    onChange={(event) =>
                                        editForm.setData(
                                            'name',
                                            event.target.value,
                                        )
                                    }
                                    autoComplete="off"
                                />
                            )}
                        </FormField>
                        <FormField
                            label="Deskripsi"
                            error={editForm.errors.description}
                        >
                            {(field) => (
                                <textarea
                                    {...field}
                                    id={field.id}
                                    rows={3}
                                    value={editForm.data.description}
                                    onChange={(event) =>
                                        editForm.setData(
                                            'description',
                                            event.target.value,
                                        )
                                    }
                                />
                            )}
                        </FormField>
                        <PriceFields
                            idPrefix="edit"
                            price={editForm.data.price}
                            priceFrom={editForm.data.price_from}
                            error={editForm.errors.price}
                            onPriceChange={(value) =>
                                editForm.setData('price', value)
                            }
                            onPriceFromChange={(value) =>
                                editForm.setData('price_from', value)
                            }
                        />
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setEditing(null)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={editForm.processing}
                            >
                                Simpan
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog
                open={deleting !== null}
                onOpenChange={(open) => !open && setDeleting(null)}
            >
                <DialogContent className="rounded-card border-line shadow-lift">
                    <DialogHeader>
                        <DialogTitle className="font-display text-xl font-normal text-brand-900">
                            Hapus kategori?
                        </DialogTitle>
                        <DialogDescription className="text-ink-muted">
                            {deleting?.productsCount
                                ? `Kategori ${deleting.name} masih memiliki ${deleting.productsCount} produk dan tidak bisa dihapus.`
                                : `Kategori ${deleting?.name} akan dihapus permanen.`}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setDeleting(null)}
                        >
                            Tutup
                        </Button>
                        {!deleting?.productsCount && (
                            <Button
                                type="button"
                                variant="destructive"
                                onClick={() => {
                                    if (deleting) {
                                        router.delete(
                                            categoriesDestroy(deleting.id).url,
                                            {
                                                onSuccess: () =>
                                                    setDeleting(null),
                                            },
                                        );
                                    }
                                }}
                            >
                                Hapus
                            </Button>
                        )}
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AdminPage>
    );
}
