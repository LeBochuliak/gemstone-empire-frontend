import { create } from 'zustand';

interface ModalStore  {
    isModalOpened: boolean;
    setIsModalOpened: (isModalOpened: boolean) => void;
    howToPlayOpened: boolean;
    setHowToPlayOpened: (howToPlayOpened: boolean) => void;
};

export const useModalStore = create<ModalStore>((set) => ({
    isModalOpened: false,
    howToPlayOpened: false,

    setIsModalOpened: (isModalOpened) => set({ isModalOpened }),
    setHowToPlayOpened: (howToPlayOpened) => set({ howToPlayOpened }),
}));