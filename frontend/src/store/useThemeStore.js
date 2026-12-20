import { create } from "zustand";

export const useThemeStore = create((set) => ({
  theme: localStorage.getItem("chat-theme") === "dark" ? "dark" : "light",
  setTheme: (theme) => {
    localStorage.setItem("chat-theme", theme);
    set({ theme });
  },
  enterToSend: localStorage.getItem("enter-to-send") !== "off",
  setEnterToSend: (enterToSend) => {
    localStorage.setItem("enter-to-send", enterToSend ? "on" : "off");
    set({ enterToSend });
  },
}));
