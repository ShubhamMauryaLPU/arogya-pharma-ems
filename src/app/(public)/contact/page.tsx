import type { Metadata } from "next";
import Link from "next/link";
import { faqs } from "@/components/public/content";
import { Icon } from "@/components/public/icons";
import { PageIntro } from "@/components/public/public-shell";
import { LoginTrigger } from "@/components/public/login-drawer";
import styles from "@/components/public/public.module.css";

export const metadata: Metadata = { title: "Contact & FAQs | Arogya Pharma", description: "Find answers about Arogya Pharma’s prescriptions, delivery, consultations, and employee portal access." };

export default function ContactPage() {
  return <>
    <PageIntro eyebrow="Contact" title="Let’s find your next step." description="Looking for pharmacy support, delivery information, or help getting started? You’re in the right place." />
    <section className={styles.section}><div className={`${styles.container} ${styles.contactGrid}`}><div className={styles.contactCard}><span className={styles.serviceIcon}><Icon name="chat" /></span><p className={styles.eyebrow}>PHARMACY ENQUIRIES</p><h2>A conversation<br />starts with care.</h2><p className={styles.bodyCopy}>Our public contact details and service hours will be listed here once confirmed. Online enquiries, orders, and bookings are not available yet.</p><div className={styles.contactNote}><strong>Before you get in touch</strong><p>Have your prescription, the service you need, and your questions ready. For delivery enquiries, you’ll also need to confirm your delivery area with the team.</p></div><Link href="/services" className={styles.button}>Explore available services</Link></div><div><p className={styles.eyebrow}>FREQUENTLY ASKED QUESTIONS</p><h2>A few helpful answers.</h2><div className={styles.faqList}>{faqs.map(faq => <details key={faq.question}><summary>{faq.question}<span aria-hidden="true">+</span></summary><p>{faq.answer}</p></details>)}</div><div className={styles.staffCard}><Icon name="shield" /><div><h3>Part of the Arogya Pharma team?</h3><p>Access your staff workspace through the employee portal.</p><LoginTrigger className={styles.textLink}>Employee sign in <span aria-hidden="true">+</span></LoginTrigger></div></div></div></div></section>
  </>;
}
