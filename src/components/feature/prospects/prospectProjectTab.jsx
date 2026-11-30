
import { useState } from "react";
import { ChevronDown, Building2, Layers3, Plus, X } from "lucide-react";
import TowerBuildingSection from "../../../models/prospect/TowerBuildingSection";
import { useDispatch } from "react-redux";
import { showToast } from "@/store/slices/uiSlice";
import ProspectService from "@/services/prospectService";

const formatValue = (value) => {
  if (value === undefined || value === null || value === "") {
    return "—";
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  if (typeof File !== "undefined" && value instanceof File) {
    return value.name;
  }

  if (Array.isArray(value)) {
    return value.length
      ? value.map((item) => formatValue(item)).join(", ")
      : "—";
  }

  if (typeof value === "object") {
    return (
      value.name ||
      value.label ||
      value.employeeName ||
      value.originalName ||
      value.fileName ||
      "—"
    );
  }

  return String(value);
};


const DetailCard = ({ title, subtitle, fields }) => {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-sm">
      <div className="border-b border-slate-300 bg-slate-100 px-4 py-3.5">
        <h3 className="text-sm font-semibold text-slate-800">
          {title}
        </h3>

        {subtitle && (
          <p className="mt-1 text-[11px] text-slate-500">
            {subtitle}
          </p>
        )}
      </div>
        {/* ${index % 2 === 0 ? "sm:bg-slate-50/60" : "sm:bg-white"} */}
      <div className="grid grid-cols-1 divide-y divide-slate-100 sm:grid-cols-2 sm:divide-y-0 
       sm:gap-x-6 sm:px-4">
        {fields.map((field, index) => (
          <div
            key={field.key}
            className={`grid min-w-0 grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] items-start gap-3 px-4 py-3 sm:px-2 
      
            ${field.fullWidth ? "sm:col-span-2" : ""}`}
          >
            <p className="text-[11px] font-semibold text-slate-500 sm:text-xs">
              {field.label}
            </p>

            <p className="break-words text-right text-xs font-semibold leading-relaxed text-slate-800 sm:text-left">
              {formatValue(field.value)}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};

const FloorRecords = ({ floors = [] }) => {
  const sortedFloors = [...floors].sort(
    (a, b) => Number(a.floorNo) - Number(b.floorNo)
  );

  if (!sortedFloors.length) {
    return (
      <p className="py-5 text-center text-xs text-slate-500">
        No floor details available.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[750px] text-left text-xs">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-100 text-slate-600">
            <th className="px-4 py-3 font-semibold">Floor</th>
            <th className="px-4 py-3 font-semibold">Floor Type</th>
            <th className="px-4 py-3 text-center font-semibold">1 RK</th>
            <th className="px-4 py-3 text-center font-semibold">1 BHK</th>
            <th className="px-4 py-3 text-center font-semibold">2 BHK</th>
            <th className="px-4 py-3 text-center font-semibold">3 BHK</th>
            <th className="px-4 py-3 text-center font-semibold">4 BHK</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {sortedFloors.map((floor) => (
            <tr
              key={floor.id}
              className="transition-colors hover:bg-slate-50"
            >
              <td className="px-4 py-3 font-semibold text-slate-800">
                {floor.floorLabel || floor.floorNo}
              </td>

              <td className="px-4 py-3">
                <span className="rounded-md bg-blue-50 px-2 py-1 text-[10px] font-semibold text-blue-700">
                  {formatValue(floor.floorType)}
                </span>
              </td>

              <td
                className={`px-4 py-3 text-center text-slate-700 ${
                  Number(floor.units1Rk) > 0 ? "font-bold text-sm md:text-base lg:text-lg" : "font-normal "
                }`}
              >
                {Number(floor.units1Rk) > 0 ? floor.units1Rk : "—"}
              </td>
              <td
                className={`px-4 py-3 text-center text-slate-700 ${
                  Number(floor.units1Bhk) > 0 ? "font-bold text-sm md:text-base lg:text-lg" : "font-normal "
                }`}
              >
                {Number(floor.units1Bhk) > 0 ? floor.units1Bhk : "—"}
              </td>
              <td
                className={`px-4 py-3 text-center text-slate-700 ${
                  Number(floor.units2Bhk) > 0 ? "font-bold text-sm md:text-base lg:text-lg" : "font-normal "
                }`}
              >
                {Number(floor.units2Bhk) > 0 ? floor.units2Bhk : "—"}
              </td>
              <td
                className={`px-4 py-3 text-center text-slate-700 ${
                  Number(floor.units3Bhk) > 0 ? "font-bold text-sm md:text-base lg:text-lg" : "font-normal "
                }`}
              >
                {Number(floor.units3Bhk) > 0 ? floor.units3Bhk : "—"}
              </td>
              <td
                className={`px-4 py-3 text-center text-slate-700 ${
                  Number(floor.units4Bhk) > 0 ? "font-bold text-sm md:text-base lg:text-lg" : "font-normal "
                }`}
              >
                {Number(floor.units4Bhk) > 0 ? floor.units4Bhk : "—"}
              </td>

            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};


const TowerCard = ({ tower, index }) => {
  const [expanded, setExpanded] = useState(false);

  const floorRecords = tower.floorRecords || [];

  const towerFields = [
    { key: "towerName", label: "Tower Name", value: tower.towerName },
    { key: "occupancy", label: "Occupancy", value: tower.occupancy },
    { key: "status", label: "Tower Status", value: tower.status },
    { key: "heightM", label: "Height (Meters)", value: Number(tower.heightM) },
    { key: "floors", label: "Floors", value: tower.floors },
    { key: "basements", label: "Basements", value: tower.basements },
    { key: "podiums", label: "Podiums", value: tower.podiums },
    // {
    //   key: "builtUpArea",
    //   label: "Built-up Area",
    //   value: tower.builtUpArea,
    // },
    {
      key: "floorCount",
      label: "Floor Records",
      value: floorRecords.length,
    },
  ];

  return (
    <section className={`overflow-hidden rounded-xl border bg-white shadow-sm
    ${expanded  ? "border-blue-500" : "border-slate-200"}`}>


      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-slate-50"
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
            <Building2 size={18} />
          </div>

          <div className="min-w-0">
            <h4 className="text-sm font-semibold text-slate-800">
              {tower.towerName || `Tower ${index + 1}`}
            </h4>

            <p className="mt-1 text-[11px] text-slate-500">
              {formatValue(tower.occupancy)} · {tower.floors ?? 0} Floors ·{" "}
              {floorRecords.length} Floor Records
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <span className="hidden rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-semibold text-blue-700 sm:inline-flex border border-blue-300">
            {formatValue(tower.status)}
          </span>

          <ChevronDown
            size={18}
            className={`text-slate-500 transition-transform duration-200 ${
              expanded ? "rotate-180" : ""
            }`}
          />
        </div>
      </button>


      {expanded && (
        <div className="space-y-4 border-t border-slate-200 bg-slate-50/50 p-4">

          <DetailCard
            title="Tower Information"
            fields={towerFields}
          />
          {/* Floor Details */}
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-100 px-4 py-3">
              <Layers3 size={16} className="text-blue-700" />

              <h5 className="text-xs font-semibold text-slate-800">
                Floor-wise Details
              </h5>

              <span className="ml-auto rounded-full bg-blue-50 px-2 py-1 text-[10px] font-semibold text-blue-700">
                {floorRecords.length} Floors
              </span>
            </div>

            <FloorRecords floors={floorRecords} />
          </section>
        </div>
      )}
    </section>
  );
};


export default function ProspectProspectTab({ prospect = {} }) {

  const dispatch = useDispatch();
  const [showTowerModal, setShowTowerModal] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [isAddingTower, setIsAddingTower] = useState(false);
  const [towerOverrides, setTowerOverrides] = useState({});
  const [towerBuildings, setTowerBuildings] = useState([]);
  
  const projects = Array.isArray(prospect.project)
    ? prospect.project
    : prospect.project
      ? [prospect.project]
      : prospect.towers
        ? [prospect]
        : [];

  const handleAddTowers = async () => {
    const projectId = selectedProjectId;
    if (!projectId) {
      dispatch(showToast({
        type: "error",
        message: "Project ID is missing. Unable to add towers.",
      }));
      return;
    }

    try {
      setIsAddingTower(true);
      await ProspectService.addTowersToProject(
        projectId,
        towerBuildings
      );

      setShowTowerModal(false);
      setTowerBuildings([]);
      setSelectedProjectId(null);
      dispatch(showToast({
        type: "success",
        message: "Tower added successfully.",
      }));

      if (prospect.id) {
        try {
          const refreshedProspect = await ProspectService.getProspectById(
            prospect.id
          );
          const refreshedProjects = Array.isArray(refreshedProspect.project)
            ? refreshedProspect.project
            : refreshedProspect.project
              ? [refreshedProspect.project]
              : [];
          const refreshedProject = refreshedProjects.find(
            (project) => String(project.id) === String(projectId)
          );

          if (!refreshedProject) {
            throw new Error("The updated project was not returned.");
          }

          setTowerOverrides((previous) => ({
            ...previous,
            [projectId]: refreshedProject.towers || [],
          }));
        } catch (refreshError) {
          dispatch(showToast({
            type: "error",
            message:
              refreshError.response?.data?.message ||
              refreshError.message ||
              "Tower was added, but project details could not be refreshed.",
          }));
        }
      }
    } catch (requestError) {
      dispatch(showToast({
        type: "error",
        message:
          requestError.response?.data?.message ||
          requestError.message ||
          "Unable to add towers.",
      }));
    } finally {
      setIsAddingTower(false);
    }
  };

  return (
    <>
    <div className="space-y-5">

      {projects.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No project details available.
        </div>
      ) : (
        projects.map((project, projectIndex) => {

          const projectFields = [
            {
              key: "projectName",
              label: "Legal Entity Name",
              value: project.projectName,
            },
            {
              key: "projectType",
              label: "Entity Type",
              value: project.projectType,
            },
            {
              key: "projectStatus",
              label: "Project Status",
              value: project.projectStatus,
            },
            {
              key: "contactPerson",
              label: "Contact Person",
              value: project.contactPerson,
            },
            {
              key: "gstin",
              label: "GSTIN",
              value: project.gstin,
            },
            {
              key: "pan",
              label: "PAN",
              value: project.pan,
            },
            {
              key: "projectLocation",
              label: "Location",
              value: project.projectLocation,
            },
            {
              key: "city",
              label: "City",
              value: project.city,
            },
            {
              key: "state",
              label: "State",
              value: project.state,
            },
            {
              key: "pincode",
              label: "PIN Code",
              value: project.pincode,
            },
            {
              key: "status",
              label: "Record Status",
              value: project.status,
            },
            {
              key: "towerCount",
              label: "Total Towers",
              value: project.towerCount ?? project.towers?.length,
            },
            {
              key: "expectedTimeline",
              label: "Expected Timeline",
              value: project.expectedTimeline,
            },
            {
              key: "fireAuthority",
              label: "Governing Fire Authority",
              value: project.fireAuthority,
            },
            {
              key: "projectDescription",
              label: "Project Description",
              value: project.projectDescription,
              fullWidth: true,
            },
            {
              key: "fireRequirements",
              label: "Fire Safety Requirements",
              value: project.fireRequirements,
              fullWidth: true,
            },
          ];

          const towers = towerOverrides[project.id] || project.towers || [];

          return (
            <div key={project.id || projectIndex} className="space-y-4">

         
              <DetailCard
                title="Initial Legal Entity / Project Details"
                subtitle="Initial information about the prospect's legal entity / project."
                fields={projectFields}
              />

            
              <section className="overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-sm">

                <div className="flex flex-col md:flex-row gap-2 items-center justify-between border-b border-slate-300 bg-slate-100 px-4 py-3.5">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">
                      Buildings / Towers
                    </h3>

                    <p className="mt-1 text-[11px] text-slate-500">
                      Tower information and floor-wise configuration.
                    </p>
                  </div>

                  <div className="flex items-center flex-wrap gap-2 md:gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedProjectId(project.id);
                        setTowerBuildings([]);
                        setShowTowerModal(true);
                      }}
                      className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-1 md:py-1.5 lg:py-2 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-blue-700 hover:shadow-md active:scale-95 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                    >
                      <Plus size={18} strokeWidth={2.5} />
                      New Tower
                    </button>

                    <span className="rounded-full border border-blue-400 bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                      {towers.length} Towers
                    </span>
                  </div>
                </div>

                <div className="space-y-3 p-4">

                  {towers.length > 0 ? (
                    towers.map((tower, index) => (
                      <TowerCard
                        key={tower.id || index}
                        tower={tower}
                        index={index}
                      />
                    ))
                  ) : (
                    <p className="py-6 text-center text-xs text-slate-500">
                      No tower details available.
                    </p>
                  )}

                </div>
              </section>

            </div>
          );
        })
      )}

    </div>


    {showTowerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-5">
          <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <h2 className="text-base font-semibold text-slate-800">
                Add Tower / Building
              </h2>

              <button
                type="button"
                onClick={() => setShowTowerModal(false)}
                disabled={isAddingTower}
                className="rounded-md p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                aria-label="Close tower form"
              >
                <X size={18} />
              </button>
            </div>

            <div className="overflow-y-auto p-4">
              <TowerBuildingSection
                towerBuildings={towerBuildings}
                setTowerBuildings={setTowerBuildings}
                showAddTowerButton={false}
                autoAddInitialTower

              />
            </div>

            <div className="flex justify-end border-t border-slate-200 px-4 py-3">
              <button
                type="button"
                onClick={handleAddTowers}
                disabled={isAddingTower}
                className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
              >
                {isAddingTower ? "Saving..." : "Save Tower"}
              </button>
            </div>
          </div>
        </div>
    )}

    </>
  );
}
