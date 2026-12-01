import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 p-6 dark:bg-zinc-950">
      <div className="w-full max-w-lg rounded-xl border border-zinc-200 bg-white p-8 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
          Arogya Pharma
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">
          Employee Management System
        </h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Role-based staff portal for Super Admins, Admins, Pharmacists, Doctors,
          Delivery Partners, and Staff.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/login"
            className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
          >
            Employee Sign In
          </Link>
          <Link
            href="/dashboard"
            className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            Go to Workspace
          </Link>
        </div>
      </div>
    </main>
  );
}
