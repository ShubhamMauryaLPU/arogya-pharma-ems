"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/app/_components/ui/button";
import { Input } from "@/app/_components/ui/input";

export function EmployeeForm({
  onSubmit,
  submitLabel = "Save Employee",
}: {
  onSubmit?: (formData: FormData) => Promise<void> | void;
  submitLabel?: string;
}) {
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!onSubmit) return;
    setSubmitting(true);
    try {
      await onSubmit(new FormData(event.currentTarget));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
      <Input id="name" name="name" label="Full Name" required />
      <Input id="email" name="email" type="email" label="Work Email" required />
      <Input id="phone" name="phone" label="Phone Number" required />
      <Input id="designation" name="designation" label="Designation" />
      <Input id="department" name="department" label="Department" />
      <Input id="workLocation" name="workLocation" label="Work Location" />
      <div className="md:col-span-2">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}
