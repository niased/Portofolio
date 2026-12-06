import { useEffect, useMemo, useState } from "react";
import PortfolioLayout from "@/Layouts/PortfolioLayout";
import { Section } from "@/components/gabungan/layouts/Layout";
import Button from "@/components/gabungan/dasar/Button";
import Typography from "@/components/gabungan/dasar/Typography";
import Icon from "@/components/gabungan/dasar/Icon";
import InfiniteMenu from "@/components/reactbit/komponen/InfiniteMenu";
import ProjectDetail from "./ProjectDetail";

/*
|--------------------------------------------------------------------------
| Project image loader
|--------------------------------------------------------------------------
| Images inside each project folder are discovered automatically by Vite.
| Example:
| resources/images/projects/dashboard-monitoring-rpm/01-cover.webp
| resources/images/projects/dashboard-monitoring-rpm/02-overview.webp
|
| The root-level images (1.webp, 2.webp, 3.webp) are still used as fallback
| until the project screenshots are moved into their own folders.
*/

const rootProjectImages = import.meta.glob(
    "/resources/images/projects/*.{png,jpg,jpeg,webp,avif}",
    {
        eager: true,
        query: "?url",
        import: "default",
    }
);

const nestedProjectImages = import.meta.glob(
    "/resources/images/projects/**/*.{png,jpg,jpeg,webp,avif}",
    {
        eager: true,
        query: "?url",
        import: "default",
    }
);

const projectImageFiles = {
    ...rootProjectImages,
    ...nestedProjectImages,
};

const PROJECTS_DATA = [
    {
        id: "mitratel",
        galleryFolder: "mitratel",
        // Label galeri dipisahkan dari title project.
        // Sesuaikan key dengan nama file gambar di folder mitratel/.
        galleryLabels: {
            "01.webp": "Dashboard Monitoring RPM",
            "02.webp": "Dashboard Monitoring",
            "3.webp": "Detail Monitoring RPM",
            "04-smart-key.webp": "Smart Key",
        },
        fallbackImage: "1.webp",
        title: "Dashboard Monitoring RPM",
        category: "Web Application",
        description:
            "Dashboard web untuk monitoring RPM dan Smart Key dengan penyajian informasi yang terstruktur.",
        overview:
            "Project pengembangan dashboard monitoring berbasis web selama Praktik Kerja Lapangan di PT Dayamitra Telekomunikasi Tbk (Mitratel). Fokus project ini adalah menyajikan data monitoring melalui antarmuka yang lebih terstruktur.",
        contributors: [
            { name: "Riza Pahlevi", role: "Ketua Tim" },
            { name: "Bagus Adi Wibowo", role: "Anggota Tim" },
        ],
        stack: ["Laravel", "React", "JavaScript", "Data Monitoring"],
        deployment: {
            status: "Belum dikonfirmasi",
            url: "",
        },
        features: [
            "Dashboard monitoring",
            "Penyajian data terstruktur",
            "Antarmuka berbasis web",
        ],
    },
    {
        id: "panca pillar",
        galleryFolder: "warehouse-management",
        // Label galeri dipisahkan dari title project.
        // Sesuaikan key dengan nama file gambar di folder warehouse-management/.
        galleryLabels: {
            "01-cover.webp": "Dashboard Gudang",
            "02-master-barang.webp": "Master Data Barang",
            "03-transfer-gudang.webp": "Transfer Antar Gudang",
            "04-rincian-aset.webp": "Rincian Aset",
        },
        fallbackImage: "2.webp",
        title: "Warehouse Management",
        category: "Web Application",
        description:
            "Aplikasi pengelolaan stok, transaksi gudang, transfer barang, dan aset project.",
        overview:
            "Aplikasi pengelolaan gudang yang dirancang untuk menyatukan alur persediaan barang, transaksi, serta pencatatan aset agar lebih mudah dipantau.",
        contributors: [{ name: "Riza Pahlevi", role: "Developer" }],
        stack: ["Laravel", "React", "PostgreSQL", "Tailwind CSS"],
        deployment: {
            status: "Belum dikonfirmasi",
            url: "",
        },
        features: [
            "Inventory management",
            "Transfer gudang dan project",
            "Monitoring aset",
        ],
    },
    {
        id: "komponen",
        galleryFolder: "reusable-component-library",
        // Label galeri dipisahkan dari title project.
        // Sesuaikan key dengan nama file gambar di folder reusable-component-library/.
        galleryLabels: {
            "01-cover.webp": "Reusable Component Library",
            "02-button-components.webp": "Button Components",
            "03-input-components.webp": "Input Components",
            "04-theme-components.webp": "Light dan Dark Theme",
        },
        fallbackImage: "3.webp",
        title: "Reusable Component Library",
        category: "UI Engineering",
        description:
            "Koleksi komponen antarmuka custom dengan props fleksibel dan dukungan tema.",
        overview:
            "Eksplorasi pengembangan library komponen React untuk menjaga konsistensi desain dan mengurangi pengulangan kode.",
        contributors: [
            { name: "Riza Pahlevi", role: "Component Developer" },
        ],
        stack: ["React", "JavaScript", "JSX", "Tailwind CSS"],
        deployment: {
            status: "Belum dikonfirmasi",
            url: "",
        },
        features: [
            "Reusable UI components",
            "Customizable props",
            "Light dan dark theme",
        ],
    },
];

/*
 * Turns a filename like "02-monitoring-overview.webp" into
 * the visible label "Monitoring Overview".
 */
function makeImageLabel(path, fallbackTitle) {
    const filename = path.split("/").pop() ?? "";
    const withoutExtension = filename.replace(/\.[^.]+$/, "");
    const cleaned = withoutExtension
        .replace(/^\d+[-_\s]*/, "")
        .replace(/[-_]+/g, " ")
        .trim();

    if (!cleaned) return fallbackTitle;

    return cleaned.replace(/\b\w/g, (character) => character.toUpperCase());
}

/*
 * Collects screenshots from one project's folder.
 * If the folder is not created yet, the existing root-level cover image
 * remains as a fallback so the current page keeps working during migration.
 */
function getProjectGallery(project) {
    const folderPrefix = `/resources/images/projects/${project.galleryFolder}/`;

    const folderEntries = Object.entries(projectImageFiles)
        .filter(([path]) => path.startsWith(folderPrefix))
        .sort(([a], [b]) =>
            a.localeCompare(b, undefined, {
                numeric: true,
                sensitivity: "base",
            })
        );

    const gallery = folderEntries.map(([path, src]) => {
        const filename = path.split("/").pop() ?? "";
        // Pakai label manual bila ada; kalau belum ada, buat dari nama file.
        const label =
            project.galleryLabels?.[filename] ?? makeImageLabel(path, "Screenshot");

        return {
            src,
            alt: `${project.title} — ${label}`,
            label,
        };
    });

    if (gallery.length > 0) return gallery;

    const fallbackPath = `/resources/images/projects/${project.fallbackImage}`;
    const fallbackSrc = projectImageFiles[fallbackPath];

    if (!fallbackSrc) {
        console.warn(
            `[Projects] No images found for "${project.title}". ` +
                `Add images to resources/images/projects/${project.galleryFolder}/`
        );
        return [];
    }

    return [
        {
            src: fallbackSrc,
            alt: `${project.title} — Cover`,
            label: "Cover",
        },
    ];
}

const PROJECTS = PROJECTS_DATA.map((project) => {
    const gallery = getProjectGallery(project);

    return {
        ...project,
        gallery,
        // The first gallery image is also used by InfiniteMenu.
        image: gallery[0]?.src ?? "",
    };
});

function usePortfolioTheme() {
    const [theme, setTheme] = useState("light");

    useEffect(() => {
        const root = document.documentElement;

        const updateTheme = () => {
            setTheme(root.classList.contains("dark") ? "dark" : "light");
        };

        updateTheme();

        const observer = new MutationObserver(updateTheme);
        observer.observe(root, {
            attributes: true,
            attributeFilter: ["class"],
        });

        return () => observer.disconnect();
    }, []);

    return theme;
}

function Projects() {
    const theme = usePortfolioTheme();
    const [activeProjectId, setActiveProjectId] = useState(PROJECTS[0].id);
    const [menuStartIndex, setMenuStartIndex] = useState(0);
    const [menuInstanceKey, setMenuInstanceKey] = useState(0);

    const activeIndex = Math.max(
        0,
        PROJECTS.findIndex((project) => project.id === activeProjectId)
    );
    const activeProject = PROJECTS[activeIndex] ?? PROJECTS[0];

    const handleProjectChange = (item) => {
        const project = PROJECTS.find((entry) => entry.id === item?.id);
        if (project) setActiveProjectId(project.id);
    };

    const moveProject = (direction) => {
        const nextIndex =
            (activeIndex + direction + PROJECTS.length) % PROJECTS.length;

        setActiveProjectId(PROJECTS[nextIndex].id);
        setMenuStartIndex(nextIndex);
        setMenuInstanceKey((current) => current + 1);
    };

    const menuItems = useMemo(() => {
        const orderedProjects = [
            ...PROJECTS.slice(menuStartIndex),
            ...PROJECTS.slice(0, menuStartIndex),
        ];

        return orderedProjects.map((project) => ({
            image: project.image,
            link: "",
            title: project.title,
            description: project.description,
            id: project.id,
        }));
    }, [menuStartIndex]);

    return (
        <Section
            id="projects"
            spacing={64}
            container
            containerSize={1280}
            containerPadding={28}
            variant="transparent"
            className="!bg-transparent text-neutral-950 transition-colors duration-300 dark:text-neutral-100"
            contentClassName="!gap-6 sm:!gap-8"
        >
            {/* CENTERED PAGE HEADING */}
            <div className="mx-auto max-w-3xl text-center">
                <Typography
                    variant="h1"
                    as="h1"
                    weight="semibold"
                    className="!text-4xl !leading-tight !tracking-[-0.045em] sm:!text-6xl"
                >
                    Projects
                    <span className="text-lime-600 dark:text-lime-300">.</span>
                </Typography>

                <Typography
                    variant="lead"
                    className="mt-4 !text-base !leading-7 !text-neutral-800 dark:!text-neutral-400 sm:!text-lg"
                >
                    Explore my work and select a project to see its details.
                </Typography>
            </div>

            {/* LARGE INFINITE MENU */}
            <div
                className={[
                    "relative w-full overflow-hidden rounded-[1.75rem] border",
                    "border-neutral-200/80 bg-neutral-100/60",
                    "dark:border-white/10 dark:bg-[#0E0D11]",
                ].join(" ")}
                style={{
                    height: "clamp(440px, 68vh, 680px)",
                    minHeight: "440px",
                }}
            >
                <InfiniteMenu
                    key={menuInstanceKey}
                    items={menuItems}
                    count={12}
                    tileSize={0.7}
                    roundness={0.92}
                    zoom={0.8}
                    pullBack={0.8}
                    stretch={1}
                    inertia={0.6}
                    autoplay={0}
                    grayscale={false}
                    dim={0.5}
                    intro
                    showInfo
                    theme={theme}
                    accentColor="#A3E635"
                    onActiveChange={handleProjectChange}
                    onItemClick={handleProjectChange}
                    renderInfo={(item, _index, moving) => (
                        <div
                            className="infinite-menu__info"
                            data-moving={moving}
                            data-layout="side"
                        >
                            {item.title && (
                                <h2 className="infinite-menu__title">
                                    {item.title}
                                </h2>
                            )}
                            {item.description && (
                                <p className="infinite-menu__description">
                                    {item.description}
                                </p>
                            )}
                        </div>
                    )}
                    className="h-full w-full"
                    style={{ width: "100%", height: "100%" }}
                />
            </div>

            {/* PROJECT DETAIL HEADING + PREVIOUS/NEXT */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <Typography
                    variant="h2"
                    as="h2"
                    weight="semibold"
                    className="!text-2xl !tracking-tight sm:!text-3xl"
                >
                    Project Details
                </Typography>

                <div className="flex shrink-0 items-center gap-2">
                    <span className="mr-2 text-xs tabular-nums text-neutral-800 dark:text-neutral-400">
                        {String(activeIndex + 1).padStart(2, "0")} /{" "}
                        {String(PROJECTS.length).padStart(2, "0")}
                    </span>

                    <Button
                        type="button"
                        variant="outlined"
                        color="default"
                        size="md"
                        shape="default"
                        width="fit"
                        onClick={() => moveProject(-1)}
                        aria-label="Project sebelumnya"
                        title="Project sebelumnya"
                        className={[
                            "!grid !size-10 !min-w-10 !place-items-center",
                            "!rounded-full !border !p-0 !shadow-none",
                            "!border-neutral-200 !bg-white !text-neutral-700",
                            "hover:!border-lime-400 hover:!bg-lime-50",
                            "dark:!border-white/10 dark:!bg-white/[0.04]",
                            "dark:!text-neutral-200 dark:hover:!bg-white/[0.08]",
                        ].join(" ")}
                    >
                        <Icon name="chevronLeft" size={18} />
                    </Button>

                    <Button
                        type="button"
                        variant="outlined"
                        color="default"
                        size="md"
                        shape="default"
                        width="fit"
                        onClick={() => moveProject(1)}
                        aria-label="Project berikutnya"
                        title="Project berikutnya"
                        className={[
                            "!grid !size-10 !min-w-10 !place-items-center",
                            "!rounded-full !border !p-0 !shadow-none",
                            "!border-neutral-200 !bg-white !text-neutral-700",
                            "hover:!border-lime-400 hover:!bg-lime-50",
                            "dark:!border-white/10 dark:!bg-white/[0.04]",
                            "dark:!text-neutral-200 dark:hover:!bg-white/[0.08]",
                        ].join(" ")}
                    >
                        <Icon name="chevronRight" size={18} />
                    </Button>
                </div>
            </div>

            <ProjectDetail project={activeProject} />
        </Section>
    );
}

Projects.layout = (page) => <PortfolioLayout>{page}</PortfolioLayout>;

export default Projects;
