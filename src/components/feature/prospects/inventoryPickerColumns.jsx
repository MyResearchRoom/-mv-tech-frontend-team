const companyColors = {
  Bosch: 'bg-red-50 text-red-700 border-red-200',
  Honeywell: 'bg-blue-50 text-blue-700 border-blue-200',
  Siemens: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Polycab: 'bg-amber-50 text-amber-700 border-amber-200',
};

const stockStatusStyles = {
  lowStock: 'bg-amber-50 text-amber-700 border-amber-500',
  inStock: 'bg-emerald-50 text-emerald-700 border-emerald-500',
  outOfStock: 'bg-rose-50 text-rose-700 border-rose-500',
};

const stockStatusLabels = {
  lowStock: 'Low Stock',
  inStock: 'In Stock',
  outOfStock: 'Out of Stock',
};

export const inventoryPickerColumns = [
  {
    label: 'Item Name / Code',
    field: 'name',
    width: '25%',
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
    width: '12%',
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
    width: '12%',
    className: 'whitespace-nowrap',
    headerClassName: 'whitespace-nowrap',
    render: (item) => (
      <span
        className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
          companyColors[item.company] ||
          'border-slate-200 bg-slate-50 text-slate-600'
        }`}
      >
        {item.company || '—'}
      </span>
    ),
  },
  {
    label: 'Stock',
    field: 'currentStock',
    width: '10%',
    className: 'whitespace-nowrap',
    headerClassName: 'whitespace-nowrap',
    render: (item) => (
      <div>
        <p className="text-[13px] font-semibold text-slate-700">
          {Number(item.currentStock ?? 0)}
        </p>
        <p className="text-[10px] text-slate-500">{item.unit || '—'}</p>
      </div>
    ),
  },
  {
    label: 'Status',
    field: 'stockStatus',
    width: '14%',
    className: 'whitespace-nowrap',
    headerClassName: 'whitespace-nowrap',
    render: (item) => (
      <span
        className={`inline-flex rounded-full border px-2.5 py-1 text-center text-[10px] font-semibold ${
          stockStatusStyles[item.stockStatus] ||
          'border-slate-200 bg-slate-100 text-slate-500'
        }`}
      >
        {stockStatusLabels[item.stockStatus] || item.stockStatus || '—'}
      </span>
    ),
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
