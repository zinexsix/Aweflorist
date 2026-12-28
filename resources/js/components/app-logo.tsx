import { FlowerMark, Logo } from '@/components/florify/logo';
import { useSidebar } from '@/components/ui/sidebar';

export default function AppLogo() {
    const { state, isMobile } = useSidebar();

    if (state === 'collapsed' && !isMobile) {
        return (
            <span className="flex w-full items-center justify-center text-brand-700">
                <FlowerMark className="size-7 shrink-0" />
            </span>
        );
    }

    return <Logo className="px-1" />;
}
