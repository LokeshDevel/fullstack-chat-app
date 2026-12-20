import { create } from "zustand";
import { axiosInstance, errorMessage } from "../lib/axios";
import toast from "react-hot-toast";
import { io } from "socket.io-client";
import { demoUser, demoOnline } from "../lib/demo";
import { useChatStore } from "./useChatStore";

export const useAuthStore = create((set, get) => {
  function endSession() {
    get().socket?.disconnect();
    useChatStore.getState().reset();
    set({ authUser: null, onlineUsers: [], socket: null, connected: false, demo: false });
  }

  function startSession(user) {
    endSession();
    const socket = io({ autoConnect: false });
    const chat = useChatStore.getState();
    socket.on("getOnlineUsers", onlineUsers => set({ onlineUsers }));
    socket.on("newMessage", chat.receive);
    let firstConnection = true;
    socket.on("connect", () => {
      set({ connected: true });
      if (!firstConnection) {
        chat.loadUsers(user._id);
        chat.loadMessages();
      }
      firstConnection = false;
    });
    socket.on("disconnect", reason => {
      if (reason === "io server disconnect") endSession();
      else set({ connected: false, onlineUsers: [] });
    });
    socket.on("connect_error", error => {
      if (error.message === "Session expired") endSession();
    });
    set({ authUser: user, socket });
    chat.loadUsers(user._id);
    socket.connect();
  }

  return {
    authUser: null, socket: null, onlineUsers: [], connected: false, demo: false,
    checking: true, pending: false, authError: "",
    checkAuth: async (signal) => {
      try {
        const { data } = await axiosInstance.get("/auth/check", { signal, timeout: 10000 });
        if (!signal.aborted && data?._id) startSession(data);
      } catch (error) {
        if (!signal.aborted && error.response?.status !== 401) {
          set({ authError: "Can’t reach the server. Try signing in again or explore the demo." });
        }
      } finally {
        if (!signal.aborted) set({ checking: false });
      }
    },
    authenticate: async (action, fields) => {
      set({ pending: true, authError: "" });
      try {
        const { data } = await axiosInstance.post("/auth/" + action, fields);
        if (!data?._id) throw new Error();
        startSession(data);
      } catch (error) {
        set({ authError: errorMessage(error) });
      } finally {
        set({ pending: false });
      }
    },
    clearError: () => set({ authError: "" }),
    startDemo: () => {
      endSession();
      set({ demo: true, authUser: demoUser, connected: true, onlineUsers: demoOnline, authError: "" });
      useChatStore.getState().startDemo();
    },
    logout: async () => {
      try {
        if (!get().demo) await axiosInstance.post("/auth/logout");
        endSession();
      } catch (error) {
        toast.error(errorMessage(error));
      }
    },
    updateProfile: async (changes) => {
      const { demo, authUser } = get();
      try {
        const updated = demo ? { ...authUser, ...changes }
          : (await axiosInstance.put("/auth/update-profile", changes)).data;
        if (get().authUser !== authUser) return;
        set({ authUser: updated });
        toast.success("Profile updated");
        return true;
      } catch (error) {
        toast.error(errorMessage(error));
      }
    },
  };
});
