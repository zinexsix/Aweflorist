import { Link } from '@inertiajs/react';
import { Logo } from '@/components/florify/logo';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-brand-50 p-4 text-ink sm:p-6 md:p-10">
            <div className="w-full max-w-md">
                <div className="flex flex-col gap-8">
                    <div className="flex flex-col items-center gap-4 text-center">
                        <Link
                            href={home()}
                            className="rounded-xl focus-visible:ring-4 focus-visible:ring-brand-700/30 focus-visible:outline-none"
                        >
                            <Logo />
                            <span className="sr-only">{title}</span>
                        </Link>

                        <div className="space-y-2">
                            <h1 className="font-display text-[1.75rem] leading-tight font-normal text-brand-900 md:text-3xl">
                                {title}
                            </h1>
                            <p className="text-sm leading-relaxed text-ink-muted">
                                {description}
                            </p>
                        </div>
                    </div>
                    <div className="rounded-card border border-line bg-surface p-6 shadow-card sm:p-8">
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
}
