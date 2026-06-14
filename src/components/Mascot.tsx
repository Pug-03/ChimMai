import { useTranslation } from "react-i18next";
import durianMascot from "../assets/durian-mascot.png";

interface MascotProps {
  /** Rendered width in px; height scales to preserve aspect ratio. */
  size?: number;
  /** Kept for API compatibility with earlier SVG mascot; not used by the image. */
  mood?: "happy" | "thinking";
  className?: string;
  /** When true, the px width is dropped so sizing is driven entirely by
   *  `className` (e.g. a viewport-relative hero on the homepage). */
  fill?: boolean;
}

/** App mascot — a cute cartoon durian illustration (transparent PNG). */
export default function Mascot({ size = 160, className = "", fill = false }: MascotProps) {
  const { t } = useTranslation();
  return (
    <img
      src={durianMascot}
      alt={t("mascot.alt")}
      {...(fill ? {} : { width: size, style: { width: size, height: "auto" } })}
      className={`block max-w-none select-none ${className}`}
      draggable={false}
    />
  );
}
