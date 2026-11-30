import { brandIcons } from "./brand-icons";
import type { SocialKey } from "@/lib/site";

export function BrandIcon({ name, className = "size-5", colored = false }: { name: SocialKey; className?: string; colored?: boolean }) {
  const icon = brandIcons[name];
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false" fill={colored ? icon.hex : "currentColor"}>
      <path d={icon.path} />
    </svg>
  );
}

/** AMYBO mark: an "A" built from a circuit trace with a glowing node. Original design. */
export function AmyboMark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="amybo-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5CC8FF" />
          <stop offset="1" stopColor="#2E6BFF" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="38" height="38" rx="11" fill="#071232" />
      <rect x="1" y="1" width="38" height="38" rx="11" fill="none" stroke="url(#amybo-g)" strokeOpacity=".55" />
      <path d="M11 30 L20 9.5 L29 30" fill="none" stroke="url(#amybo-g)" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M15 23 H22.5" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="25.5" cy="23" r="2.6" fill="#5CC8FF" />
    </svg>
  );
}
