"use client";

import dynamic from "next/dynamic";
import React, { useEffect, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import Header from "@/components/layout/Header";
import Sidebar from "@/components/layout/Sidebar";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import ScrollFab from "@/components/layout/ScrollFab";
import { Skeleton } from "./WorkspaceUI";
import { usePropertyStore, useUiStore } from "@/lib/store";
import { authStorage } from "@/lib/api/client";

const GlobalSearchDialog = dynamic(() => import("@/components/layout/GlobalSearchDialog"));
const PropertySelectorModal = dynamic(() => import("@/components/layout/PropertySelectorModal"));
const NotificationsDrawer = dynamic(() => import("@/components/layout/NotificationsDrawer"));
const ShortcutsModal = dynamic(() => import("@/components/layout/ShortcutsModal"));
const AddRentDuesDrawer = dynamic(() => import("@/components/drawers/AddRentDuesDrawer"));
const CollectPaymentDrawer = dynamic(() => import("@/components/drawers/CollectPaymentDrawer"));
const AddExpenseModal = dynamic(() => import("@/components/drawers/AddExpenseModal"));
const AddRoomModal = dynamic(() => import("@/components/drawers/AddRoomModal"));
const EditRoomModal = dynamic(() => import("@/components/drawers/EditRoomModal"));
const AddComplaintModal = dynamic(() => import("@/components/drawers/AddComplaintModal"));
const AddStaffModal = dynamic(() => import("@/components/drawers/AddStaffModal"));
const AnnouncementsModal = dynamic(() => import("@/components/drawers/AnnouncementsModal"));
const AddPropertyModal = dynamic(() => import("@/components/drawers/AddPropertyModal"));

interface AppShellProps {
  children: React.ReactNode;
}

function readSession() {
  return Boolean(authStorage.getToken());
}

function subscribeToStorage(notify: () => void) {
  const identity = () => JSON.stringify([authStorage.getUser()?.id, authStorage.getOrgId()]);
  let scope = identity();
  function sync() {
    scope = identity();
    if (readSession()) usePropertyStore.getState().restoreSelection();
    notify();
  }
  function onStorage() {
    if (identity() !== scope) {
      window.location.reload();
      return;
    }
    sync();
  }
  sync();
  window.addEventListener("storage", onStorage);
  window.addEventListener("pginfo-session", sync);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("pginfo-session", sync);
  };
}

export default function AppShell({ children }: AppShellProps) {
  const isAddStaffOpen = useUiStore((state) => state.isAddStaffOpen);
  const isSearchOpen = useUiStore((state) => state.isSearchOpen);
  const isPropertySelectorOpen = useUiStore((state) => state.isPropertySelectorOpen);
  const isNotificationsOpen = useUiStore((state) => state.isNotificationsOpen);
  const isShortcutsOpen = useUiStore((state) => state.isShortcutsOpen);
  const isAddRentDuesOpen = useUiStore((state) => state.isAddRentDuesOpen);
  const isReceivePaymentOpen = useUiStore((state) => state.isReceivePaymentOpen);
  const isAddExpenseOpen = useUiStore((state) => state.isAddExpenseOpen);
  const isEditRoomOpen = useUiStore((state) => state.isEditRoomOpen);
  const isAddComplaintOpen = useUiStore((state) => state.isAddComplaintOpen);
  const isAnnouncementsOpen = useUiStore((state) => state.isAnnouncementsOpen);
  const isAddPropertyOpen = useUiStore((state) => state.isAddPropertyOpen);
  const pathname = usePathname();
  const router = useRouter();
  const hasSession = useSyncExternalStore(subscribeToStorage, readSession, () => null);
  const isPublicRoute =
    pathname === "/" ||
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname === "/join" ||
    pathname === "/rent/autopay";

  useEffect(() => {
    if (hasSession === false && !isPublicRoute) {
      const next = window.location.pathname + window.location.search;
      router.replace(`/login?next=${encodeURIComponent(next)}`);
    }
  }, [hasSession, isPublicRoute, router]);

  if (isPublicRoute) return children;
  if (!hasSession) {
    return (
      <main className="mx-auto max-w-5xl p-8">
        <Skeleton layout="cards" count={8} />
      </main>
    );
  }

  return (
    <div className="workspace-shell min-h-screen flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:z-[100] focus:bg-white focus:p-3"
      >
        Skip to content
      </a>

      {/* Sticky Top Gradient Header */}
      <Header />

      {/* Collapsible Left Rail + Main Workspace */}
      <div className="flex flex-1 min-w-0">
        <Sidebar />
        <main
          id="main-content"
          className="flex-1 min-w-0 lg:pl-[var(--sidebar-collapsed-width)]"
        >
          <div className="mx-auto max-w-[1600px] px-3 sm:px-6 pt-4 pb-24 lg:pb-10">
            <div key={pathname} className="workspace-enter">
              {children}
            </div>
          </div>
        </main>
      </div>

      {/* Scroll Up/Down Floating Pill */}
      <ScrollFab />

      {/* Mobile 5-Tab Bottom Navigation: Home, Money, All, People, Property */}
      <MobileBottomNav />

      {/* Global Drawers & Modals */}
      {isPropertySelectorOpen && <PropertySelectorModal />}
      {isSearchOpen && <GlobalSearchDialog />}
      {isNotificationsOpen && <NotificationsDrawer />}
      {isShortcutsOpen && <ShortcutsModal />}
      {isAddRentDuesOpen && <AddRentDuesDrawer />}
      {isReceivePaymentOpen && <CollectPaymentDrawer />}
      {isAddExpenseOpen && <AddExpenseModal />}
      <AddRoomModal />
      {isEditRoomOpen && <EditRoomModal />}
      {isAddComplaintOpen && <AddComplaintModal />}
      {isAddStaffOpen && <AddStaffModal />}
      {isAnnouncementsOpen && <AnnouncementsModal />}
      {isAddPropertyOpen && <AddPropertyModal />}
    </div>
  );
}
