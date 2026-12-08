import {
  BarChart3,
  BedDouble,
  Building2,
  CalendarClock,
  ClipboardList,
  CreditCard,
  FileSpreadsheet,
  Gauge,
  Globe,
  Home,
  Landmark,
  Layers,
  MessageCircle,
  MessageSquareWarning,
  Package,
  Receipt,
  Settings,
  Star,
  UserCheck,
  UserPlus,
  Users,
  UserX,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";

export interface NavSubItem {
  label: string;
  href: string;
  icon: typeof Home;
}

export interface NavGroup {
  id: string;
  label: string;
  href: string;
  icon: typeof Home;
  badge?: string;
  children?: NavSubItem[];
}

export const sidebarNav: NavGroup[] = [
  {
    id: "analytics",
    label: "Dashboard",
    href: "/analytics",
    icon: BarChart3,
    badge: "Beta",
  },
  {
    id: "home",
    label: "Home",
    href: "/home",
    icon: Home,
  },
  {
    id: "money",
    label: "Money",
    href: "/money/dues",
    icon: Wallet,
    children: [
      { label: "Dues Package", href: "/money/dues-package", icon: Package },
      { label: "Dues", href: "/money/dues", icon: Receipt },
      { label: "Collection", href: "/money/collection", icon: CreditCard },
      { label: "Expense", href: "/money/expense", icon: ClipboardList },
      { label: "Bank", href: "/money/banks", icon: Landmark },
      { label: "Money Overview", href: "/money", icon: Layers },
    ],
  },
  {
    id: "people",
    label: "People",
    href: "/people/tenants",
    icon: Users,
    children: [
      { label: "Tenants", href: "/people/tenants", icon: Users },
      { label: "Add Tenants", href: "/people/tenants/addTenant", icon: UserPlus },
      { label: "Bookings", href: "/people/bookings", icon: CalendarClock },
      { label: "Old Tenants", href: "/people/oldTenant", icon: UserX },
      { label: "Leads", href: "/people/leads", icon: UserCheck },
      { label: "Teams", href: "/people/team", icon: Users },
    ],
  },
  {
    id: "property",
    label: "Property",
    href: "/property/rooms",
    icon: Building2,
    children: [
      { label: "Rooms", href: "/property/rooms", icon: BedDouble },
      { label: "Property Hub", href: "/property", icon: Building2 },
      { label: "Food", href: "/property/food", icon: UtensilsCrossed },
      { label: "Timeline", href: "/property/bed-availability", icon: CalendarClock },
      { label: "Reviews", href: "/property/reviews", icon: Star },
      { label: "Listings", href: "/listings", icon: Globe },
    ],
  },
  {
    id: "operations",
    label: "Operations",
    href: "/property/complaints",
    icon: ClipboardList,
    children: [
      { label: "Complaints", href: "/property/complaints", icon: MessageSquareWarning },
      { label: "Electricity Meters", href: "/property/meters", icon: Gauge },
    ],
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    href: "/whatsapp/tenants",
    icon: MessageCircle,
  },
  {
    id: "reports",
    label: "Reports",
    href: "/reports",
    icon: FileSpreadsheet,
  },
];

export const navigation = [
  { label: "Home", href: "/home", icon: Home },
  { label: "Money", href: "/money/dues", icon: Wallet },
  { label: "People", href: "/people/tenants", icon: Users },
  { label: "Property", href: "/property/rooms", icon: Building2 },
  { label: "Analytics", href: "/analytics", icon: BarChart3 },
  { label: "Reports", href: "/reports", icon: FileSpreadsheet },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function isNavigationActive(path: string, href: string) {
  if (href === "/home") return path === "/home" || path === "/";
  if (href === "/money") return path === "/money";
  if (href === "/property") return path === "/property";
  return path === href || path.startsWith(href + "/");
}

export function isGroupActive(path: string, group: NavGroup): boolean {
  if (group.id === "operations") {
    return path.startsWith("/property/complaints") || path.startsWith("/property/meters");
  }
  if (group.id === "property") {
    if (path.startsWith("/property/complaints") || path.startsWith("/property/meters")) return false;
    return path.startsWith("/property") || path.startsWith("/listings");
  }
  if (group.id === "money") return path.startsWith("/money") || path.startsWith("/banks");
  if (group.id === "people") return path.startsWith("/people");
  return isNavigationActive(path, group.href);
}
