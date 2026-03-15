import { create } from "zustand";

interface ParkState {
  park_id: string | null;
  park_name: string | null;
  setPark: (id: string, name: string) => void;
}

const useParkStore = create<ParkState>((set) => ({
  park_id: null,
  park_name: null,
  setPark: (id: string, name: string) => set({ park_id: id, park_name: name }),
}));

export default useParkStore;
