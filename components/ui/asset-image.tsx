"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";

export interface AssetImageProps {
  src?: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  loading?: "eager" | "lazy";
  fetchPriority?: "high" | "low" | "auto";
  fallback?: ReactNode;
}

/** Keeps an intentional placeholder until the corresponding Figma export is supplied. */
export function AssetImage({ src, alt, fallback, ...props }: AssetImageProps) {
  const [failedSrc, setFailedSrc] = useState<string>();
  if (!src || failedSrc === src) return <>{fallback}</>;
  return <Image {...props} src={src} alt={alt} onError={() => setFailedSrc(src)} />;
}
