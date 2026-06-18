/** Warna primary situs — biru konsisten (Material Blue) */
export const PRIMARY = '#2196F3';
export const PRIMARY_HOVER = '#1976D2';
export const PRIMARY_DARK = '#0B7FD2';

/** Kelas Tailwind untuk tema biru (semua wilayah) */
export function getRegionThemeClasses() {
  return {
    primaryColor: PRIMARY,
    bgPrimaryClass: 'bg-[#2196F3]',
    textPrimaryClass: 'text-[#2196F3]',
    borderPrimaryClass: 'border-[#2196F3]',
    borderBottomPrimaryClass: 'border-b-[#2196F3]',
    borderTopPrimaryClass: 'border-t-[#2196F3]',
    borderRightPrimaryClass: 'border-r-[#2196F3]/30',
    borderBottomPrimaryLightClass: 'border-b-[#2196F3]/10',
    borderLeftPrimaryClass: 'border-l-[#2196F3]/30',
    hoverTextPrimaryClass: 'hover:text-[#2196F3]',
    hoverBgPrimaryClass: 'hover:bg-[#1976D2]',
    accentBg: 'bg-[#2196F3]',
    accentText: 'text-[#2196F3]',
    accentBorder: 'border-[#2196F3]',
  };
}
