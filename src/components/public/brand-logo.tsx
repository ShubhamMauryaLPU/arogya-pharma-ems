import Image from "next/image";
import logo from "../../../public/images/Arogya Pharmacy Leaf Logo.png";
import styles from "./public.module.css";

export function BrandLogo({ preload = false }: { preload?: boolean }) {
  return (
    <Image
      src={logo}
      alt="Arogya Pharmacy"
      className={styles.brandLogo}
      sizes="(max-width: 640px) 160px, 224px"
      preload={preload}
    />
  );
}
