import { useEffect, useState } from 'react';
import { X, PackagePlus, Pencil } from 'lucide-react';
import { useDispatch } from 'react-redux';

import { FormInput } from '@/components/common/FormFields';
import FormManagedSelect from '@/components/common/FormManagedSelect';
import AddMoreButton from '@/components/common/AddMoreButton';
import ConfirmationModal from '@/components/common/ConfirmationModal';
// Same AddOptionModal that AddCompanyModal uses. Adjust this path to where it lives.
import AddOptionModal from '@/models/AddOptionModal';
import { inventoryService } from '@/services/inventryService';
import MasterDropdownService from '@/services/masterDropdownService';
import { showToast } from '@/store/slices/uiSlice';
import { deleteMasterOption } from '@/utils/deleteMasterOption';

// Dropdowns whose options come from the master dropdown API.
// Keys are the form field names; typeCodes match MASTER_TYPE_CODES in the backend.
const ADD_OPTION_CONFIG = {
  category: { typeCode: 'ITEM_CATEGORY', title: 'Add Category', label: 'Category' },
  itemGroup: { typeCode: 'ITEM_GROUP', title: 'Add Item Group', label: 'Item Group' },
  itemType: { typeCode: 'ITEM_TYPE', title: 'Add Item Type', label: 'Item Type' },
  company: { typeCode: 'ITEM_COMPANY', title: 'Add Company', label: 'Company' },
  unit: { typeCode: 'ITEM_UNIT', title: 'Add Unit', label: 'Unit' },
};

const EMPTY_DROPDOWN_OPTIONS = Object.fromEntries(
  Object.keys(ADD_OPTION_CONFIG).map((field) => [field, []])
);

function getErrorMessage(error, fallback) {
  const responseData = error?.response?.data;
  const validationMessages = Array.isArray(responseData?.errors)
    ? responseData.errors
        .map((item) =>
          typeof item === 'string' ? item : item?.msg || item?.message
        )
        .filter(Boolean)
    : [];

  return (
    validationMessages.join(', ') ||
    responseData?.message ||
    error?.message ||
    fallback
  );
}

function Section({ number, title, subtitle, children }) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200">
      <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-600 text-xs font-semibold text-white">
          {number}
        </span>

        <div>
          <h2 className="text-sm font-semibold text-slate-800">
            {title}
          </h2>
          {subtitle && (
            <p className="text-[11px] text-slate-500">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2">
        {children}
      </div>
    </section>
  );
}

function Field({ children, span = false }) {
  return (
    <div className={span ? 'sm:col-span-2' : ''}>
      {children}
    </div>
  );
}

export default function AddInventoryModal({
  open = true,
  onClose,
  onSuccess,
  initialData = null,
}) {
  const dispatch = useDispatch();
  const isEdit = Boolean(initialData);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [itemDetails, setItemDetails] = useState(initialData);
  const [isLoadingDetails, setIsLoadingDetails] = useState(isEdit);

  // Options for the master dropdown fields: { field: [{ id, name }] }
  const [dropdownOptions, setDropdownOptions] = useState(EMPTY_DROPDOWN_OPTIONS);
  const [optionsLoaded, setOptionsLoaded] = useState(false);
  const [addOptionConfig, setAddOptionConfig] = useState(null);
  // Option waiting for delete confirmation: { field, id, name, label }
  const [deleteOptionTarget, setDeleteOptionTarget] = useState(null);
  const [isDeletingOption, setIsDeletingOption] = useState(false);

  useEffect(() => {
    if (!open) return undefined;

    setIsSubmitting(false);
    setItemDetails(initialData);

    if (!initialData?.id) {
      setIsLoadingDetails(false);
      return undefined;
    }

    let isCurrentRequest = true;
    setIsLoadingDetails(true);

    const fetchItemDetails = async () => {
      try {
        const response = await inventoryService.getInventoryItemById(initialData.id);
        const payload = response.data;

        if (payload?.success === false) {
          throw new Error(payload.message || 'Unable to load inventory details.');
        }

        if (!payload?.data || typeof payload.data !== 'object') {
          throw new Error(
            payload?.message || 'The inventory endpoint returned invalid item details.'
          );
        }

        if (isCurrentRequest) {
          setItemDetails(payload.data);
        }
      } catch (requestError) {
        if (isCurrentRequest) {
          dispatch(
            showToast({
              type: 'error',
              message: getErrorMessage(
                requestError,
                'Unable to load inventory details.'
              ),
            })
          );
          setItemDetails(null);
        }
      } finally {
        if (isCurrentRequest) setIsLoadingDetails(false);
      }
    };

    fetchItemDetails();

    return () => {
      isCurrentRequest = false;
    };
  }, [dispatch, open, initialData]);

  // Load the dropdown options from the master dropdown API every time the modal opens.
  useEffect(() => {
    if (!open) return undefined;

    let active = true;
    setOptionsLoaded(false);
    setAddOptionConfig(null);
    setDeleteOptionTarget(null);

    const typeCodes = Object.values(ADD_OPTION_CONFIG).map(({ typeCode }) => typeCode);

    MasterDropdownService.getGroupedByType(typeCodes)
      .then((grouped) => {
        if (!active) return;
        setDropdownOptions(
          Object.fromEntries(
            Object.entries(ADD_OPTION_CONFIG).map(([field, { typeCode }]) => [
              field,
              grouped[typeCode] || [],
            ])
          )
        );
      })
      .catch((requestError) => {
        if (active) {
          dispatch(
            showToast({
              type: 'error',
              message: getErrorMessage(requestError, 'Unable to load dropdown options.'),
            })
          );
        }
      })
      .finally(() => {
        if (active) setOptionsLoaded(true);
      });

    return () => {
      active = false;
    };
  }, [dispatch, open]);

  if (!open) return null;

  const optionNames = (field) => dropdownOptions[field].map((option) => option.name);

  const findOptionId = (field, name) =>
    dropdownOptions[field].find((option) => option.name === name)?.id;

  const handleAddMore = (field) => {
    setAddOptionConfig({ field, ...ADD_OPTION_CONFIG[field] });
  };

  const handleOptionSaved = (record) => {
    const { field, label } = addOptionConfig;

    setDropdownOptions((previous) => ({
      ...previous,
      [field]: [...previous[field], { id: record.id, name: record.name }].sort((a, b) =>
        a.name.localeCompare(b.name)
      ),
    }));
    setAddOptionConfig(null);
    dispatch(showToast({ type: 'success', message: `${label} added successfully.` }));
  };

  // Trash icon clicked in a FormManagedSelect: ask for confirmation first.
  const handleDeleteOption = (field, name) => {
    const id = findOptionId(field, name);

    if (!id) {
      dispatch(showToast({ type: 'error', message: 'Unable to find this option. Please reopen the form.' }));
      return;
    }

    setDeleteOptionTarget({ field, id, name, label: ADD_OPTION_CONFIG[field].label });
  };

  const confirmDeleteOption = async () => {
    if (!deleteOptionTarget) return;
    const { field, id, label } = deleteOptionTarget;

    await deleteMasterOption({
      id,
      label,
      dispatch,
      setLoading: setIsDeletingOption,
      onSuccess: () =>
        setDropdownOptions((previous) => ({
          ...previous,
          [field]: previous[field].filter((option) => option.id !== id),
        })),
    });

    setDeleteOptionTarget(null);
  };

  // Renders a master dropdown field with its delete icons and "Add more" button.
  const renderMasterSelect = (field, { placeholder, required = false } = {}) => (
    <>
      <FormManagedSelect
        label={ADD_OPTION_CONFIG[field].label}
        name={field}
        placeholder={placeholder}
        options={optionNames(field)}
        defaultValue={formInitialData?.[field] || ''}
        required={required}
        onDelete={(option) => handleDeleteOption(field, option)}
      />
      <AddMoreButton onClick={() => handleAddMore(field)} />
    </>
  );

  const formInitialData = itemDetails || initialData;

  if ((isEdit && isLoadingDetails) || !optionsLoaded) {
    return (
      <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-3 sm:p-6">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="inventory-modal-title"
          className="w-full max-w-md rounded-2xl bg-white p-6 text-center shadow-2xl"
        >
          <h1 id="inventory-modal-title" className="text-lg font-semibold text-slate-900">
            {isEdit ? 'Loading inventory details...' : 'Loading form...'}
          </h1>
          <button
            type="button"
            onClick={onClose}
            className="mt-4 rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  if (isEdit && !itemDetails) {
    return (
      <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-3 sm:p-6">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="inventory-modal-title"
          className="w-full max-w-md rounded-2xl bg-white p-6 text-center shadow-2xl"
        >
          <h1 id="inventory-modal-title" className="text-lg font-semibold text-slate-900">
            Unable to edit inventory
          </h1>
          <button
            type="button"
            onClick={onClose}
            className="mt-4 rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  const handleSubmit = async (event) => {
    event.preventDefault();

    const form = event.currentTarget;

    if (!form.checkValidity()) {
      const invalidField = form.querySelector(':invalid');
      dispatch(
        showToast({
          type: 'error',
          message:
            invalidField?.validationMessage ||
            'Please correct the highlighted fields.',
        })
      );
      invalidField?.focus();
      return;
    }

    const formData = new FormData(form);

    const reorderLevelValue = formData.get('reorderLevel');
    const reorderLevel = Number(reorderLevelValue);

      const payload = {
        name: formData.get('name')?.trim() || '',
        hsnCode: formData.get('hsnCode')?.trim() || '',
        category: formData.get('category') || '',
        itemGroup: formData.get('itemGroup') || '',
        itemType: formData.get('itemType') || '',
        barcode: formData.get('barcode')?.trim() || '',
        rackBox: formData.get('rackBox')?.trim() || '',
        company: formData.get('company') || '',
        unit: formData.get('unit') || '',
        reorderLevel,
        price: Number(formData.get('price')),
        currentStock: isEdit
          ? Number(formInitialData?.currentStock ?? 0)
          : 0,
      };

    // Master dropdown ids. The backend saves these and fills the text columns
    // (category, itemGroup, itemType, company, unit) from the master table.
    // null clears an optional field; unitId is required by the backend.
    Object.assign(payload, {
      categoryId: findOptionId('category', payload.category) ?? null,
      itemGroupId: findOptionId('itemGroup', payload.itemGroup) ?? null,
      itemTypeId: findOptionId('itemType', payload.itemType) ?? null,
      itemCompanyId: findOptionId('company', payload.company) ?? null,
      unitId: findOptionId('unit', payload.unit) ?? null,
    });

    const missingMaster = [
      ['category', 'categoryId'],
      ['company', 'itemCompanyId'],
      ['unit', 'unitId'],
    ].find(([field, idField]) => payload[field] && !payload[idField]);

    if (missingMaster) {
      dispatch(
        showToast({
          type: 'error',
          message: `Please select the ${ADD_OPTION_CONFIG[missingMaster[0]].label.toLowerCase()} again.`,
        })
      );
      return;
    }

    if (payload.name.length < 2) {
      dispatch(
        showToast({
          type: 'error',
          message: 'Item name must contain at least 2 characters.',
        })
      );
      return;
    }

    if (!Number.isFinite(reorderLevel) || reorderLevel < 0) {
      dispatch(
        showToast({
          type: 'error',
          message: 'Reorder level must be a valid non-negative number.',
        })
      );
      return;
    }

    if (!Number.isFinite(payload.currentStock) || payload.currentStock < 0) {
      dispatch(
        showToast({
          type: 'error',
          message: 'Current stock cannot be negative.',
        })
      );
      return;
    }

    if (
      !Number.isFinite(payload.price) ||
      payload.price < 0
    ) {
      dispatch(
        showToast({
          type: 'error',
          message: 'Please enter a valid non-negative price.',
        })
      );
      return;
    }

    try {
      setIsSubmitting(true);

      const response = isEdit
        ? await inventoryService.updateInventoryItem(initialData.id, payload)
        : await inventoryService.addInventoryItem(payload);
      const result = response.data;

      if (result?.success === false) {
        throw new Error(
          getErrorMessage(
            { response: { data: result } },
            'Unable to save inventory details.'
          )
        );
      }

      dispatch(
        showToast({
          type: 'success',
          message:
            result?.message ||
            `Inventory item ${isEdit ? 'updated' : 'added'} successfully.`,
        })
      );

      await onSuccess?.();
      
      onClose?.();
    } catch (submitError) {
      dispatch(
        showToast({
          type: 'error',
          message: getErrorMessage(
            submitError,
            `Unable to ${isEdit ? 'update' : 'add'} inventory item.`
          ),
        })
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-3 sm:p-6"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !isSubmitting
        ) {
          onClose?.();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="inventory-modal-title"
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        {/* Header */}
        <header className="flex shrink-0 items-start justify-between border-b border-slate-200 px-5 py-4 sm:px-7">
          <div>
            <p className="text-[10px] font-bold tracking-[0.2em] text-brand-600">
              INVENTORY MANAGEMENT
            </p>

            <h1
              id="inventory-modal-title"
              className="mt-1 text-xl font-semibold text-slate-900"
            >
              {isEdit ? 'Edit Inventory' : 'Add New Inventory'}
            </h1>

            <p className="mt-1 text-xs text-slate-500">
              {isEdit
                ? 'Update inventory item details.'
                : 'Add item details and configure inventory information.'}
            </p>
          </div>

          <button
            type="button"
            aria-label="Close"
            disabled={isSubmitting}
            onClick={onClose}
            className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </header>

        {/* Form */}
        <form
          key={`${isEdit ? 'edit' : 'add'}-${formInitialData?.id || 'new'}`}
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="thin-scroll min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-6">

            {/* Section 1 */}
            <Section
              number="1"
              title="Basic Item Details"
              subtitle="Enter the basic information about the inventory item"
            >
              <Field>
                <FormInput
                  label="Item Name"
                  name="name"
                  placeholder="Enter item name"
                  defaultValue={formInitialData?.name || ''}
                  required
                  minLength={2}
                  maxLength={255}
                  pattern=".*\S.*"
                  title="Item name must contain at least 2 non-space characters."
                />
              </Field>

              <Field>
                <FormInput
                  label="HSN Code"
                  name="hsnCode"
                  placeholder="Enter HSN code"
                  defaultValue={formInitialData?.hsnCode || ''}
                  maxLength={20}
                  pattern="[0-9]{4,8}"
                  title="HSN code must contain 4 to 8 digits."
                />
              </Field>

              <Field>
                {renderMasterSelect('category', { placeholder: 'Select category', required: true })}
              </Field>

              <Field>
                {renderMasterSelect('itemGroup', { placeholder: 'Select item group' })}
              </Field>

              <Field>
                {renderMasterSelect('itemType', { placeholder: 'Select item type' })}
              </Field>
            </Section>

            {/* Section 2 */}
            <Section
              number="2"
              title="Item Identification"
              subtitle="Identification and storage details"
            >
              <Field>
                <FormInput
                  label="Barcode"
                  name="barcode"
                  placeholder="Enter barcode"
                  defaultValue={formInitialData?.barcode || ''}
                  maxLength={100}
                  pattern="[A-Za-z0-9-]*"
                  title="Barcode can contain letters, numbers and hyphens only."
                />
              </Field>

              <Field>
                <FormInput
                  label="Rack / Box"
                  name="rackBox"
                  placeholder="Enter rack or box location"
                  defaultValue={formInitialData?.rackBox || ''}
                  maxLength={100}
                />
              </Field>

              <Field>
                {renderMasterSelect('company', { placeholder: 'Select company', required: true })}
              </Field>

              <Field>
                {renderMasterSelect('unit', { placeholder: 'Select unit', required: true })}
              </Field>
            </Section>

            {/* Section 3 */}
            <Section
              number="3"
              title="Stock Configuration"
              subtitle="Set the minimum stock level for inventory alerts"
            >
              <Field>
                <FormInput
                  label="Reorder Level"
                  name="reorderLevel"
                  type="number"
                  placeholder="Enter reorder level"
                  min="0"
                  step="0.01"
                  defaultValue={formInitialData?.reorderLevel ?? '0'}
                  required
                />
              </Field>

              <Field>
                <FormInput
                  label="Price"
                  name="price"
                  type="number"
                  placeholder="Enter item price"
                  defaultValue={formInitialData?.price ?? ''}
                  min="0"
                  step="0.01"
                  required
                  title="Price must be greater than or equal to zero."
                />
              </Field>

              <Field>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Initial Current Stock
                  </label>

                  <div className="flex h-[42px] items-center rounded-lg border border-slate-200 bg-slate-50 px-3">
                    <span className="text-sm font-semibold text-slate-700">
                      {isEdit ? formInitialData?.currentStock ?? 0 : 0}
                    </span>
                  </div>

                  <p className="mt-1 text-[10px] text-slate-500">
                    {isEdit
                      ? 'Current stock is managed through stock entries.'
                      : 'New inventory items start with zero stock. Add stock through Stock Entry.'}
                  </p>
                </div>
              </Field>
            </Section>

          </div>

          {/* Footer */}
          <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-4 py-3 sm:px-6">
            <p className="text-[11px] text-slate-500">
              Fields marked with an asterisk are required.
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={onClose}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isEdit ? <Pencil size={16} /> : <PackagePlus size={16} />}

                {isSubmitting
                  ? 'Saving...'
                  : isEdit
                    ? 'Update Inventory'
                    : 'Add Inventory'}
              </button>
            </div>
          </footer>
        </form>
      </div>

      <AddOptionModal
        open={Boolean(addOptionConfig)}
        typeCode={addOptionConfig?.typeCode}
        title={addOptionConfig?.title}
        label={addOptionConfig?.label}
        placeholder={`Enter ${addOptionConfig?.label?.toLowerCase() || 'value'}`}
        existingOptions={addOptionConfig ? optionNames(addOptionConfig.field) : []}
        onSaved={handleOptionSaved}
        onClose={() => setAddOptionConfig(null)}
      />

      <ConfirmationModal
        open={Boolean(deleteOptionTarget)}
        title={`Delete ${deleteOptionTarget?.label || 'option'}`}
        message={
          deleteOptionTarget
            ? `Are you sure you want to delete "${deleteOptionTarget.name}"? This can't be undone. Values already used by an inventory item can't be deleted.`
            : ''
        }
        confirmText="Delete"
        isLoading={isDeletingOption}
        onConfirm={confirmDeleteOption}
        onClose={() => {
          if (!isDeletingOption) setDeleteOptionTarget(null);
        }}
      />
    </div>
  );
}