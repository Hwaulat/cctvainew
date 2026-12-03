import { useState } from "react";
import {
  endOfMonth,
  endOfWeek,
  endOfYear,
  format,
  startOfDay,
  startOfMonth,
  startOfWeek,
  startOfYear,
  subDays,
  subMonths,
  subWeeks,
  subYears,
} from "date-fns";
import { Calendar as CalendarIcon, X } from "lucide-react";
import type { DateRange } from "react-day-picker";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface DateRangePickerProps {
  value?: DateRange | undefined;
  onChange?: (range: DateRange | undefined) => void;
  placeholder?: string;
  className?: string;
}

const presets: { label: string; getRange: () => DateRange | undefined }[] = [
  {
    label: "Today",
    getRange: () => {
      const today = startOfDay(new Date());
      return { from: today, to: today };
    },
  },
  {
    label: "Yesterday",
    getRange: () => {
      const y = startOfDay(subDays(new Date(), 1));
      return { from: y, to: y };
    },
  },
  {
    label: "This week",
    getRange: () => ({
      from: startOfWeek(new Date(), { weekStartsOn: 0 }),
      to: endOfWeek(new Date(), { weekStartsOn: 0 }),
    }),
  },
  {
    label: "Last week",
    getRange: () => {
      const last = subWeeks(new Date(), 1);
      return {
        from: startOfWeek(last, { weekStartsOn: 0 }),
        to: endOfWeek(last, { weekStartsOn: 0 }),
      };
    },
  },
  {
    label: "This month",
    getRange: () => ({
      from: startOfMonth(new Date()),
      to: endOfMonth(new Date()),
    }),
  },
  {
    label: "Last month",
    getRange: () => {
      const last = subMonths(new Date(), 1);
      return { from: startOfMonth(last), to: endOfMonth(last) };
    },
  },
  {
    label: "This year",
    getRange: () => ({
      from: startOfYear(new Date()),
      to: endOfYear(new Date()),
    }),
  },
  {
    label: "Last year",
    getRange: () => {
      const last = subYears(new Date(), 1);
      return { from: startOfYear(last), to: endOfYear(last) };
    },
  },
  {
    label: "All time",
    getRange: () => undefined,
  },
];

export function DateRangePicker({
  value,
  onChange,
  placeholder = "dd/mm/yyyy - dd/mm/yyyy",
  className,
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DateRange | undefined>(value);
  const [activePreset, setActivePreset] = useState<string | null>(null);

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      setDraft(value);
    }
    setOpen(nextOpen);
  };

  const displayLabel =
    value?.from && value?.to
      ? `${format(value.from, "dd/MM/yyyy")} - ${format(value.to, "dd/MM/yyyy")}`
      : value?.from
        ? `${format(value.from, "dd/MM/yyyy")} - dd/mm/yyyy`
        : placeholder;

  const fromBox = draft?.from ? format(draft.from, "dd / MM / yyyy") : "DD / MM / YYYY";
  const toBox = draft?.to ? format(draft.to, "dd / MM / yyyy") : "DD / MM / YYYY";

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "inline-flex h-10 items-center justify-between gap-2.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm transition-all cursor-pointer",
            "hover:border-gray-300 dark:hover:border-slate-600 focus:outline-hidden focus:ring-2 focus:ring-gray-200/70 dark:focus:ring-slate-700/60",
            value?.from ? "text-gray-800 dark:text-slate-100" : "text-gray-400 dark:text-slate-500",
            className,
          )}
        >
          <span className="inline-flex items-center gap-2">
            <CalendarIcon className="size-4 text-gray-400 dark:text-slate-400 shrink-0" aria-hidden="true" />
            <span className="tabular-nums whitespace-nowrap">{displayLabel}</span>
          </span>
          {value?.from ? (
            <span
              role="button"
              tabIndex={0}
              aria-label="Hapus rentang tanggal"
              onClick={(e) => {
                e.stopPropagation();
                onChange?.(undefined);
                setDraft(undefined);
                setActivePreset(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.stopPropagation();
                  onChange?.(undefined);
                  setDraft(undefined);
                  setActivePreset(null);
                }
              }}
              className="text-gray-400 hover:text-gray-700 dark:hover:text-slate-200 p-0.5 rounded"
            >
              <X className="size-3.5" aria-hidden="true" />
            </span>
          ) : null}
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        className="w-auto max-w-[95vw] p-0 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl overflow-hidden"
      >
        <div className="flex flex-col sm:flex-row">
          {/* Left Preset Sidebar */}
          <div className="w-full sm:w-36 border-b sm:border-b-0 sm:border-r border-gray-100 dark:border-slate-800 p-2 flex sm:flex-col flex-wrap gap-0.5 bg-white dark:bg-slate-900">
            {presets.map((preset) => {
              const isSelected = activePreset === preset.label;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setActivePreset(preset.label);
                    setDraft(preset.getRange());
                  }}
                  className={cn(
                    "text-left px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer",
                    isSelected
                      ? "bg-[#EFF4FB] dark:bg-blue-500/20 text-[#1F5AA6] dark:text-blue-400"
                      : "text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800",
                  )}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {/* Right Dual-Month Calendar + Footer */}
          <div className="flex flex-col">
            <Calendar
              mode="range"
              numberOfMonths={2}
              selected={draft}
              onSelect={(range) => {
                setActivePreset(null);
                setDraft(range);
              }}
              defaultMonth={draft?.from ?? subMonths(new Date(), 1)}
              className="p-3"
            />

            <div className="px-4 py-3 border-t border-gray-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900">
              <div className="flex items-center gap-2 text-xs">
                <span className="inline-flex h-8 min-w-[122px] items-center justify-center rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-gray-600 dark:text-slate-300 tabular-nums">
                  {fromBox}
                </span>
                <span className="text-gray-400 font-medium">To</span>
                <span className="inline-flex h-8 min-w-[122px] items-center justify-center rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-gray-600 dark:text-slate-300 tabular-nums">
                  {toBox}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="newPrimary"
                  size="sm"
                  onClick={() => {
                    onChange?.(draft);
                    setOpen(false);
                  }}
                >
                  Apply
                </Button>
              </div>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
