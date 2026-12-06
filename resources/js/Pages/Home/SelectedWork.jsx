import { Link } from "@inertiajs/react";
import { Container, Section } from "@/components/gabungan/layouts/Layout";
import Typography from "@/components/gabungan/dasar/Typography";
import Icon from "@/components/gabungan/dasar/Icon";
import FlexCarousel from "@/components/reactbit/komponen/FlexCarousel";

import warehouseManagementImage from "@/../images/projects/mitratel/1.webp";
import rpmMonitoringImage from "@/../images/projects/mitratel/2.webp";
import reusableComponentsImage from "@/../images/projects/mitratel/3.webp";

const PROJECTS = [
    {
        src: warehouseManagementImage,
        alt: "Screenshot Warehouse Management System",
        title: "Warehouse Management System",
        subtitle: "Laravel · React · PostgreSQL",
    },
    {
        src: rpmMonitoringImage,
        alt: "Screenshot Dashboard Monitoring RPM",
        title: "RPM Monitoring Dashboard",
        subtitle: "Web Dashboard · Data Monitoring",
    },
    {
        src: reusableComponentsImage,
        alt: "Screenshot Reusable UI Components",
        title: "Reusable UI Components",
        subtitle: "React · JSX · Tailwind CSS",
    },
];

export default function SelectedWork({ layoutType = "card" }) {
    const isCard = layoutType === "card";

    return (
        <Section
            id="selected-projects"
            type="default"
            variant="transparent"
            background="transparent"
            layer="above"
            spacing={80}
            gap={24}
            container={false}
            className="transition-colors duration-300"
        >
            <Container
                size={1408}
                px={16}
                py={0}
                shift={{ x: 0, y: 0 }}
                layer="above"
                card={isCard}
                radius={28}
                cardProps={{
                    variant: "default",
                    padding: 40,
                    gap: 32,
                    className:
                        "relative isolate overflow-hidden !border !border-neutral-200/80 !bg-neutral-50/95 !text-neutral-950 !shadow-2xl !shadow-black/15 dark:!border-white/10 dark:!bg-neutral-950/95 dark:!text-neutral-100",
                }}
            >
                {/* SECTION HEADER */}
                <div className="mb-8 flex flex-col gap-5 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
                    <Typography
                        variant="h2"
                        as="h2"
                        weight="semibold"
                        balance
                        className={[
                            "max-w-3xl",
                            "!text-3xl !leading-tight !tracking-tight",
                            "sm:!text-5xl",
                        ].join(" ")}
                    >
                        A few things I've built.
                    </Typography>

                    <Link
                        href="/projects"
                        className={[
                            "group inline-flex w-fit shrink-0 items-center gap-2",
                            "rounded-full border border-neutral-200",
                            "bg-white px-5 py-3",
                            "text-sm font-medium",
                            "transition-all duration-200",
                            "hover:-translate-y-0.5 hover:border-lime-400",
                            "hover:bg-lime-50",
                            "dark:border-white/10 dark:bg-white/[0.04]",
                            "dark:hover:border-lime-400/50",
                            "dark:hover:bg-lime-300/5",
                        ].join(" ")}
                    >
                        All projects

                        <Icon
                            name="efferent-three"
                            size={17}
                            fill="currentColor"
                            className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                    </Link>
                </div>

                {/* CAROUSEL DALAM CONTAINER */}
                <div
                    className="relative w-full overflow-hidden rounded-2xl border border-neutral-200/80 bg-white/70 dark:border-white/10 dark:bg-black/30"
                    style={{
                        height: "clamp(340px, 48vw, 500px)",
                        minHeight: "340px",
                    }}
                >
                    <FlexCarousel
                        items={PROJECTS}
                        preset="ribbon"
                        intro="rise"
                        fit="LandScape"
                        cardHeight={0.5}
                        gap={12}
                        radius={0}
                        lensWidth={0.74}
                        lensHeight={1.18}
                        tilt={62}
                        roundness={1}
                        bend={0.34}
                        reach={0.38}
                        curl="twist"
                        dispersion={0.45}
                        liquid={0}
                        squeeze={0.2}
                        followCursor={false}
                        focusOnClick={true}
                        captions={true}
                        autoplay={false}
                        interval={4}
                        captureWheel={true}
                        className="h-full w-full"
                        style={{
                            width: "100%",
                            height: "100%",
                        }}
                    />
                </div>
            </Container>
        </Section>
    );
}
