interface MotoOliLogoProps {
  className?: string;
}

export function MotoOliLogo({ className = "w-9 h-9" }: MotoOliLogoProps) {
  return (
    <div className={`${className} rounded-xl bg-gradient-to-br from-[#E10600] to-[#9B0500] flex items-center justify-center shrink-0 shadow-lg shadow-red-950/40`}>
      <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-[62%] h-[62%]" aria-hidden="true">
        {/* Lengkungan speedometer / gauge */}
        <path d="M6.5 20.5A10.5 10.5 0 1 1 25.5 20.5" stroke="white" strokeOpacity="0.45" strokeWidth="2.4" strokeLinecap="round" />
        {/* Tetesan oli geometris */}
        <path d="M16 6.8C16 6.8 10.5 13.7 10.5 18.2C10.5 21.4 12.96 24 16 24C19.04 24 21.5 21.4 21.5 18.2C21.5 13.7 16 6.8 16 6.8Z" fill="white" />
        {/* Aksen speed slice */}
        <path d="M14.2 19.6C14.2 18.2 15.6 15.9 16.5 14.5C15.1 15.6 13.1 17.7 13.1 19.6C13.1 20.7 13.9 21.6 14.9 21.9C14.4 21.3 14.2 20.5 14.2 19.6Z" fill="#DC0700" />
      </svg>
    </div>
  );
}
