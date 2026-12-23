/** Logo plano de Auren. Cabeza y patas toman el color del texto; las alas son siempre verdes. */
export function LogoAuren({ className }: { className?: string }) {
  return (
    <svg
      viewBox="29.5 32.85 49 49"
      className={className}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path
        d="M42,53 L35.5,49 L34.5,42.5 M41,61 L32.5,61 M42.5,69 L36.5,73 L35.5,79 M66,53 L72.5,49 L73.5,42.5 M67,61 L75.5,61 M65.5,69 L71.5,73 L72.5,79"
        fill="none"
        stroke="currentColor"
        strokeWidth="4.4"
      />
      <path
        d="M45.5,43 A8.5,8.5 0 0 1 62.5,43 Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M52.1,47.5 L52.1,77 C45,76 41,70 41,62 L41,57 C41,51 45.5,47.5 52.1,47.5 Z M55.9,47.5 L55.9,77 C63,76 67,70 67,62 L67,57 C67,51 62.5,47.5 55.9,47.5 Z"
        fill="#2DC682"
        stroke="#2DC682"
        strokeWidth="1.4"
      />
    </svg>
  );
}
