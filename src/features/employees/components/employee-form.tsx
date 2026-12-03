"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AUTH_PREFERENCE, type AuthPreference } from "@/features/auth/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { departmentService } from "@/features/departments/services/department.service";
import { employeeService } from "@/features/employees/services/employee.service";
import {
  EMPLOYMENT_TYPE,
  type CreateEmployeeInput,
  type Employee,
  type EmploymentType,
} from "@/features/employees/types";
import { roleService } from "@/features/roles/services/role.service";

const selectClassName =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-teal-400";

function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3 rounded-xl border border-zinc-200/80 bg-zinc-50/50 p-4 dark:border-zinc-800 dark:bg-zinc-900/30">
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
          {title}
        </h3>
        {description && (
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{description}</p>
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

export function EmployeeForm({
  submitLabel = "Create Employee",
  onCancel,
  onSuccess,
}: {
  submitLabel?: string;
  onCancel?: () => void;
  onSuccess?: (employee: Employee) => void;
}) {
  const client = useQueryClient();
  const [authPreference, setAuthPreference] = useState<AuthPreference>(AUTH_PREFERENCE.PASSWORD);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const rolesQuery = useQuery({
    queryKey: ["roles", "employees"],
    queryFn: roleService.listEmployeeRoles,
  });

  const departmentsQuery = useQuery({
    queryKey: ["departments"],
    queryFn: departmentService.list,
  });

  const createMutation = useMutation({
    mutationFn: employeeService.create,
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["employees"] });
    },
  });

  const needsPassword = authPreference !== AUTH_PREFERENCE.OTP;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const form = event.currentTarget;
    const data = new FormData(form);
    const getText = (key: string) => String(data.get(key) ?? "").trim();

    const name = getText("name");
    const email = getText("email");
    const phone = getText("phone");
    const role = getText("role");
    const password = getText("password");

    if (!name || !email || !phone || !role) {
      setErrorMessage("Name, email, phone, and role are required.");
      return;
    }
    if (needsPassword && !password) {
      setErrorMessage("Password is required for password authentication.");
      return;
    }

    const payload: CreateEmployeeInput = {
      name,
      email,
      phone,
      role,
      authPreference,
      ...(password ? { password } : {}),
      ...(getText("designation") ? { designation: getText("designation") } : {}),
      ...(getText("department") ? { department: getText("department") } : {}),
      ...(getText("workLocation") ? { workLocation: getText("workLocation") } : {}),
      ...(getText("employmentType")
        ? { employmentType: getText("employmentType") as EmploymentType }
        : {}),
      ...(getText("doj") ? { doj: getText("doj") } : {}),
      ...(getText("salary") ? { salary: Number(getText("salary")) } : {}),
    };

    try {
      const res = await createMutation.mutateAsync(payload);
      form.reset();
      setAuthPreference(AUTH_PREFERENCE.PASSWORD);
      setSuccessMessage(`Employee "${res.employee.name}" created successfully.`);
      onSuccess?.(res.employee);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Unable to create employee.");
    }
  }

  const roles = rolesQuery.data?.roles ?? [];
  const departments = (departmentsQuery.data?.departments ?? []).filter(
    (dept) => dept.isActive !== false,
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
        <div className="space-y-4">
          <FormSection title="1. Basic Details" description="Primary identity and contact details.">
        <Input
          id="emp-name"
          name="name"
          label="Full Name *"
          placeholder="e.g. Priya Sharma"
          required
        />
        <Input
          id="emp-email"
          name="email"
          type="email"
          label="Work Email *"
          placeholder="priya@arogya.in"
          required
        />
        <Input
          id="emp-phone"
          name="phone"
          label="Phone Number *"
          placeholder="9876543210"
          required
        />
        <Input
          id="emp-location"
          name="workLocation"
          label="Work Location"
          placeholder="e.g. Bengaluru HQ"
        />
      </FormSection>

      <FormSection
        title="2. Role & Security"
        description="Assign an employee role and sign-in method."
      >
        <div className="space-y-1.5">
          <label htmlFor="emp-role" className="block text-sm font-medium">
            Role *
          </label>
          <select
            id="emp-role"
            name="role"
            required
            disabled={rolesQuery.isPending}
            defaultValue=""
            className={selectClassName}
          >
            <option value="" disabled>
              {rolesQuery.isPending ? "Loading roles..." : "Select a role..."}
            </option>
            {roles.map((role) => (
              <option key={role._id} value={role._id}>
                {role.label} ({role.name})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="emp-auth-pref" className="block text-sm font-medium">
            Auth Preference
          </label>
          <select
            id="emp-auth-pref"
            name="authPreference"
            value={authPreference}
            onChange={(event) => setAuthPreference(event.target.value as AuthPreference)}
            className={selectClassName}
          >
            <option value={AUTH_PREFERENCE.PASSWORD}>Password</option>
            <option value={AUTH_PREFERENCE.BOTH}>Password & OTP</option>
            <option value={AUTH_PREFERENCE.OTP}>OTP Only</option>
          </select>
        </div>

        {needsPassword && (
          <div className="sm:col-span-2">
            <Input
              id="emp-password"
              name="password"
              type="password"
              label="Initial Password *"
              placeholder="Minimum 8 characters"
              minLength={8}
              required
            />
          </div>
        )}
      </FormSection>
        </div>

        <FormSection
          title="3. Work & Compensation"
          description="Department, position, and onboarding metadata."
        >
        <div className="space-y-1.5">
          <label htmlFor="emp-department" className="block text-sm font-medium">
            Department
          </label>
          <select
            id="emp-department"
            name="department"
            disabled={departmentsQuery.isPending}
            defaultValue=""
            className={selectClassName}
          >
            <option value="">
              {departmentsQuery.isPending ? "Loading departments..." : "Select department..."}
            </option>
            {departments.map((dept) => {
              const display = dept.label || dept.name;
              return (
                <option key={dept._id} value={display}>
                  {dept.label && dept.name && dept.label !== dept.name
                    ? `${dept.label} (${dept.name})`
                    : display}
                </option>
              );
            })}
          </select>
        </div>

        <Input
          id="emp-designation"
          name="designation"
          label="Designation"
          placeholder="e.g. Sales Head"
        />

        <div className="space-y-1.5">
          <label htmlFor="emp-type" className="block text-sm font-medium">
            Employment Type
          </label>
          <select id="emp-type" name="employmentType" defaultValue="" className={selectClassName}>
            <option value="">Select type...</option>
            <option value={EMPLOYMENT_TYPE.FULL_TIME}>Full Time</option>
            <option value={EMPLOYMENT_TYPE.PART_TIME}>Part Time</option>
            <option value={EMPLOYMENT_TYPE.CONTRACT_TEMP}>Contract / Temp</option>
          </select>
        </div>

        <Input id="emp-doj" name="doj" type="date" label="Date of Joining" />
        <Input
          id="emp-salary"
          name="salary"
          type="number"
          min="0"
          step="any"
          label="Monthly Salary"
          placeholder="0"
        />
      </FormSection>
      </div>

      {errorMessage && (
        <p role="alert" className="text-sm font-medium text-red-600 dark:text-red-400">
          {errorMessage}
        </p>
      )}
      {successMessage && (
        <p role="status" className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
          {successMessage}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
        {onCancel && (
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={createMutation.isPending}
          >
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={createMutation.isPending || rolesQuery.isPending}>
          {createMutation.isPending ? "Creating..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}
