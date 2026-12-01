"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { BrandLogo } from "./brand-logo";
import { Icon } from "./icons";
import { LoginTrigger } from "./login-drawer";
import styles from "./public.module.css";

const navigation = [{ href: "/", label: "Home" }, { href: "/about", label: "About us" }, { href: "/services", label: "Our services" }, { href: "/contact", label: "Contact" }];

export function PublicHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return <header className={styles.header}>
    <div className={`${styles.container} ${styles.headerInner}`}>
      <Link href="/" className={styles.brand} aria-label="Arogya Pharma home" onClick={() => setOpen(false)}>
        <BrandLogo preload />
      </Link>
      <nav className={styles.desktopNav} aria-label="Main navigation">{navigation.map(({ href, label }) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>{label}</Link>)}</nav>
      <div className={styles.headerActions}><ThemeToggle /><LoginTrigger className={styles.portalLink} /><button className={styles.menuButton} type="button" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} aria-controls="public-mobile-nav" onClick={() => setOpen(!open)}><Icon name="menu" /></button></div>
    </div>
    <nav id="public-mobile-nav" className={styles.mobileNav} aria-label="Mobile navigation" hidden={!open} onKeyDown={event => { if (event.key === "Escape") setOpen(false); }}>{navigation.map(({ href, label }) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} onClick={() => setOpen(false)}>{label}</Link>)}<LoginTrigger onOpen={() => setOpen(false)} /></nav>
  </header>;
}
