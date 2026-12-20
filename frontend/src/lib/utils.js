export function formatMessageTime(date) {
  return new Date(date).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export function dayLabel(date) {
  const day = new Date(date);
  const today = new Date();
  if (day.toDateString() === today.toDateString()) return "Today";
  today.setDate(today.getDate() - 1);
  if (day.toDateString() === today.toDateString()) return "Yesterday";
  return day.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });
}

export const imageTypes = "image/jpeg,image/png,image/webp,image/gif";

export async function readPhoto(input) {
  const file = input.files[0];
  input.value = "";
  if (!file) return;
  if (!imageTypes.split(",").includes(file.type)) throw new Error("Choose a JPG, PNG, GIF or WebP image.");
  if (file.size > 10 * 1024 * 1024) throw new Error("Choose an image up to 10 MB.");
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Couldn’t open this image."));
    reader.readAsDataURL(file);
  });
}
