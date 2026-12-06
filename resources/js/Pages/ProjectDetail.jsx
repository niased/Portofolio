import { useEffect, useState } from "react";
import Typography from "@/components/gabungan/dasar/Typography";
import Icon from "@/components/gabungan/dasar/Icon";

function ProjectTags({ items }) {
    return (
        <div className="flex flex-wrap gap-2">
            {items.map((item) => (
                <span
                    key={item}
                    className={[
                        "rounded-full border px-3 py-1.5 text-xs font-medium",
                        "border-neutral-200 bg-white/70 text-neutral-600",
                        "dark:border-white/10 dark:bg-white/[0.04]",
                        "dark:text-neutral-300",
                    ].join(" ")}
                >
                    {item}
                </span>
            ))}
        </div>
    );
}

function DetailHeading({ children }) {
    return (
        <Typography
            variant="h3"
            as="h3"
            weight="semibold"
            className="!text-sm !tracking-tight sm:!text-base"
        >
            {children}
        </Typography>
    );
}

function ContributorList({ contributors }) {
    return (
        <div className="mt-3 space-y-3">
            {contributors.map((person) => (
                <div
                    key={person.name}
                    className="flex min-w-0 items-center gap-3"
                >
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-neutral-100 text-xs font-semibold text-neutral-700 dark:bg-white/[0.08] dark:text-neutral-200">
                        {person.name
                            .split(" ")
                            .filter(Boolean)
                            .slice(0, 2)
                            .map((part) => part[0])
                            .join("")
                            .toUpperCase()}
                    </span>

                    <div className="min-w-0">
                        <Typography
                            variant="small"
                            weight="medium"
                            className="!text-neutral-800 dark:!text-neutral-200"
                        >
                            {person.name}
                        </Typography>
                        <Typography
                            variant="caption"
                            className="mt-0.5 block !text-neutral-500 dark:!text-neutral-400"
                        >
                            {person.role}
                        </Typography>
                    </div>
                </div>
            ))}
        </div>
    );
}

function ProjectGallery({ project }) {
    const gallery = project.gallery?.length
        ? project.gallery
        : [{ src: project.image, alt: project.title }];

    const [selectedIndex, setSelectedIndex] = useState(0);
    const [lightboxOpen, setLightboxOpen] = useState(false);

    useEffect(() => {
        setSelectedIndex(0);
        setLightboxOpen(false);
    }, [project.id]);

    useEffect(() => {
        if (!lightboxOpen) return undefined;

        const handleKeyDown = (event) => {
            if (event.key === "Escape") setLightboxOpen(false);

            if (event.key === "ArrowRight") {
                setSelectedIndex((index) => (index + 1) % gallery.length);
            }

            if (event.key === "ArrowLeft") {
                setSelectedIndex(
                    (index) => (index - 1 + gallery.length) % gallery.length
                );
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [lightboxOpen, gallery.length]);

    const selectedImage = gallery[selectedIndex] ?? gallery[0];

    return (
        <>
            <div className="min-w-0">
                {/* MAIN IMAGE: CLICK TO OPEN LARGE PREVIEW */}
                <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    aria-label={`Perbesar foto ${selectedImage.alt || project.title}`}
                    className={[
                        "group relative block w-full overflow-hidden rounded-xl",
                        "bg-neutral-100 text-left",
                        "focus-visible:outline-none focus-visible:ring-2",
                        "focus-visible:ring-lime-400 focus-visible:ring-offset-2",
                        "dark:bg-neutral-950 dark:focus-visible:ring-offset-neutral-950",
                    ].join(" ")}
                >
                    <img
                        key={`${project.id}-${selectedIndex}`}
                        src={selectedImage.src}
                        alt={selectedImage.alt || project.title}
                        className="aspect-[16/10] w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.015]"
                        loading="lazy"
                    />

                    {/* DARK GRADIENT KEEPS THE LABEL READABLE */}
                    <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/65 via-black/20 to-transparent"
                    />

                    {/* IMAGE LABEL — BOTTOM LEFT */}
                    <span className="absolute bottom-4 left-4 flex items-center gap-3 text-left text-white drop-shadow sm:bottom-5 sm:left-5">
                        <span className="h-7 w-0.5 shrink-0 rounded-full bg-white" />
                        <span className="text-sm font-semibold tracking-tight sm:text-base">
                            {selectedImage.label || selectedImage.alt || project.title}
                        </span>
                    </span>

                    <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-3 py-1.5 text-xs font-medium text-white opacity-0 backdrop-blur-md transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                        Click to enlarge
                    </span>
                </button>

                {/* THUMBNAILS — ADD MORE ITEMS TO project.gallery */}
                {gallery.length > 0 && (
                    <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
                        {gallery.map((image, index) => (
                            <button
                                key={`${project.id}-thumb-${index}`}
                                type="button"
                                onClick={() => setSelectedIndex(index)}
                                aria-label={`Lihat foto ${index + 1} dari ${gallery.length}`}
                                aria-pressed={selectedIndex === index}
                                className={[
                                    "relative h-[68px] w-[100px] shrink-0 overflow-hidden rounded-lg border-2",
                                    "bg-neutral-100 transition-all duration-200",
                                    selectedIndex === index
                                        ? "border-lime-500 ring-2 ring-lime-500/15"
                                        : "border-transparent opacity-70 hover:opacity-100",
                                    "dark:bg-neutral-900",
                                ].join(" ")}
                            >
                                <img
                                    src={image.src}
                                    alt={image.alt || `${project.title} screenshot ${index + 1}`}
                                    className="size-full object-cover object-top"
                                    loading="lazy"
                                />
                                <span className="absolute bottom-1 right-1 rounded bg-black/65 px-1.5 py-0.5 text-[9px] tabular-nums text-white">
                                    {String(index + 1).padStart(2, "0")}
                                </span>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* LIGHTBOX / LARGE IMAGE VIEW */}
            {lightboxOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={`Galeri ${project.title}`}
                    onClick={() => setLightboxOpen(false)}
                    className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm sm:p-8"
                >
                    <button
                        type="button"
                        onClick={() => setLightboxOpen(false)}
                        aria-label="Tutup foto"
                        className="absolute right-4 top-4 z-10 grid size-11 place-items-center rounded-full border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20 sm:right-7 sm:top-7"
                    >
                        <Icon name="Close" size={21} />
                    </button>

                    {gallery.length > 1 && (
                        <>
                            <button
                                type="button"
                                onClick={(event) => {
                                    event.stopPropagation();
                                    setSelectedIndex(
                                        (index) =>
                                            (index - 1 + gallery.length) % gallery.length
                                    );
                                }}
                                aria-label="Foto sebelumnya"
                                className="absolute left-3 top-1/2 z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20 sm:left-7"
                            >
                                <Icon name="chevronLeft" size={20} />
                            </button>

                            <button
                                type="button"
                                onClick={(event) => {
                                    event.stopPropagation();
                                    setSelectedIndex(
                                        (index) => (index + 1) % gallery.length
                                    );
                                }}
                                aria-label="Foto berikutnya"
                                className="absolute right-3 top-1/2 z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20 sm:right-7"
                            >
                                <Icon name="chevronRight" size={20} />
                            </button>
                        </>
                    )}

                    <div
                        className="flex max-h-full max-w-full flex-col items-center gap-3"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <img
                            src={selectedImage.src}
                            alt={selectedImage.alt || project.title}
                            className="max-h-[82vh] max-w-[90vw] rounded-lg object-contain shadow-2xl"
                        />

                        <Typography
                            variant="caption"
                            className="text-center !text-white/75"
                        >
                            {selectedImage.label || selectedImage.alt || project.title}
                            {gallery.length > 1 &&
                                ` · ${selectedIndex + 1} / ${gallery.length}`}
                        </Typography>
                    </div>
                </div>
            )}
        </>
    );
}

function ProjectDetail({ project }) {
    const isDeployed = Boolean(project.deployment.url);

    return (
        <section
            id="selected-project-detail"
            aria-live="polite"
            className="scroll-mt-28 min-w-0"
        >
            <div className="grid min-w-0 grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(190px,0.3fr)] lg:gap-x-9">
                {/* LEFT: GALLERY AND DESCRIPTION */}
                <div className="min-w-0">
                    <ProjectGallery project={project} />

                    <div className="mt-6">
                        <DetailHeading>About this project</DetailHeading>
                        <Typography
                            variant="small"
                            className="mt-2 block !leading-7 !text-neutral-600 dark:!text-neutral-400 sm:!text-sm"
                        >
                            {project.overview}
                        </Typography>
                    </div>

                    <div className="mt-6">
                        <DetailHeading>Description</DetailHeading>
                        <Typography
                            variant="small"
                            className="mt-2 block !leading-7 !text-neutral-600 dark:!text-neutral-400 sm:!text-sm"
                        >
                            {project.description}
                        </Typography>
                    </div>
                </div>

                {/* RIGHT SIDEBAR */}
                <aside className="min-w-0 self-start lg:pl-2">
                    <div className="pb-5">
                        <DetailHeading>Technologies</DetailHeading>
                        <div className="mt-3">
                            <ProjectTags items={project.stack} />
                        </div>
                    </div>

                    <div className="border-t border-neutral-200 py-5 dark:border-white/10">
                        <DetailHeading>Contribution</DetailHeading>
                        <ContributorList contributors={project.contributors} />
                    </div>

                    <div className="border-t border-neutral-200 py-5 dark:border-white/10">
                        <DetailHeading>Deployment</DetailHeading>
                        <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span
                                className={[
                                    "size-2 shrink-0 rounded-full",
                                    isDeployed ? "bg-lime-500" : "bg-neutral-400",
                                ].join(" ")}
                            />

                            <Typography
                                variant="small"
                                weight="medium"
                                className="!text-neutral-700 dark:!text-neutral-300"
                            >
                                {isDeployed ? "Deployed" : project.deployment.status}
                            </Typography>

                            {isDeployed && (
                                <a
                                    href={project.deployment.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 text-sm font-medium text-lime-700 underline decoration-lime-500/50 underline-offset-4 hover:text-lime-600 dark:text-lime-300 dark:hover:text-lime-200"
                                >
                                    Open live project
                                    <Icon name="arrowUpRight" size={14} />
                                </a>
                            )}
                        </div>
                    </div>

                    <div className="border-t border-neutral-200 pt-5 dark:border-white/10">
                        <DetailHeading>Highlights</DetailHeading>
                        <ul className="mt-3 space-y-3">
                            {project.features.map((feature) => (
                                <li
                                    key={feature}
                                    className="flex items-start gap-2.5"
                                >
                                    <span className="mt-1 grid size-4 shrink-0 place-items-center rounded-full bg-lime-300/25 text-lime-700 dark:text-lime-300">
                                        <svg
                                            viewBox="0 0 20 20"
                                            className="size-2.5"
                                            fill="none"
                                            aria-hidden="true"
                                        >
                                            <path
                                                d="m5 10 3.2 3.2L15 6.8"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                        </svg>
                                    </span>

                                    <Typography
                                        variant="small"
                                        className="!leading-6 !text-neutral-600 dark:!text-neutral-300"
                                    >
                                        {feature}
                                    </Typography>
                                </li>
                            ))}
                        </ul>
                    </div>
                </aside>
            </div>
        </section>
    );
}

export default ProjectDetail;
