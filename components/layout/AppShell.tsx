"use client";

import dynamic from "next/dynamic";
import React, { useEffect, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import Header from "@/components/layout/Header";
import Sidebar from "@/components/layout/Sidebar";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import { Skeleton } from "./WorkspaceUI";
import { usePropertyStore, useUiStore } from "@/lib/store";
import { authStorage } from "@/lib/api/client";

const GlobalSearchDialog = dynamic(() => import("@/components/layout/GlobalSearchDialog"));
const PropertySelectorModal = dynamic(() => import("@/components/layout/PropertySelectorModal"));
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
  const isAddRoomOpen = useUiStore((state) => state.isAddRoomOpen);
  const isAddStaffOpen = useUiStore((state) => state.isAddStaffOpen);
  const isSearchOpen = useUiStore((state) => state.isSearchOpen);
  const isPropertySelectorOpen = useUiStore((state) => state.isPropertySelectorOpen);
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
  const isAuthRoute = pathname === "/login" || pathname === "/signup";

  useEffect(() => {
    if (hasSession === false && !isAuthRoute) {
      const next = window.location.pathname + window.location.search;
      router.replace(`/login?next=${encodeURIComponent(next)}`);
    }
  }, [hasSession, isAuthRoute, router]);

  if (isAuthRoute) return children;
  if (!hasSession) return <main className="mx-auto max-w-5xl p-8"><Skeleton layout="cards" count={8} /></main>;

  return (
    <div className="workspace-shell">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:z-[100] focus:bg-white focus:p-3">Skip to content</a>
      <Sidebar />
      <div className="min-w-0 lg:ml-[14rem]">
        <Header />
        <main id="main-content" className="mx-auto max-w-screen-2xl px-4 pt-5 pb-24 sm:px-7 sm:pt-8 lg:px-9 lg:pb-10">
          <div key={pathname} className="workspace-enter">{children}</div>
        </main>
      </div>
      <MobileBottomNav />

      {/* Global Drawers & Modals */}
      {isPropertySelectorOpen && <PropertySelectorModal />}
      {isSearchOpen && <GlobalSearchDialog />}
      {isAddRentDuesOpen && <AddRentDuesDrawer />}
      {isReceivePaymentOpen && <CollectPaymentDrawer />}
      {isAddExpenseOpen && <AddExpenseModal />}
      {isAddRoomOpen && <AddRoomModal />}
      {isEditRoomOpen && <EditRoomModal />}
      {isAddComplaintOpen && <AddComplaintModal />}
      {isAddStaffOpen && <AddStaffModal />}
      {isAnnouncementsOpen && <AnnouncementsModal />}
      {isAddPropertyOpen && <AddPropertyModal />}
    </div>
  );
}
