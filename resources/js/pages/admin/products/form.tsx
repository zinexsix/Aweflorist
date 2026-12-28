import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import AdminPage from '@/components/admin/admin-page';
import { BrandButton } from '@/components/florify/brand-button';
import { FormField } from '@/components/florify/form-field';
import { ProductImage } from '@/components/florify/product-image';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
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
    index as productsIndex,
    store as productsStore,
    update as productsUpdate,
} from '@/routes/admin/products';
import type {
    AdminCategoryOption,
    AdminProductForm,
    Option,
} from '@/types/admin';

type Props = {
    product: AdminProductForm | null;
    categories: AdminCategoryOption[];
    occasions: Option[];
};

type ProductFormData = Omit<AdminProductForm, 'id' | 'image'> & {
    id: number | null;
    image: File | string | null;
};

function categoryPrice(category: AdminCategoryOption | undefined): string {
    if (!category || category.price === null) {
        return 'Dikonfirmasi admin';
    }

    return `${category.priceFrom ? 'Mulai ' : ''}${formatRupiah(category.price)}`;
}

export default function ProductForm({ product, categories, occasions }: Props) {
    const [preview, setPreview] = useState<string | null>(
        typeof product?.image === 'string' ? product.image : null,
    );

    const form = useForm<ProductFormData>({
        id: product?.id ?? null,
        name: product?.name ?? '',
        slug: product?.slug ?? '',
        category_id: product?.category_id ?? categories[0]?.value ?? '',
        description: product?.description ?? '',
        image: product?.image ?? null,
        is_featured: product?.is_featured ?? false,
        is_active: product?.is_active ?? true,
        occasions: product?.occasions ?? [],
    });

    useEffect(() => {
        const image = form.data.image;

        if (image instanceof File) {
            const url = URL.createObjectURL(image);
            setPreview(url);

            return () => URL.revokeObjectURL(url);
        }

        setPreview(typeof image === 'string' ? image : null);
    }, [form.data.image]);

    const submit = (event: FormEvent) => {
        event.preventDefault();

        const options = { forceFormData: true, preserveScroll: true };

        if (product) {
            form.put(productsUpdate(product.id).url, options);
        } else {
            form.post(productsStore().url, options);
        }
    };

    const toggleOccasion = (id: string) => {
        const selected = form.data.occasions;
        form.setData(
            'occasions',
            selected.includes(id)
                ? selected.filter((item) => item !== id)
                : [...selected, id],
        );
    };

    return (
        <AdminPage
            title={product ? 'Ubah Produk' : 'Tambah Produk'}
            description={
                product
                    ? 'Perbarui data produk di katalog.'
                    : 'Tambahkan produk baru ke katalog.'
            }
            breadcrumbs={[
                { title: 'Dashboard', href: adminDashboard() },
                { title: 'Produk', href: productsIndex() },
                {
                    title: product ? 'Ubah Produk' : 'Tambah Produk',
                    href: productsIndex(),
                },
            ]}
            actions={
                <BrandButton asChild variant="outline">
                    <Link href={productsIndex().url}>
                        <ArrowLeft />
                        Kembali
                    </Link>
                </BrandButton>
            }
        >
            <form onSubmit={submit} className="grid max-w-4xl gap-6">
                <section className="grid gap-5 rounded-card border border-line bg-surface p-5 shadow-card sm:p-6">
                    <h2 className="font-display text-xl font-normal text-brand-900">
                        Informasi
                    </h2>
                    <FormField
                        label="Nama produk"
                        required
                        error={form.errors.name}
                    >
                        {(field) => (
                            <input
                                {...field}
                                id={field.id}
                                value={form.data.name}
                                onChange={(event) =>
                                    form.setData('name', event.target.value)
                                }
                                autoComplete="off"
                            />
                        )}
                    </FormField>
                    <FormField
                        label="Slug"
                        hint="Huruf kecil, angka, dan tanda hubung. Kosongkan untuk membuat otomatis."
                        error={form.errors.slug}
                    >
                        {(field) => (
                            <input
                                {...field}
                                id={field.id}
                                value={form.data.slug}
                                onChange={(event) =>
                                    form.setData('slug', event.target.value)
                                }
                                placeholder="Dibuat otomatis dari nama"
                                autoComplete="off"
                            />
                        )}
                    </FormField>
                    <FormField
                        label="Deskripsi"
                        required
                        error={form.errors.description}
                    >
                        {(field) => (
                            <textarea
                                {...field}
                                id={field.id}
                                rows={4}
                                value={form.data.description}
                                onChange={(event) =>
                                    form.setData(
                                        'description',
                                        event.target.value,
                                    )
                                }
                            />
                        )}
                    </FormField>
                </section>

                <section className="grid gap-5 rounded-card border border-line bg-surface p-5 shadow-card sm:p-6">
                    <h2 className="font-display text-xl font-normal text-brand-900">
                        Kategori dan harga
                    </h2>
                    <FormField
                        label="Kategori"
                        required
                        hint={`Harga mengikuti kategori: ${categoryPrice(
                            categories.find(
                                (category) =>
                                    category.value === form.data.category_id,
                            ),
                        )}`}
                        error={form.errors.category_id}
                    >
                        {(field) => (
                            <Select
                                value={form.data.category_id}
                                onValueChange={(value) =>
                                    form.setData('category_id', value)
                                }
                            >
                                <SelectTrigger
                                    id={field.id}
                                    aria-invalid={field['aria-invalid']}
                                    aria-describedby={field['aria-describedby']}
                                    className={field.className}
                                >
                                    <SelectValue placeholder="Pilih kategori" />
                                </SelectTrigger>
                                <SelectContent>
                                    {categories.map((category) => (
                                        <SelectItem
                                            key={category.value}
                                            value={category.value}
                                        >
                                            {category.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        )}
                    </FormField>
                </section>

                <section className="grid gap-5 rounded-card border border-line bg-surface p-5 shadow-card sm:p-6">
                    <h2 className="font-display text-xl font-normal text-brand-900">
                        Foto
                    </h2>
                    <FormField
                        label="Gambar produk"
                        hint="JPG, PNG, atau WebP, maksimal 2 MB."
                        error={form.errors.image}
                    >
                        {(field) => (
                            <input
                                {...field}
                                id={field.id}
                                type="file"
                                accept=".jpg,.jpeg,.png,.webp"
                                onChange={(event) =>
                                    form.setData(
                                        'image',
                                        event.target.files?.[0] ?? null,
                                    )
                                }
                            />
                        )}
                    </FormField>
                    {preview && (
                        <ProductImage
                            src={preview}
                            alt="Pratinjau produk"
                            ratio="landscape"
                            className="max-w-48"
                        />
                    )}
                </section>

                <section className="grid gap-5 rounded-card border border-line bg-surface p-5 shadow-card sm:p-6">
                    <h2 className="font-display text-xl font-normal text-brand-900">
                        Tampilan
                    </h2>
                    <fieldset className="grid gap-3 rounded-card border border-line bg-brand-50/60 p-4">
                        <legend className="px-1 text-sm font-semibold text-brand-900">
                            Pilihan tambahan
                        </legend>
                        <div className="flex items-center gap-3">
                            <Checkbox
                                id="is_featured"
                                className="size-5 rounded-md border-brand-300"
                                checked={form.data.is_featured}
                                onCheckedChange={(checked) =>
                                    form.setData(
                                        'is_featured',
                                        checked === true,
                                    )
                                }
                            />
                            <Label htmlFor="is_featured">
                                Tampilkan sebagai produk unggulan
                            </Label>
                        </div>
                        <div className="flex items-center gap-3">
                            <Checkbox
                                id="is_active"
                                className="size-5 rounded-md border-brand-300"
                                checked={form.data.is_active}
                                onCheckedChange={(checked) =>
                                    form.setData('is_active', checked === true)
                                }
                            />
                            <Label htmlFor="is_active">Produk aktif</Label>
                        </div>
                    </fieldset>

                    <fieldset className="grid gap-3 rounded-card border border-line bg-brand-50/60 p-4">
                        <legend className="px-1 text-sm font-semibold text-brand-900">
                            Acara
                        </legend>
                        {occasions.length === 0 && (
                            <p className="text-sm text-ink-muted">
                                Belum ada acara.
                            </p>
                        )}
                        {occasions.map((occasion) => (
                            <div
                                key={occasion.value}
                                className="flex items-center gap-3"
                            >
                                <Checkbox
                                    id={`occasion-${occasion.value}`}
                                    className="size-5 rounded-md border-brand-300"
                                    checked={form.data.occasions.includes(
                                        occasion.value,
                                    )}
                                    onCheckedChange={() =>
                                        toggleOccasion(occasion.value)
                                    }
                                />
                                <Label htmlFor={`occasion-${occasion.value}`}>
                                    {occasion.label}
                                </Label>
                            </div>
                        ))}
                        {form.errors.occasions && (
                            <p
                                role="alert"
                                className="text-sm font-medium text-destructive"
                            >
                                {form.errors.occasions}
                            </p>
                        )}
                    </fieldset>
                </section>

                <div className="flex flex-wrap gap-2">
                    <BrandButton type="submit" disabled={form.processing}>
                        <Save />
                        {form.processing ? 'Menyimpan...' : 'Simpan Produk'}
                    </BrandButton>
                    <BrandButton asChild variant="ghost">
                        <Link href={productsIndex().url}>Batal</Link>
                    </BrandButton>
                </div>
            </form>
        </AdminPage>
    );
}
