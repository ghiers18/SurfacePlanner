import { COLORS } from "../../theme/tokens";

interface BrandMarkIconProps {
  height?: number;
}

// Brand mark: optic-green "surface" frame + a check = the morning go/no-go call.
const BrandMarkIcon = ({ height = 26 }: BrandMarkIconProps) => (
  <svg
    width={(height * 36) / 26}
    height={height}
    viewBox="0 0 36 26"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true">
    <rect x="1" y="1" width="34" height="24" rx="2" stroke={COLORS.accent} strokeWidth="2" />
    <polyline
      points="11 14 16 18.5 26 8"
      stroke={COLORS.accent}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default BrandMarkIcon;
