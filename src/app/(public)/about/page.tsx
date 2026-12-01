import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/public/icons";
import { CareCTA, PageIntro } from "@/components/public/public-shell";
import styles from "@/components/public/public.module.css";

export const metadata: Metadata = { title: "About Us | Arogya Pharma", description: "Get to know Arogya Pharma and our approach to prescription support, clinical consultation, and medicine delivery." };

export default function AboutPage() {
  return <>
    <PageIntro eyebrow="About us" title="Behind every prescription, a person." description="Our approach is simple: listen carefully, make space for questions, and bring pharmacy care closer to everyday life." />
    <section className={styles.section}><div className={`${styles.container} ${styles.storyGrid}`}><div className={styles.storyVisual}><Icon name="heart" width="80" height="80" /><p>For your health.<br />For your <em>everyday.</em></p><span className={styles.storyVisualLabel}>AROGYA PHARMA</span></div><div><p className={styles.eyebrow}>WHO WE ARE</p><h2>Care beyond<br />the counter.</h2><p className={styles.bodyCopy}>Arogya Pharma brings together pharmaceutical care, prescription dispensing, clinical consultation, and doorstep medicine delivery. Our pharmacy, clinical, and delivery teams each play a part in supporting your care.</p><p className={styles.bodyCopy}>We want the journey from a health question to the next step to feel more approachable. That starts with listening, explaining, and helping you understand the support available.</p><Link href="/services" className={styles.button}>Discover our services</Link></div></div></section>
    <section className={styles.faqSection}><div className={styles.container}><div className={styles.centerHeading}><p className={styles.eyebrow}>WHAT GUIDES US</p><h2>Small things that make care feel different.</h2></div><div className={styles.stepsGrid}>{[{ icon: "heart" as const, title: "People come first", text: "Your needs, your questions, and your everyday life are where the conversation begins." }, { icon: "chat" as const, title: "Clarity matters", text: "We make room to talk through prescription requirements, service availability, and your next steps." }, { icon: "leaf" as const, title: "Care stays connected", text: "Pharmacy support, consultation, and delivery work together around the person receiving care." }].map(value => <article className={styles.step} key={value.title}><span className={styles.stepIcon}><Icon name={value.icon} /></span><h3>{value.title}</h3><p>{value.text}</p></article>)}</div></div></section>
    <CareCTA />
  </>;
}
