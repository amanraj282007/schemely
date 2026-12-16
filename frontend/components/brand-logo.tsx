import Link from "next/link";

export function BrandLogo({ size = 36 }: { size?: 32 | 36 }) {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-gutter-sm w-fit rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 rounded-[10px] dark:ring-1 dark:ring-[#8EC49E]/35"
      >
        <rect width="36" height="36" rx="10" fill="#123C32" />
        <circle cx="18" cy="18" r="9" stroke="#F4F1E8" strokeWidth="1.75" />
        <path
          d="M21.5 14.5L19.2 19.2L14.5 21.5L16.8 16.8L21.5 14.5Z"
          fill="#E8B75A"
        />
      </svg>
      <span className="font-headline text-title-lg text-forest-green tracking-tight">
        Schemely
      </span>
    </Link>
  );
}
