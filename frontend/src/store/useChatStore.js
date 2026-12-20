import { create } from "zustand";
import toast from "react-hot-toast";
import { axiosInstance, errorMessage } from "../lib/axios.js";
import { sampleChats } from "../lib/demo.js";

const initial = {
  owner: null, users: [], selectedId: null, history: {}, drafts: {}, sending: {}, inboxVisible: false,
  loadingUsers: true, loadingMessages: false, usersError: "", messagesError: "",
};

export const useChatStore = create((set, get) => {
  let generation = 0;
  let userRequest = 0;
  let messageRequest = 0;
  let refreshPending = false;

  function markRead(id) {
    if (!get().inboxVisible) return;
    set(state => ({ users: state.users.map(user => user._id === id ? { ...user, unread: 0 } : user) }));
    if (get().owner !== "demo") {
      axiosInstance.put("/messages/" + id + "/read").catch(() => {
        toast.error("Couldn’t mark this chat as read.", { id: "read-error" });
      });
    }
  }

  return {
    ...initial,
    setInboxVisible: inboxVisible => {
      set({ inboxVisible });
      if (inboxVisible && get().users.find(user => user._id === get().selectedId)?.unread) {
        get().loadMessages();
      }
    },
    reset: () => {
      refreshPending = false;
      generation++;
      userRequest++;
      messageRequest++;
      set(initial);
    },
    startDemo: () => set({ ...sampleChats(), owner: "demo", loadingUsers: false }),
    loadUsers: async (owner = get().owner) => {
      if (!owner || owner === "demo") return;
      const request = ++userRequest;
      refreshPending = true;
      set({ owner, loadingUsers: !get().users.length, usersError: "" });
      try {
        const { data } = await axiosInstance.get("/messages/users");
        if (request !== userRequest) return;
        set({ users: data });
        const active = data.find(user => user._id === get().selectedId);
        if (active?.unread && !get().loadingMessages) get().loadMessages();
      } catch (error) {
        if (request === userRequest) set({ usersError: errorMessage(error) });
      } finally {
        if (request === userRequest) {
          refreshPending = false;
          set({ loadingUsers: false });
        }
      }
    },
    select: selectedId => {
      messageRequest++;
      set({ selectedId, messagesError: "", loadingMessages: false });
      get().loadMessages();
    },
    loadMessages: async () => {
      const { selectedId: id, owner, history } = get();
      if (!id) return;
      if (owner === "demo") return markRead(id);
      const request = ++messageRequest;
      set({ loadingMessages: !history[id], messagesError: "" });
      try {
        const { data } = await axiosInstance.get("/messages/" + id);
        if (request !== messageRequest) return;
        // Socket events and completed sends can arrive while history is in flight.
        const merged = new Map(data.map(message => [message._id, message]));
        for (const message of get().history[id] || []) merged.set(message._id, message);
        const messages = [...merged.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
        set(state => ({ history: { ...state.history, [id]: messages } }));
        markRead(id);
      } catch (error) {
        if (request === messageRequest) set({ messagesError: errorMessage(error) });
      } finally {
        if (request === messageRequest) set({ loadingMessages: false });
      }
    },
    receive: message => {
      const { owner, selectedId, users, history } = get();
      const mine = message.senderId === owner;
      const id = mine ? message.receiverId : message.senderId;
      const user = users.find(person => person._id === id);
      if (!user) return get().loadUsers();
      const thread = history[id] || [];
      if (thread.some(item => item._id === message._id)) return;
      const viewing = selectedId === id && get().inboxVisible;
      const unread = (user.unread || 0) + Number(!mine && !viewing);
      const updated = { ...user, lastMessage: message, unread };
      set({
        users: [updated, ...users.filter(person => person !== user)],
        history: { ...history, [id]: [...thread, message] },
      });
      if (viewing && !mine) markRead(id);
      if (refreshPending) get().loadUsers();
    },
    editDraft: (id, changes) => set(({ drafts }) => ({
      drafts: { ...drafts, [id]: { ...drafts[id], ...changes } },
    })),
    send: async () => {
      const { owner, selectedId: id, drafts, sending } = get();
      const text = drafts[id]?.text?.trim() || "";
      const image = drafts[id]?.image;
      if (!id || sending[id] || (!text && !image)) return;
      const session = generation;
      set({ sending: { ...sending, [id]: true } });
      try {
        const message = owner === "demo"
          ? { _id: crypto.randomUUID(), senderId: owner, receiverId: id, createdAt: new Date().toISOString(), text, image }
          : (await axiosInstance.post("/messages/send/" + id, { text, image })).data;
        if (session !== generation) return;
        get().receive(message);
        get().editDraft(id, { text: "", image: null });
      } catch (error) {
        toast.error(errorMessage(error) + " Your draft was kept.");
      } finally {
        if (session === generation) set(state => ({ sending: { ...state.sending, [id]: false } }));
      }
    },
  };
});
