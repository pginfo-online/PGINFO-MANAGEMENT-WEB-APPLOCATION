import { create } from "zustand";
import { authStorage } from "@/lib/api/client";

interface PropertyState {
  selectedPropertyId: string | null;
  activePropertyName: string;
  restoreSelection: () => void;
  setSelectedPropertyId: (id: string | null, name?: string) => void;
}

function selectionKey() {
  return `pginfo_property:${authStorage.getUser()?.id}:${authStorage.getOrgId()}`;
}

export const usePropertyStore = create<PropertyState>((set) => ({
  selectedPropertyId: null,
  activePropertyName: "All properties",
  restoreSelection: () => {
    const saved = localStorage.getItem(selectionKey());
    try {
      if (saved) {
        const { id, name } = JSON.parse(saved);
        if (typeof id === "string" && typeof name === "string") {
          set({ selectedPropertyId: id, activePropertyName: name });
          return;
        }
      }
    } catch {
      localStorage.removeItem(selectionKey());
    }
    set({ selectedPropertyId: null, activePropertyName: "All properties" });
  },
  setSelectedPropertyId: (id, name = "All properties") => {
    if (id) localStorage.setItem(selectionKey(), JSON.stringify({ id, name }));
    else localStorage.removeItem(selectionKey());
    set({ selectedPropertyId: id, activePropertyName: name });
  },
}));

interface UiState {
  isSearchOpen: boolean;
  setSearchOpen: (open: boolean) => void;

  isPropertySelectorOpen: boolean;
  setPropertySelectorOpen: (open: boolean) => void;

  isNotificationsOpen: boolean;
  setNotificationsOpen: (open: boolean) => void;

  isShortcutsOpen: boolean;
  setShortcutsOpen: (open: boolean) => void;

  isMobileAllOpen: boolean;
  setMobileAllOpen: (open: boolean) => void;

  isAddRentDuesOpen: boolean;
  setAddRentDuesOpen: (open: boolean) => void;
  selectedTenantForDue: any | null;
  setSelectedTenantForDue: (tenant: any | null) => void;

  isReceivePaymentOpen: boolean;
  setReceivePaymentOpen: (open: boolean) => void;
  selectedResidentForPayment: any | null;
  setSelectedResidentForPayment: (resident: any | null) => void;

  isAddExpenseOpen: boolean;
  setAddExpenseOpen: (open: boolean) => void;

  isAddComplaintOpen: boolean;
  setAddComplaintOpen: (open: boolean) => void;

  isAnnouncementsOpen: boolean;
  setAnnouncementsOpen: (open: boolean) => void;

  isAddRoomOpen: boolean;
  setAddRoomOpen: (open: boolean) => void;

  isAddStaffOpen: boolean;
  setAddStaffOpen: (open: boolean) => void;

  isAddPropertyOpen: boolean;
  setAddPropertyOpen: (open: boolean) => void;

  isEditRoomOpen: boolean;
  selectedRoomForEdit: any | null;
  setEditRoomOpen: (open: boolean, room?: any) => void;

  isRoomDrawerOpen: boolean;
  selectedRoomForDrawer: any | null;
  setRoomDrawerOpen: (open: boolean, room?: any) => void;
}

export const useUiStore = create<UiState>((set) => ({
  isSearchOpen: false,
  setSearchOpen: (open) => set({ isSearchOpen: open }),

  isPropertySelectorOpen: false,
  setPropertySelectorOpen: (open) => set({ isPropertySelectorOpen: open }),

  isNotificationsOpen: false,
  setNotificationsOpen: (open) => set({ isNotificationsOpen: open }),

  isShortcutsOpen: false,
  setShortcutsOpen: (open) => set({ isShortcutsOpen: open }),

  isMobileAllOpen: false,
  setMobileAllOpen: (open) => set({ isMobileAllOpen: open }),

  isAddPropertyOpen: false,
  setAddPropertyOpen: (open) => set({ isAddPropertyOpen: open }),

  isEditRoomOpen: false,
  selectedRoomForEdit: null,
  setEditRoomOpen: (open, room = null) =>
    set({ isEditRoomOpen: open, selectedRoomForEdit: room }),

  isRoomDrawerOpen: false,
  selectedRoomForDrawer: null,
  setRoomDrawerOpen: (open, room = null) =>
    set({ isRoomDrawerOpen: open, selectedRoomForDrawer: room }),

  isAddRentDuesOpen: false,
  setAddRentDuesOpen: (open) => set({ isAddRentDuesOpen: open }),
  selectedTenantForDue: null,
  setSelectedTenantForDue: (tenant) =>
    set({ selectedTenantForDue: tenant, isAddRentDuesOpen: !!tenant }),

  isReceivePaymentOpen: false,
  setReceivePaymentOpen: (open) => set({ isReceivePaymentOpen: open }),
  selectedResidentForPayment: null,
  setSelectedResidentForPayment: (res) =>
    set({ selectedResidentForPayment: res, isReceivePaymentOpen: !!res }),

  isAddExpenseOpen: false,
  setAddExpenseOpen: (open) => set({ isAddExpenseOpen: open }),

  isAddComplaintOpen: false,
  setAddComplaintOpen: (open) => set({ isAddComplaintOpen: open }),

  isAnnouncementsOpen: false,
  setAnnouncementsOpen: (open) => set({ isAnnouncementsOpen: open }),

  isAddRoomOpen: false,
  setAddRoomOpen: (open) => set({ isAddRoomOpen: open }),

  isAddStaffOpen: false,
  setAddStaffOpen: (open) => set({ isAddStaffOpen: open }),
}));
