/**
 * Paceven brand mark and lockup recreated faithfully from the reference logo.
 */
export function PacevenMark({ className = 'w-6 h-8' }) {
  return (
    <svg
      viewBox="0 0 62 90"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Upper folded wing */}
      <path
        d="M1 0H41C53.2 0 62 9.6 62 24.5V25.5H21L1 0Z"
        fill="currentColor"
      />
      {/* Lower stem & P-bowl with negative-space corner cutout */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M21 25.5H62V39C62 55.8 52.2 67 37.5 67H21L0 90V44C0 33.2 8.8 25.5 21 25.5ZM21 25.5V67L31 57V36.5H50L60.5 25.5H21Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function PacevenLogo({
  variant = 'light',
  size = 'md',
  showTagline = true,
  className = '',
}) {
  const colorClass =
    variant === 'light'
      ? 'text-white'
      : variant === 'brand'
        ? 'text-[#1B4289]'
        : 'text-[#08101C]';

  const sizeStyles =
    size === 'sm'
      ? {
          gap: 'gap-1.5',
          mark: 'w-[20px] h-[29px]',
          word: 'text-[20px]',
          tagline: 'text-[7.5px] -bottom-[2px]',
          padBottom: showTagline ? 'pb-[5px]' : '',
        }
      : size === 'lg'
        ? {
            gap: 'gap-2.5',
            mark: 'w-[30px] h-[44px]',
            word: 'text-[30px]',
            tagline: 'text-[10.5px] -bottom-[3px]',
            padBottom: showTagline ? 'pb-[7px]' : '',
          }
        : {
            gap: 'gap-2',
            mark: 'w-[25px] h-[36px]',
            word: 'text-[25px]',
            tagline: 'text-[9px] -bottom-[2px]',
            padBottom: showTagline ? 'pb-[5px]' : '',
          };

  return (
    <span
      className={`inline-flex items-center ${sizeStyles.gap} ${colorClass} select-none ${className}`}
    >
      <PacevenMark className={`${sizeStyles.mark} shrink-0`} />
      <span className={`relative inline-flex flex-col leading-none ${sizeStyles.padBottom}`}>
        <span
          className={`${sizeStyles.word} font-normal tracking-[-0.025em] leading-[0.88] lowercase`}
        >
          paceven
        </span>
        {showTagline && (
          <span
            className={`absolute right-0 ${sizeStyles.tagline} font-normal tracking-[0.02em] leading-none opacity-90 whitespace-nowrap`}
          >
            we live IT
          </span>
        )}
      </span>
    </span>
  );
}
