import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./icons";
import { BrandLogo } from "./brand-logo";
import { PublicHeader } from "./public-header";
import { LoginDrawerProvider, LoginTrigger } from "./login-drawer";
import styles from "./public.module.css";

export function PublicShell({ children, authContent }: { children: ReactNode; authContent?: ReactNode }) {
  return <div className={styles.site}>
    <LoginDrawerProvider authContent={authContent}>
    <a href="#public-content" className={styles.skipLink}>Skip to content</a>
    <div className={styles.announcement}><Icon name="heart" width="15" height="15" /> A little care. A healthier everyday.</div>
    <PublicHeader />
    <main id="public-content" tabIndex={-1}>{children}</main>
    <footer className={styles.footer}>
      <div className={`${styles.container} ${styles.footerGrid}`}>
        <div>
          <Link href="/" className={styles.brand} aria-label="Arogya Pharma home">
            <BrandLogo />
          </Link>
          <p>Thoughtful pharmacy care.<br />Closer to you, every day.</p>
        </div>
        <div><h2>Explore</h2><Link href="/about">About Arogya Pharma</Link><Link href="/services">Our services</Link><Link href="/contact">Contact &amp; FAQs</Link></div>
        <div><h2>How we help</h2><Link href="/services#prescriptions">Prescription support</Link><Link href="/services#delivery">Medicine delivery</Link><Link href="/services#consultation">Clinical consultation</Link></div>
        <div><h2>For our team</h2><p>Already part of Arogya Pharma?</p><LoginTrigger className={styles.footerPortal} /><Link href="/dashboard">Go to workspace</Link></div>
      </div>
      <div className={`${styles.container} ${styles.footerBottom}`}><span>© Arogya Pharma. All rights reserved.</span><span>Made for a healthier everyday.</span></div>
    </footer>
    </LoginDrawerProvider>
  </div>;
}

export function CareCTA() {
  return <section className={styles.cta}><div className={styles.container}><div><span className={styles.eyebrow}>LET’S TAKE THE NEXT STEP</span><h2>Your health deserves a little more care.</h2><p>Explore our pharmacy services and find the right support for you.</p></div><Link href="/contact" className={styles.buttonLight}>Find support</Link></div></section>;
}

export function PageIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <section className={styles.pageIntro}><div className={styles.container}><div className={styles.breadcrumb}><Link href="/">Home</Link><span>/</span><span>{eyebrow}</span></div><p className={styles.eyebrow}>{eyebrow}</p><h1>{title}</h1><p className={styles.introDescription}>{description}</p></div></section>;
}
