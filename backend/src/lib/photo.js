const MAX_BYTES = 10 * 1024 * 1024;

export function validPhoto(value) {
  if (typeof value !== "string") return false;
  const prefix = /^data:image\/(jpeg|png|webp|gif);base64,/.exec(value);
  if (!prefix) return false;
  const payload = value.slice(prefix[0].length);
  return payload.length > 0 && Buffer.byteLength(payload, "base64") <= MAX_BYTES;
}
