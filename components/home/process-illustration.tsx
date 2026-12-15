import Image from "next/image";
import type { ReactNode } from "react";
import { IconBox } from "@/components/ui/icon-box";
import { PolicyIcon, ProtectionIcon, ScaleIcon, SupportIcon } from "./process-icons";
import styles from "./how-it-works.module.css";

export interface ProcessIllustrationProps {
  scaleSrc?: string;
  icons?: {
    protection?: ReactNode;
    policy?: ReactNode;
    support?: ReactNode;
    scale?: ReactNode;
  };
}

export function ProcessIllustration({ scaleSrc, icons }: ProcessIllustrationProps) {
  return (
    <div className={styles.illustration} aria-hidden="true">
      <div className={styles.blocks}>
        {Array.from({ length: 6 }, (_, index) => (
          <span key={index} />
        ))}
      </div>
      <IconBox className={styles.protection}>{icons?.protection ?? <ProtectionIcon />}</IconBox>
      <IconBox tone="neutral" className={styles.policy}>
        {icons?.policy ?? <PolicyIcon />}
      </IconBox>
      <IconBox tone="neutral" className={styles.support}>
        {icons?.support ?? <SupportIcon />}
      </IconBox>
      <IconBox className={styles.scale}>
        {icons?.scale ??
          (scaleSrc ? <Image src={scaleSrc} alt="" width={24} height={24} /> : <ScaleIcon />)}
      </IconBox>
    </div>
  );
}
