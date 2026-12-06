
import { useState } from "react";
import { Head } from "@inertiajs/react";
import PortfolioLayout from "@/Layouts/PortfolioLayout";
import { Section } from "@/components/gabungan/layouts/Layout";
import Button from "@/components/gabungan/dasar/Button";
import Typography from "@/components/gabungan/dasar/Typography";
import Icon from "@/components/gabungan/dasar/Icon";
import FallingText from "@/components/reactbit/komponen/FallingText";

const STACK_TEXT =
    "Laravel React JavaScript Tailwind CSS PostgreSQL Inertia.js Git GitHub HTML CSS UI Engineering Reusable Components Web Development";

const HIGHLIGHT_WORDS = [
    "Laravel",
    "React",
    "JavaScript",
    "Tailwind",
    "PostgreSQL",
    "GitHub",
];

const EXPERIENCE = [
    {
        company: "PT Dayamitra Telekomunikasi Tbk",
        role: "Praktik Kerja Lapangan · Web Development",
        project: "Dashboard Monitoring RPM dan Smart Key berbasis web",
    },
];

const CAPABILITIES = [
    "Frontend Development",
    "Laravel & React",
    "UI Engineering",
    "Reusable Components",
    "Dashboard Development",
    "Responsive Interfaces",
    "API & Database Integration",
    "Web Application Development",
];

function About() {
    const [fallingKey, setFallingKey] = useState(0);

    const resetFallingText = () => {
        setFallingKey((current) => current + 1);
    };

    return (
        <>
            <Head title="About | Riza Pahlevi" />

            <Section
                id="about"
                spacing={64}
                container
                containerSize={1280}
                containerPadding={28}
                variant="transparent"
                className="!bg-transparent text-neutral-950 transition-colors duration-300 dark:text-neutral-100"
                contentClassName="!gap-12 lg:!gap-14"
            >
                <div className="grid grid-cols-1 items-stretch gap-x-8 gap-y-12 lg:grid-cols-2 lg:gap-x-12 lg:gap-y-12">
                    {/* INTRODUCTION */}
                    <section className="flex min-w-0 flex-col justify-center">
                        <Typography
                            variant="h1"
                            as="h1"
                            weight="semibold"
                            balance
                            className={[
                                "!text-4xl !leading-[1.08] !tracking-[-0.045em]",
                                "sm:!text-5xl xl:!text-6xl",
                            ].join(" ")}
                        >
                            Hello, aku{" "}
                            <span className="underline decoration-neutral-950/30 decoration-4 underline-offset-8 dark:text-lime-300 dark:decoration-lime-300/40">
                                Riza Pahlevi.
                            </span>
                        </Typography>

                        <Typography
                            variant="lead"
                            className={[
                                "mt-6 max-w-xl",
                                "!text-base !leading-8",
                                "!text-neutral-800 dark:!text-neutral-300",
                                "sm:!text-md",
                            ].join(" ")}
                        >
                            Aku mahasiswa Informatika yang tertarik pada
                            pengembangan aplikasi web, UI engineering, dan
                            pembuatan komponen antarmuka yang reusable.
                        </Typography>

                        <div className="mt-5 max-w-xl space-y-3">
                            <Typography
                                variant="p"
                                className="!text-sm !leading-7 !text-neutral-800/90 dark:!text-neutral-400 sm:!text-base"
                            >
                                Aku senang memahami bagaimana aplikasi bekerja
                                secara menyeluruh, mulai dari struktur kode dan
                                pengolahan data hingga pengalaman pengguna.
                            </Typography>

                            <Typography
                                variant="p"
                                className="!text-sm !leading-7 !text-neutral-800/90 dark:!text-neutral-400 sm:!text-base"
                            >
                                Melalui project dan pengalaman magang, aku terus
                                belajar membangun aplikasi yang fungsional,
                                konsisten, dan mudah dikembangkan.
                            </Typography>
                        </div>
                    </section>

                    {/* STACK + FALLING TEXT */}
                    <section className="flex min-w-0 flex-col">
                        <Typography
                            variant="h2"
                            as="h2"
                            weight="semibold"
                            className="!text-xl !tracking-tight sm:!text-2xl"
                        >
                            Stack
                        </Typography>

                        <div
                            className={[
                                "relative isolate mt-4 overflow-hidden",
                                "rounded-[1.75rem] border",
                                "border-neutral-200/80 bg-white/80",
                                "shadow-sm shadow-neutral-950/[0.03]",
                                "dark:border-white/10 dark:bg-[#111013]",
                                "dark:shadow-black/20",
                            ].join(" ")}
                        >
                            {/* MANUAL RESET BUTTON */}
                            <Button
                                type="button"
                                variant="outlined"
                                color="default"
                                size="md"
                                shape="default"
                                width="fit"
                                onClick={resetFallingText}
                                aria-label="Reset animasi stack"
                                title="Reset animasi"
                                className={[
                                    "!absolute !right-3 !top-3 !z-50",
                                    "!grid !size-9 !min-w-9 !place-items-center",
                                    "!rounded-full !border",
                                    "!border-neutral-200 !bg-white/90",
                                    "!p-0 !text-neutral-600 !shadow-sm",
                                    "hover:!border-lime-400 hover:!bg-lime-50",
                                    "dark:!border-white/10 dark:!bg-neutral-900/90",
                                    "dark:!text-neutral-300",
                                    "dark:hover:!bg-neutral-800",
                                ].join(" ")}
                            >
                                <Icon
                                    name="refresh"
                                    size={17}
                                    fill="currentColor"
                                />
                            </Button>

                            {/* SUBTLE DOT BACKGROUND */}
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 z-0 opacity-40 dark:opacity-25"
                                style={{
                                    backgroundImage:
                                        "radial-gradient(circle, rgba(128,128,128,.35) .7px, transparent .7px)",
                                    backgroundSize: "18px 18px",
                                }}
                            />

                            {/* FALLING TEXT */}
                            <div
                                className={[
                                    "relative z-10 w-full",
                                    "px-3 pb-5 pt-10 sm:px-4",
                                    "text-neutral-900 dark:text-neutral-100",
                                ].join(" ")}
                                style={{
                                    height: "360px",
                                }}
                            >
                                <FallingText
                                    key={fallingKey}
                                    text={STACK_TEXT}
                                    highlightWords={HIGHLIGHT_WORDS}
                                    trigger="hover"
                                    fontSize="1.5rem"
                                    gravity={1}
                                    restoreDelay={999999}
                                    variant="tiles"
                                    split="words"
                                    order="sequence"
                                    bounciness={0.1}
                                    scatter={0.2}
                                    stagger={0.12}
                                    cursorPush={0.5}
                                    mouseConstraintStiffness={0.2}
                                    accentColor="#A3E635"
                                    draggable
                                    wireframes={false}
                                />
                            </div>
                        </div>
                    </section>

                    {/* EXPERIENCE — BELOW INTRODUCTION */}
                    <section className="min-w-0">
                        <Typography
                            variant="h2"
                            as="h2"
                            weight="semibold"
                            className="!text-xl !tracking-tight sm:!text-2xl"
                        >
                            Experience
                        </Typography>

                        <div
                            className={[
                                "mt-4 rounded-[1.75rem] border p-3 sm:p-4",
                                "border-neutral-200/80 bg-white/70",
                                "dark:border-white/10 dark:bg-[#151419]",
                            ].join(" ")}
                        >
                            {EXPERIENCE.map((item) => (
                                <article
                                    key={item.company}
                                    className={[
                                        "flex min-w-0 items-start gap-3 sm:gap-4",
                                        "rounded-[1.25rem] bg-neutral-100/80 p-4 sm:p-5",
                                        "dark:bg-neutral-950/70",
                                    ].join(" ")}
                                >
                                    <div className="grid size-11 shrink-0 place-items-center rounded-2xl border border-neutral-200 bg-white text-neutral-800 dark:border-white/10 dark:bg-neutral-900 dark:text-lime-300">
                                        <Icon name="code" size={21} />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <Typography
                                            variant="h3"
                                            as="h3"
                                            weight="semibold"
                                            className="!text-sm !leading-6 sm:!text-base"
                                        >
                                            {item.company}
                                        </Typography>

                                        <Typography
                                            variant="small"
                                            className="mt-1 !leading-6 !text-neutral-500 dark:!text-neutral-400"
                                        >
                                            {item.role}
                                        </Typography>

                                        <div className="mt-3 border-t border-neutral-200 pt-3 dark:border-white/10">
                                            <Typography
                                                variant="small"
                                                className="!leading-6 !text-neutral-700 dark:!text-neutral-300"
                                            >
                                                {item.project}
                                            </Typography>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </section>

                    {/* WHAT I CAN DO — BELOW STACK */}
                    <section className="min-w-0">
                        <Typography
                            variant="h2"
                            as="h2"
                            weight="semibold"
                            className="!text-xl !tracking-tight sm:!text-2xl"
                        >
                            What I can do
                        </Typography>

                        <div
                            className={[
                                "mt-4 flex flex-wrap gap-2.5 rounded-[1.75rem]",
                                "border border-neutral-200/80 bg-white/70 p-4 sm:p-5",
                                "dark:border-white/10 dark:bg-[#151419]",
                            ].join(" ")}
                        >
                            {CAPABILITIES.map((capability) => (
                                <span
                                    key={capability}
                                    className={[
                                        "inline-flex items-center rounded-full border",
                                        "border-neutral-200 bg-neutral-100/80",
                                        "px-3.5 py-2.5 text-sm",
                                        "text-neutral-700 transition-colors",
                                        "hover:border-lime-400/60 hover:bg-lime-50",
                                        "dark:border-white/10 dark:bg-neutral-950/75",
                                        "dark:text-neutral-300",
                                        "dark:hover:border-lime-400/40",
                                        "dark:hover:bg-lime-300/[0.06]",
                                    ].join(" ")}
                                >
                                    {capability}
                                </span>
                            ))}
                        </div>
                    </section>
                </div>
            </Section>
        </>
    );
}

About.layout = (page) => <PortfolioLayout>{page}</PortfolioLayout>;

export default About;
