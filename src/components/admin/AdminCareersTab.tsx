import {
  useRef,
  useState,
  type FormEvent,
} from 'react';

import {
  adminCreateJob,
  adminUpdateJob,
  type AdminJobPayload,
} from '../../lib/api';

import type {
  JobDept,
  JobItem,
  JobEmploymentType,
  JobWorkMode,
  JobSchedule,
  JobStipendType,
} from '../../types';

import type { PendingDelete } from './types';

// =====================================================
// DEPARTMENT OPTIONS
// =====================================================

const DEPARTMENT_OPTIONS: Array<{
  value: JobDept;
  label: string;
}> = [
  {
    value: 'frontend',
    label: 'Frontend Development',
  },
  {
    value: 'backend',
    label: 'Backend Development',
  },
  {
    value: 'full-stack',
    label: 'Full-Stack Development',
  },
  {
    value: 'mobile',
    label: 'Mobile App Development',
  },
  {
    value: 'ai-data',
    label: 'AI, ML & Data',
  },
  {
    value: 'design',
    label: 'UI/UX Design',
  },
  {
    value: 'qa',
    label: 'QA & Software Testing',
  },
  {
    value: 'security',
    label: 'Application Security',
  },
  {
    value: 'cloud',
    label: 'Cloud & DevOps',
  },
  {
    value: 'business-development',
    label: 'Business Development',
  },
  {
    value: 'hr',
    label: 'Human Resources',
  },
];

// =====================================================
// EMPLOYMENT OPTIONS
// =====================================================

const EMPLOYMENT_OPTIONS: JobEmploymentType[] = [
  'Internship',
  'Full-Time',
  'Part-Time',
  'Contract',
];

const WORK_MODE_OPTIONS: Array<{
  value: JobWorkMode;
  label: string;
}> = [
  {
    value: 'Remote',
    label: 'Remote / Online',
  },
  {
    value: 'On-site',
    label: 'On-site / Offline',
  },
  {
    value: 'Hybrid',
    label: 'Hybrid',
  },
];

const SCHEDULE_OPTIONS: JobSchedule[] = [
  'Full-Time',
  'Part-Time',
];

const STIPEND_OPTIONS: JobStipendType[] = [
  'Paid',
  'Unpaid',
  'Not Disclosed',
];

// =====================================================
// FORM STYLES
// =====================================================

const LABEL_CLASS =
  'font-label text-[12px] font-semibold text-light-on-surface';

const INPUT_CLASS = `
  w-full min-w-0
  rounded-lg
  border border-light-outline-variant
  bg-light-surface-container-lowest
  px-3 py-2.5
  font-body text-[13px]
  text-light-on-surface
  focus:outline-none
  focus:border-light-primary
  focus:ring-2
  focus:ring-light-primary/10
  transition-colors duration-200
  disabled:opacity-60
`;

// =====================================================
// FORM STATE
// =====================================================

interface CareerFormState {
  title: string;
  department: JobDept | '';
  employmentType: JobEmploymentType | '';
  workMode: JobWorkMode | '';
  schedule: JobSchedule | '';
  location: string;
  duration: string;
  vacancies: string;
  stipendType: JobStipendType | '';
  summary: string;
  requirements: string;
}

const INITIAL_FORM: CareerFormState = {
  title: '',
  department: '',
  employmentType: '',
  workMode: '',
  schedule: '',
  location: '',
  duration: '',
  vacancies: '',
  stipendType: '',
  summary: '',
  requirements: '',
};

// =====================================================
// COMPONENT PROPS
// =====================================================

interface AdminCareersTabProps {
  token: string;
  jobs: JobItem[];
  onReload: () => Promise<void>;
  onToast: (msg: string) => void;
  onError: (err: unknown, fallback: string) => void;
  onRequestDelete: (target: PendingDelete) => void;
}

// =====================================================
// HELPERS
// =====================================================

function getDepartmentLabel(
  department: JobDept
): string {
  if (department === 'engineering') {
    return 'Software Development (Legacy)';
  }

  if (department === 'internship') {
    return 'Internships (Legacy)';
  }

  return (
    DEPARTMENT_OPTIONS.find(
      option => option.value === department
    )?.label || department
  );
}

function needsJobUpdate(job: JobItem): boolean {
  return (
    job.department === 'engineering' ||
    job.department === 'internship' ||
    !job.workMode ||
    typeof job.vacancies !== 'number' ||
    (
      job.employmentType
        .trim()
        .toLowerCase() === 'internship' &&
      !job.duration?.trim()
    )
  );
}

// =====================================================
// ADMIN CAREERS TAB
// =====================================================

export function AdminCareersTab({
  token,
  jobs,
  onReload,
  onToast,
  onError,
  onRequestDelete,
}: AdminCareersTabProps) {
  const formRef = useRef<HTMLFormElement>(null);

  const submittingRef = useRef(false);

  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [form, setForm] =
    useState<CareerFormState>({
      ...INITIAL_FORM,
    });

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [formError, setFormError] =
    useState('');

  const [legacyNotice, setLegacyNotice] =
    useState('');

  const isInternship =
    form.employmentType === 'Internship';

  const isContract =
    form.employmentType === 'Contract';

  const showSchedule =
    isInternship || isContract;

  const openJobs = jobs.filter(
    job => job.vacancies !== 0
  ).length;

  const closedJobs = jobs.filter(
    job => job.vacancies === 0
  ).length;

  const incompleteJobs = jobs.filter(
    needsJobUpdate
  ).length;

  // ===================================================
  // FIELD UPDATE
  // ===================================================

  const updateField = <
    K extends keyof CareerFormState
  >(
    field: K,
    value: CareerFormState[K]
  ) => {
    setForm(previous => ({
      ...previous,
      [field]: value,
    }));

    setFormError('');
  };

  // ===================================================
  // EMPLOYMENT TYPE CHANGE
  // ===================================================

  const changeEmploymentType = (
    value: JobEmploymentType | ''
  ) => {
    setForm(previous => ({
      ...previous,

      employmentType: value,

      schedule:
        value === 'Internship' ||
        value === 'Contract'
          ? previous.schedule
          : '',

      duration:
        value === 'Internship' ||
        value === 'Contract'
          ? previous.duration
          : '',

      stipendType:
        value === 'Internship'
          ? previous.stipendType
          : '',
    }));

    setFormError('');
  };

  // ===================================================
  // RESET FORM
  // ===================================================

  const resetForm = () => {
    setEditingId(null);

    setForm({
      ...INITIAL_FORM,
    });

    setFormError('');
    setLegacyNotice('');
  };

  // ===================================================
  // EDIT EXISTING JOB
  // ===================================================

  const startEdit = (job: JobItem) => {
    if (submittingRef.current) {
      return;
    }

    const validDepartment =
      DEPARTMENT_OPTIONS.some(
        option =>
          option.value === job.department
      );

    const employmentType =
      EMPLOYMENT_OPTIONS.find(
        option =>
          option.toLowerCase() ===
          job.employmentType
            .trim()
            .toLowerCase()
      ) || '';

    // Old internship department records may have used
    // Full-Time or Part-Time as a work schedule.
    const ambiguousInternship =
      job.department === 'internship' &&
      employmentType !== 'Internship';

    setEditingId(job.id);

    setForm({
      title: job.title,

      department: validDepartment
        ? job.department
        : '',

      employmentType: ambiguousInternship
        ? ''
        : employmentType,

      workMode: job.workMode || '',

      schedule: job.schedule || '',

      location: job.location,

      duration: job.duration || '',

      vacancies:
        typeof job.vacancies === 'number'
          ? String(job.vacancies)
          : '',

      stipendType: job.stipendType || '',

      summary: job.summary || '',

      requirements: job.requirements || '',
    });

    setFormError('');

    if (
      !validDepartment ||
      !employmentType ||
      ambiguousInternship ||
      !job.workMode ||
      typeof job.vacancies !== 'number'
    ) {
      setLegacyNotice(
        `This is an existing job record. Previous department: ${
          getDepartmentLabel(job.department)
        }. Previous employment type: ${
          job.employmentType
        }. Please confirm the new department, employment type, work mode and vacancy information before saving.`
      );
    } else {
      setLegacyNotice('');
    }

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    formRef.current?.scrollIntoView({
      behavior: reducedMotion
        ? 'auto'
        : 'smooth',
      block: 'start',
    });
  };

  // ===================================================
  // FORM SUBMISSION
  // ===================================================

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (submittingRef.current) {
      return;
    }

    setFormError('');

    const title = form.title.trim();

    const location = form.location.trim();

    const duration = form.duration.trim();

    if (
      !title ||
      !form.department ||
      !form.employmentType ||
      !form.workMode ||
      !location
    ) {
      setFormError(
        'Please complete all required fields.'
      );

      return;
    }

    if (
      !DEPARTMENT_OPTIONS.some(
        option =>
          option.value === form.department
      )
    ) {
      setFormError(
        'Please select a valid department.'
      );

      return;
    }

    const vacancies =
      form.vacancies.trim() === ''
        ? NaN
        : Number(form.vacancies);

    if (
      !Number.isSafeInteger(vacancies) ||
      vacancies < 0
    ) {
      setFormError(
        'Enter a valid vacancy count of zero or greater.'
      );

      return;
    }

    if (isInternship && !duration) {
      setFormError(
        'Internship duration is required.'
      );

      return;
    }

    const payload: AdminJobPayload = {
      title,

      department: form.department,

      employmentType: form.employmentType,

      workMode: form.workMode,

      schedule:
        showSchedule && form.schedule
          ? form.schedule
          : undefined,

      location,

      duration:
        (isInternship || isContract) &&
        duration
          ? duration
          : undefined,

      vacancies,

      stipendType:
        isInternship && form.stipendType
          ? form.stipendType
          : undefined,

      summary: form.summary.trim(),

      requirements: form.requirements.trim(),
    };

    submittingRef.current = true;

    setIsSubmitting(true);

    const currentEditingId = editingId;

    try {
      if (currentEditingId) {
        await adminUpdateJob(
          token,
          currentEditingId,
          payload
        );
      } else {
        await adminCreateJob(
          token,
          payload
        );
      }

      onToast(
        currentEditingId
          ? 'Job posting updated successfully.'
          : 'Job posting published successfully.'
      );

      resetForm();

      // A refresh failure must not be reported
      // as a failed job creation or update.
      try {
        await onReload();
      } catch (reloadError) {
        onError(
          reloadError,
          'Job saved successfully, but the listings could not be refreshed.'
        );
      }

    } catch (error) {
      onError(
        error,
        currentEditingId
          ? 'Failed to update job.'
          : 'Failed to create job.'
      );

    } finally {
      submittingRef.current = false;

      setIsSubmitting(false);
    }
  };

  // ===================================================
  // COMPONENT UI
  // ===================================================

  return (
    <div className="flex flex-col gap-6">

      {/* Career Statistics */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">

        <div className="p-4 rounded-xl bg-white border border-light-outline-variant">
          <span className="font-label text-[11px] text-slate-500">
            Published Jobs
          </span>

          <p className="mt-1 font-headline text-[25px] font-semibold text-brand-navy tabular-nums">
            {jobs.length}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100">
          <span className="font-label text-[11px] text-emerald-700">
            Open Positions
          </span>

          <p className="mt-1 font-headline text-[25px] font-semibold text-emerald-700 tabular-nums">
            {openJobs}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
          <span className="font-label text-[11px] text-slate-500">
            Closed Positions
          </span>

          <p className="mt-1 font-headline text-[25px] font-semibold text-slate-700 tabular-nums">
            {closedJobs}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-amber-50 border border-amber-100">
          <span className="font-label text-[11px] text-amber-700">
            Needs Updated Details
          </span>

          <p className="mt-1 font-headline text-[25px] font-semibold text-amber-700 tabular-nums">
            {incompleteJobs}
          </p>
        </div>

      </div>

      {/* Main Admin Layout */}
      <div className="
        grid grid-cols-1
        xl:grid-cols-12
        gap-6 items-start
      ">

        {/* Career Form */}
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="
            xl:col-span-5
            scroll-mt-28
            p-5 lg:p-6
            rounded-xl bg-white
            border border-light-outline-variant
            shadow-sm
          "
        >

          {/* Form Heading */}
          <div className="
            flex items-center gap-3
            pb-4 mb-5
            border-b border-slate-100
          ">

            <div className="
              w-10 h-10
              flex items-center justify-center
              rounded-lg
              bg-blue-50 text-light-primary
            ">
              <span
                className="material-symbols-outlined text-[23px]"
                aria-hidden="true"
              >
                {editingId
                  ? 'edit_document'
                  : 'post_add'}
              </span>
            </div>

            <h2 className="
              font-title
              text-[17px]
              font-semibold
              text-brand-navy
            ">
              {editingId
                ? 'Edit Career Job'
                : 'Post New Career Job'}
            </h2>

          </div>

          {/* Existing Record Notice */}
          {legacyNotice && (
            <div className="
              mb-4 p-3
              rounded-lg
              bg-amber-50
              border border-amber-100
              font-body text-[12px]
              leading-relaxed
              text-amber-800
            ">
              {legacyNotice}
            </div>
          )}

          {/* Disable fields while saving */}
          <fieldset
            disabled={isSubmitting}
            className="
              flex flex-col gap-4
              min-w-0
              disabled:opacity-70
            "
          >

            {/* Job Title */}
            <label className="flex flex-col gap-1.5">

              <span className={LABEL_CLASS}>
                Job Title *
              </span>

              <input
                type="text"
                required
                maxLength={180}
                value={form.title}
                onChange={event =>
                  updateField(
                    'title',
                    event.target.value
                  )
                }
                placeholder="Frontend Developer Intern"
                className={INPUT_CLASS}
              />

            </label>

            {/* Department & Employment */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

              <label className="flex flex-col gap-1.5">

                <span className={LABEL_CLASS}>
                  Department *
                </span>

                <select
                  required
                  value={form.department}
                  onChange={event =>
                    updateField(
                      'department',
                      event.target.value as JobDept | ''
                    )
                  }
                  className={INPUT_CLASS}
                >
                  <option value="">
                    Select department
                  </option>

                  {DEPARTMENT_OPTIONS.map(option => (
                    <option
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </option>
                  ))}
                </select>

              </label>

              <label className="flex flex-col gap-1.5">

                <span className={LABEL_CLASS}>
                  Employment Type *
                </span>

                <select
                  required
                  value={form.employmentType}
                  onChange={event =>
                    changeEmploymentType(
                      event.target.value as
                        JobEmploymentType | ''
                    )
                  }
                  className={INPUT_CLASS}
                >
                  <option value="">
                    Select employment type
                  </option>

                  {EMPLOYMENT_OPTIONS.map(option => (
                    <option
                      key={option}
                      value={option}
                    >
                      {option}
                    </option>
                  ))}
                </select>

              </label>

            </div>

            {/* Work Mode & Work Schedule */}
            <div
              className={`
                grid grid-cols-1 gap-3
                ${showSchedule
                  ? 'sm:grid-cols-2'
                  : ''}
              `}
            >

              <label className="flex flex-col gap-1.5">

                <span className={LABEL_CLASS}>
                  Work Mode *
                </span>

                <select
                  required
                  value={form.workMode}
                  onChange={event =>
                    updateField(
                      'workMode',
                      event.target.value as
                        JobWorkMode | ''
                    )
                  }
                  className={INPUT_CLASS}
                >
                  <option value="">
                    Select work mode
                  </option>

                  {WORK_MODE_OPTIONS.map(option => (
                    <option
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </option>
                  ))}
                </select>

              </label>

              {showSchedule && (
                <label className="flex flex-col gap-1.5">

                  <span className={LABEL_CLASS}>
                    Work Schedule
                  </span>

                  <select
                    value={form.schedule}
                    onChange={event =>
                      updateField(
                        'schedule',
                        event.target.value as
                          JobSchedule | ''
                      )
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="">
                      Select schedule
                    </option>

                    {SCHEDULE_OPTIONS.map(option => (
                      <option
                        key={option}
                        value={option}
                      >
                        {option}
                      </option>
                    ))}
                  </select>

                </label>
              )}

            </div>

            {/* Location & Vacancies */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

              <label className="flex flex-col gap-1.5">

                <span className={LABEL_CLASS}>
                  Location *
                </span>

                <input
                  type="text"
                  required
                  maxLength={180}
                  value={form.location}
                  onChange={event =>
                    updateField(
                      'location',
                      event.target.value
                    )
                  }
                  placeholder="Ahmedabad, India"
                  className={INPUT_CLASS}
                />

              </label>

              <label className="flex flex-col gap-1.5">

                <span className={LABEL_CLASS}>
                  Vacancies *
                </span>

                <input
                  type="number"
                  required
                  min={0}
                  step={1}
                  max={Number.MAX_SAFE_INTEGER}
                  value={form.vacancies}
                  onChange={event =>
                    updateField(
                      'vacancies',
                      event.target.value
                    )
                  }
                  placeholder="5"
                  className={INPUT_CLASS}
                />

                <span className="font-body text-[10px] text-slate-500">
                  Enter 0 to close applications.
                </span>

              </label>

            </div>

            {/* Internship or Contract Duration */}
            {(isInternship || isContract) && (
              <div
                className={`
                  grid grid-cols-1 gap-3
                  ${isInternship
                    ? 'sm:grid-cols-2'
                    : ''}
                `}
              >

                <label className="flex flex-col gap-1.5">

                  <span className={LABEL_CLASS}>
                    {isInternship
                      ? 'Internship Duration *'
                      : 'Contract Duration'}
                  </span>

                  <input
                    type="text"
                    required={isInternship}
                    maxLength={80}
                    value={form.duration}
                    onChange={event =>
                      updateField(
                        'duration',
                        event.target.value
                      )
                    }
                    placeholder="3 Months"
                    className={INPUT_CLASS}
                  />

                </label>

                {/* Internship Stipend Status */}
                {isInternship && (
                  <label className="flex flex-col gap-1.5">

                    <span className={LABEL_CLASS}>
                      Stipend Status
                    </span>

                    <select
                      value={form.stipendType}
                      onChange={event =>
                        updateField(
                          'stipendType',
                          event.target.value as
                            JobStipendType | ''
                        )
                      }
                      className={INPUT_CLASS}
                    >
                      <option value="">
                        Select status
                      </option>

                      {STIPEND_OPTIONS.map(option => (
                        <option
                          key={option}
                          value={option}
                        >
                          {option}
                        </option>
                      ))}
                    </select>

                  </label>
                )}

              </div>
            )}

            {/* Role Summary */}
            <label className="flex flex-col gap-1.5">

              <span className={LABEL_CLASS}>
                Role Summary
              </span>

              <textarea
                rows={4}
                maxLength={1200}
                value={form.summary}
                onChange={event =>
                  updateField(
                    'summary',
                    event.target.value
                  )
                }
                placeholder="Describe the role, responsibilities and learning opportunities."
                className={`${INPUT_CLASS} resize-y`}
              />

              <span className="
                self-end
                font-body
                text-[10px]
                text-slate-400
                tabular-nums
              ">
                {form.summary.length}/1200
              </span>

            </label>

            {/* Key Requirements */}
            <label className="flex flex-col gap-1.5">

              <span className={LABEL_CLASS}>
                Key Requirements
              </span>

              <textarea
                rows={4}
                maxLength={1200}
                value={form.requirements}
                onChange={event =>
                  updateField(
                    'requirements',
                    event.target.value
                  )
                }
                placeholder="Required skills, education, qualifications and experience."
                className={`${INPUT_CLASS} resize-y`}
              />

              <span className="
                self-end
                font-body
                text-[10px]
                text-slate-400
                tabular-nums
              ">
                {form.requirements.length}/1200
              </span>

            </label>

            {/* Form Validation Error */}
            {formError && (
              <div
                role="alert"
                className="
                  p-3 rounded-lg
                  bg-red-50
                  border border-red-100
                  font-body text-[12px]
                  text-red-700
                "
              >
                {formError}
              </div>
            )}

            {/* Submit & Cancel */}
            <div className="
              flex items-center gap-3
              pt-3 border-t border-slate-100
            ">

              <button
                type="submit"
                disabled={isSubmitting}
                className="
                  flex-1
                  inline-flex items-center justify-center
                  gap-2 px-4 py-3
                  rounded-lg
                  bg-light-primary text-white
                  font-label text-[13px]
                  font-semibold
                  hover:bg-brand-navy
                  transition-colors
                  cursor-pointer
                  disabled:opacity-50
                  disabled:cursor-not-allowed
                "
              >
                {isSubmitting && (
                  <span
                    aria-hidden="true"
                    className="
                      w-4 h-4
                      rounded-full
                      border-2 border-white/30
                      border-t-white
                      motion-safe:animate-spin
                    "
                  />
                )}

                {isSubmitting
                  ? 'Saving...'
                  : editingId
                    ? 'Save Changes'
                    : 'Publish Job Posting'}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="
                    px-4 py-3
                    rounded-lg
                    border border-light-outline-variant
                    font-label text-[12px]
                    font-medium
                    text-slate-600
                    hover:bg-slate-50
                    cursor-pointer
                  "
                >
                  Cancel
                </button>
              )}

            </div>

          </fieldset>

        </form>

        {/* Published Job Listings */}
        <div className="xl:col-span-7 flex flex-col gap-4">

          <div className="flex items-center justify-between gap-3">

            <h2 className="
              font-title
              text-[18px]
              font-semibold
              text-brand-navy
              tabular-nums
            ">
              Published Openings ({jobs.length})
            </h2>

          </div>

          {jobs.length === 0 ? (

            <div className="
              p-10 rounded-xl
              border border-light-outline-variant
              bg-white
              text-center
              font-body text-[13px]
              text-slate-500
            ">
              No open positions published yet.
            </div>

          ) : (

            jobs.map(job => {
              const closed =
                job.vacancies === 0;

              const needsUpdate =
                needsJobUpdate(job);

              const currentlyEditing =
                editingId === job.id;

              return (
                <article
                  key={job.id}
                  className={`
                    p-4 lg:p-5
                    flex flex-col
                    sm:flex-row sm:items-center
                    justify-between gap-4
                    rounded-xl bg-white
                    border shadow-sm
                    transition-colors
                    ${
                      currentlyEditing
                        ? 'border-light-primary'
                        : 'border-light-outline-variant'
                    }
                  `}
                >

                  {/* Job Details */}
                  <div className="
                    flex flex-col gap-2
                    min-w-0 flex-1
                  ">

                    <div className="
                      flex flex-wrap items-center
                      gap-2
                    ">

                      <span className="
                        font-label
                        text-[11px]
                        text-light-primary
                        font-medium
                      ">
                        {getDepartmentLabel(
                          job.department
                        )}
                      </span>

                      <span
                        className={`
                          px-2 py-0.5
                          rounded-full
                          font-label text-[10px]
                          font-semibold
                          ${
                            closed
                              ? 'bg-slate-100 text-slate-600'
                              : 'bg-emerald-50 text-emerald-700'
                          }
                        `}
                      >
                        {closed ? 'Closed' : 'Open'}
                      </span>

                      {needsUpdate && (
                        <span className="
                          px-2 py-0.5
                          rounded-full
                          bg-amber-50
                          text-amber-700
                          font-label text-[10px]
                          font-semibold
                        ">
                          Update Details
                        </span>
                      )}

                    </div>

                    <h3 className="
                      font-title
                      text-[15px] lg:text-[16px]
                      font-semibold
                      text-brand-navy
                      break-words
                    ">
                      {job.title}
                    </h3>

                    {/* Job Metadata */}
                    <div className="
                      flex flex-wrap items-center
                      gap-x-3 gap-y-1
                      font-body text-[12px]
                      text-slate-600
                    ">

                      <span>
                        {job.employmentType}
                      </span>

                      {job.workMode && (
                        <span>
                          · {job.workMode === 'Remote'
                            ? 'Remote / Online'
                            : job.workMode}
                        </span>
                      )}

                      {job.schedule &&
                        job.schedule !== job.employmentType && (
                          <span>
                            · {job.schedule}
                          </span>
                      )}

                      {job.duration && (
                        <span>
                          · {job.duration}
                        </span>
                      )}

                      {typeof job.vacancies === 'number' && (
                        <span>
                          · {job.vacancies}{' '}
                          {job.vacancies === 1
                            ? 'Vacancy'
                            : 'Vacancies'}
                        </span>
                      )}

                    </div>

                    {/* Location */}
                    <div className="
                      flex items-center gap-1.5
                      text-slate-500
                    ">
                      <span
                        className="material-symbols-outlined text-[16px]"
                        aria-hidden="true"
                      >
                        location_on
                      </span>

                      <span className="font-body text-[12px]">
                        {job.location}
                      </span>
                    </div>

                  </div>

                  {/* Job Actions */}
                  <div className="
                    flex sm:flex-col
                    gap-2 shrink-0
                  ">

                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() =>
                        startEdit(job)
                      }
                      className="
                        inline-flex items-center justify-center
                        gap-1.5
                        px-4 py-2
                        rounded-lg
                        border border-light-primary/30
                        text-light-primary
                        font-label text-[12px]
                        font-medium
                        hover:bg-blue-50
                        cursor-pointer
                        disabled:opacity-50
                        disabled:cursor-not-allowed
                      "
                    >
                      <span
                        className="material-symbols-outlined text-[16px]"
                        aria-hidden="true"
                      >
                        edit
                      </span>

                      Edit
                    </button>

                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() =>
                        onRequestDelete({
                          kind: 'job',
                          id: job.id,
                          label: job.title,
                          title: 'Remove Job Posting?',
                        })
                      }
                      className="
                        inline-flex items-center justify-center
                        gap-1.5
                        px-4 py-2
                        rounded-lg
                        border border-red-200
                        text-red-600
                        font-label text-[12px]
                        font-medium
                        hover:bg-red-50
                        cursor-pointer
                        disabled:opacity-50
                        disabled:cursor-not-allowed
                      "
                    >
                      <span
                        className="material-symbols-outlined text-[16px]"
                        aria-hidden="true"
                      >
                        delete
                      </span>

                      Remove
                    </button>

                  </div>

                </article>
              );
            })

          )}

        </div>

      </div>

    </div>
  );
}