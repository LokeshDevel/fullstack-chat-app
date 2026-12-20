import { test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { createRequire } from "node:module";
import jwt from "jsonwebtoken";
import { validPhoto } from "../src/lib/photo.js";
import { io, server } from "../src/lib/socket.js";
import User from "../src/models/user.model.js";
import Message from "../src/models/message.model.js";
import { sendMessage, markRead } from "../src/controllers/message.controller.js";
import { updateProfile } from "../src/controllers/auth.controller.js";

const { io: client } = createRequire(new URL("../../frontend/package.json", import.meta.url))("socket.io-client");

function response() {
  return {
    status(code) { this.code = code; return this; },
    json(value) { this.body = JSON.parse(JSON.stringify(value)); },
    sendStatus(code) { this.code = code; },
  };
}

test("photo limit accounts for base64 expansion", () => {
  const data = size => "data:image/png;base64," + Buffer.alloc(size).toString("base64");
  assert.equal(validPhoto(data(10 * 1024 * 1024)), true);
  assert.equal(validPhoto(data(10 * 1024 * 1024 + 1)), false);
  assert.equal(validPhoto("https://example.com/pic"), false);
  assert.equal(validPhoto("data:image/svg+xml;base64,abc"), false);
});

test("profile updates request the saved document, trim the name and exclude the password", async t => {
  const update = t.mock.method(User, "findByIdAndUpdate", async (_id, changes) => ({ _id, ...changes, password: "private" }));
  const res = response();
  await updateProfile({ user: { _id: "me" }, body: { fullName: "  Jaime  " } }, res);
  const options = update.mock.calls[0].arguments[2];
  assert.equal(options.returnDocument, "after");
  assert.equal("new" in options, false);
  assert.equal(res.body.fullName, "Jaime");
  assert.equal("password" in res.body, false);
});

test("read updates affect only the current user's incoming messages from one contact", async t => {
  const update = t.mock.method(Message, "updateMany", async () => ({}));
  const res = response();
  await markRead({ params: { id: "friend" }, user: { _id: "me" } }, res);
  assert.deepEqual(update.mock.calls[0].arguments, [
    { senderId: "friend", receiverId: "me", unread: true }, { $set: { unread: false } },
  ]);
  assert.equal(res.code, 204);
});

test("blank messages are rejected before storage", async () => {
  const res = response();
  await sendMessage({ user: { _id: "me" }, params: { id: "friend" }, body: { text: "  " } }, res);
  assert.equal(res.code, 400);
});

test("authenticated sockets deliver to sender and both recipient tabs", { timeout: 8000 }, async t => {
  process.env.JWT_SECRET = "test-only-session-key";
  const clients = [];
  t.after(() => {
    for (const socket of clients) socket.disconnect();
    io.close();
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  async function connect(userId) {
    const token = jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "5m" });
    const socket = client("http://127.0.0.1:" + server.address().port, {
      extraHeaders: { Cookie: "jwt=" + token }, reconnection: false,
    });
    clients.push(socket);
    await Promise.race([once(socket, "connect"), once(socket, "connect_error").then(([err]) => { throw err; })]);
    return socket;
  }
  const sender = await connect("me");
  const first = await connect("friend");
  const second = await connect("friend");
  t.mock.method(User, "exists", async () => true);
  t.mock.method(Message, "create", async value => ({ _id: "message", ...value }));
  const deliveries = [sender, first, second].map(socket => once(socket, "newMessage"));
  const res = response();
  await sendMessage({ user: { _id: "me" }, params: { id: "friend" }, body: { text: " hello " } }, res);
  assert.equal(res.code, 201);
  for (const [message] of await Promise.all(deliveries)) assert.deepEqual(message, res.body);
  first.disconnect();
  const presence = once(sender, "getOnlineUsers");
  await connect("another");
  const [online] = await presence;
  assert.ok(online.includes("friend"));
});
