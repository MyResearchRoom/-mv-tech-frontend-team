import { Plus } from 'lucide-react';

export default function AddMoreButton({ onClick }) {
  return (
    <div className="mt-1 flex justify-end">
      <button
        type="button"
        onClick={onClick}
        className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 transition hover:text-brand-700 hover:underline"
      >
        <Plus size={12} />
        Add more
      </button>
    </div>
  );
}