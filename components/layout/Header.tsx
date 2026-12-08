"use client";

import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import * as Dropdown from "@radix-ui/react-dropdown-menu";
import { useQuery } from "@tanstack/react-query";
import {
  Bell,
  Building2,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  HelpCircle,
  Keyboard,
  LogOut,
  Monitor,
  Moon,
  Search,
  Settings,
  Sun,
} from "lucide-react";
import { toast } from "sonner";
import { api, authActions, authStorage } from "@/lib/api/client";
import { usePropertyStore, useUiStore } from "@/lib/store";
import {
  getServerThemePreference,
  getThemePreference,
  setThemePreference,
  subscribeToTheme,
} from "@/lib/theme-preference";

const themeOptions = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;

export default function Header() {
  const { selectedPropertyId, activePropertyName, setSelectedPropertyId } =
    usePropertyStore();
  const {
    setSearchOpen,
    setPropertySelectorOpen,
    setNotificationsOpen,
    setShortcutsOpen,
  } = useUiStore();
  const user = authStorage.getUser();
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getThemePreference,
    getServerThemePreference
  );

  const propertiesQuery = useQuery({
    queryKey: ["properties", "header-cycle"],
    queryFn: ({ signal }) => api.properties.selector({ limit: 50 }, signal),
    staleTime: 60_000,
  });

  const propList = propertiesQuery.data?.data ?? [];
  const currentIndex = selectedPropertyId
    ? propList.findIndex((p) => p.id === selectedPropertyId)
    : -1;

  function cycleProperty(direction: -1 | 1) {
    if (!propList.length) return;
    if (currentIndex === -1) {
      const target = direction === 1 ? propList[0] : propList[propList.length - 1];
      setSelectedPropertyId(target.id, target.name);
      return;
    }
    const nextIndex = (currentIndex + direction + propList.length) % propList.length;
    const target = propList[nextIndex];
    setSelectedPropertyId(target.id, target.name);
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const modalOpen = Boolean(document.querySelector('[aria-modal="true"]'));
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        if (modalOpen) return;
        event.preventDefault();
        setSearchOpen(true);
      } else if ((event.metaKey || event.ctrlKey) && event.key === "/") {
        if (modalOpen) return;
        event.preventDefault();
        setShortcutsOpen(true);
      } else if (event.altKey && event.key === "ArrowLeft") {
        if (modalOpen) return;
        event.preventDefault();
        if (propList.length > 0) {
          const idx = selectedPropertyId
            ? propList.findIndex((p) => p.id === selectedPropertyId)
            : -1;
          const nextIdx =
            idx === -1
              ? propList.length - 1
              : (idx - 1 + propList.length) % propList.length;
          setSelectedPropertyId(propList[nextIdx].id, propList[nextIdx].name);
        }
      } else if (event.altKey && event.key === "ArrowRight") {
        if (modalOpen) return;
        event.preventDefault();
        if (propList.length > 0) {
          const idx = selectedPropertyId
            ? propList.findIndex((p) => p.id === selectedPropertyId)
            : -1;
          const nextIdx = idx === -1 ? 0 : (idx + 1) % propList.length;
          setSelectedPropertyId(propList[nextIdx].id, propList[nextIdx].name);
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [propList, selectedPropertyId, setSearchOpen, setSelectedPropertyId, setShortcutsOpen]);

  const totalProps = propList.length;
  const subtext = selectedPropertyId
    ? `showing ${currentIndex >= 0 ? currentIndex + 1 : 1} of ${Math.max(totalProps, 1)} properties`
    : `${totalProps} ${totalProps === 1 ? "property" : "properties"} across workspace`;

  return (
    <header className="app-header sticky top-0 z-45 h-[var(--app-header-height)] border-b px-3 sm:px-5 flex items-center justify-between gap-2 sm:gap-4 text-white">
      {/* Left: Brand Mark + Property Selector + Prev/Next Arrows */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <Link
          href="/home"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 border border-white/20 text-white shadow-xs hover:bg-white/25 transition"
          aria-label="PgInfo Home"
        >
          <Building2 className="h-5 w-5" />
        </Link>

        <button
          type="button"
          onClick={() => setPropertySelectorOpen(true)}
          className="group flex items-center gap-2 rounded-xl px-2 py-1 text-left hover:bg-white/10 transition min-w-0 cursor-pointer"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-sm sm:text-[15px] font-bold tracking-tight text-white max-w-[135px] sm:max-w-[220px]">
                {selectedPropertyId ? activePropertyName : "All Properties"}
              </span>
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-white/75 group-hover:text-white transition" />
            </div>
            <p className="hidden sm:block text-[11px] text-white/70 truncate leading-tight">
              {subtext}
            </p>
          </div>
        </button>

        {totalProps > 1 && (
          <div className="hidden md:flex items-center gap-1 ml-1">
            <button
              type="button"
              onClick={() => cycleProperty(-1)}
              aria-label="Previous property"
              title="Previous property (Alt + ←)"
              className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white/20 hover:text-white transition cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => cycleProperty(1)}
              aria-label="Next property"
              title="Next property (Alt + →)"
              className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white/20 hover:text-white transition cursor-pointer"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Right: Global Search Pill + Utilities + Profile */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {/* Desktop Glowing Search Pill */}
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          aria-label="Search Anything"
          className="search-pill-glow hidden sm:flex items-center justify-between gap-4 rounded-xl px-3.5 py-1.5 text-xs text-white/85 min-w-[210px] md:min-w-[260px] cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5 text-white/80" />
            <span>Search Anything</span>
          </span>
          <kbd className="rounded-md bg-white/10 border border-white/15 px-1.5 py-0.5 text-[10px] font-semibold text-white/85">
            ⌘ K
          </kbd>
        </button>

        {/* Mobile Search Icon */}
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          aria-label="Search workspace"
          className="flex sm:hidden h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition cursor-pointer"
        >
          <Search className="h-4 w-4" />
        </button>

        {/* Keyboard Shortcuts Icon */}
        <button
          type="button"
          onClick={() => setShortcutsOpen(true)}
          aria-label="Keyboard shortcuts"
          title="Keyboard shortcuts (⌘ /)"
          className="hidden md:flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/85 hover:bg-white/20 hover:text-white transition cursor-pointer"
        >
          <Keyboard className="h-4 w-4" />
        </button>

        {/* Notifications Bell */}
        <button
          type="button"
          onClick={() => setNotificationsOpen(true)}
          aria-label="Notifications"
          title="Activity & Notifications"
          className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/85 hover:bg-white/20 hover:text-white transition cursor-pointer"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-[var(--hero-end)]" />
        </button>

        {/* Help / Support */}
        <Link
          href="/reports"
          aria-label="Reports & Help"
          title="Reports"
          className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/85 hover:bg-white/20 hover:text-white transition"
        >
          <HelpCircle className="h-4 w-4" />
        </Link>

        {/* Profile Avatar Popover */}
        <Dropdown.Root>
          <Dropdown.Trigger
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 border border-white/30 text-sm font-bold text-white hover:bg-white/30 transition cursor-pointer"
            aria-label="Account menu"
          >
            {user?.firstName?.[0]?.toUpperCase() ?? "P"}
          </Dropdown.Trigger>
          <Dropdown.Portal>
            <Dropdown.Content
              className="workspace-menu w-64 p-2"
              align="end"
              sideOffset={10}
            >
              <Dropdown.Label className="px-2.5 py-2">
                <span className="block text-sm font-bold text-slate-900">
                  {[user?.firstName, user?.lastName].filter(Boolean).join(" ") || "Property Manager"}
                </span>
                <span className="block text-xs text-slate-500 truncate">
                  {user?.email || (user?.mobile ? `+91 ${user.mobile}` : "")}
                </span>
              </Dropdown.Label>

              {/* Current Property Card inside Profile Menu */}
              <div className="mx-1.5 my-1.5 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-slate-500">Current Scope</p>
                    <p className="truncate text-xs font-bold text-slate-900">
                      {selectedPropertyId ? activePropertyName : "All Properties"}
                    </p>
                  </div>
                  {selectedPropertyId && (
                    <button
                      type="button"
                      onClick={async () => {
                        await navigator.clipboard.writeText(selectedPropertyId);
                        toast.success("Property ID copied");
                      }}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-slate-900 transition cursor-pointer"
                      title="Copy Property ID"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setPropertySelectorOpen(true)}
                  className="mt-2 w-full rounded-lg border border-slate-200 bg-white py-1 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--secondary)] transition cursor-pointer"
                >
                  Switch Property
                </button>
              </div>

              <Dropdown.Separator className="my-1 border-t border-slate-200" />
              <Dropdown.Item asChild>
                <Link href="/settings" className="text-sm font-medium">
                  <Settings className="size-4" /> Settings
                </Link>
              </Dropdown.Item>
              <Dropdown.Separator className="my-1 border-t border-slate-200" />
              <Dropdown.Label className="px-2.5 pt-1 pb-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Theme
              </Dropdown.Label>
              <Dropdown.RadioGroup
                aria-label="Theme"
                value={theme}
                onValueChange={setThemePreference}
              >
                {themeOptions.map(({ value, label, icon: Icon }) => (
                  <Dropdown.RadioItem
                    key={value}
                    value={value}
                    onSelect={(event) => event.preventDefault()}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    <span className="flex-1">{label}</span>
                    <Dropdown.ItemIndicator>
                      <Check className="size-4 text-[var(--primary)]" aria-hidden="true" />
                    </Dropdown.ItemIndicator>
                  </Dropdown.RadioItem>
                ))}
              </Dropdown.RadioGroup>
              <Dropdown.Separator className="my-1 border-t border-slate-200" />
              <Dropdown.Item
                onSelect={() => void authActions.logout()}
                className="text-rose-600 font-semibold"
              >
                <LogOut className="size-4" /> Sign out
              </Dropdown.Item>
            </Dropdown.Content>
          </Dropdown.Portal>
        </Dropdown.Root>
      </div>
    </header>
  );
}
