import { cn } from "@/lib/utils";
import {
  Baby,
  BadgeCheck,
  BusFront,
  CirclePlus,
  CreditCard,
  LayoutDashboard,
  MapPin,
  Menu,
  Route,
  Search,
  Settings,
  UsersRound,
  UserCheck,
  type LucideIcon,
} from "lucide-react";

interface IconProps {
  name: string;
  className?: string;
  filled?: boolean;
  size?: number;
}

const icons: Record<string, LucideIcon> = {
  add_circle: CirclePlus,
  alt_route: Route,
  child_care: Baby,
  dashboard: LayoutDashboard,
  directions_bus: BusFront,
  family_restroom: UsersRound,
  group: UsersRound,
  menu: Menu,
  payments: CreditCard,
  person_pin_circle: MapPin,
  search: Search,
  settings: Settings,
  verified: BadgeCheck,
  how_to_reg: UserCheck,
};

export function Icon({ name, className, filled = false, size = 24 }: IconProps) {
  const IconComponent = icons[name];

  if (!IconComponent) {
    throw new Error(`Unknown admin icon: ${name}`);
  }

  return (
    <IconComponent
      className={cn("shrink-0", className)}
      size={size}
      strokeWidth={filled ? 2.5 : 2}
      aria-hidden="true"
    />
  );
}
