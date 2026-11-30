type Props = { className?: string; direction?: "diagonal" | "right" | "down" };

export function ArrowIcon({ className = "size-4", direction = "diagonal" }: Props) {
  const rotate = direction === "right" ? 45 : direction === "down" ? 135 : 0;
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={className}
      style={rotate ? { transform: `rotate(${rotate}deg)` } : undefined}
    >
      <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
