import { useEffect, useState } from 'react';
import { Building2, Copy, Plus, Trash2 } from 'lucide-react';

const FLOOR_TYPES = [
  'TYPICAL',
  'REFUGE',
  'TERRACE',
  'SERVICE',
  // 'BASEMENT',
  // 'GROUND',
  // 'PODIUM',
];

const UNIT_TYPES = [
  { key: '1RK', label: '1RK' },
  { key: '1BHK', label: '1BHK' },
  { key: '2BHK', label: '2BHK' },
  { key: '3BHK', label: '3BHK' },
  { key: '4BHK', label: '4BHK' },
];

const createFloorConfig = (floorNumber, existing = {}) => ({
  ...existing,
  floorName: existing.floorName || `Floor ${floorNumber}`,
  floorType: existing.floorType || '',
  units: {
    '1RK': existing.units?.['1RK'] ?? 0,
    '1BHK': existing.units?.['1BHK'] ?? 0,
    '2BHK': existing.units?.['2BHK'] ?? 0,
    '3BHK': existing.units?.['3BHK'] ?? 0,
    '4BHK': existing.units?.['4BHK'] ?? 0,
  },
});

const createTower = (index) => ({
  id: `tower-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 7)}`,
  towerName: `Tower ${String.fromCharCode(65 + index)}`,
  usageOccupancy: '',
  status: '',
  height: '',
  floorsAboveGround: '',
  basements: '',
  podiums: '',
  builtUpArea: '',
  floorConfig: [],
  floorsOpen: false,
});

const inputClass =
  'w-full rounded-md border border-slate-300 px-3 py-2.5 text-xs outline-none focus:border-brand-500';
const selectClass =
  'w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-xs outline-none focus:border-brand-500';
const labelClass = 'mb-1 block text-[10px] font-medium text-slate-600';

export default function TowerBuildingSection({
  towerBuildings = [],
  setTowerBuildings,
  projectStatuses = [],
  showAddTowerButton = true,
  autoAddInitialTower = false,
}) {
  const [configured, setConfigured] = useState(towerBuildings.length > 0);

  useEffect(() => {
  if (autoAddInitialTower && towerBuildings.length === 0) {
    setConfigured(true);

    setTowerBuildings((previous) =>
      previous.length ? previous : [createTower(previous.length)]
    );
  }
}, [
  autoAddInitialTower,
  towerBuildings.length,
  setTowerBuildings,
]);

  const updateTower = (towerId, field, value) => {
    setTowerBuildings((previous) =>
      previous.map((tower) =>
        tower.id === towerId ? { ...tower, [field]: value } : tower
      )
    );
  };

  const addTower = () => {
    setTowerBuildings((previous) => [...previous, createTower(previous.length)]);
  };

  const copyTower = (towerId) => {
    setTowerBuildings((previous) => {
      const source = previous.find((tower) => tower.id === towerId);
      if (!source) return previous;

      const copy = {
        ...source,
        id: `tower-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        towerName: `${source.towerName || 'Tower'} Copy`,
        floorConfig: (source.floorConfig || []).map((floor, index) =>
          createFloorConfig(index + 1, floor)
        ),
        floorsOpen: false,
      };

      const sourceIndex = previous.findIndex((tower) => tower.id === towerId);
      return [
        ...previous.slice(0, sourceIndex + 1),
        copy,
        ...previous.slice(sourceIndex + 1),
      ];
    });
  };

  const deleteTower = (towerId) => {
    setTowerBuildings((previous) =>
      previous.filter((tower) => tower.id !== towerId)
    );
  };

  // Configure opens one floor form only. Floors Above Ground is the copy limit.
  const toggleTowerFloors = (towerId) => {
    setTowerBuildings((previous) =>
      previous.map((tower) => {
        if (tower.id !== towerId) return tower;
        if (tower.floorsOpen) return { ...tower, floorsOpen: false };

        const existing = Array.isArray(tower.floorConfig)
          ? tower.floorConfig
          : [];

        return {
          ...tower,
          floorsOpen: true,
          floorConfig: existing.length
            ? existing.map((floor, index) =>
                createFloorConfig(index + 1, floor)
              )
            : [createFloorConfig(1)],
        };
      })
    );
  };

  const addFloor = (towerId) => {
    setTowerBuildings((previous) =>
      previous.map((tower) => {
        if (tower.id !== towerId) return tower;

        const floorConfig = Array.isArray(tower.floorConfig)
          ? tower.floorConfig
          : [];

        const floorsAboveGround = Number(tower.floorsAboveGround) || 0;

        return {
          ...tower,
          floorsOpen: true,

          floorsAboveGround:
            floorsAboveGround === floorConfig.length
              ? floorsAboveGround + 1
              : floorsAboveGround,

          floorConfig: [
            ...floorConfig,
            createFloorConfig(floorConfig.length + 1),
          ],
        };
      })
    );
  };

  const deleteFloor = (towerId, floorIndex) => {
    setTowerBuildings((previous) =>
      previous.map((tower) =>
        tower.id === towerId
          ? {
              ...tower,
              floorConfig: (tower.floorConfig || []).filter(
                (_, index) => index !== floorIndex
              ),
            }
          : tower
      )
    );
  };

  const updateTowerFloor = (towerId, floorIndex, field, value) => {
    setTowerBuildings((previous) =>
      previous.map((tower) => {
        if (tower.id !== towerId) return tower;

        const floorConfig = [...(tower.floorConfig || [])];
        const floor = createFloorConfig(
          floorIndex + 1,
          floorConfig[floorIndex] || {}
        );

        if (field === 'floorType' || field === 'floorName') {
          floor[field] = value;
        } else {
          floor.units = { ...floor.units, [field]: value };
        }

        floorConfig[floorIndex] = floor;
        return { ...tower, floorConfig };
      })
    );
  };

  const copyFloorToRemaining = (towerId) => {
    setTowerBuildings((previous) =>
      previous.map((tower) => {
        if (tower.id !== towerId) return tower;

        const limit = Math.min(
          200,
          Math.max(1, Number(tower.floorsAboveGround) || 1)
        );
        const source = createFloorConfig(1, tower.floorConfig?.[0] || {});

        // Copy the first floor's values into all remaining floor forms.
        const floorConfig = Array.from({ length: limit }, (_, index) =>
          index === 0
            ? source
            : {
                ...createFloorConfig(index + 1, tower.floorConfig?.[index] || {}),
                floorType: source.floorType,
                units: { ...source.units },
              }
        );

        return { ...tower, floorConfig };
      })
    );
  };

  return (
    <div className="overflow-hidden rounded-xl border border-blue-200 bg-white sm:col-span-2">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-800">
            Towers / Buildings
          </h3>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Add and configure each tower or building separately.
          </p>
        </div>
       {showAddTowerButton && (
          <button
            type="button"
            onClick={() => {
              setConfigured(true);
              addTower();
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-brand-700"
          >
            <Plus size={15} />
            Add Tower / Building
          </button>
        )}
      </div>

      {!configured && !towerBuildings.length && (
        <div className="p-4 text-xs text-slate-500">
          Tower / building details are optional.
        </div>
      )}

      {towerBuildings.length > 0 && (
        <div className="space-y-4 p-3 sm:p-4">
          {towerBuildings.map((tower, index) => (
            <article
              key={tower.id}
              className="overflow-hidden rounded-lg border border-slate-200"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-3 py-3 sm:px-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <Building2 size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {tower.towerName || `Tower / Building ${index + 1}`}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      Tower / Building {index + 1}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => copyTower(tower.id)}
                    title="Copy tower / building"
                    className="rounded-md border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50"
                  >
                    <Copy size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteTower(tower.id)}
                    title="Delete tower / building"
                    className="rounded-md border border-slate-200 p-2 text-red-500 transition hover:bg-red-50"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 sm:p-4 lg:grid-cols-4">
                <div>
                  <label className={labelClass}>Tower Name *</label>
                  <input
                    value={tower.towerName}
                    onChange={(event) =>
                      updateTower(tower.id, 'towerName', event.target.value)
                    }
                    placeholder="Enter tower name"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Usage / Occupancy</label>
                  <select
                    value={tower.usageOccupancy}
                    onChange={(event) =>
                      updateTower(tower.id, 'usageOccupancy', event.target.value)
                    }
                    className={selectClass}
                  >
                    <option value="">Select usage / occupancy</option>
                    {[
                      'Residential',
                      'Commercial',
                      'Industrial',
                      'Institutional',
                      'Mixed Use',
                      'Other',
                    ].map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Status</label>
                  <select
                    value={tower.status}
                    onChange={(event) =>
                      updateTower(tower.id, 'status', event.target.value)
                    }
                    className={selectClass}
                  >
                    <option value="">Select status</option>
                    {[...new Set([...projectStatuses, 'Planned'])].map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Height (m)</label>
                  <input
                    type="number"
                    min="0"
                    value={tower.height}
                    onChange={(event) =>
                      updateTower(tower.id, 'height', event.target.value)
                    }
                    placeholder="Enter height"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Floors Above Ground</label>
                  <input
                    type="number"
                    min="0"
                    value={tower.floorsAboveGround}
                    onChange={(event) =>
                      updateTower(
                        tower.id,
                        'floorsAboveGround',
                        event.target.value
                      )
                    }
                    placeholder="Enter floors"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Basements</label>
                  <input
                    type="number"
                    min="0"
                    value={tower.basements}
                    onChange={(event) =>
                      updateTower(tower.id, 'basements', event.target.value)
                    }
                    placeholder="Enter basements"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Podiums</label>
                  <input
                    type="number"
                    min="0"
                    value={tower.podiums}
                    onChange={(event) =>
                      updateTower(tower.id, 'podiums', event.target.value)
                    }
                    placeholder="Enter podiums"
                    className={inputClass}
                  />
                </div>
                {/* <div>
                  <label className={labelClass}>Built-up Area</label>
                  <input
                    type="number"
                    min="0"
                    value={tower.builtUpArea ?? ''}
                    onChange={(event) =>
                      updateTower(tower.id, 'builtUpArea', event.target.value)
                    }
                    placeholder="Enter built-up area"
                    className={inputClass}
                  />
                </div> */}
              </div>

              <div className="border-t border-slate-200 px-3 py-3 sm:px-4">
                <button
                  type="button"
                  onClick={() => toggleTowerFloors(tower.id)}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-blue-600 transition hover:text-blue-700"
                >
                  <span className="text-base leading-none">↕</span>
                  {tower.floorsOpen ? 'Close Floor Configuration' : 'Configure Floors'}
                </button>

                {tower.floorsOpen && (
                  <div className="mt-3 space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => addFloor(tower.id)}
                        className="inline-flex items-center gap-1.5 rounded-md bg-brand-600 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-brand-700"
                      >
                        <Plus size={13} />
                        Add Floor
                      </button>
                    </div>
                    {tower.floorConfig.map((floor, floorIndex) => (
                      <div
                        key={`${tower.id}-floor-${floorIndex}`}
                        className="rounded-lg border border-slate-200 bg-white p-3"
                      >
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs font-semibold text-slate-800">
                            Floor {floorIndex + 1}
                          </p>
                          <div className="flex items-center gap-2">
                            {floorIndex === 0 && (
                              <button
                                type="button"
                                onClick={() => copyFloorToRemaining(tower.id)}
                                
                                disabled={
                                  !Number(tower.floorsAboveGround) ||
                                  Number(tower.floorsAboveGround) <= 1 ||
                                  Number(tower.floorsAboveGround) <= (tower.floorConfig?.length || 0)
                                }
                                className="rounded-md border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                Copy Remaining Floors
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => deleteFloor(tower.id, floorIndex)}
                              title={`Delete Floor ${floorIndex + 1}`}
                              aria-label={`Delete Floor ${floorIndex + 1}`}
                              className="rounded-md border border-red-200 p-1.5 text-red-500 transition hover:bg-red-50"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                          <div>
                            <label className={labelClass}>Floor Type</label>
                            <select
                              value={floor.floorType || ''}
                              onChange={(event) =>
                                updateTowerFloor(
                                  tower.id,
                                  floorIndex,
                                  'floorType',
                                  event.target.value
                                )
                              }
                              className={selectClass}
                            >
                              <option value="">Select floor type</option>
                              {FLOOR_TYPES.map((type) => (
                                <option key={type} value={type}>
                                  {type}
                                </option>
                              ))}
                            </select>
                          </div>
                          {UNIT_TYPES.map(({ key, label }) => (
                            <div key={key}>
                              <label className={labelClass}>{label}</label>
                              <input
                                type="number"
                                min="0"
                                value={floor.units?.[key] ?? 0}
                                onChange={(event) =>
                                  updateTowerFloor(
                                    tower.id,
                                    floorIndex,
                                    key,
                                    event.target.value
                                  )
                                }
                                placeholder={`Enter ${label} count`}
                                className={inputClass}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
