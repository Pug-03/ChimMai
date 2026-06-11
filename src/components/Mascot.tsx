import durianMascot from "../assets/durian-mascot.png";

interface MascotProps {
  /** Rendered width in px; height scales to preserve aspect ratio. */
  size?: number;
  /** Kept for API compatibility with earlier SVG mascot; not used by the image. */
  mood?: "happy" | "thinking";
  className?: string;
}

/** App mascot — a cute cartoon durian illustration (transparent PNG). */
export default function Mascot({ size = 160, className = "" }: MascotProps) {
  return (
    <img
      src={durianMascot}
      alt="น้องทุเรียน มาสคอตของแอป"
      width={size}
      style={{ width: size, height: "auto" }}
      className={`block max-w-none select-none ${className}`}
      draggable={false}
    />
  );
}
