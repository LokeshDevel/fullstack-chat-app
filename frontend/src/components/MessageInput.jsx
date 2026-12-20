import { useRef, useState } from "react";
import { ImagePlus, LoaderCircle, Send, X } from "lucide-react";
import toast from "react-hot-toast";
import { useChatStore } from "../store/useChatStore";
import { useThemeStore } from "../store/useThemeStore";
import { imageTypes, readPhoto } from "../lib/utils";

export default function MessageInput() {
  const { drafts, sending, selectedId: id, editDraft, send, owner } = useChatStore();
  const { enterToSend } = useThemeStore();
  const { text = "", image } = drafts[id] || {};
  const file = useRef(null);
  const [reading, setReading] = useState(false);

  async function attach(event) {
    setReading(true);
    try {
      const photo = await readPhoto(event.target);
      if (photo && owner === useChatStore.getState().owner) editDraft(id, { image: photo });
    } catch (error) {
      toast.error(error.message);
    } finally {
      setReading(false);
    }
  }

  return (
    <form className="compose" onSubmit={event => { event.preventDefault(); if (!reading) send(); }}>
      {image && <div className="attachment">
        <img src={image} alt="Attachment preview" />
        <button type="button" className="icon" disabled={sending[id]}
          onClick={() => editDraft(id, { image: null })} aria-label="Remove attachment"><X /></button>
      </div>}
      <div className="composer">
        <input hidden type="file" accept={imageTypes} ref={file} onChange={attach} />
        <button className="icon" type="button" disabled={sending[id] || reading} onClick={() => file.current.click()}
          title="Attach a photo" aria-label="Attach a photo"><ImagePlus /></button>
        <textarea rows={Math.min(5, text.split("\n").length)} placeholder="Write a message…" aria-label="Message"
          maxLength={5000} value={text} readOnly={sending[id]} onChange={event => editDraft(id, { text: event.target.value })}
          onKeyDown={event => {
            if (event.key === "Enter" && enterToSend && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              event.currentTarget.form.requestSubmit();
            }
          }} />
        <button className="send" aria-label="Send message" disabled={reading || sending[id] || (!text.trim() && !image)}>
          {sending[id] || reading ? <LoaderCircle size={19} className="spin" /> : <Send size={19} />}
        </button>
      </div>
    </form>
  );
}
