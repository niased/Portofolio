import { Link } from "@inertiajs/react";
import { Container, Section } from "@/components/gabungan/layouts/Layout";
import Button from "@/components/gabungan/dasar/Button";
import CustomCard from "@/components/gabungan/dasar/CustomCard";
import Icon from "@/components/gabungan/dasar/Icon";
import Typography from "@/components/gabungan/dasar/Typography";

const FOCUS_AREAS = [
    { icon: "code", title: "Build", detail: "Web Apps", fill: "#A3E635" },
    { icon: "layers", title: "Compose", detail: "Reusable UI", fill: "#22D3EE" },
    { icon: "thinking-problem", title: "Improve", detail: "Better Solutions", fill: "#A78BFA" },
];

export default function Hero() {
    return (
        <Section
            id="home"
            type="default"
            variant="3d"
            color="#fff000"
            layer="normal"
            spacing={80}
            gap={24}
            container={false}
        >
            <Container
                size={1408}
                px={16}
                py={0}
                shift={{ x: -100, y: -100 }}
                layer="normal"
                card
                radius={200}
                cardProps={{
                    variant: "soft",
                    color: "default",
                    padding: 32,
                    shape:"kiri-bawah-kanan-kapsul",
                    bg: "flux-lines",
                    overflow: "visible",
                    className:
                        "border border-neutral-200/80 bg-neutral-50/95 text-neutral-950 dark:border-white/10 dark:bg-neutral-950/95 dark:text-neutral-100",
                }}
            >
                <div
                    className={[
                        "grid items-center",
                        "gap-12 py-4 sm:py-6",
                        "lg:min-h-[calc(100svh-10rem)]",
                        "lg:grid-cols-[1.1fr_0.9fr]",
                        "lg:gap-12 lg:py-8",
                        "xl:gap-16",
                    ].join(" ")}
                >
                    {/* LEFT: HEADLINE & CTA */}
                    <div className="mx-auto flex w-full max-w-3xl flex-col items-center text-center lg:mx-0 lg:items-start lg:text-left">
                        <Typography
                            variant="h1"
                            as="h1"
                            weight="semibold"
                            balance
                            className={[
                                "max-w-4xl",
                                "!text-5xl !leading-[1.06] !tracking-[-0.055em]",
                                "sm:!text-6xl lg:!text-7xl",
                                "xl:!text-[5.25rem]",
                            ].join(" ")}
                        >
                            I build useful
                            <br className="hidden sm:block" /> digital{" "}
                            <span className="font-serif font-normal italic text-lime-600 dark:text-lime-300">
                                experiences.
                            </span>
                        </Typography>

                        <Typography
                            variant="lead"
                            color="default"
                            className={[
                                "mt-6 max-w-xl",
                                "!text-base !leading-7 sm:!text-lg sm:!leading-8",
                                "!text-neutral-600 dark:!text-neutral-300",
                            ].join(" ")}
                        >
                            Saya membangun aplikasi web dan komponen antarmuka yang
                            fungsional, konsisten, dan mudah dikembangkan.
                        </Typography>

                        {/* PRIMARY CTA ONLY */}
                        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:mt-9 lg:justify-start">
                            <Button
                                as={Link}
                                href="/projects"
                                variant="flat"
                                color="black"
                                width="fit"
                                size="lg"
                                shape="pill"
                                className={[
                                    "group !inline-flex !w-auto !items-center",
                                    "!gap-3 !rounded-full !border-transparent",
                                    "!bg-neutral-950 !py-1.5 !pl-6 !pr-1.5",
                                    "!text-sm !font-semibold !text-white",
                                    "shadow-lg shadow-neutral-950/10",
                                    "transition-all duration-200",
                                    "hover:!-translate-y-0.5 hover:!bg-neutral-800",
                                    "dark:!bg-lime-300 dark:!text-neutral-950",
                                    "dark:hover:!bg-lime-200",
                                ].join(" ")}
                            >
                                <span>Tengok projects</span>

                                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-lime-400 text-neutral-950 transition-transform duration-200 group-hover:rotate-45 dark:bg-neutral-950 dark:text-lime-300">
                                    <Icon name="circle-right-up" fill="#64748B" size={33} />
                                </span>
                            </Button>
                        </div>
                    </div>

                    {/* RIGHT: DEVELOPER PROFILE CARD */}
                    <div className="mx-auto w-full max-w-lg lg:max-w-none">
                        <CustomCard
                            variant="default"
                            color="default"
                            padding={32}
                            shift={{ x: 100, y: 200 }}
                            gap="gap-5"
                            layer="above"
                            stack={true}
                            stackShape="persegi-membulat"
                            stackDepth={1}
                            stackOffset={8}
                            stackRotate={-3}
                            stackTranslateX={8}
                            stackTranslateY={12}
                            stackColor="#FFF000"
                            stackBorderColor="#64748B"
                            stackBorderWidth={2}
                            surfaceClassName={[
                                "!rounded-[2rem] !border",
                                "!border-neutral-200/80 !bg-white/90",
                                "dark:!border-white/10 dark:!bg-neutral-900/90",
                                "!shadow-xl",
                            ].join(" ")}
                            className={[
                                "!rounded-[2rem] !border",
                                "border-neutral-200/80 dark:border-white/10",
                                "text-neutral-950 dark:text-white",
                                "shadow-2xl shadow-neutral-900/[0.06]",
                                "dark:shadow-black/20",
                                "backdrop-blur-xl",
                                "sm:!rounded-[2.5rem]",
                            ].join(" ")}
                        >
                            {/* PROFILE HEADER */}
                            <div className="flex min-w-0 items-center gap-3">
                                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-lime-300 text-neutral-950 shadow-sm">
                                    <Icon name="code" fill="#64748B" size={23} />
                                </span>

                                <div className="flex min-w-0 flex-1 flex-col gap-1">
                                    <Typography
                                        variant="small"
                                        weight="semibold"
                                        className="!text-neutral-900 dark:!text-white"
                                    >
                                        Developer Profile
                                    </Typography>

                                    <Typography
                                        variant="caption"
                                        className="!text-neutral-500 dark:!text-neutral-400"
                                    >
                                        Personal introduction · Portfolio
                                    </Typography>
                                </div>
                            </div>

                            {/* PROFILE CODE WINDOW */}
                            <div className="overflow-hidden rounded-3xl border border-neutral-800 bg-[#101210] text-white shadow-xl shadow-black/10">
                                {/* WINDOW TITLEBAR */}
                                <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-3.5 sm:px-5">
                                    <span className="size-2.5 rounded-full bg-red-400" />
                                    <span className="size-2.5 rounded-full bg-amber-300" />
                                    <span className="size-2.5 rounded-full bg-lime-300" />

                                    <Typography
                                        variant="caption"
                                        color="#A3A3A3"
                                        className="ml-2"
                                    >
                                        profile.jsx
                                    </Typography>
                                </div>

                                {/* CODE CONTENT */}
                                <div className="overflow-x-auto px-4 py-5 sm:px-6 sm:py-6">
                                    <div className="min-w-max font-mono text-xs leading-7 sm:text-sm sm:leading-8">
                                        <p className="text-neutral-500">
                                            {"// A little introduction about me"}
                                        </p>

                                        <p className="mt-3">
                                            <span className="text-fuchsia-300">const</span>{" "}
                                            <span className="text-sky-200">profile</span>{" "}
                                            <span className="text-white">=</span>{" "}
                                            <span className="text-white">{"{"}</span>
                                        </p>

                                        <p className="pl-5">
                                            <span className="text-sky-200">Nama</span>
                                            <span className="text-neutral-400">: </span>
                                            <span className="text-lime-200">
                                                "Riza Pahlevi"
                                            </span>
                                            <span className="text-white">,</span>
                                        </p>

                                        <p className="pl-5">
                                            <span className="text-sky-200">Studi</span>
                                            <span className="text-neutral-400">: </span>
                                            <span className="text-lime-200">
                                                "Informatika"
                                            </span>
                                            <span className="text-white">,</span>
                                        </p>

                                        <p className="pl-5">
                                            <span className="text-sky-200">Hobi</span>
                                            <span className="text-neutral-400">: </span>
                                            <span className="text-lime-200">
                                                "Web/Mobile Developer"
                                            </span>
                                            <span className="text-white">,</span>
                                        </p>

                                        <p className="text-white">{"};"}</p>
                                    </div>
                                </div>

                                {/* WINDOW FOOTER */}
                                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-4 py-3 text-[11px] text-neutral-400 sm:px-5">
                                    <span>JavaScript / JSX</span>

                                    <span className="inline-flex items-center gap-1.5">
                                        <span className="size-1.5 rounded-full bg-lime-400" />
                                        About me
                                    </span>
                                </div>
                            </div>

                            {/* THREE FOCUS AREAS */}
                            <div className="grid grid-cols-3 gap-2 sm:gap-3">
                                {FOCUS_AREAS.map((item) => (
                                    <div
                                        key={item.title}
                                        className={[
                                            "flex min-w-0 flex-col items-center",
                                            "justify-center gap-2 rounded-2xl border",
                                            "border-neutral-200/80 bg-white/70 px-2 py-4",
                                            "text-center transition-all duration-200",
                                            "hover:-translate-y-0.5 hover:border-lime-400/70",
                                            "hover:bg-lime-50/70",
                                            "dark:border-white/10 dark:bg-white/[0.035]",
                                            "dark:hover:border-lime-400/30",
                                            "dark:hover:bg-lime-300/[0.06]",
                                            "sm:px-3 sm:py-5",
                                        ].join(" ")}
                                    >
                                        <span
                                            className="grid size-9 place-items-center rounded-xl"
                                            style={{ backgroundColor: `${item.fill}20` }}
                                        >
                                            <Icon
                                                name={item.icon}
                                                size={19}
                                                fill={item.fill}
                                            />
                                        </span>

                                        <div className="flex flex-col gap-1">
                                            <Typography
                                                variant="small"
                                                weight="semibold"
                                                className="!text-neutral-900 dark:!text-white"
                                            >
                                                {item.title}
                                            </Typography>

                                            <Typography
                                                variant="caption"
                                                className="!text-[10px] !text-neutral-500 dark:!text-neutral-400 sm:!text-xs"
                                            >
                                                {item.detail}
                                            </Typography>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CustomCard>
                    </div>
                </div>
            </Container>
        </Section>
    );
}
