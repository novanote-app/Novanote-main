import { create } from "zustand";

type AIMenuStore = {
  isOpen: boolean;
  selectedText: string;
  onOpen: (text: string) => void;
  onClose: () => void;
};

export const useAIMenu = create<AIMenuStore>((set) => ({
  isOpen: false,
  selectedText: "",
  onOpen: (text: string) => set({ isOpen: true, selectedText: text }),
  onClose: () => set({ isOpen: false, selectedText: "" }),
}));
