type P = { className?: string; filled?: boolean };
const svg = (path: React.ReactNode) =>
  function Icon({ className = "size-5", filled }: P) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {path}
      </svg>
    );
  };

export const SearchIcon = svg(<><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></>);
export const BagIcon = svg(<><path d="M5 8h14l1 12.5H4L5 8Z" /><path d="M8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5" /></>);
export const HeartIcon = svg(<path d="M12 20S4 15.2 4 9.4C4 6.9 5.9 5 8.2 5c1.6 0 3 .9 3.8 2.3C12.8 5.9 14.2 5 15.8 5 18.1 5 20 6.9 20 9.4 20 15.2 12 20 12 20Z" />);
export const UserIcon = svg(<><circle cx="12" cy="8" r="3.8" /><path d="M4.5 20.5c.6-4 3.6-6 7.5-6s6.9 2 7.5 6" /></>);
export const MenuIcon = svg(<path d="M4 8h16M4 16h16" />);
export const CloseIcon = svg(<path d="m6 6 12 12M18 6 6 18" />);
export const CheckIcon = svg(<path d="m5 12.5 4.5 4.5L19 7.5" />);
export const WarnIcon = svg(<><path d="M12 4 2.8 20h18.4L12 4Z" /><path d="M12 10v4.5M12 17.2v.1" /></>);
export const MinusIcon = svg(<path d="M6 12h12" />);
export const PlusIcon = svg(<path d="M12 6v12M6 12h12" />);
export const TrashIcon = svg(<path d="M5 7h14M10 7V4.5h4V7M7 7l.8 13h8.4L17 7" />);
export const ArrowIcon = svg(<path d="M5 12h14M13 6l6 6-6 6" />);
export const ChevronIcon = svg(<path d="m7 10 5 5 5-5" />);
export const EyeIcon = svg(<><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="3" /></>);
export const EyeOffIcon = svg(<><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="3" /><path d="m4 20 16-16" /></>);
export const FilterIcon = svg(<path d="M4 7h10M18 7h2M4 17h2M10 17h10M16 4.5v5M8 14.5v5" />);
export const ZoomIcon = svg(<><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5M11 8.5v5M8.5 11h5" /></>);
export const StarIcon = svg(<path d="m12 4 2.5 5.1 5.5.8-4 3.9 1 5.5-5-2.6-5 2.6 1-5.5-4-3.9 5.5-.8L12 4Z" />);
export const SunIcon = svg(<><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></>);
export const MoonIcon = svg(<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />);
