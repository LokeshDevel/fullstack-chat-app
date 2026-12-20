import { Fragment, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, Search, X } from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { formatMessageTime, dayLabel } from "../lib/utils";
import MessageInput from "./MessageInput";
import Avatar from "./Avatar";

export default function ChatContainer({ user }) {
  const { authUser, onlineUsers, connected } = useAuthStore();
  const { history, select, loadingMessages, messagesError, loadMessages } = useChatStore();
  const [search, setSearch] = useState(null);
  const log = useRef(null);
  const atBottom = useRef(true);
  const dialog = useRef(null);
  const [photo, setPhoto] = useState("");
  const online = onlineUsers.includes(user._id);
  const all = history[user._id] || [];
  const term = search?.trim().toLowerCase();
  const messages = term ? all.filter(message => message.text?.toLowerCase().includes(term)) : all;
  const last = messages.at(-1);

  useLayoutEffect(() => {
    if (atBottom.current || last?.senderId === authUser._id || search !== null) {
      log.current.scrollTop = log.current.scrollHeight;
    }
  }, [last, authUser._id, search, loadingMessages]);

  return (
    <section className="thread" aria-label={"Chat with " + user.fullName}>
      <header className="thread-head">
        <button className="icon back" onClick={() => select(null)} aria-label="Back to messages"><ArrowLeft /></button>
        <Avatar user={user} online={online} />
        <div>
          <strong>{user.fullName}</strong>
          <small>{!connected ? "Connecting…" : online ? "Online" : "Offline"}</small>
        </div>
        <button className="icon" title="Search messages" aria-label="Search messages" aria-expanded={search !== null}
          onClick={() => setSearch(search === null ? "" : null)}><Search /></button>
        <button className="icon close" aria-label="Close chat" onClick={() => select(null)}><X /></button>
      </header>
      {search !== null &&
        <div className="field search in-chat">
          <Search /><input autoFocus value={search} placeholder="Search this conversation" aria-label="Search this conversation"
            onChange={event => setSearch(event.target.value)} onKeyDown={event => {
              if (event.key === "Escape") setSearch(null);
            }} />
          {term && <small>{messages.length}</small>}
          <button className="icon" aria-label="Close search" onClick={() => setSearch(null)}><X /></button>
        </div>}
      {messagesError && <p className="notice" role="alert">{messagesError} <button onClick={loadMessages}>Retry</button></p>}
      <div className="log" ref={log} role="log" aria-label="Conversation" onScroll={event => {
        const el = event.currentTarget;
        atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
      }}>
        {loadingMessages ? <p role="status">Loading messages…</p> : !messages.length && !messagesError &&
          <p>{term ? "No messages found." : "Send a message to start the conversation."}</p>}
        {messages.map((message, i) => {
          const mine = message.senderId === authUser._id;
          const day = dayLabel(message.createdAt);
          return (
            <Fragment key={message._id}>
              {(!i || dayLabel(messages[i - 1].createdAt) !== day) && <div className="day">{day}</div>}
              <div className={mine ? "message mine" : "message"}>
                <div className="bubble">
                  {message.image && <button onClick={() => { setPhoto(message.image); dialog.current.showModal(); }}>
                    <img alt="View attached photo" src={message.image} onLoad={() => {
                      if (atBottom.current) log.current.scrollTop = log.current.scrollHeight;
                    }} />
                  </button>}
                  {message.text && <p>{message.text}</p>}
                </div>
                <time dateTime={message.createdAt}>{formatMessageTime(message.createdAt)}</time>
              </div>
            </Fragment>
          );
        })}
      </div>
      <MessageInput />
      <dialog ref={dialog} aria-label="Attached photo" onClose={() => setPhoto("")}>
        <button className="icon" onClick={() => dialog.current.close()} aria-label="Close photo"><X /></button>
        {photo && <img src={photo} alt="Attachment" />}
      </dialog>
    </section>
  );
}
