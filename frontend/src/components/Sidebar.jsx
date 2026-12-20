import { useState } from "react";
import { RefreshCw, Search, X } from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { formatMessageTime, dayLabel } from "../lib/utils";
import Avatar from "./Avatar";

export default function Sidebar() {
  const { users, selectedId, select, loadUsers, loadingUsers, usersError, drafts } = useChatStore();
  const { onlineUsers, authUser, demo } = useAuthStore();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const filtered = users.filter(user => {
    if (filter === "Online" && !onlineUsers.includes(user._id)) return false;
    if (filter === "Unread" && !user.unread) return false;
    return user.fullName.toLowerCase().includes(query.trim().toLowerCase());
  });

  return (
    <aside className="sidebar">
      <div className="tools">
        <div className="row">
          <h1>Messages</h1>
          {!demo && <button className="icon" onClick={() => loadUsers()} aria-label="Refresh contacts"
            title="Refresh contacts"><RefreshCw className={loadingUsers ? "spin" : ""} /></button>}
        </div>
        <div className="field search">
          <Search /><input aria-label="Search people" placeholder="Search people" value={query}
            onChange={event => setQuery(event.target.value)} />
          {query && <button className="icon" onClick={() => setQuery("")} aria-label="Clear search"><X /></button>}
        </div>
        <div className="filters">
          {["All", "Unread", "Online"].map(item =>
            <button key={item} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}
        </div>
      </div>
      <div className="people" aria-label="Contacts">
        {loadingUsers ? <p role="status">Loading people…</p> :
          usersError ? <p role="alert">{usersError} <button onClick={() => loadUsers()}>Retry</button></p> :
          !filtered.length && <p>{query ? "No matching people" : filter === "All" ? "No other accounts yet." :
            filter === "Unread" ? "You’re all caught up." : "Nobody is online right now."}</p>}
        {filtered.map(user => {
          const { _id: id, lastMessage: last, unread } = user;
          const online = onlineUsers.includes(id);
          const draft = drafts[id];
          const preview = last ? (last.senderId === authUser._id ? "You: " : "") + (last.text || "Photo")
            : online ? "Online" : "Start a conversation";
          return (
            <button key={id} className="person" aria-current={selectedId === id}
              onClick={() => select(id)}>
              <Avatar user={user} online={online} size={48} />
              <span className="person-info">
                <span className="row">
                  <strong>{user.fullName}</strong>
                  {last && <time>{dayLabel(last.createdAt) === "Today" ? formatMessageTime(last.createdAt)
                    : new Date(last.createdAt).toLocaleDateString([], { month: "short", day: "numeric" })}</time>}
                </span>
                <span className="row">
                  <span className="preview">{draft?.text || draft?.image
                    ? <><b>Draft</b> {draft.text || "Photo"}</> : preview}</span>
                  {!!unread && <span className="badge" aria-label={unread + " unread"}>{unread}</span>}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
