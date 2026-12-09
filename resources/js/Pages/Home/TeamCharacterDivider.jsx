import { useState } from "react";
import { Link } from "@inertiajs/react";
import Typography from "@/components/gabungan/dasar/Typography";

function isExternalUrl(url) {
    return typeof url === "string" && /^(https?:\/\/|mailto:|tel:)/i.test(url);
}

/**
 * Placeholder karakter (titik/dot) untuk setiap anggota tim.
 * Nanti tinggal diganti <img src="..." /> (GIF / 3D / stickman) atau model 3D/SVG per anggota.
 */
function MemberDotCharacter({ member, isActive }) {
    const accent = member.accent || "#FFF000";

    return (
        <span
            className={[
                "relative flex h-6 items-end justify-center px-1.5 transition-all duration-200",
                "group-hover:-translate-y-1 group-focus-visible:-translate-y-1",
            ].join(" ")}
        >
            <span
                aria-hidden="true"
                className={[
                    "block rounded-full transition-all duration-200",
                    isActive
                        ? "size-4 scale-110 ring-4 ring-white/25"
                        : "size-3.5 group-hover:size-4 group-hover:scale-110",
                ].join(" ")}
                style={{
                    backgroundColor: accent,
                    boxShadow: isActive ? "0 0 0 2px #0a0a0a" : undefined,
                }}
            />
        </span>
    );
}

export default function TeamCharacterDivider({
    members = [],
    label = "Hover titik karakter anggota untuk melihat role & klik menuju portofolio",
}) {
    const [activeId, setActiveId] = useState(null);

    if (!members.length) return null;

    return (
        <div className="pointer-events-auto relative mx-auto w-full max-w-5xl px-4">
            <div className="relative z-20 flex flex-col items-center">
                {/* Deretan titik karakter menempel/ngintip di atas pinggiran garis container */}
                <div className="flex flex-wrap items-end justify-center gap-4 px-3 sm:gap-6">
                    {members.map((member) => {
                        const isActive = activeId === member.id;
                        const external = isExternalUrl(member.portfolioUrl);
                        const accent = member.accent || "#FFF000";

                        const triggerBody = (
                            <>
                                {/* Tooltip Nama & Job saat hover / focus */}
                                <div
                                    role="tooltip"
                                    className={[
                                        "pointer-events-none absolute bottom-full left-1/2 z-30 mb-3 w-max max-w-[210px] -translate-x-1/2",
                                        "rounded-xl border border-neutral-800 bg-neutral-950 px-3.5 py-2 text-left text-white shadow-xl",
                                        "transition-all duration-200 ease-out",
                                        isActive
                                            ? "translate-y-0 scale-100 opacity-100"
                                            : "translate-y-1 scale-95 opacity-0 group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:scale-100 group-focus-visible:opacity-100",
                                    ].join(" ")}
                                >
                                    <div className="flex items-center gap-2">
                                        <span
                                            className="size-2 shrink-0 rounded-full"
                                            style={{ backgroundColor: accent }}
                                        />
                                        <Typography
                                            variant="small"
                                            weight="bold"
                                            color="#FFFFFF"
                                            className="!text-xs !leading-tight"
                                        >
                                            {member.name}
                                        </Typography>
                                    </div>
                                    <Typography
                                        variant="caption"
                                        color="#D4D4D4"
                                        className="mt-1 block !text-[11px] !leading-tight"
                                    >
                                        {member.role}
                                    </Typography>
                                    <span className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-medium text-lime-300">
                                        Lihat portofolio →
                                    </span>

                                    <span
                                        aria-hidden="true"
                                        className="absolute left-1/2 top-full -translate-x-1/2 border-4 border-transparent border-t-neutral-950"
                                    />
                                </div>

                                <MemberDotCharacter member={member} isActive={isActive} />
                            </>
                        );

                        const sharedClass =
                            "group relative inline-flex flex-col items-center focus:outline-none";

                        return external ? (
                            <a
                                key={member.id}
                                href={member.portfolioUrl}
                                target="_blank"
                                rel="noreferrer"
                                aria-label={`${member.name} — ${member.role}`}
                                onMouseEnter={() => setActiveId(member.id)}
                                onMouseLeave={() => setActiveId(null)}
                                onFocus={() => setActiveId(member.id)}
                                onBlur={() => setActiveId(null)}
                                className={sharedClass}
                            >
                                {triggerBody}
                            </a>
                        ) : (
                            <Link
                                key={member.id}
                                href={member.portfolioUrl}
                                aria-label={`${member.name} — ${member.role}`}
                                onMouseEnter={() => setActiveId(member.id)}
                                onMouseLeave={() => setActiveId(null)}
                                onFocus={() => setActiveId(member.id)}
                                onBlur={() => setActiveId(null)}
                                className={sharedClass}
                            >
                                {triggerBody}
                            </Link>
                        );
                    })}
                </div>

                {/* Garis pembatas tepat di bawah titik karakter */}
                <div
                    aria-hidden="true"
                    className="h-px w-full bg-gradient-to-r from-transparent via-neutral-950/35 to-transparent dark:via-white/25"
                />

                {label && (
                    <Typography
                        variant="caption"
                        color="#000000"
                        className="mt-2 !text-[11px] uppercase tracking-widest opacity-75"
                    >
                        {label}
                    </Typography>
                )}
            </div>
        </div>
    );
}
