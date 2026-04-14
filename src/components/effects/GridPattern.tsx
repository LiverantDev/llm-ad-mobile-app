export const GridPattern: React.FC = () => {
  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none opacity-50"
      style={{ zIndex: 0 }}
    >
      <defs>
        <pattern
          id="grid"
          width="40"
          height="40"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 40 0 L 0 0 0 40"
            fill="none"
            stroke="rgba(191, 255, 0, 0.08)"
            strokeWidth="1"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#grid)" />
    </svg>
  );
};
