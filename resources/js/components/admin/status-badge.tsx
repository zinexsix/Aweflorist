import type { VariantProps } from 'class-variance-authority';
import { Badge, type badgeVariants } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>['variant']>;

type Tone = 'success' | 'warning' | 'blush' | 'danger' | 'neutral';

const toneClasses: Record<Tone, string> = {
    success: 'border-success/25 bg-success-soft text-success',
    warning: 'border-warning/25 bg-warning-soft text-warning',
    blush: 'border-brand-200 bg-brand-100 text-brand-700',
    danger: 'border-destructive/25 bg-destructive/10 text-destructive',
    neutral: 'border-line bg-brand-50 text-ink-muted',
};

const tones: Record<string, Tone> = {
    aktif: 'success',
    terverifikasi: 'success',
    disepakati: 'success',
    selesai: 'success',
    lunas: 'success',
    disetujui: 'success',
    menunggu: 'warning',
    menunggu_konfirmasi: 'warning',
    belum_dibayar: 'warning',
    dp: 'warning',
    ditinjau: 'warning',
    belum_diverifikasi: 'warning',
    unggulan: 'blush',
    baru: 'blush',
    dikonfirmasi: 'blush',
    diproses: 'blush',
    siap: 'blush',
    dibatalkan: 'danger',
    ditolak: 'danger',
    nonaktif: 'neutral',
    dikembalikan: 'neutral',
    tidak_berlaku: 'neutral',
};

export default function StatusBadge({
    status,
    label,
    variant,
}: {
    status: string;
    label?: string;
    variant?: BadgeVariant;
}) {
    const tone = tones[status.trim().toLowerCase()] ?? 'neutral';

    return (
        <Badge
            variant={variant ?? 'outline'}
            className={cn(
                'rounded-full border px-3 py-1 text-xs font-semibold',
                toneClasses[tone],
            )}
        >
            {label ?? status}
        </Badge>
    );
}
