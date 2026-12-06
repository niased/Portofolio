import React, { useEffect, useState } from 'react';
import { Boxes } from 'lucide-react';
import { cn } from '@/lib/utils';
import defaultLogo from '../../../../images/win.jpg';

const DEFAULT_LOGO_ALT = 'Logo Panca Pilar Laksana';

export function AppLogo({
    className,
    imageSrc = defaultLogo,
    imageAlt = DEFAULT_LOGO_ALT,
    showTextOnMobile = true,
    textClassName = 'text-slate-900 dark:text-white',
    logoSize = 'w-10 h-10',
    iconSize = 'w-5 h-5',
    brandName = 'Logo name',
    tagline = 'Tagline',
    ...props
}) {
    const [imageFailed, setImageFailed] = useState(false);

    useEffect(() => {
        setImageFailed(false);
    }, [imageSrc]);

    const showImage = Boolean(imageSrc) && !imageFailed;

    return (
        <div
            className={cn('flex items-center gap-3 select-none', className)}
            {...props}
        >
            {showImage ? (
                <img
                    src={imageSrc}
                    alt={imageAlt}
                    className={cn('shrink-0 object-contain', logoSize)}
                    onError={() => setImageFailed(true)}
                />
            ) : (
                <div
                    aria-hidden="true"
                    className={cn(
                        'shrink-0 rounded-2xl bg-gradient-to-tr from-blue-700 via-blue-600 to-amber-500 flex items-center justify-center text-white',
                        logoSize
                    )}
                >
                    <Boxes className={cn('text-amber-200', iconSize)} />
                </div>
            )}

            <div className={showTextOnMobile ? 'flex min-w-0 flex-col' : 'hidden min-w-0 flex-col sm:flex'}>
                <span
                    className={cn(
                        'block text-base font-black leading-none tracking-wider',
                        textClassName
                    )}
                >
                    {brandName}
                </span>
                <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.2em] text-amber-500">
                    {tagline}
                </span>
            </div>
        </div>
    );
}

AppLogo.displayName = 'AppLogo';

export default AppLogo;
