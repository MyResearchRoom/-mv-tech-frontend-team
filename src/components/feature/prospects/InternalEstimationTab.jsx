import { useEffect, useMemo, useState } from 'react';
import { PackagePlus, Pencil } from 'lucide-react';

import Pagination from '@/components/common/Pagination';
import TableComponent from '@/components/common/tableComponent';
import { usePagination } from '@/hooks/usePagination';
import FetchInventoryItemsModal from './FetchInventoryItemsModal';

const PAGE_SIZE = 10;

const getItemKey = (item) => String(item.id ?? item.itemCode);

const isValidQuantity = (value) =>
  /^(?:\d+|\d*\.\d{1,3})$/.test(String(value).trim()) &&
  Number.isFinite(Number(value)) &&
  Number(value) >= 0;

const getProspectTowers = (prospect) => {
  const projects = Array.isArray(prospect?.project)
    ? prospect.project
    : prospect?.project
      ? [prospect.project]
      : prospect?.towers
        ? [prospect]
        : [];

  return projects.flatMap((project, projectIndex) =>
    (Array.isArray(project.towers) ? project.towers : []).map(
      (tower, towerIndex) => ({
        ...tower,
        key:
          tower.id != null
            ? String(tower.id)
            : `${project.id ?? project.projectName ?? 'project'}-${projectIndex}-${towerIndex}`,
      })
    )
  );
};

const formatPrice = (price) => {
  if (price == null || price === '') return '—';

  const amount = Number(price);

  return Number.isFinite(amount)
    ? `₹${amount.toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`
    : '—';
};

const companyBadgeColors = {
  Bosch: 'bg-red-50 text-red-700 border-red-200',
  Honeywell: 'bg-blue-50 text-blue-700 border-blue-200',
  Siemens: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Polycab: 'bg-amber-50 text-amber-700 border-amber-200',
};

const getCompanyBadgeColor = (company = '') => {
  const normalizedCompany = String(company).trim().toLowerCase();

  if (!normalizedCompany) {
    return 'bg-slate-100 text-slate-600 ring-slate-200';
  }

  const colorIndex =
    [...normalizedCompany].reduce(
      (total, character) => total + character.charCodeAt(0),
      0
    ) % companyBadgeColors.length;

  return companyBadgeColors[colorIndex];
};

// Calculates Price × Quantity
const getItemAmount = (item, quantity = item.quantity ?? 1) => {
  if (
    item.price == null ||
    item.price === '' ||
    quantity == null ||
    quantity === ''
  ) {
    return null;
  }

  const price = Number(item.price);
  const itemQuantity = Number(quantity);

  return Number.isFinite(price) && Number.isFinite(itemQuantity)
    ? price * itemQuantity
    : null;
};

export default function InternalEstimationTab({
  prospect,
  inventoryItems = [],
  onSaveInventoryItems,
}) {
  const towers = useMemo(() => getProspectTowers(prospect), [prospect]);

  const [selectedTowerKey, setSelectedTowerKey] = useState('');
  const [isInventoryPickerOpen, setIsInventoryPickerOpen] = useState(false);
  const [isEditingQuantities, setIsEditingQuantities] = useState(false);
  const [editedQuantities, setEditedQuantities] = useState({});

  const { currentPage, totalPages, goToPage, setTotalPages } =
    usePagination();

  useEffect(() => {
    if (!towers.some((tower) => tower.key === selectedTowerKey)) {
      setSelectedTowerKey(towers[0]?.key || '');
    }
  }, [selectedTowerKey, towers]);

  const selectedTower = towers.find(
    (tower) => tower.key === selectedTowerKey
  );

  const towerItems = inventoryItems.filter(
    (item) => String(item.towerId ?? item.towerKey) === selectedTowerKey
  );

  useEffect(() => {
    setTotalPages(Math.ceil(towerItems.length / PAGE_SIZE));

    if (currentPage > Math.max(1, Math.ceil(towerItems.length / PAGE_SIZE))) {
      goToPage(Math.max(1, Math.ceil(towerItems.length / PAGE_SIZE)));
    }
  }, [currentPage, goToPage, setTotalPages, towerItems.length]);

  useEffect(() => {
    goToPage(1);
  }, [selectedTowerKey, goToPage]);

  const paginatedItems = towerItems.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const firstItemNumber = towerItems.length
    ? (currentPage - 1) * PAGE_SIZE + 1
    : 0;

  const lastItemNumber = Math.min(
    currentPage * PAGE_SIZE,
    towerItems.length
  );

  const hasInvalidQuantity =
    isEditingQuantities &&
    towerItems.some(
      (item) => !isValidQuantity(editedQuantities[getItemKey(item)])
    );

  const startEditingQuantities = () => {
    setEditedQuantities(
      Object.fromEntries(
        towerItems.map((item) => [
          getItemKey(item),
          String(item.quantity ?? 1),
        ])
      )
    );

    setIsEditingQuantities(true);
  };

  const cancelEditingQuantities = () => {
    setIsEditingQuantities(false);
    setEditedQuantities({});
  };

  const saveQuantities = () => {
    if (hasInvalidQuantity) return;

    const updatedItems = towerItems.map((item) => ({
      ...item,
      quantity: Number(editedQuantities[getItemKey(item)]),
    }));

    onSaveInventoryItems((currentItems) => [
      ...currentItems.filter(
        (item) => String(item.towerId ?? item.towerKey) !== selectedTowerKey
      ),
      ...updatedItems,
    ]);

    cancelEditingQuantities();
  };

  const handleSaveItems = (items) => {
    const towerItemsToSave = items.map((item) => ({
      ...item,
      quantity: item.quantity ?? 1,
      towerId: selectedTower.id ?? selectedTower.key,
      towerKey: selectedTower.key,
      towerName: selectedTower.towerName || 'Unnamed tower',
    }));

    onSaveInventoryItems((currentItems) => [
      ...currentItems.filter(
        (item) => String(item.towerId ?? item.towerKey) !== selectedTower.key
      ),
      ...towerItemsToSave,
    ]);

    cancelEditingQuantities();
    setIsInventoryPickerOpen(false);
  };

  const estimationColumns = [
    {
      label: 'Item Name / Code',
      field: 'name',
      width: '20%',
      className: 'whitespace-nowrap',
      headerClassName: 'text-left whitespace-nowrap',
      render: (item) => (
        <div className="min-w-0 max-w-[270px]">
          <p className="truncate text-sm font-semibold text-slate-800">
            {item.name || '—'}
          </p>
          <p className="mt-1 truncate text-[11px] text-slate-500">
            {item.itemCode || '—'}
          </p>
        </div>
      ),
    },
    {
      label: 'HSN Code',
      field: 'hsnCode',
      width: '10%',
      className: 'whitespace-nowrap',
      headerClassName: 'whitespace-nowrap',
      render: (item) => (
        <span className="text-xs font-medium text-slate-700">
          {item.hsnCode || '—'}
        </span>
      ),
    },
    {
      label: 'Brand',
      field: 'company',
      width: '13%',
      className: 'whitespace-nowrap',
      headerClassName: 'whitespace-nowrap',
      render: (item) => (
        <span
          className={`inline-flex max-w-[150px] truncate rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${getCompanyBadgeColor(item.company)}`}
          title={item.company || '—'}
        >
          {item.company || '—'}
        </span>
      ),
    },
    {
      label: 'Quantity',
      field: 'quantity',
      width: '12%',
      className: 'whitespace-nowrap',
      headerClassName: 'whitespace-nowrap',
      render: (item) =>
        isEditingQuantities ? (
          <input
            type="number"
            min="0"
            step="0.001"
            inputMode="decimal"
            aria-label={`Quantity for ${item.name || item.itemCode}`}
            value={editedQuantities[getItemKey(item)] ?? ''}
            onChange={(event) =>
              setEditedQuantities((current) => ({
                ...current,
                [getItemKey(item)]: event.target.value,
              }))
            }
            className="w-24 rounded-md border border-slate-300 px-2 py-1.5 text-center text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
        ) : (
          <span className="text-sm font-medium text-slate-800">
            {item.quantity ?? 1}
          </span>
        ),
    },
    {
      label: 'Unit Cost',
      field: 'price',
      width: '12%',
      className: 'whitespace-nowrap',
      headerClassName: 'whitespace-nowrap',
      render: (item) => (
        <span className="text-xs font-semibold text-slate-800">
          {formatPrice(item.price)}
        </span>
      ),
    },
    {
      label: 'Total Cost',
      field: 'amount',
      width: '13%',
      className: 'whitespace-nowrap',
      headerClassName: 'whitespace-nowrap',
      render: (item) => {
        const quantity = isEditingQuantities
          ? editedQuantities[getItemKey(item)]
          : item.quantity ?? 1;

        return (
          <span className="text-xs font-bold text-slate-900">
            {formatPrice(getItemAmount(item, quantity))}
          </span>
        );
      },
    },
    {
      label: 'Category',
      field: 'category',
      width: '15%',
      className: 'whitespace-nowrap',
      headerClassName: 'whitespace-nowrap',
      render: (item) => (
        <span className="block max-w-[130px] truncate text-xs">
          {item.category || '—'}
        </span>
      ),
    },
  ];

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-base font-semibold text-slate-900">
          Internal Estimation
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Select a tower to manage its estimated inventory items.
        </p>
      </div>

      {towers.length > 0 ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
          {towers.map((tower, index) => {
            const isSelected = selectedTowerKey === tower.key;

            return (
              <button
                key={tower.key}
                type="button"
                onClick={() => {
                  if (tower.key !== selectedTowerKey) {
                    cancelEditingQuantities();
                    setSelectedTowerKey(tower.key);
                  }
                }}
                aria-pressed={isSelected}
                className={`min-w-0 rounded-lg border px-2.5 py-2 text-left transition sm:px-3 ${
                  isSelected
                    ? 'border-brand-500 bg-brand-50 ring-1 ring-brand-100'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <span className="text-[9px] font-semibold uppercase tracking-wide text-slate-500">
                  Tower {index + 1}
                </span>
                <span className="mt-0.5 block truncate text-xs font-semibold text-slate-900">
                  {tower.towerName || `Tower ${index + 1}`}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center">
          <p className="text-sm font-semibold text-slate-700">
            No towers available
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Add a tower in Project Details before creating an estimate.
          </p>
        </div>
      )}

      {selectedTower && (
        <>
          <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
            <div className="min-w-0">
              <h3 className="truncate text-sm font-semibold text-slate-900">
                {selectedTower.towerName || 'Unnamed tower'}
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                {towerItems.length} item{towerItems.length === 1 ? '' : 's'} in
                this tower’s estimate
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsInventoryPickerOpen(true)}
              disabled={isEditingQuantities}
              className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              <PackagePlus size={17} />
              Fetch Items From Inventory
            </button>
          </div>

          {towerItems.length > 0 ? (
            <>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={
                    isEditingQuantities
                      ? cancelEditingQuantities
                      : startEditingQuantities
                  }
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  {isEditingQuantities ? (
                    'Cancel'
                  ) : (
                    <>
                      <Pencil size={15} />
                      Edit
                    </>
                  )}
                </button>
              </div>

              <div className="hidden overflow-x-auto rounded-lg border border-slate-200 md:block">
                <div className="min-w-[900px]">
                  <TableComponent
                    columns={estimationColumns}
                    data={paginatedItems}
                  />
                </div>
              </div>

              <div className="space-y-3 md:hidden">
                {paginatedItems.map((item, index) => (
                  <article
                    key={item.id ?? item.itemCode ?? index}
                    className="rounded-xl border border-slate-200 bg-white p-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h4 className="break-words text-sm font-semibold text-slate-900">
                          {item.name || '—'}
                        </h4>
                        <p className="mt-1 text-xs text-slate-500">
                          {item.itemCode || '—'}
                        </p>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="text-xs text-slate-400">Price</p>
                        <p className="text-sm font-semibold text-slate-800">
                          {formatPrice(item.price)}
                        </p>
                        <p className="mt-1 text-[10px] font-medium text-slate-400">
                          Amount
                        </p>
                        <p className="text-sm font-bold text-slate-900">
                          {formatPrice(
                            getItemAmount(
                              item,
                              isEditingQuantities
                                ? editedQuantities[getItemKey(item)]
                                : item.quantity ?? 1
                            )
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 text-xs">
                      <p className="min-w-0">
                        <span className="block text-slate-400">Brand</span>
                        <span
                          className={`mt-1 inline-flex max-w-full truncate rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${getCompanyBadgeColor(item.company)}`}
                          title={item.company || '—'}
                        >
                          {item.company || '—'}
                        </span>
                      </p>

                      <p className="min-w-0">
                        <span className="block text-slate-400">Quantity</span>
                        {isEditingQuantities ? (
                          <input
                            type="number"
                            min="0"
                            step="0.001"
                            inputMode="decimal"
                            aria-label={`Quantity for ${item.name || item.itemCode}`}
                            value={editedQuantities[getItemKey(item)] ?? ''}
                            onChange={(event) =>
                              setEditedQuantities((current) => ({
                                ...current,
                                [getItemKey(item)]: event.target.value,
                              }))
                            }
                            className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                          />
                        ) : (
                          <span className="mt-0.5 block font-medium text-slate-700">
                            {item.quantity ?? 1}
                          </span>
                        )}
                      </p>

                      <p className="min-w-0">
                        <span className="block text-slate-400">Category</span>
                        <span className="mt-0.5 block truncate font-medium text-slate-700">
                          {item.category || '—'}
                        </span>
                      </p>

                      <p className="min-w-0">
                        <span className="block text-slate-400">HSN Code</span>
                        <span className="mt-0.5 block truncate font-medium text-slate-700">
                          {item.hsnCode || '—'}
                        </span>
                      </p>
                    </div>
                  </article>
                ))}
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-500">
                  Showing {firstItemNumber}–{lastItemNumber} of{' '}
                  {towerItems.length} items
                </p>

                {totalPages > 1 && (
                  <div className="w-full overflow-x-auto sm:w-auto">
                    <div className="min-w-max">
                      <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        goToPage={goToPage}
                      />
                    </div>
                  </div>
                )}
              </div>

              {isEditingQuantities && (
                <div className="flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
                  {hasInvalidQuantity ? (
                    <p className="text-xs text-rose-600" role="alert">
                      Enter a quantity of 0 or greater with up to 3 decimal
                      places for every item.
                    </p>
                  ) : (
                    <span />
                  )}

                  <button
                    type="button"
                    onClick={saveQuantities}
                    disabled={hasInvalidQuantity}
                    className="w-full rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                  >
                    Save
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="flex min-h-[150px] items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 px-5 text-center">
              <div>
                <p className="text-sm font-semibold text-slate-700">
                  No inventory items added
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Fetch items from inventory to start this tower’s estimate.
                </p>
              </div>
            </div>
          )}
        </>
      )}

      {isInventoryPickerOpen && selectedTower && (
        <FetchInventoryItemsModal
          initialItems={towerItems}
          onClose={() => setIsInventoryPickerOpen(false)}
          onSave={handleSaveItems}
        />
      )}
    </section>
  );
}