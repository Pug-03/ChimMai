/** Simple durian diagram with a dashed highlight showing which part to photograph. */
export default function DurianGuide({
  part,
  size = 72,
}: {
  part: "stem" | "body" | "bottom";
  size?: number;
}) {
  const spikes: string[] = [];
  const cx = 60;
  const cy = 68;
  const rx = 38;
  const ry = 42;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const bx = cx + Math.cos(a) * rx;
    const by = cy + Math.sin(a) * ry;
    const tx = cx + Math.cos(a) * (rx + 9);
    const ty = cy + Math.sin(a) * (ry + 9);
    const px = Math.cos(a + Math.PI / 2) * 4.5;
    const py = Math.sin(a + Math.PI / 2) * 4.5;
    spikes.push(`M ${bx - px} ${by - py} L ${tx} ${ty} L ${bx + px} ${by + py} Z`);
  }

  const highlight =
    part === "stem"
      ? { cx: 60, cy: 16, r: 16 }
      : part === "body"
        ? { cx: 60, cy: 68, r: 26 }
        : { cx: 60, cy: 108, r: 16 };

  return (
    <svg viewBox="0 0 120 124" width={size} height={size * (124 / 120)} aria-hidden>
      {spikes.map((d, i) => (
        <path key={i} d={d} fill="#9CCC65" stroke="#558B2F" strokeWidth="1.5" />
      ))}
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#AED581" stroke="#558B2F" strokeWidth="2.5" />
      {/* segment lines */}
      <path d="M 60 30 Q 50 68 60 106" fill="none" stroke="#7CB342" strokeWidth="2" />
      <path d="M 60 30 Q 72 68 60 106" fill="none" stroke="#7CB342" strokeWidth="2" />
      {/* stem */}
      <path d="M 60 28 L 60 8" stroke="#795548" strokeWidth="6" strokeLinecap="round" />
      {/* highlight ring */}
      <circle
        cx={highlight.cx}
        cy={highlight.cy}
        r={highlight.r}
        fill="rgba(240,196,25,0.25)"
        stroke="#E53935"
        strokeWidth="3.5"
        strokeDasharray="7 5"
      />
    </svg>
  );
}
