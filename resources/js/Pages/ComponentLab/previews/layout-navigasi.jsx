import { useEffect, useState } from 'react';
import Container, { Section } from '@/components/gabungan/layouts/Layout';
import Grid, { GridItem } from '@/components/gabungan/layouts/Grid';
import Divider from '@/components/gabungan/layouts/Divider';
import ScrollDown from '@/components/gabungan/layouts/ScrollBar';
import Sidebar from '@/components/gabungan/layouts/Sidebar';
import Navbar from '@/components/gabungan/layouts/Navbar';
import Menu from '@/components/gabungan/layouts/Menu';
import Breadcrumb from '@/components/gabungan/layouts/Breadcrumb';
import Burger from '@/components/gabungan/layouts/Burger';
import CustomCard from '@/components/gabungan/dasar/CustomCard';
import Typography from '@/components/gabungan/dasar/Typography';
import Button from '@/components/gabungan/dasar/Button';

const SAMPLE_SIDEBAR_SECTIONS = [
    {
        id: 'home',
        label: 'Home',
        icon: 'home',
        panelTitle: 'Workspace Overview',
        panelSubtitle: 'Public Plan · 3 Members',
        groups: [
            {
                id: 'overview-group',
                label: 'Quick Access',
                collapsible: true,
                defaultOpen: true,
                items: [
                    { id: 'dashboard', label: 'Dashboard', description: 'Ringkasan metrik harian', icon: 'dashboard' },
                    { id: 'activity', label: 'Recent Activity', description: 'Log aktivitas tim', icon: 'file' },
                ],
            },
        ],
    },
    {
        id: 'assets',
        label: 'Assets',
        icon: 'folder',
        panelTitle: 'Media Library',
        panelSubtitle: '20% Storage Used',
        action: { label: 'New Asset', icon: 'folder' },
        groups: [
            {
                id: 'media-library',
                label: 'Media Library',
                collapsible: true,
                defaultOpen: true,
                items: [
                    { id: 'assets-all', label: 'Assets', description: 'Semua file media', icon: 'folder' },
                    { id: 'folders', label: 'Folders', description: 'Struktur direktori', icon: 'folder' },
                    { id: 'collections', label: 'Collections', description: 'Grup kurasi proyek', icon: 'layers' },
                ],
            },
            {
                id: 'tools-group',
                label: 'Recent',
                meta: 'View All',
                items: [
                    { id: 'studio', label: 'Studio', description: 'Object Detection · 11mo ago', icon: 'dashboard' },
                    { id: 'portals', label: 'Portals', description: 'External share link', icon: 'file', external: true },
                ],
            },
        ],
    },
    {
        id: 'projects',
        label: 'Projects',
        icon: 'dashboard',
        panelTitle: 'Projects',
        panelSubtitle: 'Active Repositories',
        action: { label: 'New Project', icon: 'layers' },
        groups: [
            {
                id: 'recent-projects',
                label: 'Recent',
                meta: 'View All',
                items: [
                    { id: 'deteksi-rupiah', label: 'Deteksi Uang Kertas', description: 'Object Detection · 11mo ago', icon: 'dashboard' },
                    { id: 'face-shape', label: 'Face Shape Detection', description: 'Classification · 1y ago', icon: 'layers' },
                ],
            },
        ],
    },
    {
        id: 'models',
        label: 'Models',
        icon: 'layers',
        panelTitle: 'AI Models',
        panelSubtitle: 'v2.4 Production',
        groups: [
            {
                id: 'model-list',
                label: 'Deployments',
                items: [
                    { id: 'model-v2', label: 'rupiah-currency-v2', description: 'Deployed · 99.4% uptime', icon: 'layers' },
                    { id: 'model-logs', label: 'Inference Logs', description: 'Audit & latency metrics', icon: 'file' },
                ],
            },
        ],
    },
];

const SAMPLE_SIDEBAR_FOOTER = [
    { id: 'docs', label: 'Documentation', icon: 'file' },
    { id: 'settings', label: 'Settings', icon: 'settings' },
];

const SAMPLE_MENU_ITEMS = [
    { label: 'Home', href: '#home', icon: 'home' },
    { label: 'Work', href: '#work', icon: 'dashboard' },
    { label: 'About', href: '#about', icon: 'layers' },
    { label: 'Contact', href: '#contact', icon: 'file' },
];

function LayoutBlockPreview({ settings = {} }) {
    const useSection = settings.layoutUseSection !== false;
    const useContainer = !useSection || settings.layoutUseContainer !== false;
    const containerSize = Number(settings.layoutContainerSize ?? 680);
    const containerPadding = Number(settings.layoutContainerPadding ?? 20);
    const containerFluid = Boolean(settings.layoutContainerFluid);
    const containerCentered = settings.layoutContainerCentered !== false;
    const spacing = Number(settings.layoutSpacing ?? 28);
    const gap = Number(settings.layoutGap ?? 14);
    const align = settings.layoutAlign || 'stretch';
    const variant = settings.layoutVariant || 'default';
    const color = settings.layoutColor || 'auto';
    const radius = Number(settings.layoutRadius ?? 16);
    const borderWidth = Number(settings.layoutBorderWidth ?? 1);
    const isLightOverlayText = variant === 'image'
        || (color !== 'auto' && ['filled', 'gradient', '3d', 'duotone', 'holographic'].includes(variant));

    const innerContent = (
        <>
            <Typography
                variant="overline"
                size={10}
                color="inherit"
                className="opacity-70"
            >
                {useSection
                    ? `Section (${variant}) • py: ${spacing}px • gap: ${gap}px`
                    : `Container • ${containerFluid ? '100% fluid' : `${containerSize}px`} • px: ${containerPadding}px`}
            </Typography>

            <Typography
                variant="h5"
                size={18}
                weight="bold"
                color="inherit"
            >
                {useSection ? 'Modular layout section' : 'Responsive layout container'}
            </Typography>

            <Typography
                variant="body2"
                size={13}
                color="inherit"
                className={isLightOverlayText ? 'opacity-85' : 'opacity-75'}
            >
                {useSection
                    ? 'Section mengatur permukaan (warna, gambar, dan jarak vertikal), sedangkan Container membatasi lebar maksimal konten di dalamnya.'
                    : 'Container membungkus konten langsung tanpa surface card—hanya mengatur batas lebar maksimal, posisi tengah, dan jarak tepi kiri-kanan.'}
            </Typography>

            <div>
                <Button
                    width="auto"
                    variant={isLightOverlayText ? 'filled' : 'outlined'}
                    color={isLightOverlayText ? '#FFFFFF' : 'auto'}
                    className="px-4"
                >
                    Action button
                </Button>
            </div>
        </>
    );

    return (
        <div className="w-full min-w-0">
            {useSection ? (
                <Section
                    spacing={spacing}
                    gap={gap}
                    align={align}
                    variant={variant}
                    color={color}
                    image={settings.layoutImage}
                    imageOverlay={settings.layoutImageOverlay ?? 0.5}
                    imagePosition={settings.layoutImagePosition || 'center'}
                    radius={radius}
                    borderWidth={borderWidth}
                    container={useContainer}
                    containerSize={containerSize}
                    containerPadding={containerPadding}
                    containerFluid={containerFluid}
                    centered={containerCentered}
                >
                    {innerContent}
                </Section>
            ) : (
                <Container
                    size={containerSize}
                    padding={containerPadding}
                    gap={gap}
                    fluid={containerFluid}
                    centered={containerCentered}
                    className="rounded-xl border border-dashed border-neutral-300/80 bg-transparent py-5 dark:border-white/20"
                >
                    {innerContent}
                </Container>
            )}
        </div>
    );
}

function GridBlockPreview({ settings = {} }) {
    const mode = settings.gridMode || 'fixed';
    const columns = Number(settings.gridColumns ?? 3);
    const minItemWidth = Number(settings.gridMinItemWidth ?? 180);
    const gap = Number(settings.gridGap ?? 14);
    const splitGap = Boolean(settings.gridSplitGap);
    const rowGap = splitGap ? Number(settings.gridRowGap ?? 16) : undefined;
    const columnGap = splitGap ? Number(settings.gridColumnGap ?? 14) : undefined;
    const align = settings.gridAlign || 'stretch';
    const justify = settings.gridJustify || 'stretch';
    const highlightSpan = Boolean(settings.gridHighlightSpan);
    const itemCount = Math.max(2, Math.min(9, Number(settings.gridItemCount ?? 6)));

    const items = Array.from({ length: itemCount }, (_, index) => ({
        id: index + 1,
        title: index === 0 && highlightSpan ? 'Featured item (colSpan: 2)' : `Item ${index + 1}`,
        subtitle: mode === 'adaptive' ? `min ${minItemWidth}px` : `Track ${index + 1}`,
    }));

    return (
        <div className="w-full min-w-0 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <Typography variant="overline" size={10} color="muted">
                    Grid • {mode === 'adaptive' ? `adaptive (min ${minItemWidth}px)` : `${columns} columns`} • {splitGap ? `row: ${rowGap}px / col: ${columnGap}px` : `gap: ${gap}px`}
                </Typography>
                <Typography variant="caption" size={11} color="muted">
                    {itemCount} items
                </Typography>
            </div>

            <Grid
                mode={mode}
                columns={columns}
                minItemWidth={minItemWidth}
                gap={gap}
                rowGap={rowGap}
                columnGap={columnGap}
                align={align}
                justify={justify}
            >
                {items.map((item, index) => (
                    <GridItem
                        key={item.id}
                        colSpan={index === 0 && highlightSpan ? 2 : 1}
                    >
                        <CustomCard className="h-full">
                            <Typography variant="span" size={13} weight="semibold">
                                {item.title}
                            </Typography>
                            <Typography variant="muted" size={11}>
                                {item.subtitle}
                            </Typography>
                        </CustomCard>
                    </GridItem>
                ))}
            </Grid>
        </div>
    );
}

function DividerPreview({ settings = {} }) {
    const mode = settings.dividerMode || 'frame';
    const orientation = settings.dividerOrientation || 'horizontal';
    const lineStyle = settings.dividerLineStyle || 'solid';
    const thickness = Number(settings.dividerThickness ?? 1);
    const color = settings.dividerColor || 'auto';
    const spacing = Number(settings.dividerSpacing ?? 0);

    if (mode === 'line') {
        if (orientation === 'vertical') {
            return (
                <div className="flex items-center justify-center gap-3 py-8">
                    <Typography variant="span" size={13} color="auto">Filter</Typography>
                    <Divider
                        mode="line"
                        orientation="vertical"
                        lineStyle={lineStyle}
                        thickness={thickness}
                        color={color}
                        spacing={spacing}
                    />
                    <Typography variant="span" size={13} color="auto">Sortir</Typography>
                    <Divider
                        mode="line"
                        orientation="vertical"
                        lineStyle={lineStyle}
                        thickness={thickness}
                        color={color}
                        spacing={spacing}
                    />
                    <Typography variant="span" size={13} color="auto">Ekspor</Typography>
                </div>
            );
        }

        return (
            <div className="flex w-full max-w-xl flex-col py-6">
                <Typography variant="body2" size={13} color="muted" align="center">
                    Konten bagian atas
                </Typography>
                <Divider
                    mode="line"
                    orientation="horizontal"
                    title={(settings.dividerTitle ?? '').trim()}
                    icon={(settings.dividerIcon || '').trim() || undefined}
                    labelAlign={settings.dividerLabelAlign || 'center'}
                    lineStyle={lineStyle}
                    thickness={thickness}
                    color={color}
                    spacing={spacing || 16}
                />
                <Typography variant="body2" size={13} color="muted" align="center">
                    Konten bagian bawah
                </Typography>
            </div>
        );
    }

    return (
        <div className="w-full max-w-xl min-w-0">
            <Divider
                mode="frame"
                frameVariant={settings.dividerFrameVariant || 'header'}
                headerDivider={settings.dividerHeaderDivider !== false}
                title={settings.dividerTitle ?? 'Customize'}
                subtitle={(settings.dividerSubtitle || '').trim() || undefined}
                icon={(settings.dividerIcon || '').trim() || undefined}
                lineStyle={lineStyle}
                thickness={thickness}
                color={color}
                surface={settings.dividerSurface || 'subtle'}
                surfaceColor={settings.dividerSurfaceColor || 'auto'}
                radius={Number(settings.dividerRadius ?? 16)}
                padding={Number(settings.dividerPadding ?? 20)}
                gap={Number(settings.dividerGap ?? 14)}
                spacing={spacing}
                collapsible={Boolean(settings.dividerCollapsible)}
            >
                <div className="flex items-center justify-between rounded-lg border border-neutral-200/70 px-3.5 py-2.5 dark:border-white/10">
                    <Typography variant="span" size={12} color="muted">Section item 1</Typography>
                    <Typography variant="span" size={12} weight="medium" color="auto">Value A</Typography>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-neutral-200/70 px-3.5 py-2.5 dark:border-white/10">
                    <Typography variant="span" size={12} color="muted">Section item 2</Typography>
                    <Typography variant="span" size={12} weight="medium" color="auto">Value B</Typography>
                </div>
            </Divider>
        </div>
    );
}

function ScrollDownPreview({ settings = {} }) {
    const height = Number(settings.scrollDownHeight ?? 320);

    return (
        <div
            className="w-full max-w-2xl overflow-scroll rounded-xl border border-white/15 bg-neutral-950/60"
            style={{ height: `${height}px` }}
        >
            <div className="h-[900px] w-[1100px]" />
        </div>
    );
}

function SidebarPreview({ settings = {}, updateSetting }) {
    const [panelOpen, setPanelOpen] = useState(settings.sidebarPanelOpen !== false);
    const [burgerOpened, setBurgerOpened] = useState(settings.sidebarBurgerOpened !== false);
    const [activeSection, setActiveSection] = useState('assets');
    const [activeItem, setActiveItem] = useState('assets-all');

    useEffect(() => {
        setPanelOpen(settings.sidebarPanelOpen !== false);
    }, [settings.sidebarPanelOpen]);

    useEffect(() => {
        setBurgerOpened(settings.sidebarBurgerOpened !== false);
    }, [settings.sidebarBurgerOpened]);

    const handlePanelOpenChange = (nextOpen) => {
        setPanelOpen(nextOpen);
        updateSetting?.('sidebarPanelOpen', nextOpen);
    };

    const handleBurgerToggle = (nextOpen) => {
        setBurgerOpened(nextOpen);
        updateSetting?.('sidebarBurgerOpened', nextOpen);
    };

    const mode = settings.sidebarMode || 'dual';
    const isDual = mode === 'dual';
    const railLayout = settings.sidebarRailLayout || 'horizontal';
    const railWidth = settings.sidebarRailWidth !== undefined ? Number(settings.sidebarRailWidth) : undefined;
    const panelWidth = settings.sidebarPanelWidth !== undefined ? Number(settings.sidebarPanelWidth) : 210;
    const singleIconOnly = Boolean(settings.sidebarSingleIconOnly);
    const withBurger = Boolean(settings.sidebarWithBurger);

    const statusText = isDual
        ? (panelOpen ? 'Panel Expanded' : 'Panel Collapsed')
        : (withBurger && !burgerOpened
            ? 'Hidden (Burger Closed)'
            : (singleIconOnly ? 'Single Icon Only' : 'Single Expanded'));

    const helperText = isDual
        ? 'Arahkan kursor ke sidebar lalu klik tombol < / > di tepi kanan untuk menutup panel kedua, atau klik ikon di rail kiri untuk memunculkannya lagi.'
        : withBurger
            ? 'Klik ikon burger untuk membuka sidebar, lalu klik icon logo di sidebar untuk menutupnya kembali.'
            : singleIconOnly
                ? 'Mode icon-only meringkas menu single sidebar menjadi deretan ikon kompak.'
                : 'Mode single menampilkan seluruh grup navigasi dalam satu kolom sidebar.';

    return (
        <div className="flex h-[340px] w-full max-w-2xl overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50/50 dark:border-white/10 dark:bg-neutral-950/40">
            <Sidebar
                key={`${mode}-${railLayout}`}
                mode={mode}
                railLayout={railLayout}
                railWidth={railWidth}
                panelWidth={panelWidth}
                sections={SAMPLE_SIDEBAR_SECTIONS}
                footerItems={SAMPLE_SIDEBAR_FOOTER}
                brand={{ title: 'wakwaw', subtitle: 'Public Plan', icon: 'layers' }}
                activeSectionId={activeSection}
                onSectionChange={setActiveSection}
                activeItemId={activeItem}
                onItemChange={setActiveItem}
                panelOpen={panelOpen}
                onPanelOpenChange={handlePanelOpenChange}
                collapsiblePanel={settings.sidebarCollapsible !== false}
                toggleOutside={settings.sidebarToggleOutside !== false}
                singleIconOnly={singleIconOnly}
                withBurger={withBurger}
                burgerOpened={burgerOpened}
                onBurgerToggle={handleBurgerToggle}
                color={settings.sidebarColor || 'auto'}
                withBorder={settings.sidebarWithBorder !== false}
                compact={Boolean(settings.sidebarCompact)}
            />
            <div className="flex min-w-0 flex-1 flex-col justify-between p-4">
                <div className="space-y-1.5">
                    <Typography variant="overline" size={10} color="muted">
                        Canvas Area • {statusText}
                    </Typography>
                    <Typography variant="h6" size={14} weight="semibold">
                        {isDual ? `${activeSection} / ${activeItem}` : activeItem}
                    </Typography>
                    <Typography variant="muted" size={12}>
                        {helperText}
                    </Typography>
                </div>
            </div>
        </div>
    );
}

function NavbarPreview({ settings = {}, updateSetting }) {
    const showBurger = settings.navbarBurger !== false;
    const safeType = ['standard', 'centered', 'stacked'].includes(settings.navbarType)
        ? settings.navbarType
        : 'standard';

    const [activeHref, setActiveHref] = useState(settings.navbarActiveItem || '/components');
    const [mobileOpened, setMobileOpened] = useState(showBurger && Boolean(settings.navbarMobilePreview));

    useEffect(() => {
        setActiveHref(settings.navbarActiveItem || '/components');
    }, [settings.navbarActiveItem]);

    useEffect(() => {
        setMobileOpened(showBurger && Boolean(settings.navbarMobilePreview));
    }, [showBurger, settings.navbarMobilePreview]);

    const navItems = [
        { label: 'Overview', href: '/overview', icon: 'home' },
        { label: 'Components', href: '/components', icon: 'dashboard' },
        { label: 'Resources', href: '/resources', icon: 'file' },
    ];

    const handleItemClick = (item) => {
        if (navItems.some((nav) => nav.href === item.href)) {
            setActiveHref(item.href);
            updateSetting?.('navbarActiveItem', item.href);
        }
    };

    const handleMobileOpenedChange = (nextOpen) => {
        setMobileOpened(nextOpen);
        updateSetting?.('navbarMobilePreview', nextOpen);
    };

    return (
        <div className="w-full max-w-3xl min-w-0">
            <Navbar
                type={safeType}
                variant={settings.navbarVariant || 'default'}
                color={settings.navbarColor || 'auto'}
                brandName={settings.navbarBrandName ?? 'Logo name'}
                tagline={settings.navbarTagline ?? 'Tagline'}
                logoSrc={(settings.navbarLogoSrc || '').trim() || undefined}
                items={navItems}
                activeHref={activeHref}
                onItemClick={handleItemClick}
                menuAlign={settings.navbarMenuAlign || 'center'}
                height={Number(settings.navbarHeight ?? 64)}
                paddingX={Number(settings.navbarPaddingX ?? 20)}
                itemGap={Number(settings.navbarItemGap ?? 6)}
                fontSize={Number(settings.navbarFontSize ?? 14)}
                iconSize={Number(settings.navbarIconSize ?? 16)}
                radius={Number(settings.navbarRadius ?? 14)}
                container={Boolean(settings.navbarContainer)}
                containerSize={Number(settings.navbarContainerSize ?? 1280)}
                showCta={settings.navbarShowCta !== false}
                ctaLabel={settings.navbarCtaLabel || 'Sign in'}
                burger={showBurger}
                mobilePreview={showBurger && Boolean(settings.navbarMobilePreview)}
                mobileOpened={mobileOpened}
                onMobileOpenedChange={handleMobileOpenedChange}
            />
        </div>
    );
}

function MenuPreview({ settings = {} }) {
    const [selectedResource, setSelectedResource] = useState('docs');
    const animation = settings.menuAnimation || 'gooey';
    const isCard = animation === 'card';
    const isUnderline = animation === 'underline';
    const supportsIndicatorRadius = !isCard && !isUnderline;
    const showIcons = Boolean(settings.menuShowIcons);
    const withDropdown = Boolean(settings.menuWithDropdown);

    const baseItems = SAMPLE_MENU_ITEMS.map(({ icon, ...rest }) => (showIcons ? { ...rest, icon } : rest));
    const items = withDropdown
        ? [
            ...baseItems,
            {
                key: 'resources-dropdown',
                type: 'dropdown',
                label: 'Resources',
                ...(showIcons ? { icon: 'layers' } : {}),
                value: selectedResource,
                options: [
                    { value: 'docs', label: 'Documentation' },
                    { value: 'templates', label: 'Templates' },
                    { value: 'changelog', label: 'Changelog' },
                ],
                onChange: (nextVal) => setSelectedResource(nextVal),
            },
        ]
        : baseItems;

    return (
        <div className={`flex w-full flex-col items-center gap-3 ${isCard ? 'min-h-[300px] justify-start pt-4' : 'py-6'}`}>
            <Menu
                items={isCard ? undefined : items}
                animation={animation}
                variant={settings.menuVariant || 'glass'}
                color={settings.menuColor || 'auto'}
                surfaceColor={settings.menuSurfaceColor || 'auto'}
                gradientDirection={settings.menuGradientDirection || 'br'}
                threeDSides={settings.menuThreeDSides || ['bottom']}
                threeDDepth={Number(settings.menuThreeDDepth ?? 4)}
                threeDBevel={Boolean(settings.menuThreeDBevel)}
                size={Number(settings.menuSize ?? 38)}
                radius={isCard ? Math.min(32, Number(settings.menuRadius ?? 18)) : Number(settings.menuRadius ?? 48)}
                {...(supportsIndicatorRadius ? { indicatorRadius: Number(settings.menuIndicatorRadius ?? 48) } : {})}
                borderEnabled={Boolean(settings.menuBorderEnabled)}
                effect={settings.menuEffect || 'none'}
                hoverEffect={settings.menuHoverEffect !== false}
                layer={settings.menuLayer || 'normal'}
                animationTime={Number(settings.menuAnimationTime ?? 600)}
                particleCount={Number(settings.menuParticleCount ?? 15)}
                timeVariance={Number(settings.menuTimeVariance ?? 300)}
                spread={Number(settings.menuSpread ?? 56)}
                gooeyness={Number(settings.menuGooeyness ?? 0.5)}
                wobble={Number(settings.menuWobble ?? 0.5)}
                pillHoverEffect={settings.menuPillHoverEffect || 'fill'}
                pillIndicator={settings.menuPillIndicator || 'dot'}
                pillItemStyle={settings.menuPillItemStyle || 'default'}
                pillBounce={Number(settings.menuPillBounce ?? 0.3)}
                pillStretch={Number(settings.menuPillStretch ?? 0.5)}
                cardDisplayMode={settings.menuCardDisplayMode || 'expand'}
                cardTriggerStyle={settings.menuCardTriggerStyle || 'burger-label'}
                cardMenuText={settings.menuCardMenuText ?? 'Menu'}
                cardOpenOn={settings.menuCardOpenOn || 'click'}
                cardEffect={settings.menuCardEffect || 'rise'}
                cardStagger={Number(settings.menuCardStagger ?? 0.12)}
                cardBounce={Number(settings.menuCardBounce ?? 0.2)}
                cardSpeed={Number(settings.menuCardSpeed ?? 1)}
                cardHeight={Number(settings.menuCardHeight ?? 168)}
            />
        </div>
    );
}

function BreadcrumbPreview({ settings = {} }) {
    const levels = Math.max(2, Math.min(4, Number(settings.breadcrumbLevels ?? 3)));
    const currentLabel = settings.breadcrumbCurrentLabel || 'Button';
    const [activeIndex, setActiveIndex] = useState(levels - 1);

    useEffect(() => {
        setActiveIndex(levels - 1);
    }, [levels]);

    const allCrumbs = [
        { label: 'Workspace', href: '#workspace' },
        { label: 'Components', href: '#components' },
        { label: 'Navigation', href: '#navigation' },
        { label: currentLabel, href: '#current' },
    ];

    const visibleCrumbs = [
        ...allCrumbs.slice(0, levels - 1),
        { label: currentLabel, href: '#current' },
    ].map((item, index) => ({
        ...item,
        current: index === activeIndex,
        onClick: (event) => {
            event.preventDefault();
            setActiveIndex(index);
        },
    }));

    return (
        <div className="flex flex-col items-center gap-3">
            <Breadcrumb
                items={visibleCrumbs}
                size={Number(settings.breadcrumbSize ?? 14)}
                gap={Number(settings.breadcrumbGap ?? 8)}
                separator={settings.breadcrumbSeparator || 'chevronRight'}
                showHomeIcon={settings.breadcrumbShowHomeIcon !== false}
                color={settings.breadcrumbColor || '#64748B'}
                activeColor={settings.breadcrumbActiveColor || '#D0021B'}
                variant={settings.breadcrumbVariant || 'plain'}
                surfaceColor={settings.breadcrumbSurfaceColor || '#2563EB'}
                paddingX={Number(settings.breadcrumbPaddingX ?? 12)}
                paddingY={Number(settings.breadcrumbPaddingY ?? 8)}
                radius={Number(settings.breadcrumbRadius ?? 10)}
            />
            <Typography variant="caption" size={11} color="muted">
                Klik item jalur di atas untuk mengganti halaman aktif
            </Typography>
        </div>
    );
}

function BurgerPreview({ settings = {} }) {
    const [opened, setOpened] = useState(Boolean(settings.burgerOpened));

    useEffect(() => {
        setOpened(Boolean(settings.burgerOpened));
    }, [settings.burgerOpened]);

    return (
        <div className="flex flex-col items-center gap-3">
            <Burger
                opened={opened}
                onClick={() => setOpened((current) => !current)}
                size={Number(settings.burgerSize ?? 22)}
                lineSize={Number(settings.burgerLineSize ?? 2)}
                transitionDuration={Number(settings.burgerTransitionDuration ?? 250)}
                color={settings.burgerColor || 'auto'}
                disabled={Boolean(settings.burgerDisabled)}
                withBox={settings.burgerWithBox !== false}
                variant={settings.burgerVariant || 'default'}
                variantColor={settings.burgerVariantColor || 'auto'}
                boxSize={Number(settings.burgerBoxSize ?? 48)}
                radius={Number(settings.burgerRadius ?? 12)}
            />
            <Typography variant="caption" size={11} color="muted">
                Status: {opened ? 'Opened (X)' : 'Closed (Menu)'} • Klik untuk toggle
            </Typography>
        </div>
    );
}

export default function LayoutPreview({ name, settings = {}, updateSetting }) {
    switch (name) {
        case 'Layout':
            return <LayoutBlockPreview settings={settings} />;
        case 'Grid':
            return <GridBlockPreview settings={settings} />;
        case 'Divider':
            return <DividerPreview settings={settings} />;
        case 'ScrollDown':
            return <ScrollDownPreview settings={settings} />;
        case 'Sidebar':
            return <SidebarPreview settings={settings} updateSetting={updateSetting} />;
        case 'Navbar':
            return <NavbarPreview settings={settings} updateSetting={updateSetting} />;
        case 'Menu':
            return <MenuPreview settings={settings} />;
        case 'Breadcrumb':
            return <BreadcrumbPreview settings={settings} />;
        case 'Burger':
            return <BurgerPreview settings={settings} />;
        default:
            return null;
    }
}
