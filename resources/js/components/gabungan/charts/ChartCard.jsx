import React from 'react';
import CustomCard from '../dasar/CustomCard';
import Icon from '../dasar/Icon';
import Typography from '../dasar/Typography';

const PADDING_MAP = {
    xs: 'p-3',
    sm: 'p-4',
    md: 'p-5',
    lg: 'p-6',
    xl: 'p-7',
};

const RADIUS_MAP = {
    xs: 10,
    sm: 12,
    md: 16,
    lg: 20,
    xl: 24,
};

export default function ChartCard({
    title,
    description,
    action,
    children,
    padding = 'md',
    radius = 'lg',
    withBorder = true,
    variant = 'default',
    color = 'default',
    className = '',
    headerClassName = '',
    contentClassName = '',
    icon = 'chart',
    iconColor = 'auto',
    cardProps = {},
}) {
    const resolvedPadding = PADDING_MAP[padding] ?? (typeof padding === 'number' ? `p-[${padding}px]` : padding);
    const resolvedRadius = RADIUS_MAP[radius] ?? (Number.isFinite(Number(radius)) ? Number(radius) : 20);

    return (
        <CustomCard
            variant={variant}
            color={color}
            radius={resolvedRadius}
            borderEnabled={withBorder}
            borderColor="var(--border)"
            borderWidth={1}
            width="full"
            padding={resolvedPadding}
            gap="gap-4"
            className={`w-full min-w-0 ${className}`}
            contentClassName="w-full min-w-0"
            {...cardProps}
        >
            {(title || description || action) && (
                <div className={`flex min-w-0 items-start justify-between gap-3 ${headerClassName}`}>
                    <div className="flex min-w-0 items-start gap-2.5">
                        {title && (
                            <span className="mt-0.5 inline-flex shrink-0 items-center justify-center text-[var(--muted-foreground)]">
                                <Icon name={icon} size={18} color={iconColor} />
                            </span>
                        )}
                        <div className="min-w-0 space-y-1">
                            {title && (
                                <Typography
                                    variant="h4"
                                    size={16}
                                    weight="semibold"
                                    color="var(--card-foreground)"
                                    className="break-words"
                                >
                                    {title}
                                </Typography>
                            )}
                            {description && (
                                <Typography
                                    variant="small"
                                    color="var(--muted-foreground)"
                                    className="block break-words"
                                >
                                    {description}
                                </Typography>
                            )}
                        </div>
                    </div>
                    {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
                </div>
            )}
            <div className={`w-full min-w-0 ${contentClassName}`}>
                {children}
            </div>
        </CustomCard>
    );
}
