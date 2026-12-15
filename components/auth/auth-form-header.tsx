import type { ReactNode } from "react";
import { AssetImage } from "@/components/ui/asset-image";
import { IconBox } from "@/components/ui/icon-box";
import { assets } from "@/config/assets";
import { cn } from "@/lib/cn";
import type { AuthStepProps } from "./auth-flow";
import styles from "./auth-form.module.css";

interface HeaderProps extends AuthStepProps {
  title: string;
  children: ReactNode;
  centered?: boolean;
}

/** Associate the dialog with the current step's title and instructions. */
export function AuthFormHeader({
  titleId,
  descriptionId,
  title,
  children,
  centered,
  onClose,
}: HeaderProps) {
  return (
    <div className={centered ? "text-center" : undefined}>
      <div className={centered ? undefined : "flex items-center gap-2"}>
        <IconBox
          tone="orange"
          className={cn(styles.iconBox, "border-neutral-200")}
          aria-hidden="true"
        >
          <AssetImage
            src={assets.icons.userForm}
            alt=""
            width={22}
            height={22}
            className={styles.icon}
          />
        </IconBox>
        <h2
          id={titleId}
          className={cn(
            styles.title,
            centered && "mt-3",
            "font-heading font-bold text-neutral-900",
          )}
        >
          {title}
        </h2>
        {!centered && (
          <button
            type="button"
            aria-label="بستن"
            onClick={onClose}
            className="ms-auto -me-3 grid size-[42px] shrink-0 place-items-center rounded-xl hover:bg-neutral-100"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="m5 5 14 14M19 5 5 19" />
            </svg>
          </button>
        )}
      </div>
      <div id={descriptionId} className={cn(styles.description, "text-neutral-600")}>
        {children}
      </div>
    </div>
  );
}
