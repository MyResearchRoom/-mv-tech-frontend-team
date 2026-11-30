import { useEffect, useMemo, useState } from 'react';
import { X, Search } from 'lucide-react';

import Pagination from '@/components/common/Pagination';
import TableComponent from '@/components/common/tableComponent';
import { usePagination } from '@/hooks/usePagination';
import useDebounce from '@/hooks/useDebounceHook';
import { inventoryService } from '@/services/inventryService';
import { inventoryPickerColumns } from './inventoryPickerColumns';

const PAGE_SIZE = 10;

export default function FetchInventoryItemsModal({
  initialItems = [],
  onClose,
  onSave,
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm);

  const [inventoryItems, setInventoryItems] = useState([]);
  const [selectedItems, setSelectedItems] = useState(initialItems);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [totalRecords, setTotalRecords] = useState(0);

  const {
    currentPage,
    totalPages,
    goToPage,
    setTotalPages,
  } = usePagination();

  // Reset pagination when search changes.
  useEffect(() => {
    if (currentPage !== 1) {
      goToPage(1);
    }
  }, [debouncedSearchTerm, currentPage, goToPage]);

  // Fetch inventory items using backend pagination.
  useEffect(() => {
    let isCurrentRequest = true;

    const fetchInventoryItems = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await inventoryService.getAllInventoryItems({
          page: currentPage,
          limit: PAGE_SIZE,
          searchTerm: debouncedSearchTerm,
        });

        const payload = response.data;
        const pagination = payload?.pagination;

        if (payload?.success === false) {
          throw new Error(
            payload.message || 'Unable to load inventory items.'
          );
        }

        if (!Array.isArray(payload?.data)) {
          throw new Error(
            payload?.message ||
              'The inventory endpoint returned an invalid response.'
          );
        }

        if (
          !pagination ||
          !Number.isFinite(Number(pagination.totalPages)) ||
          !Number.isFinite(Number(pagination.currentPage)) ||
          !Number.isFinite(Number(pagination.totalRecords))
        ) {
          throw new Error(
            'The inventory endpoint returned invalid pagination data.'
          );
        }

        if (!isCurrentRequest) return;

        setInventoryItems(payload.data);
        setTotalRecords(Number(pagination.totalRecords));
        setTotalPages(Number(pagination.totalPages));

        if (Number(pagination.currentPage) !== currentPage) {
          goToPage(Number(pagination.currentPage));
        }
      } catch (requestError) {
        if (!isCurrentRequest) return;

        setInventoryItems([]);
        setTotalRecords(0);
        setTotalPages(0);

        setError(
          requestError.response?.data?.message ||
            requestError.message ||
            'Unable to load inventory items.'
        );
      } finally {
        if (isCurrentRequest) {
          setLoading(false);
        }
      }
    };

    fetchInventoryItems();

    return () => {
      isCurrentRequest = false;
    };
  }, [
    currentPage,
    debouncedSearchTerm,
    goToPage,
    setTotalPages,
  ]);

  // Keep selected items selected even when changing pages or searching.
  const selectedIds = useMemo(
    () =>
      new Set(
        selectedItems.map((item) =>
          String(item.id ?? item.itemCode)
        )
      ),
    [selectedItems]
  );

  const toggleItem = (item) => {
    const itemId = String(item.id ?? item.itemCode);

    setSelectedItems((currentItems) => {
      const alreadySelected = currentItems.some(
        (selectedItem) =>
          String(selectedItem.id ?? selectedItem.itemCode) === itemId
      );

      return alreadySelected
        ? currentItems.filter(
            (selectedItem) =>
              String(selectedItem.id ?? selectedItem.itemCode) !== itemId
          )
        : [...currentItems, item];
    });
  };

  const columns = useMemo(
    () => [
      {
        label: 'Select',
        width: '7%',
        render: (item) => {
          const itemId = String(item.id ?? item.itemCode);

          return (
            <input
              type="checkbox"
              aria-label={`Select ${
                item.name || item.itemCode || 'inventory item'
              }`}
              checked={selectedIds.has(itemId)}
              onChange={() => toggleItem(item)}
              className="h-4 w-4 cursor-pointer rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
          );
        },
      },
      ...inventoryPickerColumns,
    ],
    [selectedIds]
  );

  const firstItemNumber = totalRecords
    ? (currentPage - 1) * PAGE_SIZE + 1
    : 0;

  const lastItemNumber = Math.min(
    currentPage * PAGE_SIZE,
    totalRecords
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-2 sm:p-4"
      role="presentation"
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="fetch-inventory-title"
        className="flex max-h-[95dvh] w-full max-w-6xl flex-col overflow-hidden rounded-xl bg-white shadow-xl sm:max-h-[92vh] sm:rounded-2xl"
      >
        {/* Header */}
        <header className="flex items-start justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-5 sm:py-4">
          <div className="min-w-0">
            <h2
              id="fetch-inventory-title"
              className="text-base font-semibold text-slate-900 sm:text-lg"
            >
              Fetch Items From Inventory
            </h2>

            <p className="mt-1 text-xs leading-relaxed text-slate-500 sm:text-sm">
              Select inventory items to add to this prospect’s estimate.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close inventory picker"
            className="shrink-0 rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          >
            <X size={18} />
          </button>
        </header>

        {/* Content */}
        <div className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-5">
          {/* Search */}
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500 sm:text-sm">
              Search by item name, code, brand, category or HSN code.
            </p>

            <label className="relative block w-full sm:w-80 sm:shrink-0">
              <Search
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search inventory or HSN code..."
                aria-label="Search inventory items by name, code or HSN"
                className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
              />
            </label>
          </div>

          {error ? (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          ) : (
            <>
              {/* Responsive table wrapper */}
              <div className="w-full overflow-x-auto rounded-lg border border-slate-200">
                <div className="min-w-[850px]">
                  <TableComponent
                    columns={columns}
                    data={inventoryItems}
                    loading={loading}
                  />
                </div>
              </div>

              {!loading && inventoryItems.length === 0 && (
                <p className="py-6 text-center text-sm text-slate-500">
                  No inventory items found.
                </p>
              )}

              {/* Pagination */}
              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-500">
                  Showing {firstItemNumber}–{lastItemNumber} of{' '}
                  {totalRecords} items
                </p>

                {totalPages > 0 && (
                  <div className="w-full sm:w-auto">
                    <Pagination
                      currentPage={currentPage}
                      totalPages={totalPages}
                      goToPage={goToPage}
                    />
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <footer className="flex flex-col gap-3 border-t border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4">
          <p className="text-xs text-slate-500 sm:text-sm">
            {selectedItems.length} item
            {selectedItems.length === 1 ? '' : 's'} selected
          </p>

          <div className="flex w-full gap-2 sm:w-auto sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 sm:flex-none"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={() => onSave(selectedItems)}
              disabled={loading || Boolean(error)}
              className="flex-1 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
            >
              Save
            </button>
          </div>
        </footer>
      </section>
    </div>
  );
}

