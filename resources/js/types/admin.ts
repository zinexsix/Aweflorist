export type Option = {
    value: string;
    label: string;
};

export type Paginated<T> = {
    data: T[];
    links: { url: string | null; label: string; active: boolean }[];
    from: number | null;
    to: number | null;
    total: number;
};

// US-19 Latif: produk
export type AdminProductRow = {
    id: number;
    name: string;
    slug: string;
    category: string;
    price: number | null;
    priceFrom: boolean;
    image: string | null;
    isActive: boolean;
    isFeatured: boolean;
    canDelete: boolean;
};

export type AdminProductForm = {
    id: number;
    name: string;
    slug: string;
    category_id: string;
    description: string;
    image: string | null;
    is_featured: boolean;
    is_active: boolean;
    occasions: string[];
};

// US-20 Latif: kategori & acara
export type AdminCategoryRow = {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    productsCount: number;
    /** Harga semua produk di kategori ini; `null` = harga dikonfirmasi admin. */
    price: number | null;
    priceFrom: boolean;
};

/** Pilihan kategori di form produk, beserta harganya. */
export type AdminCategoryOption = Option & {
    price: number | null;
    priceFrom: boolean;
};

export type AdminEventRow = {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    productsCount: number;
};

// US-21 Suci: pesanan
export type AdminOrderRow = {
    orderNumber: string;
    /** ISO 8601 */
    createdAt: string | null;
    /** YYYY-MM-DD */
    neededAt: string | null;
    customerName: string;
    customerPhone: string;
    itemsSummary: string;
    /** `null` = harga dikonfirmasi admin */
    totalAmount: number | null;
    status: Option;
    paymentStatus: Option;
};

export type AdminOrderItem = {
    id: number;
    name: string;
    unitPrice: number | null;
    quantity: number;
    subtotal: number | null;
    productSlug: string | null;
    productActive: boolean | null;
};

export type AdminOrderDetail = {
    orderNumber: string;
    createdAt: string | null;
    neededAt: string | null;
    notes: string | null;
    totalAmount: number | null;
    status: Option;
    paymentStatus: Option;
    needsFollowUp: boolean;
    /** US-31: nomor permintaan custom asal; null untuk pesanan dari katalog. */
    customRequestNumber: string | null;
    customer: {
        id: number;
        name: string;
        phone: string;
        email: string | null;
    };
    items: AdminOrderItem[];
};

// US-22 Nabila: status pesanan

// US-32 Latif: riwayat status. Prop baru `statusHistories` di admin/orders/show
export type AdminOrderStatusHistory = {
    id: number;
    /** null = pesanan dibuat (catatan pertama). */
    from: Option | null;
    to: Option;
    note: string | null;
    /** null = dibuat pelanggan lewat website. */
    changedBy: string | null;
    /** ISO 8601. */
    createdAt: string | null;
};

// US-23 Suci: dashboard
export type AdminDashboardStats = {
    ordersByStatus: (Option & { count: number })[];
    needsFollowUp: number;
    unpaid: number;
    customPending: number;
    ordersThisMonth: number;
};

// US-24 Prety: permintaan custom
export type AdminCustomRequestRow = {
    id: number;
    requestNumber: string;
    customerName: string;
    bouquetType: string;
    budget: number;
    neededAt: string;
    createdAt: string;
    approvalStatus: string;
    approvalLabel: string;
};

export type AdminCustomRequestDetail = {
    requestNumber: string;
    customerName: string;
    customerPhone: string;
    customerEmail: string | null;
    whatsappUrl: string;
    bouquetType: string;
    budget: number;
    themeColor: string;
    neededAt: string;
    notes: string | null;
    productName: string | null;
    referenceImageUrl: string | null;
    status: string;
    statusLabel: string;
    approvalStatus: string;
    approvalLabel: string;
    approvedAt: string | null;
    approvalNote: string | null;
    /** Tanggal pesan (created_at), format YYYY-MM-DD. */
    orderDate: string;
    /** Isi kartu ucapan dari pelanggan. */
    cardMessage: string | null;
    /** Total harga yang disepakati admin; null selama belum disetujui. */
    totalPrice: number | null;
    downPayment: number | null;
    /** totalPrice - (downPayment ?? 0); null jika totalPrice null. */
    remainingPayment: number | null;
    /** US-31: nomor pesanan hasil konversi; null selama belum dikonversi. */
    orderNumber: string | null;
    /** US-31: disetujui, total harga terisi, dan belum dikonversi. */
    canConvert: boolean;
};

// US-25 Prety: stok
export type AdminStockRow = {
    id: number;
    name: string;
    category: string;
    stock: number | null;
    isActive: boolean;
};

export type AdminStockMovement = {
    id: number;
    productName: string;
    userName: string | null;
    quantityChange: number;
    stockAfter: number;
    reason: string;
    createdAt: string;
};

// US-26 Nabila: pembayaran
export type AdminPayment = {
    id: number;
    amount: number;
    /** YYYY-MM-DD */
    paidAt: string | null;
    method: Option;
    isVerified: boolean;
    /** ISO 8601 */
    verifiedAt: string | null;
    notes: string | null;
    recordedBy: string | null;
};

// US-27 Nabila: pelanggan
export type AdminCustomerRow = {
    id: number;
    name: string;
    phone: string;
    ordersCount: number;
    /** Total pesanan yang tidak dibatalkan */
    ordersTotal: number;
    /** ISO 8601 */
    lastOrderAt: string | null;
};

export type AdminCustomerDetail = {
    id: number;
    name: string;
    phone: string;
    email: string | null;
    notes: string | null;
    orders: AdminOrderRow[];
    customRequests: {
        requestNumber: string;
        createdAt: string | null;
        bouquetType: string;
        budget: number;
        approvalStatus: string;
        approvalLabel: string;
    }[];
};
