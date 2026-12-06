import React from 'react';
import { AppShell as MantineAppShell } from '@mantine/core';
import Burger from './Burger';
import Sidebar, {
    DEFAULT_RAIL_WIDTH_VERTICAL,
    DEFAULT_RAIL_WIDTH_HORIZONTAL,
    DEFAULT_RAIL_WIDTH_ICON,
    DEFAULT_PANEL_WIDTH,
} from './Sidebar';
import { getStyleColorValue } from '@/components/gabungan/theme/Style';
import { cn } from '@/lib/utils';

const DEFAULT_HEADER_HEIGHT = 64;
const DEFAULT_NAVBAR_WIDTH = 260;
const DEFAULT_ASIDE_WIDTH = 300;
const DEFAULT_FOOTER_HEIGHT = 48;

const resolveSlot = (slot, controls) => (
    typeof slot === 'function' ? slot(controls) : slot
);

const resolveDimension = (value, fallback) => {
    if (typeof value === 'number' && Number.isFinite(value)) return Math.max(0, value);
    if (typeof value === 'string' && /^-?(?:\d+\.?\d*|\.\d+)$/.test(value.trim())) {
        return Math.max(0, Number(value));
    }
    return fallback;
};

const getDefaultRailWidthByLayout = (railLayout) => {
    if (railLayout === 'horizontal') return DEFAULT_RAIL_WIDTH_HORIZONTAL;
    if (railLayout === 'icon') return DEFAULT_RAIL_WIDTH_ICON;
    return DEFAULT_RAIL_WIDTH_VERTICAL;
};

const AppShell = React.forwardRef(function AppShell(
    {
        children,
        header,
        navbar,
        sidebar,
        aside,
        footer,
        headerHeight = DEFAULT_HEADER_HEIGHT,
        navbarWidth = DEFAULT_NAVBAR_WIDTH,
        asideWidth = DEFAULT_ASIDE_WIDTH,
        footerHeight = DEFAULT_FOOTER_HEIGHT,
        navbarBreakpoint = 'md',
        asideBreakpoint = 'xl',
        asideCollapsed = { desktop: true },
        showBurger = true,
        burgerLabel,
        burgerColor,
        opened: openedProp,
        defaultOpened = false,
        onOpenedChange,
        sidebarPanelOpen: sidebarPanelOpenProp,
        defaultSidebarPanelOpen = true,
        onSidebarPanelOpenChange,
        padding = 16,
        withBorder = true,
        borderColor,
        layout = 'default',
        className = '',
        headerClassName = '',
        navbarClassName = '',
        asideClassName = '',
        footerClassName = '',
        mainClassName = '',
        style,
        ...props
    },
    ref
) {
    const [internalOpened, setInternalOpened] = React.useState(defaultOpened);
    const isControlled = typeof openedProp === 'boolean';
    const opened = isControlled ? openedProp : internalOpened;

    const setOpened = React.useCallback((nextValue) => {
        const nextOpened = typeof nextValue === 'function' ? nextValue(opened) : nextValue;
        if (!isControlled) setInternalOpened(nextOpened);
        onOpenedChange?.(nextOpened);
    }, [isControlled, onOpenedChange, opened]);

    const isSidebarPanelControlled = typeof sidebarPanelOpenProp === 'boolean';
    const [internalSidebarPanelOpen, setInternalSidebarPanelOpen] = React.useState(defaultSidebarPanelOpen);
    const sidebarPanelOpen = isSidebarPanelControlled ? sidebarPanelOpenProp : internalSidebarPanelOpen;

    const handleSidebarPanelOpenChange = React.useCallback((nextOpen) => {
        if (!isSidebarPanelControlled) setInternalSidebarPanelOpen(nextOpen);
        onSidebarPanelOpenChange?.(nextOpen);
    }, [isSidebarPanelControlled, onSidebarPanelOpenChange]);

    const toggle = React.useCallback(() => setOpened((value) => !value), [setOpened]);
    const close = React.useCallback(() => setOpened(false), [setOpened]);

    const controls = React.useMemo(
        () => ({ opened, toggle, close, sidebarPanelOpen, setSidebarPanelOpen: handleSidebarPanelOpenChange }),
        [opened, toggle, close, sidebarPanelOpen, handleSidebarPanelOpenChange]
    );

    const isSidebarConfig = sidebar && typeof sidebar === 'object' && !React.isValidElement(sidebar);
    const isSidebarElement = React.isValidElement(sidebar);

    const renderedSidebar = React.useMemo(() => {
        if (isSidebarElement) {
            return React.cloneElement(sidebar, {
                panelOpen: sidebar.props.panelOpen !== undefined ? sidebar.props.panelOpen : sidebarPanelOpen,
                onPanelOpenChange: (next) => {
                    sidebar.props.onPanelOpenChange?.(next);
                    handleSidebarPanelOpenChange(next);
                },
            });
        }
        if (isSidebarConfig) {
            return (
                <Sidebar
                    withBorder={withBorder}
                    {...sidebar}
                    panelOpen={sidebar.panelOpen !== undefined ? sidebar.panelOpen : sidebarPanelOpen}
                    onPanelOpenChange={(next) => {
                        sidebar.onPanelOpenChange?.(next);
                        handleSidebarPanelOpenChange(next);
                    }}
                />
            );
        }
        return null;
    }, [isSidebarElement, isSidebarConfig, sidebar, sidebarPanelOpen, handleSidebarPanelOpenChange, withBorder]);

    const headerContent = resolveSlot(header, controls);
    const navbarContent = renderedSidebar || resolveSlot(navbar, controls);
    const asideContent = resolveSlot(aside, controls);
    const footerContent = resolveSlot(footer, controls);

    const hasHeader = header !== null && header !== undefined;
    const hasNavbar = Boolean(renderedSidebar) || (navbar !== null && navbar !== undefined);
    const hasAside = aside !== null && aside !== undefined;
    const hasFooter = footer !== null && footer !== undefined;

    const computedNavbarWidth = React.useMemo(() => {
        const sidebarProps = isSidebarElement ? sidebar.props : (isSidebarConfig ? sidebar : null);
        if (!sidebarProps) {
            return resolveDimension(navbarWidth, DEFAULT_NAVBAR_WIDTH);
        }

        const mode = sidebarProps.mode || 'dual';
        const railLayout = sidebarProps.railLayout || 'vertical';
        const railW = resolveDimension(sidebarProps.railWidth, getDefaultRailWidthByLayout(railLayout));
        const panelW = resolveDimension(sidebarProps.panelWidth, DEFAULT_PANEL_WIDTH);

        if (mode === 'single') return panelW;
        return railW + (sidebarPanelOpen ? panelW : 0);
    }, [isSidebarElement, isSidebarConfig, sidebar, navbarWidth, sidebarPanelOpen]);

    const resolvedPadding = typeof padding === 'number' && Number.isFinite(padding)
        ? `${Math.max(0, padding)}px`
        : padding;
    const resolvedBorderColor = borderColor ? getStyleColorValue(borderColor) : undefined;

    return (
        <MantineAppShell
            {...props}
            ref={ref}
            layout={layout}
            padding={resolvedPadding}
            withBorder={withBorder}
            header={hasHeader ? { height: resolveDimension(headerHeight, DEFAULT_HEADER_HEIGHT) } : undefined}
            navbar={hasNavbar ? {
                width: computedNavbarWidth,
                breakpoint: navbarBreakpoint,
                collapsed: { mobile: !opened },
            } : undefined}
            aside={hasAside ? {
                width: resolveDimension(asideWidth, DEFAULT_ASIDE_WIDTH),
                breakpoint: asideBreakpoint,
                collapsed: asideCollapsed,
            } : undefined}
            footer={hasFooter ? { height: resolveDimension(footerHeight, DEFAULT_FOOTER_HEIGHT) } : undefined}
            className={cn('min-h-dvh', className)}
            style={{
                ...(resolvedBorderColor ? { '--app-shell-border-color': resolvedBorderColor } : {}),
                ...style,
            }}
        >
            {hasHeader && (
                <MantineAppShell.Header className={cn('flex min-w-0 items-center gap-3 px-3 sm:px-4', headerClassName)}>
                    {hasNavbar && showBurger && (
                        <Burger
                            opened={opened}
                            onClick={toggle}
                            size={18}
                            color={burgerColor}
                            ariaLabel={burgerLabel || (opened ? 'Tutup navigasi' : 'Buka navigasi')}
                            className="shrink-0 md:hidden"
                        />
                    )}
                    <div className="min-w-0 flex-1">
                        {headerContent}
                    </div>
                </MantineAppShell.Header>
            )}

            {hasNavbar && (
                <MantineAppShell.Navbar
                    className={cn(
                        'min-w-0',
                        renderedSidebar ? 'overflow-visible border-r-0 bg-transparent' : 'overflow-y-auto',
                        navbarClassName
                    )}
                >
                    {navbarContent}
                </MantineAppShell.Navbar>
            )}

            {hasAside && (
                <MantineAppShell.Aside className={cn('min-w-0 overflow-y-auto', asideClassName)}>
                    {asideContent}
                </MantineAppShell.Aside>
            )}

            {hasFooter && (
                <MantineAppShell.Footer className={cn('flex items-center', footerClassName)}>
                    {footerContent}
                </MantineAppShell.Footer>
            )}

            <MantineAppShell.Main className={cn('min-w-0', mainClassName)}>
                {children}
            </MantineAppShell.Main>
        </MantineAppShell>
    );
});

AppShell.displayName = 'AppShell';

export {
    AppShell,
    DEFAULT_HEADER_HEIGHT,
    DEFAULT_NAVBAR_WIDTH,
    DEFAULT_ASIDE_WIDTH,
    DEFAULT_FOOTER_HEIGHT,
};

export default AppShell;