"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { menuKeys } from "@/features/menus/queries/private-menu-options";
import { menuService } from "@/features/menus/services/menu.service";
import type { Role } from "@/features/roles/types";

const selectClassName =
  "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-400";

export function MenuCopySection({
  roles,
  rolesPending,
}: {
  roles: readonly Role[];
  rolesPending: boolean;
}) {
  const client = useQueryClient();
  const [sourceRoleId, setSourceRoleId] = useState("");
  const [targetRoleId, setTargetRoleId] = useState("");
  const [replace, setReplace] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "status" | "alert"; message: string } | null>(null);

  const copyMutation = useMutation({
    mutationFn: menuService.copyRoleMenus,
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: menuKeys.all }),
        client.invalidateQueries({ queryKey: ["roles"] }),
      ]);
    },
  });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    if (!sourceRoleId || !targetRoleId) {
      setFeedback({ tone: "alert", message: "Select both source and target roles." });
      return;
    }
    if (sourceRoleId === targetRoleId) {
      setFeedback({ tone: "alert", message: "Source and target roles must be different." });
      return;
    }

    try {
      await copyMutation.mutateAsync({ sourceRoleId, targetRoleId, replace });
      setFeedback({
        tone: "status",
        message: replace
          ? "Menus copied and previous target role menus replaced."
          : "Menus copied and merged with target role menus.",
      });
    } catch (err) {
      setFeedback({
        tone: "alert",
        message: err instanceof Error ? err.message : "Unable to copy role menus.",
      });
    }
  }

  return (
    <Card
      title="Copy Menus Between Roles"
      description="Duplicate assigned menus from one role to another."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="copy-source-role" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Copy From (Source Role)
            </label>
            <select
              id="copy-source-role"
              value={sourceRoleId}
              onChange={(event) => setSourceRoleId(event.target.value)}
              disabled={rolesPending || copyMutation.isPending}
              className={selectClassName}
            >
              <option value="">Choose source role...</option>
              {roles.map((role) => (
                <option key={role._id} value={role._id}>
                  {role.label} ({role.name}) · {role.menus?.length ?? 0} menus
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="copy-target-role" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Copy To (Target Role)
            </label>
            <select
              id="copy-target-role"
              value={targetRoleId}
              onChange={(event) => setTargetRoleId(event.target.value)}
              disabled={rolesPending || copyMutation.isPending}
              className={selectClassName}
            >
              <option value="">Choose target role...</option>
              {roles
                .filter((role) => role._id !== sourceRoleId)
                .map((role) => (
                  <option key={role._id} value={role._id}>
                    {role.label} ({role.name}) · {role.menus?.length ?? 0} menus
                  </option>
                ))}
            </select>
          </div>
        </div>

        <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-zinc-200 px-3.5 py-2.5 text-sm dark:border-zinc-800">
          <input
            type="checkbox"
            checked={replace}
            onChange={(event) => setReplace(event.target.checked)}
            disabled={copyMutation.isPending}
            className="mt-0.5"
          />
          <span>
            <span className="font-medium text-zinc-900 dark:text-zinc-100">
              Replace existing menus
            </span>
            <span className="block text-xs text-zinc-500 dark:text-zinc-400">
              When checked, removes the target role&apos;s previous menus before copying.
            </span>
          </span>
        </label>

        {feedback && (
          <p
            role={feedback.tone}
            className={
              feedback.tone === "alert"
                ? "text-sm font-medium text-red-600 dark:text-red-400"
                : "text-sm font-medium text-emerald-700 dark:text-emerald-400"
            }
          >
            {feedback.message}
          </p>
        )}

        <Button type="submit" disabled={copyMutation.isPending || rolesPending}>
          {copyMutation.isPending ? "Copying..." : "Copy Menus"}
        </Button>
      </form>
    </Card>
  );
}
