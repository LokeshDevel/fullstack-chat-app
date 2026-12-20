import { useState } from "react";

export default function Avatar({ user, online, size = 44 }) {
  const [failed, setFailed] = useState(null);
  const name = user.fullName.trim() || "?";
  const initials = name.split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join("");
  return (
    <span aria-hidden="true" className={"avatar tone-" + (name.charCodeAt(0) % 5)}
      style={{ width: size, height: size, fontSize: size * 0.34 }}>
      {user.profilePic && failed !== user.profilePic
        ? <img src={user.profilePic} alt="" onError={() => setFailed(user.profilePic)} />
        : initials.toUpperCase()}
      {online && <i />}
    </span>
  );
}
