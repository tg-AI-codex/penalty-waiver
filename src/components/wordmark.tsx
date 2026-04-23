import { getTranslations } from 'next-intl/server';

export async function Wordmark() {
  const t = await getTranslations('meta');
  return (
    <span className="flex items-center gap-2.5 whitespace-nowrap">
      <Seal />
      <span className="font-display text-base font-medium leading-none tracking-tight md:text-lg">
        {t('siteName')}
      </span>
    </span>
  );
}

function Seal() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <rect
        x="1.5"
        y="1.5"
        width="21"
        height="21"
        stroke="currentColor"
        strokeWidth="1"
      />
      <rect
        x="5"
        y="5"
        width="14"
        height="14"
        stroke="currentColor"
        strokeWidth="0.6"
        fill="none"
      />
      <path
        d="M8 12 L11 15 L16 9"
        stroke="oklch(58% 0.12 75)"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="square"
      />
    </svg>
  );
}
