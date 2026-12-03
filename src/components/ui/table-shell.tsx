import { useMemo, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function useTableSort<T, A extends Record<string, (item: T) => string | number>>(
  items: T[],
  defaultCol: keyof A & string,
  accessors: A,
  defaultDir: "asc" | "desc" = "asc",
) {
  type K = keyof A & string;
  const [sortCol, setSortCol] = useState<K>(defaultCol);
  const [sortDir, setSortDir] = useState<"asc" | "desc">(defaultDir);

  const toggleSort = (col: K) => {
    if (sortCol === col) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortCol(col);
      setSortDir("asc");
    }
  };

  const sortedItems = useMemo(() => {
    const getVal = accessors[sortCol]!;
    return [...items].sort((a, b) => {
      const av = getVal(a);
      const bv = getVal(b);
      const cmp =
        typeof av === "number" && typeof bv === "number"
          ? av - bv
          : String(av).localeCompare(String(bv), "id");
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [accessors, items, sortCol, sortDir]);

  const headProps = (col: K) => ({
    sortable: true as const,
    sorted: sortCol === col ? sortDir : (false as const),
    onSort: () => toggleSort(col),
  });

  return { sortCol, sortDir, toggleSort, sortedItems, headProps };
}

export function useTablePagination<T>(items: T[], defaultRowsPerPage = 10) {
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(defaultRowsPerPage);

  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / rowsPerPage));
  const safePage = Math.min(page, totalPages);

  const pagedItems = useMemo(() => {
    const start = (safePage - 1) * rowsPerPage;
    return items.slice(start, start + rowsPerPage);
  }, [items, rowsPerPage, safePage]);

  const handleRowsPerPageChange = (value: number) => {
    setRowsPerPage(value);
    setPage(1);
  };

  return {
    page: safePage,
    setPage,
    rowsPerPage,
    setRowsPerPage: handleRowsPerPageChange,
    totalItems,
    totalPages,
    pagedItems,
  };
}

export function TableCard({
  toolbar,
  children,
  page = 1,
  totalPages = 1,
  totalItems,
  rowsPerPage = 10,
  onPageChange,
  onRowsPerPageChange,
  rowsPerPageOptions = [5, 10, 20, 50],
}: {
  toolbar?: ReactNode;
  children: ReactNode;
  page?: number;
  totalPages?: number;
  totalItems: number;
  rowsPerPage?: number;
  onPageChange?: (page: number) => void;
  onRowsPerPageChange?: (rows: number) => void;
  rowsPerPageOptions?: number[];
}) {
  const startItem = totalItems === 0 ? 0 : (page - 1) * rowsPerPage + 1;
  const endItem = Math.min(totalItems, page * rowsPerPage);

  const pageNumbers = useMemo(() => {
    const pages: number[] = [];
    const maxButtons = 5;
    let start = Math.max(1, page - 2);
    const end = Math.min(totalPages, start + maxButtons - 1);
    start = Math.max(1, end - maxButtons + 1);
    for (let i = start; i <= end; i += 1) {
      pages.push(i);
    }
    return pages;
  }, [page, totalPages]);

  return (
    <div className="w-full rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs overflow-hidden">
      {toolbar ? (
        <div className="p-4 border-b border-gray-100 dark:border-slate-800 flex flex-wrap items-center gap-3 bg-white dark:bg-[#111827]">
          {toolbar}
        </div>
      ) : null}

      {children}

      <div className="px-4 py-3 border-t border-gray-100 dark:border-slate-800 bg-white dark:bg-[#111827] flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500 dark:text-slate-400">
        <div className="flex items-center gap-2.5">
          <span>Rows per page</span>
          {onRowsPerPageChange ? (
            <Select value={String(rowsPerPage)} onValueChange={(v) => onRowsPerPageChange(Number(v))}>
              <SelectTrigger className="h-8 w-[68px] text-xs bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-700" aria-label="Rows per page">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {rowsPerPageOptions.map((opt) => (
                  <SelectItem key={opt} value={String(opt)}>
                    {opt}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <span className="font-medium text-gray-700">{rowsPerPage}</span>
          )}
          <span className="ml-1 tabular-nums">
            {startItem}–{endItem} of {totalItems}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange?.(1)}
            aria-label="First page"
            className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
          >
            <ChevronsLeft className="size-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange?.(page - 1)}
            aria-label="Previous page"
            className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
          >
            <ChevronLeft className="size-3.5" aria-hidden="true" />
          </button>

          {pageNumbers.map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => onPageChange?.(num)}
              aria-current={num === page ? "page" : undefined}
              className={`w-8 h-8 inline-flex items-center justify-center rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                num === page
                  ? "bg-[#1F5AA6] text-white shadow-xs"
                  : "border border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              {num}
            </button>
          ))}

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange?.(page + 1)}
            aria-label="Next page"
            className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
          >
            <ChevronRight className="size-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange?.(totalPages)}
            aria-label="Last page"
            className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
          >
            <ChevronsRight className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
