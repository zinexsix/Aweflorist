import { router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import AdminPage from '@/components/admin/admin-page';
import AdminTable, {
    type AdminTableColumn,
} from '@/components/admin/admin-table';
import { BrandButton } from '@/components/florify/brand-button';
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
import {
    destroy as eventsDestroy,
    index as eventsIndex,
    store as eventsStore,
    update as eventsUpdate,
} from '@/routes/admin/events';
import type { AdminEventRow } from '@/types/admin';

type Props = {
    events: AdminEventRow[];
};

export default function EventsIndex({ events }: Props) {
    const [editing, setEditing] = useState<AdminEventRow | null>(null);
    const [deleting, setDeleting] = useState<AdminEventRow | null>(null);

    const createForm = useForm({ name: '', description: '' });
    const editForm = useForm({ id: 0, name: '', description: '' });

    useEffect(() => {
        if (editing) {
            editForm.reset();
            editForm.setData({
                id: editing.id,
                name: editing.name,
                description: editing.description ?? '',
            });
        }
    }, [editing]);

    const submitCreate = (event: FormEvent) => {
        event.preventDefault();
        createForm.post(eventsStore().url, {
            preserveScroll: true,
            onSuccess: () => createForm.reset(),
        });
    };

    const submitEdit = (event: FormEvent) => {
        event.preventDefault();
        editForm.put(eventsUpdate(editForm.data.id).url, {
            preserveScroll: true,
            onSuccess: () => setEditing(null),
        });
    };

    const columns: AdminTableColumn<AdminEventRow>[] = [
        {
            header: 'Nama',
            cell: (event) => (
                <div className="space-y-1">
                    <span className="font-medium text-ink">{event.name}</span>
                    <span className="block text-xs text-ink-subtle">
                        {event.slug}
                    </span>
                </div>
            ),
        },
        { header: 'Deskripsi', cell: (event) => event.description ?? '—' },
        { header: 'Produk', cell: (event) => `${event.productsCount} produk` },
        {
            header: 'Aksi',
            cell: (event) => (
                <div className="flex gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="rounded-full"
                        onClick={() => setEditing(event)}
                    >
                        <Pencil />
                        Ubah
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="rounded-full"
                        onClick={() => setDeleting(event)}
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
            title="Acara"
            description="Kelola acara yang bisa dipilih pada produk."
            breadcrumbs={[
                { title: 'Dashboard', href: adminDashboard() },
                { title: 'Acara', href: eventsIndex() },
            ]}
        >
            <form
                onSubmit={submitCreate}
                className="grid max-w-3xl gap-4 rounded-card border border-line bg-surface p-5 shadow-card"
            >
                <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                    <FormField
                        label="Nama acara"
                        required
                        error={createForm.errors.name}
                    >
                        {(field) => (
                            <input
                                {...field}
                                id={field.id}
                                value={createForm.data.name}
                                onChange={(changeEvent) =>
                                    createForm.setData(
                                        'name',
                                        changeEvent.target.value,
                                    )
                                }
                                placeholder="Misalnya Wisuda"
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
                                onChange={(changeEvent) =>
                                    createForm.setData(
                                        'description',
                                        changeEvent.target.value,
                                    )
                                }
                            />
                        )}
                    </FormField>
                </div>
                <div>
                    <BrandButton type="submit" disabled={createForm.processing}>
                        <Plus />
                        Tambah Acara
                    </BrandButton>
                </div>
            </form>

            <AdminTable
                columns={columns}
                rows={events}
                emptyText="Belum ada acara."
            />

            <Dialog
                open={editing !== null}
                onOpenChange={(open) => !open && setEditing(null)}
            >
                <DialogContent className="rounded-card border-line shadow-lift">
                    <form onSubmit={submitEdit} className="grid gap-4">
                        <DialogHeader>
                            <DialogTitle className="font-display text-xl font-normal text-brand-900">
                                Ubah Acara
                            </DialogTitle>
                            <DialogDescription className="text-ink-muted">
                                Nama boleh diubah; slug acara tetap
                                dipertahankan.
                            </DialogDescription>
                        </DialogHeader>
                        <FormField
                            label="Nama acara"
                            required
                            error={editForm.errors.name}
                        >
                            {(field) => (
                                <input
                                    {...field}
                                    id={field.id}
                                    value={editForm.data.name}
                                    onChange={(changeEvent) =>
                                        editForm.setData(
                                            'name',
                                            changeEvent.target.value,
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
                                    onChange={(changeEvent) =>
                                        editForm.setData(
                                            'description',
                                            changeEvent.target.value,
                                        )
                                    }
                                />
                            )}
                        </FormField>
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
                            Hapus acara?
                        </DialogTitle>
                        <DialogDescription className="text-ink-muted">
                            Acara {deleting?.name} akan dihapus dan hubungannya
                            dengan produk dilepas.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setDeleting(null)}
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={() => {
                                if (deleting) {
                                    router.delete(
                                        eventsDestroy(deleting.id).url,
                                        {
                                            onSuccess: () => setDeleting(null),
                                        },
                                    );
                                }
                            }}
                        >
                            Hapus
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AdminPage>
    );
}
