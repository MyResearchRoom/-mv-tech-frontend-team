
// import { useEffect, useState } from 'react';
// import { X, UserPlus, Pencil, Eye, EyeOff } from 'lucide-react';

// import {
//   FormImageUpload,
//   FormInput,
//   FormSelect,
// } from '@/components/common/FormFields';

// const employeeRoles = [
//   'DESIGN HEAD',
//   'INVENTORY MANAGER',
//   'PROJECT MANAGER',
//   'ACCOUNT MANAGER',
//   'CLIENT MANAGER',
// ];

// const genders = ['male', 'female'];

// function Section({ number, title, subtitle, children }) {
//   return (
//     <section className="overflow-hidden rounded-xl border border-slate-200">
//       <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3">
//         <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-600 text-xs font-semibold text-white">
//           {number}
//         </span>

//         <div>
//           <h2 className="text-sm font-semibold text-slate-800">
//             {title}
//           </h2>
//           {subtitle && (
//             <p className="text-[11px] text-slate-500">{subtitle}</p>
//           )}
//         </div>
//       </div>

//       <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2">
//         {children}
//       </div>
//     </section>
//   );
// }

// function Field({ children, span = false }) {
//   return <div className={span ? 'sm:col-span-2' : ''}>{children}</div>;
// }

// export default function AddEmployeeModal({
//   open,
//   onClose,
//   onSubmit,
//   employee = null,
//   isEdit = false,
// }) {
//   const [error, setError] = useState('');
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [showPassword, setShowPassword] = useState(false);
//   const [selectedProfileFile, setSelectedProfileFile] = useState(null);
//   const [profilePreviewUrl, setProfilePreviewUrl] = useState('');

//   useEffect(() => {
//     if (open) {
//       setError('');
//       setIsSubmitting(false);
//       setShowPassword(false);
//       setSelectedProfileFile(null);
//     }
//   }, [open, employee?.id]);

//   useEffect(() => {
//     if (!selectedProfileFile) {
//       setProfilePreviewUrl(
//         typeof employee?.profile === 'string' ? employee.profile : ''
//       );
//       return undefined;
//     }

//     const previewUrl = URL.createObjectURL(selectedProfileFile);
//     setProfilePreviewUrl(previewUrl);

//     return () => URL.revokeObjectURL(previewUrl);
//   }, [employee?.profile, selectedProfileFile]);

//   if (!open) return null;

//   const handleSubmit = async (event) => {
//     event.preventDefault();
//     setError('');

//     const form = event.currentTarget;

//     if (!form.reportValidity()) return;

//     const formData = new FormData(form);

//     const employeePayload = {
//       name: formData.get('name')?.trim() || '',
//       email: formData.get('email')?.trim().toLowerCase() || '',
//       mobileNumber: formData.get('mobileNumber')?.trim() || '',
//       role: formData.get('role') || '',
//       gender: formData.get('gender') || null,
//       profile: selectedProfileFile?.size ? selectedProfileFile : null,
//     };

//     if (!isEdit) {
//       employeePayload.password = formData.get('password') || '';
//     }

//     if (!employeePayload.name) {
//       setError('Please enter employee name.');
//       return;
//     }

//     if (!employeePayload.role) {
//       setError('Please select an employee role.');
//       return;
//     }

//     try {
//       setIsSubmitting(true);

//       const result = await onSubmit?.(employeePayload);

//       // Keep modal open if API validation or submission fails.
//       if (result === false) return;

//       form.reset();
//       setError('');
//       onClose?.();
//     } catch (submitError) {
//       setError(
//         submitError?.message || 'Unable to save employee details.'
//       );
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   return (
//     <div
//       className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-3 sm:p-6"
//       onMouseDown={(event) => {
//         if (
//           event.target === event.currentTarget &&
//           !isSubmitting
//         ) {
//           onClose?.();
//         }
//       }}
//     >
//       <div
//         role="dialog"
//         aria-modal="true"
//         aria-labelledby="employee-modal-title"
//         className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
//       >
//         {/* Header */}
//         <header className="flex shrink-0 items-start justify-between border-b border-slate-200 px-5 py-4 sm:px-7">
//           <div>
//             <p className="text-[10px] font-bold tracking-[0.2em] text-brand-600">
//               EMPLOYEE MANAGEMENT
//             </p>

//             <h1
//               id="employee-modal-title"
//               className="mt-1 text-xl font-semibold text-slate-900"
//             >
//               {isEdit ? 'Edit Employee' : 'Add New Employee'}
//             </h1>

//             <p className="mt-1 text-xs text-slate-500">
//               {isEdit
//                 ? 'Update employee details and account information.'
//                 : 'Add employee details and configure their account access.'}
//             </p>
//           </div>

//           <button
//             type="button"
//             aria-label="Close"
//             disabled={isSubmitting}
//             onClick={onClose}
//             className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50 disabled:opacity-50"
//           >
//             <X size={18} />
//           </button>
//         </header>

//         {/* Form */}
//         <form
//           key={`${isEdit ? 'edit' : 'add'}-${employee?.id || 'new'}`}
//           onSubmit={handleSubmit}
//           className="flex min-h-0 flex-1 flex-col"
//         >
//           <div className="thin-scroll min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-6">
//             <Section
//               number="1"
//               title="Employee Details"
//               subtitle="Basic personal and contact information"
//             >
//               <Field>
//                 <FormInput
//                   label="Employee Name"
//                   name="name"
//                   placeholder="Enter employee name"
//                   defaultValue={employee?.name || ''}
//                   required
//                   minLength={2}
//                 />
//               </Field>

//               <Field>
//                 <FormInput
//                   label="Email Address"
//                   name="email"
//                   type="email"
//                   placeholder="employee@example.com"
//                   defaultValue={employee?.email || ''}
//                   required
//                 />
//               </Field>

//               <Field>
//                 <FormInput
//                   label="Mobile Number"
//                   name="mobileNumber"
//                   type="tel"
//                   placeholder="Enter mobile number"
//                   defaultValue={employee?.mobileNumber || ''}
//                   required
//                   pattern="[0-9]{10}"
//                   title="Mobile number must contain exactly 10 digits"
//                 />
//               </Field>

//               <Field>
//                 <FormSelect
//                   label="Role"
//                   name="role"
//                   required
//                   options={employeeRoles}
//                   defaultValue={employee?.role || ''}
//                 />
//               </Field>

//               <Field>
//                 <FormSelect
//                   label="Gender"
//                   name="gender"
//                   options={genders}
//                   defaultValue={employee?.gender || ''}
//                 />
//               </Field>

//               {!isEdit && (
//                 <Field>
//                   <div className="relative">
//                     <FormInput
//                       label="Password"
//                       name="password"
//                       type={showPassword ? 'text' : 'password'}
//                       placeholder="Enter password"
//                       required
//                       minLength={8}
//                       autoComplete="new-password"
//                       title="Password must contain at least 8 characters"
//                       className="pr-10"
//                     />
//                     <button
//                       type="button"
//                       aria-label={showPassword ? 'Hide password' : 'Show password'}
//                       aria-pressed={showPassword}
//                       onClick={() => setShowPassword((visible) => !visible)}
//                       className="absolute right-2 top-[31px] rounded-md p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
//                     >
//                       {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
//                     </button>
//                   </div>
//                 </Field>
//               )}

//               <Field span>
//                 <FormImageUpload
//                   label="Employee Profile Image"
//                   name="profile"
//                   accept="image/png,image/jpeg,image/jpg"
//                   imageLabel="profile picture"
//                   previewUrl={profilePreviewUrl}
//                   fileName={selectedProfileFile?.name}
//                   onChange={setSelectedProfileFile}
//                   hint={
//                     isEdit
//                       ? 'Optional: upload a new image to replace the existing profile image.'
//                       : 'Optional: upload PNG or JPG image.'
//                   }
//                 />
//               </Field>
//             </Section>

//             {error && (
//               <p
//                 role="alert"
//                 className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
//               >
//                 {error}
//               </p>
//             )}
//           </div>

//           {/* Footer */}
//           <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-4 py-3 sm:px-6">
//             <p className="text-[11px] text-slate-500">
//               Fields marked with an asterisk are required.
//             </p>

//             <div className="flex items-center gap-2">
//               <button
//                 type="button"
//                 disabled={isSubmitting}
//                 onClick={onClose}
//                 className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
//               >
//                 Cancel
//               </button>

//               <button
//                 type="submit"
//                 disabled={isSubmitting}
//                 className="flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
//               >
//                 {isEdit ? <Pencil size={16} /> : <UserPlus size={16} />}
//                 {isSubmitting
//                   ? 'Saving...'
//                   : isEdit
//                     ? 'Update Employee'
//                     : 'Add Employee'}
//               </button>
//             </div>
//           </footer>
//         </form>
//       </div>
//     </div>
//   );
// }




import { useEffect, useState } from 'react';
import { X, UserPlus, Pencil, Eye, EyeOff } from 'lucide-react';

import {
  FormImageUpload,
  FormInput,
  FormSelect,
  FormTextarea,
  FormFile,
} from '@/components/common/FormFields';

const employeeRoles = [
  'DESIGN HEAD',
  'INVENTORY MANAGER',
  'PROJECT MANAGER',
  'ACCOUNT MANAGER',
  'CLIENT MANAGER',
];

const genders = ['Male', 'Female', 'Other'];
const employeeTypes = ['Full Time', 'Part Time', 'Contract', 'Intern', 'Temporary'];
const employmentStatuses = ['Active', 'Probation', 'Notice Period', 'Inactive', 'Terminated'];
const defaultDepartments = [
  'Administration',
  'Accounts & Finance',
  'Engineering',
  'Production',
  'Quality',
  'Sales & Marketing',
  'Human Resources',
  'Operations',
  'IT',
  'Other',
];

function Section({ number, title, subtitle, children }) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200">
      <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-xs font-semibold text-white">
          {number}
        </span>
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-slate-800">{title}</h2>
          {subtitle && <p className="text-[11px] text-slate-500">{subtitle}</p>}
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2">
        {children}
      </div>
    </section>
  );
}

function Field({ children, span = false }) {
  return <div className={`min-w-0 ${span ? 'sm:col-span-2' : ''}`}>{children}</div>;
}

const toOptions = (items, keys = ['name', 'label', 'companyName']) =>
  (Array.isArray(items) ? items : [])
    .map((item) => {
      if (typeof item === 'string') return item;
      const key = keys.find((candidate) => item?.[candidate]);
      return key ? item[key] : '';
    })
    .filter(Boolean);

const valueOf = (formData, name) => formData.get(name)?.toString().trim() || '';

export default function AddEmployeeModal({
  open,
  onClose,
  onSubmit,
  employee = null,
  isEdit = false,
  companies = [],
  departments = defaultDepartments,
  designations = [],
  reportingManagers = [],
  employeeId = '',
}) {
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [selectedProfileFile, setSelectedProfileFile] = useState(null);
  const [profilePreviewUrl, setProfilePreviewUrl] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setIsSubmitting(false);
    setShowPassword(false);
    setSelectedProfileFile(null);
  }, [open, employee?.id]);

  useEffect(() => {
    if (!selectedProfileFile) {
      setProfilePreviewUrl(
        typeof employee?.profile === 'string' ? employee.profile : ''
      );
      return undefined;
    }

    const previewUrl = URL.createObjectURL(selectedProfileFile);
    setProfilePreviewUrl(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [employee?.profile, selectedProfileFile]);

  if (!open) return null;

  const companyOptions = toOptions(companies, ['companyName', 'name', 'label']);
  const departmentOptions = toOptions(departments, ['departmentName', 'name', 'label']);
  const designationOptions = toOptions(designations, ['designationName', 'designation', 'name', 'label']);
  const managerOptions = toOptions(reportingManagers, ['employeeName', 'fullName', 'name', 'label']);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    const formData = new FormData(form);
    const basicSalaryValue = formData.get('basicSalary');
    const grossSalaryValue = formData.get('grossSalary');

    const employeePayload = {
      // Keep existing fields for compatibility with the current employee API.
      name: `${valueOf(formData, 'firstName')} ${valueOf(formData, 'lastName')}`.trim(),
      email: valueOf(formData, 'emailAddress').toLowerCase(),
      mobileNumber: valueOf(formData, 'mobileNumber'),
      role: valueOf(formData, 'role'),
      gender: valueOf(formData, 'gender') || null,
      profile: selectedProfileFile?.size ? selectedProfileFile : null,

      firstName: valueOf(formData, 'firstName'),
      lastName: valueOf(formData, 'lastName'),
      dateOfBirth: valueOf(formData, 'dateOfBirth') || null,
      emailAddress: valueOf(formData, 'emailAddress').toLowerCase(),
      currentAddress: valueOf(formData, 'currentAddress'),
      emergencyContactName: valueOf(formData, 'emergencyContactName'),
      emergencyContactNumber: valueOf(formData, 'emergencyContactNumber'),

      employeeId: valueOf(formData, 'employeeId') || employeeId || '',
      companyName: valueOf(formData, 'companyName'),
      department: valueOf(formData, 'department'),
      designation: valueOf(formData, 'designation'),
      dateOfJoining: valueOf(formData, 'dateOfJoining') || null,
      employeeType: valueOf(formData, 'employeeType'),
      reportingManager: valueOf(formData, 'reportingManager'),
      workEmail: valueOf(formData, 'workEmail').toLowerCase(),
      employmentStatus: valueOf(formData, 'employmentStatus'),

      salaryType: valueOf(formData, 'salaryType'),
      basicSalary: basicSalaryValue === '' ? null : Number(basicSalaryValue),
      grossSalary: grossSalaryValue === '' ? null : Number(grossSalaryValue),
      bankName: valueOf(formData, 'bankName'),
      accountHolderName: valueOf(formData, 'accountHolderName'),
      bankAccountNumber: valueOf(formData, 'bankAccountNumber'),
      ifscCode: valueOf(formData, 'ifscCode').toUpperCase(),
      panNumber: valueOf(formData, 'panNumber').toUpperCase(),

      aadhaarNumber: valueOf(formData, 'aadhaarNumber'),
      panCardDocument: formData.get('panCardDocument')?.size
        ? formData.get('panCardDocument')
        : null,
      resumeDocument: formData.get('resumeDocument')?.size
        ? formData.get('resumeDocument')
        : null,
    };

    if (!isEdit) employeePayload.password = formData.get('password') || '';

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (employeePayload.dateOfBirth && new Date(employeePayload.dateOfBirth) >= today) {
      setError('Date of birth must be earlier than today.');
      return;
    }

    if (
      employeePayload.dateOfBirth &&
      employeePayload.dateOfJoining &&
      new Date(employeePayload.dateOfJoining) <= new Date(employeePayload.dateOfBirth)
    ) {
      setError('Date of joining must be after date of birth.');
      return;
    }

    if (
      employeePayload.basicSalary !== null &&
      employeePayload.grossSalary !== null &&
      employeePayload.basicSalary > employeePayload.grossSalary
    ) {
      setError('Basic salary cannot be greater than gross salary.');
      return;
    }

    if (!employeePayload.role) {
      setError('Please select an employee role.');
      return;
    }

    try {
      setIsSubmitting(true);
      const result = await onSubmit?.(employeePayload);
      if (result === false) return;

      form.reset();
      setSelectedProfileFile(null);
      setError('');
      onClose?.();
    } catch (submitError) {
      setError(submitError?.message || 'Unable to save employee details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-2 sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) onClose?.();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="employee-modal-title"
        className="flex max-h-[95dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <header className="flex shrink-0 items-start justify-between border-b border-slate-200 px-4 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="text-[10px] font-bold tracking-[0.2em] text-brand-600">
              EMPLOYEE MANAGEMENT
            </p>
            <h1 id="employee-modal-title" className="mt-1 text-lg font-semibold text-slate-900 sm:text-xl">
              {isEdit ? 'Edit Employee' : 'Add New Employee'}
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              {isEdit
                ? 'Update employee details and employment information.'
                : 'Add personal, employment, salary and account details.'}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close"
            disabled={isSubmitting}
            onClick={onClose}
            className="ml-3 rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </header>

        <form
          key={`${isEdit ? 'edit' : 'add'}-${employee?.id || 'new'}`}
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="thin-scroll min-h-0 flex-1 space-y-4 overflow-y-auto px-3 py-4 sm:px-6">
            <Section number="1" title="Personal Details" subtitle="Personal identity and contact information">
              <Field span>
                <FormImageUpload
                  label="Employee Photo"
                  name="profile"
                  accept="image/png,image/jpeg,image/jpg"
                  imageLabel="employee photo"
                  previewUrl={profilePreviewUrl}
                  fileName={selectedProfileFile?.name}
                  onChange={setSelectedProfileFile}
                  hint="Optional. Upload a JPG or PNG image."
                />
              </Field>
              <Field>
                <FormInput label="Name" name="firstName" required minLength={2} maxLength={50} placeholder="Enter name" defaultValue={employee?.firstName || employee?.name?.split(' ')[0] || ''} pattern="[A-Za-z][A-Za-z .'-]*" title="Enter a valid first name." />
              </Field>
              {/* <Field>
                <FormInput label="Last Name" name="lastName" required minLength={2} maxLength={50} placeholder="Enter last name" defaultValue={employee?.lastName || employee?.name?.split(' ').slice(1).join(' ') || ''} pattern="[A-Za-z][A-Za-z .'-]*" title="Enter a valid last name." />
              </Field> */}
              <Field>
                <FormSelect label="Gender" name="gender" required options={genders} defaultValue={employee?.gender || ''} />
              </Field>
              <Field>
                <FormInput label="Date of Birth" name="dateOfBirth" type="date" required defaultValue={employee?.dateOfBirth?.slice?.(0, 10) || ''} />
              </Field>
              <Field>
                <FormInput label="Mobile Number" name="mobileNumber" type="tel" required inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} placeholder="10-digit mobile number" defaultValue={employee?.mobileNumber || ''} title="Enter a valid 10-digit Indian mobile number." />
              </Field>
              <Field>
                <FormInput label="Email Address" name="emailAddress" type="email" required maxLength={100} placeholder="employee@example.com" defaultValue={employee?.emailAddress || employee?.email || ''} />
              </Field>
               <Field>
                <FormInput label="Aadhaar Number" name="aadhaarNumber" inputMode="numeric" pattern="[0-9]{12}" maxLength={12} placeholder="12-digit Aadhaar number" defaultValue={employee?.aadhaarNumber || ''} title="Aadhaar number must contain exactly 12 digits." />
              </Field>
              <Field>
                <FormTextarea label="Current Address" name="currentAddress" required rows={2} maxLength={500} placeholder="Enter current address" defaultValue={employee?.currentAddress || ''} />
              </Field>
               <Field>
                <FormTextarea label="Permanant Address" name="currentAddress" required rows={2} maxLength={500} placeholder="Enter current address" defaultValue={employee?.currentAddress || ''} />
              </Field>
              <Field>
                <FormInput label="Emergency Contact Name" name="emergencyContactName" required minLength={2} maxLength={100} placeholder="Contact person name" defaultValue={employee?.emergencyContactName || ''} />
              </Field>
              <Field>
                <FormInput label="Emergency Contact Number" name="emergencyContactNumber" type="tel" required inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} placeholder="10-digit mobile number" defaultValue={employee?.emergencyContactNumber || ''} title="Enter a valid 10-digit Indian mobile number." />
              </Field>
            </Section>

            <Section number="2" title="Company & Employment Details" subtitle="Employment information and reporting structure">
              <Field>
                <FormInput label="Employee ID" name="employeeId" readOnly defaultValue={employee?.employeeId || employeeId} placeholder="Auto-generated by system" hint="Employee ID is generated automatically." />
              </Field>
              <Field>
                <FormSelect label="Company Name" name="companyName" required options={companyOptions} defaultValue={employee?.companyName || ''} />
              </Field>
              <Field>
                <FormSelect label="Department" name="department" required options={departmentOptions} defaultValue={employee?.department || ''} />
              </Field>
              <Field>
                <FormSelect label="Designation" name="designation" required options={designationOptions} defaultValue={employee?.designation || ''} />
              </Field>
              <Field>
                <FormInput label="Date of Joining" name="dateOfJoining" type="date" required defaultValue={employee?.dateOfJoining?.slice?.(0, 10) || ''} />
              </Field>
              <Field>
                <FormSelect label="Employee Type" name="employeeType" required options={employeeTypes} defaultValue={employee?.employeeType || ''} />
              </Field>
              <Field>
                <FormSelect label="Reporting Manager" name="reportingManager" options={managerOptions} defaultValue={employee?.reportingManager || ''} />
              </Field>
              <Field>
                <FormInput label="Work Email" name="workEmail" type="email" required maxLength={100} placeholder="name@company.com" defaultValue={employee?.workEmail || ''} />
              </Field>
              <Field>
                <FormSelect label="Employment Status" name="employmentStatus" required options={employmentStatuses} defaultValue={employee?.employmentStatus || 'Active'} />
              </Field>
              <Field>
                <FormSelect label="Role" name="role" required options={employeeRoles} defaultValue={employee?.role || ''} />
              </Field>
              {!isEdit && (
                <Field>
                  <div className="relative">
                    <FormInput
                      label="Password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      maxLength={64}
                      autoComplete="new-password"
                      placeholder="Create login password"
                      title="Password must contain at least 8 characters."
                      className="pr-10"
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      aria-pressed={showPassword}
                      onClick={() => setShowPassword((visible) => !visible)}
                      className="absolute right-2 top-[31px] rounded-md p-1.5 text-slate-500 transition hover:bg-slate-100"
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </Field>
              )}
            </Section>

            <Section number="3" title="Banking Details" subtitle="Basic bank account information">
              <Field>
                <FormInput label="Bank Name" name="bankName" maxLength={100} placeholder="Enter bank name" defaultValue={employee?.bankName || ''} />
              </Field>
              <Field>
                <FormInput label="Account Holder Name" name="accountHolderName" maxLength={100} placeholder="Name as per bank account" defaultValue={employee?.accountHolderName || ''} />
              </Field>
              <Field>
                <FormInput label="Bank Account Number" name="bankAccountNumber" inputMode="numeric" pattern="[0-9]{9,18}" maxLength={18} placeholder="9 to 18 digits" defaultValue={employee?.bankAccountNumber || ''} title="Account number must contain 9 to 18 digits." />
              </Field>
              <Field>
                <FormInput label="IFSC Code" name="ifscCode" maxLength={11} pattern="[A-Za-z]{4}0[A-Za-z0-9]{6}" placeholder="ABCD0123456" defaultValue={employee?.ifscCode || ''} title="Enter a valid 11-character IFSC code." />
              </Field>
              <Field>
                <FormInput label="PAN Number" name="panNumber" maxLength={10} pattern="[A-Za-z]{5}[0-9]{4}[A-Za-z]" placeholder="ABCDE1234F" defaultValue={employee?.panNumber || ''} title="Enter a valid PAN number." />
              </Field>
            </Section>

            <Section number="4" title="Employee Documents" subtitle="Identity details and optional document uploads">
              <Field>
                <FormFile label="PAN Card" name="panCardDocument" accept=".pdf,.png,.jpg,.jpeg" hint="Optional. PDF, JPG or PNG." />
              </Field>
               <Field>
                <FormFile label="Aadhaar Card" name="panCardDocument" accept=".pdf,.png,.jpg,.jpeg" hint="Optional. PDF, JPG or PNG." />
              </Field>
              <Field>
                <FormFile label="Resume" name="resumeDocument" accept=".pdf,.doc,.docx" hint="Optional. PDF or Word document." />
              </Field>
            </Section>

            {error && (
              <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}
          </div>

          <footer className="flex shrink-0 flex-col gap-3 border-t border-slate-200 bg-slate-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-[11px] text-slate-500">Fields marked with an asterisk are required.</p>
            <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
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
                className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isEdit ? <Pencil size={16} /> : <UserPlus size={16} />}
                {isSubmitting ? 'Saving...' : isEdit ? 'Update Employee' : 'Add Employee'}
              </button>
            </div>
          </footer>
        </form>
      </div>
    </div>
  );
}

