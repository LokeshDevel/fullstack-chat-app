import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { useChatStore } from "../src/store/useChatStore.js";
import { axiosInstance } from "../src/lib/axios.js";

const state = useChatStore.getState;
const contact = id => ({ _id: id, fullName: id });
const msg = (id, from = "a", to = "me") => ({
  _id: id, text: "hello", senderId: from, receiverId: to, createdAt: new Date().toISOString(),
});

beforeEach(() => {
  state().reset();
  useChatStore.setState({ owner: "me", users: [contact("a"), contact("b")], loadingUsers: false });
});

test("demo sends locally, clears unread and keeps drafts separate", async () => {
  state().startDemo();
  state().setInboxVisible(true);
  state().editDraft("maya", { text: "unsent" });
  state().select("ella");
  assert.equal(state().users.find(user => user._id === "ella").unread, 0);
  state().editDraft("ella", { text: "Thanks!" });
  await state().send();
  assert.equal(state().history.ella.at(-1).text, "Thanks!");
  assert.equal(state().drafts.maya.text, "unsent");
  assert.equal(state().drafts.ella.text, "");
  state().reset();
  assert.deepEqual(state().drafts, {});
  assert.deepEqual(state().history, {});
});

test("messages received while the inbox is hidden stay unread until return", () => {
  state().startDemo();
  state().setInboxVisible(false);
  state().receive(msg("incoming", "maya", "demo"));
  assert.equal(state().users[0].unread, 1);
  state().setInboxVisible(true);
  assert.equal(state().users[0].unread, 0);
});

test("late history cannot overwrite a new chat or lose a live message", async t => {
  const pending = {};
  t.mock.method(axiosInstance, "get", url => new Promise(resolve => { pending[url] = resolve; }));
  t.mock.method(axiosInstance, "put", async () => ({}));
  state().select("a");
  state().select("b");
  const incoming = msg("live", "b");
  state().receive(incoming);
  pending["/messages/b"]({ data: [msg("past", "b")] });
  pending["/messages/a"]({ data: [msg("old")] });
  await Promise.resolve();
  assert.equal(state().selectedId, "b");
  assert.equal(state().history.a, undefined);
  assert.deepEqual(state().history.b.map(m => m._id), ["past", "live"]);
});

test("a background message moves its contact up and counts once", () => {
  const incoming = msg("new", "b");
  state().receive(incoming);
  state().receive(incoming);
  assert.equal(state().users[0]._id, "b");
  assert.equal(state().users[0].unread, 1);
  assert.equal(state().users[0].lastMessage.text, "hello");
});

test("failed send preserves text and photo", async t => {
  t.mock.method(axiosInstance, "post", async () => { throw new Error("offline"); });
  useChatStore.setState({ selectedId: "a" });
  const draft = { text: "try again", image: "photo" };
  state().editDraft("a", draft);
  await state().send();
  assert.deepEqual(state().drafts.a, draft);
  assert.equal(state().sending.a, false);
});

test("the sender sees one copy across the socket echo and HTTP response", async t => {
  useChatStore.setState({ selectedId: "a" });
  const message = msg("sent", "me", "a");
  t.mock.method(axiosInstance, "post", async () => {
    state().receive(message);
    return { data: message };
  });
  state().editDraft("a", { text: "hello" });
  await state().send();
  assert.equal(state().history.a.length, 1);
});

test("a send that finishes after logout cannot restore private history", async t => {
  useChatStore.setState({ selectedId: "a" });
  t.mock.method(axiosInstance, "post", async () => ({ data: msg("sent", "me", "a") }));
  state().editDraft("a", { text: "hello" });
  const response = state().send();
  state().reset();
  await response;
  assert.deepEqual(state().history, {});
  assert.deepEqual(state().users, []);
});
