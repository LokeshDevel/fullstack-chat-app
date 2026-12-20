import { useState, useRef } from "react";
import { ArrowLeft, Camera, Mail, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import Avatar from "../components/Avatar";
import { useAuthStore } from "../store/useAuthStore";
import { imageTypes, readPhoto } from "../lib/utils";

export default function ProfilePage() {
  const { authUser, updateProfile } = useAuthStore();
  const [name, setName] = useState(authUser.fullName);
  const [photo, setPhoto] = useState("");
  const [busy, setBusy] = useState(false);
  const input = useRef(null);
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    const saved = await updateProfile({ fullName: name.trim(), ...(photo && { profilePic: photo }) });
    if (saved) {
      setName(name.trim());
      setPhoto("");
    }
    setBusy(false);
  }

  return (
    <main className="account">
      <Link to="/"><ArrowLeft size={17} />Messages</Link>
      <h1>Your profile</h1>
      <p>People on Chatty can see your name and photo.</p>
      <form className="account-form" onSubmit={submit}>
        <div className="portrait">
          <Avatar size={86} user={{ ...authUser, profilePic: photo || authUser.profilePic }} />
          <div>
            <button type="button" disabled={busy} onClick={() => input.current.click()}><Camera size={17} />Change photo</button>
            <small>JPG, PNG, WebP or GIF up to 10 MB</small>
          </div>
          <input type="file" hidden ref={input} accept={imageTypes} onChange={async event => {
            try {
              const next = await readPhoto(event.target);
              if (next) setPhoto(next);
            } catch (error) { toast.error(error.message); }
          }} />
        </div>
        <label>Display name
          <span className="field"><UserRound /><input value={name} maxLength={80} required disabled={busy}
            onChange={event => setName(event.target.value)} /></span>
        </label>
        <label>Email address
          <span className="field"><Mail /><input value={authUser.email} readOnly /></span>
        </label>
        {authUser.createdAt && <p>Member since {new Date(authUser.createdAt).toLocaleDateString([], { dateStyle: "long" })}</p>}
        <button className="primary" disabled={busy || !name.trim() || (!photo && name.trim() === authUser.fullName)}>
          {busy ? "Saving…" : "Save changes"}
        </button>
      </form>
    </main>
  );
}
