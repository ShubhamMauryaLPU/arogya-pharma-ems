import type { Metadata } from "next";
import Link from "next/link";
import { services } from "@/components/public/content";
import { Icon } from "@/components/public/icons";
import { CareCTA, PageIntro } from "@/components/public/public-shell";
import styles from "@/components/public/public.module.css";

export const metadata: Metadata = { title: "Our Services | Arogya Pharma", description: "Find prescription support, medicine delivery, clinical consultation, and ongoing pharmacy care at Arogya Pharma." };

export default function ServicesPage() {
  return <>
    <PageIntro eyebrow="Our services" title="A little support for every step." description="From understanding your prescription to exploring delivery options, find the pharmacy service that fits your needs." />
    <section className={styles.section}><div className={styles.container}><nav className={styles.serviceTabs} aria-label="Jump to a service">{services.map(service => <a key={service.id} href={`#${service.id}`}><Icon name={service.icon} width="18" height="18" />{service.title}</a>)}</nav><div className={styles.serviceDetails}>{services.map(service => <article key={service.id} id={service.id} className={styles.serviceDetail}><div><span className={styles.serviceIcon}><Icon name={service.icon} /></span><p className={styles.eyebrow}>{service.label}</p><h2>{service.title}</h2><p className={styles.bodyCopy}>{service.description}</p><Link href="/contact" className={styles.textLink}>Getting started <span aria-hidden="true">+</span></Link></div><div className={styles.serviceIncludes}><h3>How we can help</h3><ul className={styles.checkList}>{service.details.map(detail => <li key={detail}><Icon name="check" />{detail}</li>)}</ul></div></article>)}</div><div className={styles.notice}><Icon name="shield" /><p>Service availability, medicine supply, prescription requirements, delivery times, and any charges must be confirmed with the team. This website does not currently accept orders or appointment bookings.</p></div></div></section>
    <CareCTA />
  </>;
}
