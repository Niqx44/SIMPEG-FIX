export default function LogoUNM({ className = "" }: { className?: string }) {
  return (
    <svg
      width="80"
      height="80"
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <circle cx="50" cy="50" r="45" fill="#1E40AF" />
      <text
        x="50"
        y="35"
        textAnchor="middle"
        fill="white"
        fontSize="14"
        fontWeight="bold"
      >
        UNIVERSITAS
      </text>
      <text
        x="50"
        y="55"
        textAnchor="middle"
        fill="white"
        fontSize="16"
        fontWeight="bold"
      >
        NEGERI
      </text>
      <text
        x="50"
        y="75"
        textAnchor="middle"
        fill="white"
        fontSize="16"
        fontWeight="bold"
      >
        MAKASSAR
      </text>
    </svg>
  );
}
