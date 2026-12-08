import dyPatilLogo from '../../assets/logos/dy-patil-varale-campus-logo.png';
import sushantPatilLogo from '../../assets/logos/dr-sushant-patil-group-logo.png';
import incubationCentreLogo from '../../assets/logos/dypcoei-incubation-centre-logo.png';

export function InstitutionalHeader() {
  return (
    <header
      className="institutional-header-banner w-full select-none"
      aria-label="DYPCOEI Institutional Header"
    >
      {/* Inline SVG filter for crisp white edge halo around transparent dark-text logos */}
      <svg className="absolute h-0 w-0 overflow-hidden" aria-hidden="true">
        <defs>
          <filter id="logo-white-rim" x="-15%" y="-15%" width="130%" height="130%">
            <feMorphology in="SourceAlpha" operator="dilate" radius="0.85" result="dilated" />
            <feFlood floodColor="#FFFFFF" floodOpacity="0.94" result="whiteFill" />
            <feComposite in="whiteFill" in2="dilated" operator="in" result="whiteRim" />
            <feMerge>
              <feMergeNode in="whiteRim" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      </svg>

      {/* CSS decorative wave accents & gold corner sweep matching reference */}
      <div className="institutional-header-wave-left" aria-hidden="true" />
      <div className="institutional-header-wave-right" aria-hidden="true" />
      <div className="institutional-header-gold-accent" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-[1440px] px-2.5 pt-1.5 pb-0 sm:px-6 md:pt-2">
        {/* Top Row: Left, Centre, Right official uploaded logos */}
        <div className="grid grid-cols-[1.15fr_1.3fr_0.95fr] items-center gap-1.5 sm:grid-cols-3 sm:gap-4 md:gap-6">
          <div className="flex items-center justify-start">
            <img
              src={dyPatilLogo}
              alt="Dr. D. Y. Patil Varale Campus"
              className="logo-outline-crisp h-9 w-auto max-w-full object-contain sm:h-14 md:h-18 lg:h-22 xl:h-24"
              loading="eager"
            />
          </div>

          <div className="flex items-center justify-center">
            <img
              src={sushantPatilLogo}
              alt="Dr. Sushant Patil Group"
              className="logo-gold-shadow -mb-3 h-20 w-auto max-w-full object-contain sm:-mb-5 sm:h-28 md:h-36 lg:-mb-7 lg:h-44 xl:-mb-8 xl:h-52"
              loading="eager"
            />
          </div>

          <div className="flex items-center justify-end">
            <img
              src={incubationCentreLogo}
              alt="DYPCOEI Incubation Centre"
              className="logo-outline-crisp h-15 w-auto max-w-full object-contain sm:h-22 md:h-30 lg:h-34 xl:h-38"
              loading="eager"
            />
          </div>
        </div>

        {/* Institutional Text Hierarchy (compact proportions) */}
        <div className="mt-0.5 flex flex-col items-center text-center">
          <p className="max-w-5xl text-[8.5px] leading-tight font-normal text-white/95 sm:text-[10.5px] md:text-[11px] lg:text-[11.5px]">
            An Autonomous Institute Affiliated to Savitribai Phule Pune University, Approved by
            AICTE, New Delhi and Recognized by Govt. of Maharashtra.
          </p>

          <p className="mt-0.5 text-[9.5px] leading-tight font-medium text-white sm:text-xs md:text-[13px] lg:text-[13.5px]">
            Dr. D. Y. Patil Educational Federation&rsquo;s
          </p>

          <h1 className="mt-0.5 text-[12px] leading-tight font-bold tracking-tight text-white sm:text-base md:text-lg lg:text-[21px]">
            Dr. D. Y. Patil College of Engineering &amp; Innovation
          </h1>

          <p className="mt-0.5 text-[9.5px] leading-tight font-medium text-white/95 sm:text-xs md:text-[13px] lg:text-[13.5px]">
            Varale, Talegaon, Pune
          </p>

          <p className="mt-0.5 inline-block border-b-[1.5px] border-white/90 px-2 pb-0.5 text-[10px] font-bold tracking-[0.06em] text-white uppercase sm:text-xs md:text-sm lg:text-[15px]">
            DYPCOEI INCUBATION CENTRE
          </p>
        </div>
      </div>

      {/* Gentle bottom white arch matching header reference */}
      <div className="institutional-header-bottom-arch" aria-hidden="true" />
    </header>
  );
}
