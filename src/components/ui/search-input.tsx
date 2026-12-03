import * as React from "react";
import { SearchIcon, XIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type SearchInputProps = Omit<React.ComponentProps<"input">, "type"> & {
  containerClassName?: string;
  onClear?: () => void;
};

export const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  ({ className, containerClassName, value, onChange, onClear, disabled, ...props }, ref) => {
    const hasValue = typeof value === "string" ? value.length > 0 : Boolean(value);

    return (
      <div
        className={cn(
          "flex group items-center gap-2.5 w-full h-10 px-3.5 rounded-lg",
          "bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 transition-all overflow-hidden",
          "focus-within:border-gray-300 dark:focus-within:border-slate-500 focus-within:ring-2 focus-within:ring-gray-200/70 dark:focus-within:ring-slate-700/60",
          disabled && "opacity-60 pointer-events-none bg-gray-50 dark:bg-slate-800",
          containerClassName,
        )}
      >
        <SearchIcon className="size-4 text-gray-400 dark:text-slate-400 shrink-0" aria-hidden="true" />
        <input
          ref={ref}
          type="search"
          value={value}
          onChange={onChange}
          disabled={disabled}
          className={cn(
            "w-full h-full bg-transparent text-sm text-gray-800 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 outline-none border-0",
            className,
          )}
          {...props}
        />
        {hasValue && onClear ? (
          <button
            type="button"
            onClick={onClear}
            aria-label="Hapus pencarian"
            className="text-gray-400 hover:text-gray-700 cursor-pointer shrink-0 p-0.5 rounded"
          >
            <XIcon className="size-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </div>
    );
  },
);
SearchInput.displayName = "SearchInput";
