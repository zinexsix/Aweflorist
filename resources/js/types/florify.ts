/**
 * Kontrak data halaman publik Florify.
 * Bentuknya mengikuti rancangan tabel di PRD bagian 9 (products, categories,
 * events) supaya mudah dipindah ke basis data pada Sprint 2.
 */

export type ProductCategorySlug = string;

export type OccasionSlug = string;

export type ProductCategory = {
    slug: ProductCategorySlug;
    name: string;
    description?: string;
};

export type Occasion = {
    slug: OccasionSlug;
    name: string;
    description: string;
};

export type Product = {
    slug: string;
    name: string;
    category: ProductCategorySlug;
    /** Nama kategori dari database (mis. "Rp50.000 – Rp75.000"). */
    categoryName: string;
    occasions: OccasionSlug[];
    description: string;
    /** Harga dalam rupiah. `null` = harga dikonfirmasi admin via WhatsApp. */
    price: number | null;
    /** Tampilkan "Mulai dari" sebelum harga. */
    priceFrom?: boolean;
    /** Path dari folder public, mis. '/images/products/buket-50rb-01.webp'. `null` = pakai placeholder. */
    image: string | null;
    featured?: boolean;
};

export type FaqItem = {
    question: string;
    answer: string;
};

export type OrderStep = {
    title: string;
    description: string;
};

export type Tone = 'blush' | 'cream' | 'sun' | 'sage' | 'lilac';

export type OrderSummary = {
    orderNumber: string;
    customerName: string;
    /** Nomor WhatsApp tersamar, mis. "6281****6789". */
    customerPhoneMasked: string;
    /** Tanggal dibutuhkan, format YYYY-MM-DD. */
    neededAt: string;
    notes: string | null;
    statusLabel: string;
    paymentStatusLabel: string;
    items: {
        name: string;
        quantity: number;
        unitPrice: number | null;
        subtotal: number | null;
    }[];
    /** `null` jika ada item berharga "via WhatsApp". */
    totalAmount: number | null;
    /** ISO 8601. */
    createdAt: string;
};

export type CustomRequestSummary = {
    requestNumber: string;
    customerName: string;
    bouquetType: string;
    budget: number;
    themeColor: string;
    /** Tanggal pesan, format YYYY-MM-DD, dari created_at. */
    orderDate: string;
    /** Tanggal ambil, format YYYY-MM-DD. */
    neededAt: string;
    /** Pesan kartu ucapan dari pelanggan. */
    cardMessage: string | null;
    notes: string | null;
    referenceProductName: string | null;
    hasReferenceImage: boolean;
    statusLabel: string;
    /** Persetujuan admin (custom_requests.approval_status). */
    approvalLabel: string;
    /** Total harga yang disepakati admin, `null` selama belum disetujui. */
    totalPrice: number | null;
    downPayment: number | null;
    /** Sisa pembayaran dihitung backend; `null` jika total harga belum ada. */
    remainingPayment: number | null;
};
