"use client";

import { useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Avatar, isSafeAvatarSrc } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/auth-context";
import {
  AUTH_PREFERENCE,
  type AuthPreference,
  type AuthUser,
  type AuthUserRelation,
} from "@/features/auth/types";
import { useUpdateEmployee } from "@/features/employees/queries/use-employees";
import { GENDER, type Gender, type UpdateEmployeeInput } from "@/features/employees/types";
import { formatCurrency, formatDate } from "@/lib/utils/format";

export interface ProfileFormValues {
  name: string;
  aliasName: string;
  avatar: string;
  phone: string;
  gender: "" | Gender;
  dob: string;
  authPreference: AuthPreference;
  designation: string;
  workLocation: string;
}

const KNOWN_DISPLAY_KEYS = new Set([
  "id",
  "_id",
  "username",
  "name",
  "aliasName",
  "email",
  "phone",
  "role",
  "userType",
  "status",
  "isEmailVerified",
  "isPhoneVerified",
  "requiresProfileCompletion",
  "authPreference",
  "avatar",
  "gender",
  "dob",
  "designation",
  "department",
  "doj",
  "salary",
  "employmentType",
  "company",
  "reportingManager",
  "workLocation",
  "dateOfLeaving",
  "lastLogin",
  "isActive",
  "createdAt",
  "updatedAt",
]);

const HIDDEN_KEYS = new Set([
  "password",
  "passwordHash",
  "accessToken",
  "refreshToken",
  "__v",
]);

const selectClassName =
  "rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-400";

function toDateInputValue(value: string | null | undefined): string {
  if (!value) return "";
  const match = value.match(/^\d{4}-\d{2}-\d{2}/);
  return match ? match[0] : "";
}

function toInitialValues(user: AuthUser): ProfileFormValues {
  const gender =
    user.gender === GENDER.MALE || user.gender === GENDER.FEMALE || user.gender === GENDER.OTHER
      ? user.gender
      : "";

  return {
    name: user.name ?? "",
    aliasName: user.aliasName ?? "",
    avatar: user.avatar ?? "",
    phone: user.phone ?? "",
    gender,
    dob: toDateInputValue(user.dob),
    authPreference: user.authPreference ?? AUTH_PREFERENCE.PASSWORD,
    designation: user.designation ?? "",
    workLocation: user.workLocation ?? "",
  };
}

function optionalText(value: string): string | null {
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

const MAX_AVATAR_DIMENSION = 512;
const MAX_AVATAR_FILE_BYTES = 5 * 1024 * 1024;

/** Resize a selected image file in the browser so it fits cleanly in employee PUT payloads. */
function readAvatarFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Please select an image file (JPG, PNG, or WebP)."));
      return;
    }
    if (file.size > MAX_AVATAR_FILE_BYTES) {
      reject(new Error("Profile photo must be smaller than 5 MB."));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Unable to read the selected image."));
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (!result) {
        reject(new Error("Unable to read the selected image."));
        return;
      }

      const image = new Image();
      image.onerror = () => reject(new Error("Invalid image file."));
      image.onload = () => {
        const scale = Math.min(1, MAX_AVATAR_DIMENSION / Math.max(image.width, image.height));
        const width = Math.max(1, Math.round(image.width * scale));
        const height = Math.max(1, Math.round(image.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext("2d");
        if (!context) {
          resolve(result);
          return;
        }
        context.drawImage(image, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      image.src = result;
    };
    reader.readAsDataURL(file);
  });
}

/** Normalize form fields into the employee PUT payload. */
export function buildProfileUpdateInput(values: ProfileFormValues): UpdateEmployeeInput {
  return {
    name: values.name.trim(),
    aliasName: optionalText(values.aliasName),
    avatar: optionalText(values.avatar),
    phone: values.phone.trim(),
    gender: values.gender || null,
    dob: values.dob || null,
    authPreference: values.authPreference,
    designation: optionalText(values.designation),
    workLocation: optionalText(values.workLocation),
  };
}

function formatEnumLabel(value: string | null | undefined): string {
  if (!value) return "—";
  return value
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatGender(value: string | null | undefined): string {
  if (!value) return "—";
  const upper = value.trim().toUpperCase();
  if (upper === "M") return "Male";
  if (upper === "F") return "Female";
  if (upper === "O") return "Other";
  return formatEnumLabel(value);
}

function formatRelation(value: string | AuthUserRelation | null | undefined): string {
  if (!value) return "—";
  if (typeof value === "string") return value;
  return value.label ?? value.name ?? value.username ?? value.email ?? value.id ?? value._id ?? "—";
}

function humanizeKey(key: string): string {
  return key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatExtraValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "number") return String(value);
  if (typeof value === "string") {
    if (/^\d{4}-\d{2}-\d{2}T/.test(value)) return formatDate(value);
    return value;
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return "None";
    return value.map((item) => formatExtraValue(item)).join(", ");
  }
  if (typeof value === "object") {
    const record = value as Record<string, unknown>;
    if (typeof record.label === "string") return record.label;
    if (typeof record.name === "string") return record.name;
    if (typeof record.title === "string") return record.title;
    return JSON.stringify(value);
  }
  return String(value);
}

function DetailItem({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{label}</dt>
      <dd className="mt-1 break-words text-sm font-medium text-zinc-900 dark:text-zinc-100">
        {value}
      </dd>
    </div>
  );
}

function getExtraEntries(user: AuthUser): Array<[string, unknown]> {
  return Object.entries(user).filter(
    ([key, value]) =>
      !KNOWN_DISPLAY_KEYS.has(key) &&
      !HIDDEN_KEYS.has(key) &&
      value !== undefined,
  );
}

export function ProfileContent({ user }: { user: AuthUser }) {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const updateEmployee = useUpdateEmployee();

  const [editing, setEditing] = useState(false);
  const [values, setValues] = useState<ProfileFormValues>(() => toInitialValues(user));
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [processingPhoto, setProcessingPhoto] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const extraEntries = getExtraEntries(user);
  const roleLabel = user.role?.label ?? formatEnumLabel(user.role?.name);
  const roleCode = user.role?.name;
  const hasEmploymentFields = Boolean(
    editing ||
      user.designation ||
      user.department ||
      user.company ||
      user.reportingManager ||
      user.workLocation ||
      user.employmentType ||
      user.doj ||
      user.dateOfLeaving ||
      (user.salary !== undefined && user.salary !== null),
  );

  function startEditing() {
    setValues(toInitialValues(user));
    setError(null);
    setNotice(null);
    setEditing(true);
  }

  function cancelEditing() {
    setValues(toInitialValues(user));
    setError(null);
    setEditing(false);
  }

  async function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError(null);
    setProcessingPhoto(true);
    try {
      const dataUrl = await readAvatarFileAsDataUrl(file);
      setValues((prev) => ({ ...prev, avatar: dataUrl }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load selected photo.");
    } finally {
      setProcessingPhoto(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    const payload = buildProfileUpdateInput(values);
    if (!payload.name) {
      setError("Full name is required.");
      return;
    }
    if (payload.avatar && !isSafeAvatarSrc(payload.avatar)) {
      setError("Profile photo must be a valid image URL or uploaded image.");
      return;
    }

    try {
      await updateEmployee.mutateAsync({ id: user.id, input: payload });
      await refreshUser();
      router.refresh();
      setEditing(false);
      setNotice("Profile updated successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update profile.");
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <Avatar
              name={user.name}
              src={editing ? values.avatar : user.avatar}
              tone="accent"
              className="size-14 text-sm"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-lg font-semibold">{user.name}</h2>
                {user.aliasName && (
                  <span className="text-sm text-zinc-500 dark:text-zinc-400">
                    ({user.aliasName})
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">
                {roleLabel}
                {roleCode && roleCode !== roleLabel ? ` (${roleCode})` : ""}
                {user.username ? ` · ${user.username}` : ""}
              </p>
              {editing && (
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    aria-label="Upload profile photo"
                    onChange={(event) => void handleAvatarChange(event)}
                    className="sr-only"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={processingPhoto || updateEmployee.isPending}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {processingPhoto ? "Processing..." : values.avatar ? "Change Photo" : "Upload Photo"}
                  </Button>
                  {values.avatar && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={processingPhoto || updateEmployee.isPending}
                      onClick={() => setValues((prev) => ({ ...prev, avatar: "" }))}
                    >
                      Remove Photo
                    </Button>
                  )}
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">
                    Used for attendance verification
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={user.status === "active" ? "success" : "warning"}>
              {formatEnumLabel(user.status)}
            </Badge>
            {typeof user.isActive === "boolean" && (
              <Badge tone={user.isActive ? "success" : "danger"}>
                {user.isActive ? "Active" : "Inactive"}
              </Badge>
            )}
            <Badge tone={user.requiresProfileCompletion ? "warning" : "success"}>
              {user.requiresProfileCompletion ? "Profile Incomplete" : "Profile Complete"}
            </Badge>
            {!editing ? (
              <Button type="button" variant="secondary" size="sm" onClick={startEditing}>
                Edit Profile
              </Button>
            ) : (
              <>
                <Button
                  type="submit"
                  form="profile-update-form"
                  size="sm"
                  disabled={updateEmployee.isPending}
                >
                  {updateEmployee.isPending ? "Saving..." : "Save Changes"}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={updateEmployee.isPending}
                  onClick={cancelEditing}
                >
                  Cancel
                </Button>
              </>
            )}
          </div>
        </div>
      </Card>

      {notice && !editing && (
        <p
          role="status"
          className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
        >
          {notice}
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
        >
          {error}
        </p>
      )}

      <form id="profile-update-form" onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          <Card title="Identity & Role" description="Core account identity returned by /api/v1/auth/me.">
            <dl className="grid gap-4 sm:grid-cols-2">
              <DetailItem label="Employee Username" value={user.username ?? "—"} />
              <DetailItem
                label="Full Name"
                value={
                  editing ? (
                    <Input
                      id="profile-name"
                      aria-label="Full Name"
                      value={values.name}
                      onChange={(event) => setValues((prev) => ({ ...prev, name: event.target.value }))}
                      disabled={updateEmployee.isPending}
                      required
                    />
                  ) : (
                    user.name
                  )
                }
              />
              <DetailItem
                label="Alias Name"
                value={
                  editing ? (
                    <Input
                      id="profile-alias"
                      aria-label="Alias Name"
                      value={values.aliasName}
                      onChange={(event) => setValues((prev) => ({ ...prev, aliasName: event.target.value }))}
                      disabled={updateEmployee.isPending}
                    />
                  ) : (
                    user.aliasName ?? "—"
                  )
                }
              />
              <DetailItem label="User Type" value={formatEnumLabel(user.userType)} />
              <DetailItem
                label="Role"
                value={roleCode && roleCode !== roleLabel ? `${roleLabel} (${roleCode})` : roleLabel}
              />
              {(editing || user.gender !== undefined) && (
                <DetailItem
                  label="Gender"
                  value={
                    editing ? (
                      <select
                        id="profile-gender"
                        aria-label="Gender"
                        value={values.gender}
                        onChange={(event) =>
                          setValues((prev) => ({
                            ...prev,
                            gender: event.target.value as ProfileFormValues["gender"],
                          }))
                        }
                        disabled={updateEmployee.isPending}
                        className={`w-full ${selectClassName}`}
                      >
                        <option value="">Not specified</option>
                        <option value={GENDER.MALE}>Male</option>
                        <option value={GENDER.FEMALE}>Female</option>
                        <option value={GENDER.OTHER}>Other</option>
                      </select>
                    ) : (
                      formatGender(user.gender)
                    )
                  }
                />
              )}
              {(editing || user.dob !== undefined) && (
                <DetailItem
                  label="Date of Birth"
                  value={
                    editing ? (
                      <Input
                        id="profile-dob"
                        type="date"
                        aria-label="Date of Birth"
                        value={values.dob}
                        onChange={(event) => setValues((prev) => ({ ...prev, dob: event.target.value }))}
                        disabled={updateEmployee.isPending}
                      />
                    ) : (
                      formatDate(user.dob)
                    )
                  }
                />
              )}
            </dl>
          </Card>

          <Card title="Contact & Verification" description="Verified contact channels and sign-in preferences.">
            <dl className="grid gap-4 sm:grid-cols-2">
              <DetailItem
                label="Email Address"
                value={
                  <span className="inline-flex flex-wrap items-center gap-2">
                    <span>{user.email}</span>
                    <Badge tone={user.isEmailVerified ? "success" : "warning"}>
                      {user.isEmailVerified ? "Verified" : "Unverified"}
                    </Badge>
                  </span>
                }
              />
              <DetailItem
                label="Phone Number"
                value={
                  editing ? (
                    <Input
                      id="profile-phone"
                      aria-label="Phone Number"
                      value={values.phone}
                      onChange={(event) => setValues((prev) => ({ ...prev, phone: event.target.value }))}
                      disabled={updateEmployee.isPending}
                    />
                  ) : (
                    <span className="inline-flex flex-wrap items-center gap-2">
                      <span>{user.phone ?? "—"}</span>
                      <Badge tone={user.isPhoneVerified ? "success" : "warning"}>
                        {user.isPhoneVerified ? "Verified" : "Unverified"}
                      </Badge>
                    </span>
                  )
                }
              />
              {(editing || user.authPreference !== undefined) && (
                <DetailItem
                  label="Auth Preference"
                  value={
                    editing ? (
                      <select
                        id="profile-auth-pref"
                        aria-label="Auth Preference"
                        value={values.authPreference}
                        onChange={(event) =>
                          setValues((prev) => ({
                            ...prev,
                            authPreference: event.target.value as AuthPreference,
                          }))
                        }
                        disabled={updateEmployee.isPending}
                        className={`w-full ${selectClassName}`}
                      >
                        <option value={AUTH_PREFERENCE.PASSWORD}>Password</option>
                        <option value={AUTH_PREFERENCE.OTP}>OTP</option>
                        <option value={AUTH_PREFERENCE.BOTH}>Both</option>
                      </select>
                    ) : (
                      formatEnumLabel(user.authPreference)
                    )
                  }
                />
              )}
              <DetailItem
                label="Profile Completion"
                value={user.requiresProfileCompletion ? "Required" : "Completed"}
              />
            </dl>
          </Card>

          {hasEmploymentFields && (
            <Card title="Employment & Organization" description="Department, role assignment, and workplace details.">
              <dl className="grid gap-4 sm:grid-cols-2">
                {(editing || user.designation !== undefined) && (
                  <DetailItem
                    label="Designation"
                    value={
                      editing ? (
                        <Input
                          id="profile-designation"
                          aria-label="Designation"
                          value={values.designation}
                          onChange={(event) =>
                            setValues((prev) => ({ ...prev, designation: event.target.value }))
                          }
                          disabled={updateEmployee.isPending}
                        />
                      ) : (
                        user.designation ?? "—"
                      )
                    }
                  />
                )}
                {user.department !== undefined && (
                  <DetailItem label="Department" value={formatRelation(user.department)} />
                )}
                {user.company !== undefined && (
                  <DetailItem label="Company" value={formatRelation(user.company)} />
                )}
                {user.reportingManager !== undefined && (
                  <DetailItem label="Reporting Manager" value={formatRelation(user.reportingManager)} />
                )}
                {(editing || user.workLocation !== undefined) && (
                  <DetailItem
                    label="Work Location"
                    value={
                      editing ? (
                        <Input
                          id="profile-location"
                          aria-label="Work Location"
                          value={values.workLocation}
                          onChange={(event) =>
                            setValues((prev) => ({ ...prev, workLocation: event.target.value }))
                          }
                          disabled={updateEmployee.isPending}
                        />
                      ) : (
                        user.workLocation ?? "—"
                      )
                    }
                  />
                )}
                {user.employmentType !== undefined && (
                  <DetailItem label="Employment Type" value={formatEnumLabel(user.employmentType)} />
                )}
                {user.doj !== undefined && (
                  <DetailItem label="Date of Joining" value={formatDate(user.doj)} />
                )}
                {user.dateOfLeaving !== undefined && user.dateOfLeaving !== null && (
                  <DetailItem label="Date of Leaving" value={formatDate(user.dateOfLeaving)} />
                )}
                {user.salary !== undefined && user.salary !== null && (
                  <DetailItem label="Salary" value={formatCurrency(user.salary)} />
                )}
              </dl>
            </Card>
          )}

          <Card title="Account & Activity" description="Lifecycle status and timestamps from the server.">
            <dl className="grid gap-4 sm:grid-cols-2">
              <DetailItem label="Account Status" value={formatEnumLabel(user.status)} />
              {typeof user.isActive === "boolean" && (
                <DetailItem label="Active" value={user.isActive ? "Yes" : "No"} />
              )}
              {user.lastLogin !== undefined && (
                <DetailItem label="Last Login" value={formatDate(user.lastLogin)} />
              )}
              {user.createdAt !== undefined && (
                <DetailItem label="Created At" value={formatDate(user.createdAt)} />
              )}
              {user.updatedAt !== undefined && (
                <DetailItem label="Updated At" value={formatDate(user.updatedAt)} />
              )}
            </dl>
          </Card>
        </div>

        {extraEntries.length > 0 && (
          <Card title="Additional API Details" description="Extra fields returned by the authentication profile endpoint.">
            <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {extraEntries.map(([key, value]) => (
                <DetailItem
                  key={key}
                  label={humanizeKey(key)}
                  value={formatExtraValue(value)}
                />
              ))}
            </dl>
          </Card>
        )}
      </form>
    </div>
  );
}
