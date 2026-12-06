import { useEffect, useState } from "react";
import { Link, router, usePage } from "@inertiajs/react";
import Button from "@/components/gabungan/dasar/Button";
import CustomCard from "@/components/gabungan/dasar/CustomCard";
import Icon from "@/components/gabungan/dasar/Icon";
import Typography from "@/components/gabungan/dasar/Typography";
import Menu from "@/components/gabungan/layouts/Menu";
import Navbar from "@/components/gabungan/layouts/Navbar";
import ScrollDown from "@/components/gabungan/layouts/ScrollDown";
import { Container, Section } from "@/components/gabungan/layouts/Layout";
import { THEME_COLORS, getStyleColorValue } from "@/components/gabungan/theme/Style";

const THEME_STORAGE_KEY = "portfolio-theme";
const SCROLL_THRESHOLD_PX = 24;

const navigation = [
    { label: "Home", href: "/" },
    {
        label: "About",
        href: "/about",
        children: [
            {
                value: "/about",
                label: "About me",
                description: "Profil, pengalaman, dan perjalanan belajar",
                icon: "user",
            },
            {
                value: "/projects",
                label: "Projects",
                description: "Kumpulan aplikasi web & eksperimen",
                icon: "layers",
            },
            {
                value: "/components",
                label: "Component Lab",
                description: "Eksplorasi & kustomisasi komponen UI",
                icon: "code",
            },
        ],
    },
    { label: "Contact", href: "/contact" },
];

const ROUTE_PAGE_BG_MAP = {
    "/": "#FFF000",
    "/about": "#22D3EE",
    "/projects": "#A78BFA",
    "/components": "auto",
    "/contact": "auto",
};

const DEFAULT_PAGE_BG = "#FFF000";

const normalizePath = (path = "/") => {
    const pathname = String(path).split("?")[0].split("#")[0];
    return pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname || "/";
};

const isPathActive = (currentPath, href) => {
    const current = normalizePath(currentPath);
    const target = normalizePath(href);

    return current === target || (target !== "/" && current.startsWith(`${target}/`));
};

function isAutoThemeColor(value) {
    if (typeof value !== "string") return false;
    const key = value.trim().toLowerCase();
    return key === "auto" || key === "theme" || Object.prototype.hasOwnProperty.call(THEME_COLORS, key);
}

function resolveAutoThemeSurfaceStyle(darkTheme) {
    return darkTheme
        ? {
            backgroundColor: "#09090B",
            color: "#F5F5F5",
        }
        : {
            backgroundColor: "#FAFAFA",
            color: "#0A0A0A",
        };
}

function resolveRoutePageBg(currentPath, pageBgMap = ROUTE_PAGE_BG_MAP) {
    if (!pageBgMap || typeof pageBgMap !== "object") return undefined;
    if (Object.prototype.hasOwnProperty.call(pageBgMap, currentPath)) {
        return pageBgMap[currentPath];
    }

    const matchedKey = Object.keys(pageBgMap)
        .filter((route) => route !== "/" && currentPath.startsWith(`${normalizePath(route)}/`))
        .sort((a, b) => b.length - a.length)[0];

    return matchedKey ? pageBgMap[matchedKey] : undefined;
}

function resolvePageBgStyle({
    pageBg,
    pageBackground,
    currentPath,
    pageBgMap,
    darkTheme,
    outerSurfaceStyle,
}) {
    const explicitBg = pageBg ?? pageBackground;
    const routeBg = resolveRoutePageBg(currentPath, pageBgMap);
    const chosenBg =
        typeof explicitBg === "string" && explicitBg.trim() !== ""
            ? explicitBg.trim()
            : typeof routeBg === "string" && routeBg.trim() !== ""
                ? routeBg.trim()
                : DEFAULT_PAGE_BG;

    if (isAutoThemeColor(chosenBg)) {
        return {
            ...resolveAutoThemeSurfaceStyle(darkTheme),
            ...(outerSurfaceStyle || {}),
        };
    }

    return {
        backgroundColor: getStyleColorValue(chosenBg, "default"),
        ...(outerSurfaceStyle || {}),
    };
}

function ThemeToggle({ theme, onToggle, darkTheme }) {
    const isDark = theme === "dark";

    return (
        <Button
            type="button"
            variant="clean"
            color="default"
            size="md"
            width="fit"
            shape="pill"
            bg="flux-lines"
            bgProps={{
                colors: ["#D0021B", "#FFF000", "#154BC9"],
                speed: 0.5,
                glow: 4,
                mouseInteraction: true,
            }}
            bgOpacity={0.8}
            onClick={onToggle}
            aria-label={`Aktifkan tema ${isDark ? "terang" : "gelap"}`}
            title={`Aktifkan tema ${isDark ? "terang" : "gelap"}`}
            className={[
                "!flex !size-10 !min-w-10 !shrink-0 !items-center !justify-center",
                "!rounded-full !border !p-0 !shadow-none",
                "transition-all duration-200",
                darkTheme
                    ? "!border-white/15 !bg-white/5 !text-neutral-200 hover:!border-lime-400/60 hover:!bg-white/10"
                    : "!border-neutral-200 !bg-white !text-neutral-700 hover:!border-lime-400 hover:!bg-lime-50",
            ].join(" ")}
        >
            <Icon name={isDark ? "sun" : "moon"} size={18} />
        </Button>
    );
}

function BrandMark() {
    return (
        <Link
            href="/"
            aria-label="Portfolio Home"
            className={[
                "ml-0.5 inline-flex shrink-0 items-center gap-2.5",
                "rounded-full px-1.5 py-1 sm:px-2",
                "outline-none focus-visible:ring-2 focus-visible:ring-lime-400",
            ].join(" ")}
        >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-lime-400 text-neutral-950 shadow-sm">
                <Icon name="code" fill="#09090B" size={18} />
            </span>

            <Typography
                variant="span"
                size={14}
                color="black"
                weight="bold"
                className="hidden tracking-tight sm:inline"
            >
                portfolio.
            </Typography>
        </Link>
    );
}

function NavLinksGroup({
    currentPath,
    darkTheme,
    menuAnimation = "pill",
    menuVariant = "unstyled",
    menuColor = "#92FF1C",
    pillHoverEffect = "glide",
    pillIndicator = "pill",
    pillItemStyle = "default",
    pillBounce = 0.3,
    pillStretch = 0.5,
    pillNavProps = {},
}) {
    const resolvedActiveIndex = Math.max(
        0,
        navigation.findIndex((item) =>
            item.children
                ? item.children.some((child) => isPathActive(currentPath, child.value))
                : isPathActive(currentPath, item.href)
        )
    );

    const menuItems = navigation.map((item) => {
        if (item.children) {
            const selectedOption = item.children.find((child) =>
                isPathActive(currentPath, child.value)
            );

            return {
                key: item.label.toLowerCase(),
                type: "dropdown",
                label: item.label,
                value: selectedOption?.value || "",
                align: "center",
                options: item.children.map((child) => ({
                    value: child.value,
                    label: child.label,
                })),
                onChange: (href) => {
                    if (href && !isPathActive(currentPath, href)) {
                        router.visit(href);
                    }
                },
            };
        }

        return {
            key: item.label.toLowerCase(),
            label: item.label,
            routeHref: item.href,
        };
    });

    return (
        <div
            aria-label="Navigasi utama"
            className="relative z-[60] flex min-w-0 items-center justify-center overflow-visible px-1"
        >
            <Menu
                items={menuItems}
                activeIndex={resolvedActiveIndex}
                animation={menuAnimation}
                variant={menuVariant}
                color={menuColor}
                activeTextColor="#09090B"
                theme={darkTheme ? "dark" : "light"}
                size={36}
                pillHoverEffect={pillHoverEffect}
                pillIndicator={pillIndicator}
                pillItemStyle={pillItemStyle}
                pillBounce={pillBounce}
                pillStretch={pillStretch}
                pillNavProps={{
                    ...pillNavProps,
                    className: [
                        "[&_.pill-nav\_\_item]:!text-neutral-950",
                        pillNavProps?.className || "",
                    ]
                        .filter(Boolean)
                        .join(" "),
                }}
                onChange={(_idx, selectedItem) => {
                    if (selectedItem?.routeHref && !isPathActive(currentPath, selectedItem.routeHref)) {
                        router.visit(selectedItem.routeHref);
                    }
                }}
            />
        </div>
    );
}

export default function PortfolioLayout({
    children,
    pageBg,
    pageBackground,
    pageBgMap = ROUTE_PAGE_BG_MAP,
    pageBgClassName = "",
    pageBgStyle = {},
    containerSize = "xl",
    containerPadding = 28,
    fluid = false,
    mainFluid = true,
    outerSurfaceClassName = "",
    outerSurfaceStyle = {},
    menuAnimation = "pill",
    menuVariant = "unstyled",
    menuColor = "#92FF1C",
    pillHoverEffect = "glide",
    pillIndicator = "pill",
    pillItemStyle = "default",
    pillBounce = 0.3,
    pillStretch = 0.5,
    pillNavProps = {},
}) {
    const { url = "/" } = usePage();

    const [theme, setTheme] = useState("light");
    const [themeReady, setThemeReady] = useState(false);

    useEffect(() => {
        const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
        const prefersDark = window.matchMedia?.(
            "(prefers-color-scheme: dark)"
        )?.matches;

        const initialTheme =
            savedTheme === "dark" || savedTheme === "light"
                ? savedTheme
                : prefersDark
                    ? "dark"
                    : "light";

        setTheme(initialTheme);
        document.documentElement.classList.toggle("dark", initialTheme === "dark");
        document.documentElement.style.colorScheme = initialTheme;
        setThemeReady(true);
    }, []);

    const toggleTheme = () => {
        const nextTheme = theme === "dark" ? "light" : "dark";

        setTheme(nextTheme);
        document.documentElement.classList.toggle("dark", nextTheme === "dark");
        document.documentElement.style.colorScheme = nextTheme;
        window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    };

    const darkTheme = theme === "dark";
    const currentPath = normalizePath(url);
    const resolvedPageStyle = resolvePageBgStyle({
        pageBg,
        pageBackground,
        currentPath,
        pageBgMap,
        darkTheme,
        outerSurfaceStyle: {
            ...outerSurfaceStyle,
            ...pageBgStyle,
        },
    });
    const resolvedPageClass = [
        outerSurfaceClassName,
        pageBgClassName,
    ]
        .filter(Boolean)
        .join(" ");

    const navProps = {
        currentPath,
        darkTheme,
        menuAnimation,
        menuVariant,
        menuColor,
        pillHoverEffect,
        pillIndicator,
        pillItemStyle,
        pillBounce,
        pillStretch,
        pillNavProps,
    };

    const renderTopNavbar = ({ isScrolled }) => {
        if (isScrolled) return null;

        return (
            <Navbar
                type="standard"
                variant="filled"
                color="#F25D18"
                brand={<BrandMark />}
                showCta={false}
                burger={false}
                menuAlign="center"
                height={52}
                paddingX={24}
                itemGap={6}
                radius={0}
                className={[
                    "!w-full !rounded-none !border-x-0 !border-t-0 !border-b overflow-visible transition-all duration-300",
                    "shadow-[0_10px_32px_rgba(15,23,42,0.08)]",
                ].join(" ")}
                style={{ borderRadius: "0px" }}
                rightContent={
                    <div className="flex shrink-0 items-center">
                        {themeReady && (
                            <ThemeToggle
                                theme={theme}
                                darkTheme={darkTheme}
                                onToggle={toggleTheme}
                            />
                        )}
                    </div>
                }
            >
                <NavLinksGroup {...navProps} />
            </Navbar>
        );
    };

    const renderFloatingCardNavbar = ({ isScrolled }) => {
        if (!isScrolled) return null;

        return (
            <CustomCard
                variant="unstyled"
                shape="pill"
                radius={9999}
                color="default"
                width="full"
                padding={8}
                gap={8}
                borderEnabled={false}
                cornerFrame={{
                    enabled: true,
                    line: true,
                    style: "bracket",
                    marker: "none",
                    color: "#D0021B",
                    size: 16,
                    thickness: 2,
                    lineLength: 12,
                    offset: 10,
                    positions: [
                        { position: "top-left", icon: "info", color: "#D0021B", size: 16, x: -50, y: -80 },
                        { position: "top-right", icon: "home", color: "#154BC9", size: 18, x: 60, y: -80 },
                        { position: "bottom-left", icon: "home", color: "#10B981", size: 16, x: -50, y: 80 },
                        { position: "bottom-right", icon: "info", color: "#A855F7", size: 18, x: 60, y: 80 },
                    ],
                }}
                className={[
                    "!w-full !overflow-visible !rounded-full !border transition-all duration-300",
                    darkTheme
                        ? "!border-white/15 !bg-neutral-900 !text-white shadow-[0_10px_32px_rgba(0,0,0,0.45)]"
                        : "!border-neutral-200/90 !bg-white !text-neutral-950 shadow-[0_10px_32px_rgba(15,23,42,0.08)]",
                ].join(" ")}
                contentClassName="!flex !w-full !min-w-0 !flex-row !items-center !justify-between !gap-2 sm:!gap-3 !overflow-visible"
                style={{ borderRadius: "9999px" }}
            >
                <BrandMark />

                <div className="flex min-w-0 flex-1 justify-center">
                    <NavLinksGroup {...navProps} />
                </div>

                <div className="mr-0.5 flex shrink-0 items-center">
                    {themeReady && (
                        <ThemeToggle
                            theme={theme}
                            darkTheme={darkTheme}
                            onToggle={toggleTheme}
                        />
                    )}
                </div>
            </CustomCard>
        );
    };

    const renderFooter = () => (
        <footer
            className={[
                "relative z-10 w-full border-t transition-colors duration-300",
                darkTheme
                    ? "border-white/10 bg-neutral-950"
                    : "border-neutral-200 bg-white",
            ].join(" ")}
        >
            <Container
                size={containerSize}
                padding={containerPadding}
                fluid={fluid}
            >
                <div className="flex w-full min-w-0 flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                        <Link
                            href="/"
                            className="inline-flex rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-lime-400"
                        >
                            <Typography
                                variant="span"
                                weight="bold"
                                color="blue"
                                className={darkTheme ? "text-white" : "text-neutral-950"}
                            >
                                portfolio.
                            </Typography>
                        </Link>

                        <Typography
                            variant="small"
                            color="muted"
                            className="mt-1"
                        >
                            Building useful things, one iteration at a time.
                        </Typography>
                    </div>

                    <div className="flex items-center gap-4">
                        <a
                            href="https://github.com/"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="GitHub"
                            className="rounded-lg text-neutral-500 transition-colors hover:text-lime-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-400 dark:hover:text-lime-400"
                        >
                            <Icon name="github" size={19} />
                        </a>

                        <a
                            href="https://linkedin.com/"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="LinkedIn"
                            className="rounded-lg text-neutral-500 transition-colors hover:text-lime-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-400 dark:hover:text-lime-400"
                        >
                            <Icon name="linkedin" size={19} />
                        </a>

                        <Typography variant="caption" color="muted">
                            © {new Date().getFullYear()}
                        </Typography>
                    </div>
                </div>
            </Container>
        </footer>
    );

    return (
        <div
            className={[
                "relative isolate z-0 flex h-dvh w-full flex-col overflow-hidden",
                "text-neutral-950 dark:text-neutral-100",
                "transition-colors duration-300",
                "selection:bg-lime-200 selection:text-neutral-950",
                resolvedPageClass,
            ]
                .filter(Boolean)
                .join(" ")}
            style={resolvedPageStyle}
        >
            <div
                aria-hidden="true"
                className={[
                    "pointer-events-none fixed inset-0 -z-10 transition-colors duration-300",
                    resolvedPageClass,
                ]
                    .filter(Boolean)
                    .join(" ")}
                style={resolvedPageStyle}
            />

            <ScrollDown
                threshold={SCROLL_THRESHOLD_PX}
                navbar={renderTopNavbar}
                floatingNavbar={renderFloatingCardNavbar}
                footer={renderFooter}
            >
                <Section
                    as="main"
                    spacing="none"
                    gap="none"
                    variant="transparent"
                    overflow="visible"
                    container
                    containerSize={containerSize}
                    containerPadding={mainFluid ? 0 : containerPadding}
                    containerFluid={mainFluid}
                    className={[
                        "relative z-20 min-w-0 w-full overflow-visible",
                        resolvedPageClass,
                    ]
                        .filter(Boolean)
                        .join(" ")}
                    style={resolvedPageStyle}
                    contentClassName="relative z-20 min-w-0 w-full overflow-visible"
                >
                    {children}
                </Section>
            </ScrollDown>
        </div>
    );
}
