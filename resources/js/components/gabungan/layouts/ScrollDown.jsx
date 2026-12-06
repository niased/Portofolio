import React, { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

/**
 * ScrollDown
 * Wrapper viewport yang memisahkan area scroll konten di bawah header
 * sehingga scrollbar berada tepat di bawah garis navbar — bukan naik sampai ke samping navbar atas.
 */
export default function ScrollDown({
    navbar,
    floatingNavbar,
    children,
    footer,
    threshold = 24,
    onScrolledChange,
    className = '',
    viewportClassName = '',
    contentClassName = '',
    ...props
}) {
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        onScrolledChange?.(isScrolled);
    }, [isScrolled, onScrolledChange]);

    const handleScroll = (event) => {
        const nextScrolled = event.currentTarget.scrollTop > threshold;
        setIsScrolled((prev) => (prev !== nextScrolled ? nextScrolled : prev));
    };

    const resolvedNavbar = typeof navbar === 'function' ? navbar({ isScrolled }) : navbar;
    const resolvedFloatingNavbar = typeof floatingNavbar === 'function'
        ? floatingNavbar({ isScrolled })
        : floatingNavbar;
    const resolvedChildren = typeof children === 'function' ? children({ isScrolled }) : children;
    const resolvedFooter = typeof footer === 'function' ? footer({ isScrolled }) : footer;

    return (
        <div
            data-slot="scrolldown-shell"
            className={cn(
                'relative isolate flex h-dvh w-full flex-col overflow-hidden',
                className
            )}
            {...props}
        >
            {/* Header/Navbar full di atas (hanya tampil saat belum di-scroll) */}
            {resolvedNavbar && (
                <div
                    data-slot="scrolldown-navbar"
                    className="relative z-50 w-full shrink-0 overflow-visible"
                >
                    {resolvedNavbar}
                </div>
            )}

            {/* Area scroll-down di bawah garis navbar */}
            <div
                data-slot="scrolldown-viewport"
                onScroll={handleScroll}
                className={cn(
                    'relative z-20 flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden scroll-smooth',
                    viewportClassName
                )}
            >
                {/* Nav Custom Card melayang saat di-scroll ke bawah */}
                {resolvedFloatingNavbar && (
                    <div
                        data-slot="scrolldown-floating-navbar"
                        className="pointer-events-none sticky top-3 z-40 flex h-0 w-full justify-center overflow-visible px-4 sm:px-8"
                    >
                        <div className="pointer-events-auto w-full max-w-[640px] overflow-visible">
                            {resolvedFloatingNavbar}
                        </div>
                    </div>
                )}

                {/* Alur dokumen vertikal: konten utama di atas, footer selalu di paling bawah aliran dokumen */}
                <div className={cn('flex min-h-full w-full flex-col', contentClassName)}>
                    <div className="w-full min-w-0">
                        {resolvedChildren}
                    </div>
                    {resolvedFooter && (
                        <div
                            data-slot="scrolldown-footer"
                            className="mt-auto w-full min-w-0"
                        >
                            {resolvedFooter}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
