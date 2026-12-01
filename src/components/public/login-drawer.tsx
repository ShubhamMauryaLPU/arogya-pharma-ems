"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AuthProvider } from "@/context/auth-context";
import { SignInPanel } from "@/features/auth/components/sign-in-panel";
import { BrandLogo } from "./brand-logo";
import styles from "./public.module.css";

const LoginDrawerContext = createContext<{
  open: boolean;
  openLogin: () => void;
} | null>(null);

export function LoginDrawerProvider({ children, authContent }: {
  children: ReactNode;
  authContent?: ReactNode;
}) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(Boolean(authContent));

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (!dialog.current?.open) dialog.current?.showModal();
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  function handleClose() {
    setOpen(false);
    if (authContent) router.replace("/");
  }

  return (
    <LoginDrawerContext value={{ open, openLogin: () => setOpen(true) }}>
      {children}
      <dialog
        ref={dialog}
        id="employee-login-drawer"
        className={styles.loginDrawer}
        aria-labelledby="login-drawer-title"
        onClose={handleClose}
        onClick={(event) => {
          if (event.target !== event.currentTarget) return;
          const bounds = event.currentTarget.getBoundingClientRect();
          if (event.clientX < bounds.left || event.clientX > bounds.right ||
              event.clientY < bounds.top || event.clientY > bounds.bottom) {
            dialog.current?.close();
          }
        }}
      >
        <div className={styles.drawerHeader}>
          <BrandLogo />
          <button
            type="button"
            className={styles.drawerClose}
            aria-label="Close sign in"
            onClick={() => dialog.current?.close()}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <div className={styles.drawerBody}>
          <p id="login-drawer-title" className={styles.eyebrow}>Employee sign in</p>
          {open && (authContent ?? <AuthProvider><SignInPanel /></AuthProvider>)}
        </div>
        <div className={styles.drawerFooter}>For authorized Arogya Pharma team members.</div>
      </dialog>
    </LoginDrawerContext>
  );
}

export function LoginTrigger({ children = "Employee sign in", className, onOpen }: {
  children?: ReactNode;
  className?: string;
  onOpen?: () => void;
}) {
  const context = useContext(LoginDrawerContext);
  if (!context) throw new Error("LoginTrigger must be used within LoginDrawerProvider");

  return (
    <button
      type="button"
      className={`${styles.loginTrigger} ${className ?? ""}`}
      aria-haspopup="dialog"
      aria-expanded={context.open}
      aria-controls="employee-login-drawer"
      onClick={() => {
        onOpen?.();
        context.openLogin();
      }}
    >
      {children}
    </button>
  );
}
