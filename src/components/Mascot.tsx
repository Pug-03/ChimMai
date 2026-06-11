interface MascotProps {
  size?: number;
  mood?: "happy" | "thinking";
  className?: string;
}

/** Cute cartoon durian mascot, drawn as inline SVG. */
export default function Mascot({ size = 160, mood = "happy", className = "" }: MascotProps) {
  // Spikes around the body, generated on an ellipse
  const spikes: string[] = [];
  const cx = 100;
  const cy = 112;
  const rx = 72;
  const ry = 64;
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    const bx = cx + Math.cos(a) * rx;
    const by = cy + Math.sin(a) * ry;
    const tx = cx + Math.cos(a) * (rx + 14);
    const ty = cy + Math.sin(a) * (ry + 14);
    const px = Math.cos(a + Math.PI / 2) * 7;
    const py = Math.sin(a + Math.PI / 2) * 7;
    spikes.push(
      `M ${bx - px} ${by - py} L ${tx} ${ty} L ${bx + px} ${by + py} Z`
    );
  }

  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label="น้องทุเรียน มาสคอตของแอป"
    >
      {/* spikes */}
      {spikes.map((d, i) => (
        <path key={i} d={d} fill="#8BC34A" stroke="#558B2F" strokeWidth="2" strokeLinejoin="round" />
      ))}
      {/* body */}
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#AED581" stroke="#558B2F" strokeWidth="4" />
      {/* inner belly */}
      <ellipse cx={cx} cy={cy + 14} rx={46} ry={36} fill="#F4D35E" opacity="0.9" />
      {/* stem */}
      <path d="M 96 38 Q 94 18 104 10" fill="none" stroke="#795548" strokeWidth="9" strokeLinecap="round" />
      <ellipse cx={112} cy={12} rx={12} ry={7} fill="#7CB342" stroke="#558B2F" strokeWidth="2" transform="rotate(-20 112 12)" />
      {/* eyes */}
      {mood === "happy" ? (
        <>
          <circle cx={76} cy={102} r={9} fill="#4E342E" />
          <circle cx={124} cy={102} r={9} fill="#4E342E" />
          <circle cx={79} cy={99} r={3} fill="#fff" />
          <circle cx={127} cy={99} r={3} fill="#fff" />
        </>
      ) : (
        <>
          <path d="M 68 102 Q 76 94 84 102" fill="none" stroke="#4E342E" strokeWidth="5" strokeLinecap="round" />
          <path d="M 116 102 Q 124 94 132 102" fill="none" stroke="#4E342E" strokeWidth="5" strokeLinecap="round" />
        </>
      )}
      {/* blush */}
      <ellipse cx={62} cy={118} rx={9} ry={5} fill="#FF8A65" opacity="0.6" />
      <ellipse cx={138} cy={118} rx={9} ry={5} fill="#FF8A65" opacity="0.6" />
      {/* mouth */}
      {mood === "happy" ? (
        <path d="M 84 122 Q 100 138 116 122" fill="none" stroke="#4E342E" strokeWidth="5" strokeLinecap="round" />
      ) : (
        <circle cx={100} cy={128} r={7} fill="#4E342E" />
      )}
    </svg>
  );
}
