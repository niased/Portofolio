import { useEffect, useState } from "react";
import FormModal from "@/components/gabungan/modals/FormModal";
import Icon from "@/components/gabungan/dasar/Icon";
import Badge from "@/components/gabungan/dasar/Badge";
import Input from "@/components/gabungan/inputs/Input";
import Checkbox from "@/components/gabungan/inputs/Checkbox";

export default function ComponentLabSaveModal({
    open,
    onClose,
    onSave,
    selectedComponent,
    category,
    modifiedPropsCount = 0,
    jsxCode = "",
    editingPreset = null,
    isDefaultPreset = false,
}) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [setAsDefault, setSetAsDefault] = useState(true);

    useEffect(() => {
        if (!open) return;
        if (editingPreset) {
            setName(editingPreset.name || `${selectedComponent} Preset`);
            setDescription(editingPreset.description || "");
            setSetAsDefault(Boolean(isDefaultPreset));
        } else {
            setName(`${selectedComponent} Preset`);
            setDescription("");
            setSetAsDefault(true);
        }
    }, [open, editingPreset, selectedComponent, isDefaultPreset]);

    const handleFormSubmit = () => {
        onSave?.({
            id: editingPreset?.id || null,
            componentName: selectedComponent,
            category,
            name: name.trim() || `${selectedComponent} Preset`,
            description: description.trim(),
            setAsDefault,
        });
        onClose?.();
    };

    const handleCheckboxChange = (eventOrBool) => {
        if (typeof eventOrBool === "boolean") {
            setSetAsDefault(eventOrBool);
        } else if (eventOrBool && typeof eventOrBool === "object" && "target" in eventOrBool) {
            setSetAsDefault(Boolean(eventOrBool.target.checked));
        } else {
            setSetAsDefault((prev) => !prev);
        }
    };

    const headerTitle = (
        <span className="flex flex-wrap items-center gap-2">
            <span>{editingPreset ? `Edit Preset · ${selectedComponent}` : `Simpan Preset · ${selectedComponent}`}</span>
            <Badge
                label={`${modifiedPropsCount} prop diubah`}
                size="xs"
                variant="soft"
                color="blue"
            />
        </span>
    );

    return (
        <FormModal
            isOpen={open}
            onClose={onClose}
            onSubmit={handleFormSubmit}
            size={480}
            variant="auto"
            color="auto"
            radius={16}
            density="comfortable"
            showCloseButton
            submitLabel={editingPreset ? "Simpan Perubahan" : "Simpan Preset"}
            cancelLabel="Batal"
            title={headerTitle}
            description={category}
            bodyClassName="space-y-4"
        >
            <Input
                label="Nama Preset"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={`Contoh: ${selectedComponent} Primary`}
                size="sm"
                radius={10}
                autoFocus
            />

            <Input
                label="Catatan Singkat (Opsional)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Contoh: Default utama atau halaman Dashboard"
                size="sm"
                radius={10}
            />

            <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 px-3.5 py-2.5 dark:border-white/10 dark:bg-white/[0.03]">
                <Checkbox
                    checked={setAsDefault}
                    onChange={handleCheckboxChange}
                    label={`Jadikan preset default untuk ${selectedComponent} di Showcase`}
                    size="sm"
                />
            </div>

            <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                    <Icon name="code" size={13} />
                    <span>Cuplikan JSX</span>
                </div>
                <pre className="max-h-36 overflow-auto rounded-xl border border-neutral-200 bg-neutral-950 p-3 font-mono text-xs leading-relaxed text-neutral-200 dark:border-white/10">
                    <code>{jsxCode}</code>
                </pre>
            </div>
        </FormModal>
    );
}
