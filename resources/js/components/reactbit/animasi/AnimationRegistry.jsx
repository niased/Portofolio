import React, { Suspense, lazy } from 'react';
import { ANIMATION_SCHEMAS } from './animationSchemas';
import './animations.css';

const ANIMATION_COMPONENTS = {
    'star-border': lazy(() => import('./StarBorder')),
    'border-glow': lazy(() => import('./BorderGlow')),
    'electric-border': lazy(() => import('./ElectricBorder')),
    'specular-button': lazy(() => import('./SpecularButton')),
};

export const ANIMATION_OPTIONS = Object.keys(ANIMATION_COMPONENTS).map((value) => ({
    value,
    label: ANIMATION_SCHEMAS[value]?.label || value,
}));

export function getAnimationComponent(animation) {
    return ANIMATION_COMPONENTS[animation] || null;
}

export function getAnimationSchema(animation) {
    return ANIMATION_SCHEMAS[animation] || null;
}

function buildEffectProps(animation, animProps = {}, borderRadius) {
    const cleanProps = { ...(animProps || {}) };
    const resolvedRadius = Number.isFinite(Number(borderRadius)) ? Number(borderRadius) : undefined;

    if (animation === 'star-border') {
        return {
            as: 'div',
            overlayOnly: true,
            ...(resolvedRadius !== undefined && cleanProps.radius === undefined ? { radius: resolvedRadius } : {}),
            ...cleanProps,
        };
    }

    if (animation === 'border-glow') {
        return {
            overlayOnly: true,
            ...(resolvedRadius !== undefined && cleanProps.borderRadius === undefined ? { borderRadius: resolvedRadius } : {}),
            ...cleanProps,
        };
    }

    if (animation === 'electric-border') {
        return {
            ...(resolvedRadius !== undefined && cleanProps.borderRadius === undefined ? { borderRadius: resolvedRadius } : {}),
            ...cleanProps,
        };
    }

    if (animation === 'specular-button') {
        return {
            as: 'div',
            overlayOnly: true,
            ...(resolvedRadius !== undefined && cleanProps.radius === undefined ? { radius: resolvedRadius } : {}),
            ...cleanProps,
        };
    }

    return cleanProps;
}

/**
 * Wraps a host component (Button, CustomCard, Badge) with a React Bits animated border effect.
 */
export function AnimationLayer({
    animation = 'none',
    animProps = {},
    opacity = 1,
    borderRadius,
    fullWidth = false,
    className = '',
    style = {},
    children = null,
}) {
    const Component = getAnimationComponent(animation);
    if (!Component || animation === 'none') {
        return children;
    }

    const safeOpacity = Number.isFinite(Number(opacity))
        ? Math.max(0, Math.min(1, Number(opacity)))
        : 1;

    const mergedProps = buildEffectProps(animation, animProps, borderRadius);

    return (
        <Suspense fallback={children}>
            <Component
                {...mergedProps}
                className={`reactbit-animation-host ${fullWidth ? 'reactbit-animation-host--full' : ''} ${mergedProps?.className || ''} ${className}`.trim()}
                style={{
                    opacity: safeOpacity,
                    ...(mergedProps?.style || {}),
                    ...style,
                }}
            >
                {children}
            </Component>
        </Suspense>
    );
}

export default AnimationLayer;
