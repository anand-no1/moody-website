export function WaveDivider() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute bottom-[-130px] left-0 right-0 z-[4] h-[280px] w-full overflow-visible"
    >
      <svg
        viewBox="0 0 1440 300"
        preserveAspectRatio="none"
        className="h-full w-full overflow-visible"
      >
        <path
          d="M-80 150 C 140 60, 330 40, 560 110 S 980 250, 1180 170 S 1420 40, 1540 80"
          fill="none"
          stroke="#FFF5F7"
          strokeWidth="126"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
