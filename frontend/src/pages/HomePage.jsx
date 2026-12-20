import { useEffect } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import Sidebar from "../components/Sidebar";
import ChatContainer from "../components/ChatContainer";
import "./chat.css";

export default function HomePage() {
  const { users, selectedId, setInboxVisible } = useChatStore();
  const { demo, connected } = useAuthStore();
  const selected = users.find(user => user._id === selectedId);
  useEffect(() => {
    const sync = () => setInboxVisible(!document.hidden);
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      document.removeEventListener("visibilitychange", sync);
      setInboxVisible(false);
    };
  }, [setInboxVisible]);
  return (
    <main className={"workspace" + (selected ? " open" : "")}>
      {demo ? <p className="notice">Sample chats only. Your changes disappear when you exit or refresh.</p> :
        !connected && <p className="notice" role="status">Reconnecting to live chat…</p>}
      <div className="inbox">
        <Sidebar />
        {selected ? <ChatContainer key={selectedId} user={selected} /> :
          <div className="blank">
            <img src="/chatty.webp" alt="" />
            <h2>Your conversations</h2>
            <p>Choose someone from the list to start chatting.</p>
          </div>}
      </div>
    </main>
  );
}
