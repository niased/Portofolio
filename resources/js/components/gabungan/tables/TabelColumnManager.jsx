import React, { useMemo, useState } from 'react';
import Icon from '@/components/gabungan/dasar/Icon';
import Typography from '@/components/gabungan/dasar/Typography';
import Button from '@/components/gabungan/dasar/Button';
import HybridDropdown from '@/components/gabungan/inputs/HybridDropdown';
import { getColumnId } from './TabelLogic';

export default function TabelColumnManager({
    columns = [],
    columnVisibility = {},
    onToggleColumn,
    columnOrder = [],
    onReorderColumn,
    onReset,
    className = '',
}) {
    const [draggedId, setDraggedId] = useState(null);

    const orderMap = useMemo(
        () => new Map(columnOrder.map((id, index) => [String(id), index])),
        [columnOrder],
    );

    const orderedColumns = useMemo(
        () => [...columns].sort((a, b) => (
            (orderMap.get(getColumnId(a)) ?? Number.MAX_SAFE_INTEGER)
            - (orderMap.get(getColumnId(b)) ?? Number.MAX_SAFE_INTEGER)
        )),
        [columns, orderMap],
    );

    const moveColumn = (targetId) => {
        if (draggedId == null || targetId == null || String(draggedId) === String(targetId)) return;
        onReorderColumn?.(draggedId, targetId);
        setDraggedId(null);
    };

    const toggleColumn = (id, visible) => {
        onToggleColumn?.(id, visible);
    };

    return (
        <div className={`relative inline-flex ${className}`}>
            <HybridDropdown
                mode="menu"
                value=""
                options={[]}
                placeholder="Kolom"
                triggerLabel={
                    <span className="inline-flex items-center gap-2">
                        <Icon name="code" iconLibrary="phosphor" size={16} color="auto" />
                        <Typography variant="caption" weight="medium" color="default" className="!text-sm">Kolom</Typography>
                    </span>
                }
                triggerIcon
                variant="default"
                size={36}
                radius={9}
                menuWidth={288}
                showTriangle={false}
                menuClassName="!overflow-visible !border-0 !bg-transparent !p-0 !shadow-none"
                triggerClassName={[
                    '!h-9 !min-h-9 !gap-2 !px-3 !border-[var(--border)] !bg-[var(--background)] !text-[var(--foreground)] shadow-sm',
                    'hover:!border-[var(--border)] hover:!bg-[var(--muted)]',
                ].join(' ')}
                menuContent={({ close }) => (
                    <div
                        role="dialog"
                        aria-label="Pengaturan kolom"
                        className="w-72 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--background)] p-2 text-[var(--foreground)] shadow-xl"
                    >
                        <div className="flex items-center justify-between border-b border-[var(--border)] px-2 pb-2">
                            <Typography variant="caption" weight="semibold" color="default">
                                Atur kolom
                            </Typography>

                            {onReset && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    color="default"
                                    width="auto"
                                    size={28}
                                    shape="default"
                                    radius={6}
                                    onClick={onReset}
                                    className="!h-7 !min-h-7 !gap-1 !px-2 !text-[var(--muted-foreground)] hover:!bg-[var(--muted)] hover:!text-[var(--foreground)]"
                                >
                                    <Icon name="ph:arrow-counter-clockwise" iconLibrary="phosphor" size={13} color="currentColor" />
                                    <Typography variant="caption" color="muted">Reset</Typography>
                                </Button>
                            )}
                        </div>

                        <div className="max-h-72 overflow-y-auto py-1">
                            {orderedColumns.map((column) => {
                                const id = getColumnId(column);
                                if (id == null) return null;

                                const key = String(id);
                                const visible = columnVisibility[key] !== false && column.hidden !== true;
                                const locked = column.hideable === false || column.hidden === true;

                                return (
                                    <div
                                        key={key}
                                        draggable={!locked}
                                        onDragStart={(event) => {
                                            setDraggedId(key);
                                            event.dataTransfer.effectAllowed = 'move';
                                            event.dataTransfer.setData('text/plain', key);
                                        }}
                                        onDragEnd={() => setDraggedId(null)}
                                        onDragOver={(event) => event.preventDefault()}
                                        onDrop={(event) => {
                                            event.preventDefault();
                                            const sourceId = event.dataTransfer.getData('text/plain') || draggedId;
                                            if (sourceId && sourceId !== key) onReorderColumn?.(sourceId, key);
                                            setDraggedId(null);
                                        }}
                                        className={[
                                            'group flex items-center gap-2 rounded-md px-2 py-2 transition-colors',
                                            'hover:bg-[var(--muted)]',
                                            draggedId === key ? 'opacity-40' : '',
                                            locked ? 'cursor-default' : 'cursor-grab active:cursor-grabbing',
                                        ].join(' ')}
                                    >
                                        <Icon
                                            name="ph:dots-six-vertical"
                                            iconLibrary="phosphor"
                                            size={15}
                                            className="shrink-0 text-[var(--muted-foreground)]"
                                        />

                                        <button
                                            type="button"
                                            disabled={locked}
                                            onClick={() => toggleColumn(key, !visible)}
                                            className="flex min-w-0 flex-1 items-center gap-2 text-left disabled:cursor-not-allowed disabled:opacity-60"
                                            aria-pressed={visible}
                                        >
                                            <span
                                                className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-md border transition-colors"
                                                style={{
                                                    borderColor: visible ? 'var(--primary)' : 'var(--border)',
                                                    backgroundColor: visible ? 'var(--primary)' : 'var(--background)',
                                                    color: visible ? 'var(--primary-foreground)' : 'transparent',
                                                }}
                                            >
                                                {visible && <Icon name="ph:check" iconLibrary="phosphor" size={12} color="currentColor" />}
                                            </span>

                                            <Typography
                                                variant="caption"
                                                color={locked ? 'muted' : 'default'}
                                                className="min-w-0 truncate !text-sm"
                                            >
                                                {column.label ?? key}
                                            </Typography>
                                        </button>

                                        {locked && (
                                            <Icon
                                                name="ph:lock"
                                                iconLibrary="phosphor"
                                                size={12}
                                                className="shrink-0 text-[var(--muted-foreground)]"
                                            />
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        <Typography
                            variant="caption"
                            color="muted"
                            className="px-2 pb-1 pt-0.5"
                        >
                            Seret baris untuk mengubah urutan kolom.
                        </Typography>
                    </div>
                )}
            />
        </div>
    );
}
