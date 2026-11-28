/** Numbered circle in front of a step title. */
export default function StepBadge({ n }: { n: number }) {
  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-leaf-600 text-base text-white">
      {n}
    </span>
  );
}
