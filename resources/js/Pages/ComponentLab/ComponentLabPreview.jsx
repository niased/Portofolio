import Icon from "@/components/gabungan/dasar/Icon";

import DasarPreview from "./previews/dasar";
import InputsPreview from "./previews/inputs";
import FeedbackPreview from "./previews/feedback";
import DataPreview from "./previews/data-visualisasi";
import LayoutPreview from "./previews/layout-navigasi";

export default function ComponentPreview({
    name,
    category,
    settings,
    previewSearch,
    setPreviewSearch,
    updateSetting,
}) {
    const previewProps = {
        name,
        settings,
        previewSearch,
        setPreviewSearch,
        updateSetting,
    };

    switch (category) {
        case "Dasar":
            return <DasarPreview {...previewProps} />;
        case "Inputs":
            return <InputsPreview {...previewProps} />;
        case "Feedback":
            return <FeedbackPreview {...previewProps} />;
        case "Data & Visualisasi":
            return <DataPreview {...previewProps} />;
        case "Layout & Navigasi":
            return <LayoutPreview {...previewProps} />;
        default:
            return (
                <div className="w-full max-w-sm rounded-xl border border-neutral-200 bg-white p-6 text-center dark:border-white/10 dark:bg-neutral-900">
                    <div className="mx-auto grid size-11 place-items-center rounded-xl bg-neutral-100 dark:bg-white/[0.06]">
                        <Icon name="layers" size={22} className="text-neutral-900 dark:text-neutral-100" />
                    </div>
                    <h3 className="mt-4 text-sm font-semibold text-neutral-900 dark:text-neutral-100">{name}</h3>
                    <p className="mt-2 text-xs leading-5 text-neutral-500 dark:text-neutral-400">
                        Preview untuk komponen ini belum tersedia.
                    </p>
                </div>
            );
    }
}
