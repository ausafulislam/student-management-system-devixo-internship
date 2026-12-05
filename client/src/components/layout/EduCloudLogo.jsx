export function EduCloudLogo({ size = 30, showText = true, textClassName = '' }) {
  return (
    <span className="inline-flex items-center gap-2.5 shrink-0">
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
      >
        <rect
          width="32"
          height="32"
          rx="9"
          fill="#F3FBF4"
          stroke="#EAF0EB"
          strokeWidth="1"
        />
        <path
          d="M9.5 21.5C7.567 21.5 6 19.933 6 18C6 16.29 7.226 14.867 8.847 14.56C9.424 11.946 11.755 10 14.55 10C17.56 10 20.038 12.262 20.386 15.178C20.586 15.127 20.795 15.1 21.01 15.1C22.661 15.1 24 16.439 24 18.09C24 19.741 22.661 21.08 21.01 21.08H9.5V21.5Z"
          fill="#3EA03F"
        />
        <path
          d="M12 16.8C13.2 15.9 14.8 15.9 16 16.8C17.2 15.9 18.8 15.9 20 16.8"
          stroke="#AFFBB0"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
      {showText && (
        <span
          className={`text-[18px] leading-6 font-semibold tracking-[-0.2px] text-foreground whitespace-nowrap ${textClassName}`}
        >
          EduCloud
        </span>
      )}
    </span>
  )
}
