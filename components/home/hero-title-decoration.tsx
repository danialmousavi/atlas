import { AssetImage } from "@/components/ui/asset-image";
import { IconBadge } from "@/components/ui/icon-badge";

interface HeroTitleDecorationProps {
  cameraSrc?: string;
  scaleSrc?: string;
}

export function HeroTitleDecoration({ cameraSrc, scaleSrc }: HeroTitleDecorationProps) {
  return (
    <span className="inline-flex items-center" aria-hidden="true">
      <IconBadge tone="solid" size="hero" className="relative z-10 -rotate-12">
        <AssetImage
          src={cameraSrc}
          alt=""
          width={32}
          height={32}
          className="size-[22px] object-contain sm:size-[26px] lg:size-8"
        />
      </IconBadge>
      <IconBadge tone="glass" size="hero" className="relative -mr-2 rotate-12 sm:-mr-3 lg:-mr-4">
        <AssetImage
          src={scaleSrc}
          alt=""
          width={32}
          height={32}
          className="size-[22px] object-contain sm:size-[26px] lg:size-8"
        />
      </IconBadge>
    </span>
  );
}
