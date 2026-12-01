import styles from "./public.module.css";
import { Icon } from "./icons";

export function PharmacyIllustration() {
  return <div className={styles.illustration}>
    <div className={styles.illustrationCircle} />
    <svg className={styles.pharmacyDrawing} viewBox="0 0 560 460" role="img" aria-labelledby="pharmacy-art-title">
      <title id="pharmacy-art-title">An Arogya Pharma medicine bag and a delivery scooter, bringing pharmacy care closer to home</title>
      <defs><linearGradient id="bag-shade" x1="0" x2="1"><stop stopColor="#ffffff" /><stop offset="1" stopColor="#e7eee8" /></linearGradient><linearGradient id="scooter-shade" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#1c8b70" /><stop offset="1" stopColor="#075c4b" /></linearGradient></defs>
      <ellipse cx="290" cy="402" rx="216" ry="19" fill="#193b32" opacity=".08" />
      <path d="M92 354c-32-60-15-82 8-53-3-70 26-81 33-29 15-53 40-42 24 6 37-23 47 1 10 28l-21 48" fill="#64a787" /><path d="M103 348h51l-8 52h-35Z" fill="#e2b99b" /><path d="m122 349 5-64" stroke="#377a60" strokeWidth="3" />
      <path d="m163 160 186-12 23 242-222 1Z" fill="url(#bag-shade)" stroke="#d6e1d7" strokeWidth="2" /><path d="m349 148 30 28 13 201-20 13Z" fill="#cdded0" /><path d="M210 173v-38a40 40 0 0 1 80 0v33" fill="none" stroke="#317b60" strokeWidth="9" strokeLinecap="round" />
      <rect x="220" y="224" width="65" height="65" rx="17" fill="#0d735b" /><path d="M245 237h15v13h13v15h-13v13h-15v-13h-13v-15h13Z" fill="#fff" /><text x="253" y="319" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="19" fontWeight="700" fill="#174e3d">Arogya Pharma</text><text x="253" y="339" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="9" letterSpacing="2" fill="#658b77">CARE, DELIVERED.</text>
      <g transform="rotate(-14 400 141)"><rect x="370" y="86" width="53" height="108" rx="8" fill="#fff" stroke="#d0ddd4" strokeWidth="2" /><path d="M378 107h37M378 127h37M378 147h37M378 167h37" stroke="#e6eee8" strokeWidth="14" strokeLinecap="round" /><path d="M386 105h20M386 145h20" stroke="#e4ba91" strokeWidth="12" strokeLinecap="round" /></g>
      <circle cx="345" cy="384" r="27" fill="#183c33" /><circle cx="345" cy="384" r="12" fill="#b5c6b9" /><circle cx="467" cy="384" r="27" fill="#183c33" /><circle cx="467" cy="384" r="12" fill="#b5c6b9" /><path d="M315 375v-34a16 16 0 0 1 16-16h57l14 41h30l9-66h24l20 74H315Z" fill="url(#scooter-shade)" /><path d="m448 302-11-42h-20" fill="none" stroke="#174f40" strokeWidth="8" strokeLinecap="round" /><path d="M332 322h52" stroke="#213f36" strokeWidth="13" strokeLinecap="round" /><rect x="317" y="277" width="61" height="44" rx="7" fill="#edbe9a" /><path d="M341 284h12v10h10v12h-10v9h-12v-9h-9v-12h9Z" fill="#fff6ed" /><rect x="449" y="293" width="15" height="10" rx="4" fill="#f8df92" />
      <path d="M164 85v21m-10-10h20M462 207v16m-8-8h16" stroke="#65a389" strokeWidth="3" strokeLinecap="round" /><circle cx="116" cy="191" r="6" fill="#ebb591" /><circle cx="344" cy="65" r="4" fill="#6da38b" />
    </svg>
    <div className={`${styles.floatingCard} ${styles.careCard}`}><span className={styles.smallIcon}><Icon name="shield" /></span><span><strong>Care you can count on</strong><small>People at the heart of pharmacy</small></span></div>
    <div className={`${styles.floatingCard} ${styles.deliveryCard}`}><span className={styles.smallIcon}><Icon name="truck" /></span><span><strong>Closer to your doorstep</strong><small>Medicine delivery support</small></span></div>
    <span className={styles.artCaption}>A LITTLE CARE GOES A LONG WAY</span>
  </div>;
}
