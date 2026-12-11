import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface ComputerStore {
    computerPlayerId: string | null;
    isComputer: boolean;

    setComputerPlayerId: (computerPlayerId: string | null) => void;
    setIsComputer: (isComputer: boolean) => void;
}
export const useComputerStore = create<ComputerStore>()(
  persist(
    (set) => ({
      computerPlayerId: null,
      isComputer: false,

      setComputerPlayerId: (computerPlayerId) =>
        set({ computerPlayerId }),

      setIsComputer: (isComputer) =>
        set({ isComputer }),
    }),
    {
      name: 'gemstone-empire-computer',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        computerPlayerId: state.computerPlayerId,
        isComputer: state.isComputer,
      }),
    }
  )
);