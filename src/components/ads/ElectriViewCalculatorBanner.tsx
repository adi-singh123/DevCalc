import Link from "next/link";

// This existing shared slot now promotes a DevCalc tool instead of a third-party ad.
export default function ElectriViewCalculatorBanner() {
  return (
    <Link href="/emi-calculator?tab=home-loan#calculator" target="_blank" rel="noopener" aria-label="Open the Home Loan EMI Calculator in a new tab" className="group relative mb-8 block h-[118px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-sm transition hover:border-slate-400 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2 sm:h-[128px]">
      <svg aria-hidden="true" viewBox="0 0 1200 160" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="home-loan-glow" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1e293b" /><stop offset="1" stopColor="#020617" /></linearGradient>
          <linearGradient id="home-loan-line" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#94a3b8" stopOpacity="0" /><stop offset="0.5" stopColor="#f8fafc" stopOpacity="0.8" /><stop offset="1" stopColor="#94a3b8" stopOpacity="0" /></linearGradient>
        </defs>
        <rect width="1200" height="160" fill="url(#home-loan-glow)" />
        <g className="sm:hidden" transform="translate(930 30)" fill="none" stroke="#e2e8f0" strokeLinecap="round" strokeLinejoin="round">
          <path d="M0 48 L90 5 L180 48 V118 H0 Z" fill="#0f172a" fillOpacity="0.8" strokeWidth="3" />
          <path d="M65 118 V72 H112 V118" strokeWidth="3" />
          <path d="M25 65 H47 M133 65 H155" stroke="#94a3b8" strokeWidth="3" />
          <path d="M12 137 H173" stroke="#94a3b8" strokeWidth="3" strokeDasharray="10 11"><animate attributeName="stroke-dashoffset" values="0;-84" dur="3s" repeatCount="indefinite" /></path>
          <circle cx="166" cy="27" r="17" fill="#e2e8f0" fillOpacity="0.12" stroke="#cbd5e1" strokeWidth="2"><animate attributeName="r" values="15;22;15" dur="2.8s" repeatCount="indefinite" /></circle>
          <text x="158" y="33" fill="#f8fafc" stroke="none" fontSize="22" fontWeight="700">₹</text>
        </g>
        <g className="hidden sm:block">
        <path d="M720 160 L930 10 L1160 160" fill="none" stroke="#334155" strokeWidth="2" />
        <path d="M860 160 L1025 42 L1190 160" fill="none" stroke="#475569" strokeWidth="2" />
        <circle cx="1080" cy="45" r="28" fill="#f8fafc" fillOpacity="0.06"><animate attributeName="r" values="26;34;26" dur="3.5s" repeatCount="indefinite" /></circle>
        <path d="M650 115 C780 30 910 160 1180 35" fill="none" stroke="url(#home-loan-line)" strokeWidth="1.5" strokeDasharray="8 9"><animate attributeName="stroke-dashoffset" values="0;-170" dur="7s" repeatCount="indefinite" /></path>
        <g transform="translate(1050 45)" fill="none" stroke="#e2e8f0" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M0 28 L30 4 L60 28 V62 H0 Z" /><path d="M23 62 V39 H38 V62" /><path d="M44 17 V4 H55 V25" /></g>
        <g fill="#e2e8f0" fillOpacity="0.9"><circle cx="996" cy="120" r="5"><animate attributeName="cy" values="130;88;130" dur="3.2s" repeatCount="indefinite" /></circle><text x="987" y="124" fontSize="13" fontWeight="700">₹</text><animateTransform attributeName="transform" type="translate" values="0 0;0 -18;0 0" dur="3.2s" repeatCount="indefinite" /></g>
        <g fill="#94a3b8" fillOpacity="0.7"><circle cx="1138" cy="126" r="3"><animate attributeName="cy" values="133;104;133" dur="4.1s" repeatCount="indefinite" /></circle><circle cx="1170" cy="107" r="2"><animate attributeName="cy" values="114;90;114" dur="3.6s" repeatCount="indefinite" /></circle></g>
        </g>
      </svg>
      <div className="relative flex h-full items-center px-5 sm:px-8"><div className="max-w-[70%] text-white sm:max-w-[650px]"><p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-300 sm:text-xs">Planning a home purchase?</p><h2 className="mt-1 text-base font-bold leading-snug tracking-tight sm:text-2xl"><span className="sm:hidden">Calculate Home Loan EMI</span><span className="hidden sm:inline">Calculate your Home Loan EMI before you apply</span> <span className="inline-block transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">→</span></h2><p className="mt-1 hidden text-sm text-slate-300 sm:block">See the loan amount, down payment, monthly EMI and total interest in one place.</p></div></div>
    </Link>
  );
}
