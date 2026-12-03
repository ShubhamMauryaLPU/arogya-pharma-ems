"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { useAuth } from "@/context/auth-context";
import { MenuIcon } from "@/features/menus/components/menu-icon";

/** Shared responsive workspace for every authenticated route. */
export function AppShell({ children }: { children: ReactNode }) {
  const { role } = useAuth();
  const [desktopOpen, setDesktopOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);

  function closeMobile() {
    drawer.current?.close();
  }

  function openMobile() {
    drawer.current?.showModal();
    setMobileOpen(true);
  }

  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const desktop = window.matchMedia("(min-width: 1024px)");
    const handleResize = () => {
      if (desktop.matches) drawer.current?.close();
    };
    handleResize();
    desktop.addEventListener("change", handleResize);
    return () => {
      document.body.style.overflow = previousOverflow;
      desktop.removeEventListener("change", handleResize);
    };
  }, [mobileOpen]);

  return (
    <div className="flex min-h-dvh w-full overflow-x-clip bg-zinc-50 dark:bg-zinc-900">
      <a href="#workspace-content" className="sr-only z-50 rounded-md bg-white p-3 text-zinc-900 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
        <div id="desktop-sidebar" className={`sticky top-0 z-30 hidden h-dvh w-64 shrink-0 ${desktopOpen ? "lg:flex" : ""}`}>
          <Sidebar role={role} />
        </div>
        <div className="sticky top-0 z-40 hidden h-0 w-0 shrink-0 lg:block">
          <button
            type="button"
            className={`absolute top-10 inline-flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 shadow-sm hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800 ${desktopOpen ? "left-0 -translate-x-1/2" : "left-3"}`}
            aria-label={desktopOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={desktopOpen}
            aria-controls="desktop-sidebar"
            onClick={() => setDesktopOpen((open) => !open)}
          >
            <MenuIcon name="Menu" />
          </button>
        </div>

      <dialog
        id="mobile-sidebar"
        ref={drawer}
        aria-label="Workspace navigation"
        onClose={() => setMobileOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeMobile();
        }}
        className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-72 max-w-[calc(100vw-3rem)] border-0 bg-white p-0 text-zinc-900 shadow-xl backdrop:bg-black/50 open:flex lg:hidden dark:bg-zinc-950 dark:text-zinc-100"
      >
        <Sidebar role={role} onNavigate={closeMobile} onClose={closeMobile} />
      </dialog>

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          mobileSidebarOpen={mobileOpen}
          onOpenMobileSidebar={openMobile}
        />
        <main id="workspace-content" tabIndex={-1} className="min-w-0 w-full flex-1 p-3 outline-none sm:p-5 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
