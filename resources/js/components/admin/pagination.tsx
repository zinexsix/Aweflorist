import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Paginated } from '@/types/admin';

function labelFor(label: string): React.ReactNode {
    if (label.includes('Previous')) {
        return <ChevronLeft className="size-4" aria-hidden="true" />;
    }

    if (label.includes('Next')) {
        return <ChevronRight className="size-4" aria-hidden="true" />;
    }

    return label.replace(/&laquo;|&raquo;/g, '').trim();
}

function ariaLabelFor(label: string): string | undefined {
    if (label.includes('Previous')) {
        return 'Halaman sebelumnya';
    }

    if (label.includes('Next')) {
        return 'Halaman berikutnya';
    }

    return undefined;
}

export default function Pagination({
    links,
}: {
    links: Paginated<unknown>['links'];
}) {
    if (links.length <= 1) {
        return null;
    }

    return (
        <nav
            aria-label="Paginasi"
            className="flex flex-wrap items-center gap-1"
        >
            {links.map((link, index) => {
                const content = labelFor(link.label);
                const ariaLabel = ariaLabelFor(link.label);
                const className = cn(
                    buttonVariants({
                        variant: link.active ? 'default' : 'outline',
                        size: 'sm',
                    }),
                    'min-h-tap min-w-tap rounded-full px-3 text-sm font-semibold',
                    !link.active &&
                        'border-line bg-surface text-brand-700 hover:bg-brand-100 hover:text-brand-700',
                );

                if (!link.url) {
                    return (
                        <span
                            key={index}
                            aria-disabled="true"
                            aria-label={ariaLabel}
                            className={cn(className, 'opacity-50')}
                        >
                            {content}
                        </span>
                    );
                }

                return (
                    <Link
                        key={index}
                        href={link.url}
                        aria-label={ariaLabel}
                        aria-current={link.active ? 'page' : undefined}
                        className={className}
                    >
                        {content}
                    </Link>
                );
            })}
        </nav>
    );
}
