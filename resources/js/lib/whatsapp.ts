import { site } from '@/config/site';
import type { CustomRequestSummary, OrderSummary, Product } from '@/types';
import { formatPrice, formatRupiah } from '@/lib/format';

function formatIndoDate(isoDate: string): string {
    if (!isoDate) {
        return '-';
    }

    return new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'long',
    }).format(new Date(`${isoDate}T00:00:00`));
}

/**
 * Membuat tautan wa.me dengan pesan awal.
 * Tanpa nomor (VITE_WHATSAPP_NUMBER kosong) WhatsApp tetap terbuka dan
 * pengguna memilih kontak sendiri.
 */
export function whatsappUrl(message: string): string {
    const base = site.whatsappNumber
        ? `https://wa.me/${site.whatsappNumber}`
        : 'https://wa.me/';

    return `${base}?text=${encodeURIComponent(message)}`;
}

export const generalInquiryMessage = `Halo ${site.name}, saya ingin bertanya tentang rangkaian bunga.`;

export const customBouquetMessage = `Halo ${site.name}, saya ingin konsultasi buket custom.\n• Jenis buket:\n• Warna wrapping:\n• Tanggal ambil:\n• Pesan kartu ucapan:\n• Perkiraan anggaran:`;

export function productOrderMessage(product: Product, note?: string): string {
    const lines = [
        `Halo ${site.name}, saya ingin memesan:`,
        `• Produk: ${product.name}`,
        `• Harga di katalog: ${formatPrice(product)}`,
    ];

    if (note) {
        lines.push(`• Catatan: ${note}`);
    }

    lines.push('Mohon info ketersediaan dan total harganya. Terima kasih.');

    return lines.join('\n');
}

/** Pesan WhatsApp lanjutan dari halaman konfirmasi pesanan (US-14). */
export function orderFollowUpMessage(order: OrderSummary): string {
    const lines = [
        `Halo ${site.name}, saya sudah mengirim pesanan nomor ${order.orderNumber}.`,
        `• Nama: ${order.customerName}`,
        `• Tanggal dibutuhkan: ${formatIndoDate(order.neededAt)}`,
    ];

    if (order.items.length > 0) {
        lines.push('• Rincian pesanan:');

        for (const item of order.items) {
            const amount =
                item.subtotal === null
                    ? 'Harga via WhatsApp'
                    : formatRupiah(item.subtotal);

            lines.push(`  - ${item.name} × ${item.quantity} (${amount})`);
        }
    }

    lines.push(
        order.totalAmount === null
            ? '• Total: dikonfirmasi admin'
            : `• Total: ${formatRupiah(order.totalAmount)}`,
    );
    lines.push('Mohon konfirmasi detail dan harganya. Terima kasih.');

    return lines.join('\n');
}

/** Pesan WhatsApp lanjutan dari halaman konfirmasi buket custom (US-15). */
export function customRequestFollowUpMessage(
    request: CustomRequestSummary,
): string {
    const lines = [
        `Halo ${site.name}, saya sudah mengirim permintaan buket custom nomor ${request.requestNumber}.`,
        `• Nama: ${request.customerName}`,
        `• Tanggal pesan: ${formatIndoDate(request.orderDate)}`,
        `• Jenis buket: ${request.bouquetType}`,
        `• Warna wrapping: ${request.themeColor}`,
        `• Tanggal ambil: ${formatIndoDate(request.neededAt)}`,
<<<<<<< HEAD
=======
        `• Perkiraan anggaran: ${formatRupiah(request.budget)}`,
        ...(request.referenceProductName
            ? [`• Model acuan: ${request.referenceProductName}`]
            : []),
>>>>>>> a59bb286a3bf526f4658f405b7682f3c0e6a3628
    ];

    if (request.cardMessage) {
        lines.push(`• Pesan kartu ucapan: ${request.cardMessage}`);
    }

<<<<<<< HEAD
    if (request.referenceProductName) {
        lines.push(`• Model acuan: ${request.referenceProductName}`);
    }

    lines.push(`• Perkiraan anggaran: ${formatRupiah(request.budget)}`);

=======
>>>>>>> a59bb286a3bf526f4658f405b7682f3c0e6a3628
    if (request.notes) {
        lines.push(`• Catatan: ${request.notes}`);
    }

    lines.push('Mohon info ketersediaan dan harganya. Terima kasih.');

    return lines.join('\n');
}
