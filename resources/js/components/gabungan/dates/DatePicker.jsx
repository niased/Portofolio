import React from 'react';
import { DatePickerInput } from '@mantine/dates';
import { CalendarDays, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import 'dayjs/locale/id';

const DEFAULT_INPUT_CLASS =
    'h-8 rounded-lg border-slate-200 bg-white text-xs font-medium text-slate-900 transition-colors ' +
    'placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 ' +
    'dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500';

export default function DatePicker({
    value = '',
    onChange,
    placeholder = 'Pilih tanggal...',
    disabled = false,
    className = '',
    inputClassName = '',
    min,
    max,
    allowClear = true,
    locale = 'id',
    size = 'xs',
    radius = 'md',
    ...props
}) {
    return (
        <DatePickerInput
            {...props}
            type="default"
            value={value || null}
            onChange={(nextValue) => onChange?.(nextValue || '')}
            placeholder={placeholder}
            disabled={disabled}
            minDate={min || undefined}
            maxDate={max || undefined}
            clearable={allowClear}
            locale={locale}
            size={size}
            radius={radius}
            leftSection={<CalendarDays size={14} aria-hidden="true" />}
            leftSectionPointerEvents="none"
            className={cn('w-full', className)}
            classNames={{
                ...(props.classNames || {}),
                input: cn(DEFAULT_INPUT_CLASS, inputClassName, props.classNames?.input),
                root: cn('w-full', props.classNames?.root),
            }}
            aria-label={props['aria-label'] ?? placeholder}
        />
    );
}
