export const demoUser = {
  _id: "demo", fullName: "Jamie Chen", email: "jamie@example.com", createdAt: "2025-01-05",
};

export const demoOnline = ["maya", "noah", "ella"];

export function sampleChats() {
  const chats = [
    ["maya", "Maya Patel", 3, [
      "Did you see the photos from Saturday?",
      "Yes! That sunset was worth the hike 🌅",
      "Right? We should do it again.",
      "How about a picnic this weekend?",
      "I’m in! I’ll bring the snacks 🍓",
    ]],
    ["noah", "Noah Williams", 19, ["Got a minute?", "Sure!", "I just sent you the playlist 🎧"]],
    ["sofia", "Sofia Garcia", 65, ["Coffee tomorrow?", "See you at ten!"]],
    ["ella", "Ella Park", 130, ["I finally finished that book you lent me."]],
    ["leo", "Leo Martin", 1440, ["That sounds great!", "I’ll save you a seat."]],
    ["amira", "Amira Khan", 2800, ["Thanks for the recipe!"]],
  ];
  const history = {};
  const users = chats.map(([_id, fullName, minutesAgo, texts]) => {
    history[_id] = texts.map((text, i) => ({
      _id: _id + i, text,
      senderId: i % 2 ? "demo" : _id,
      receiverId: i % 2 ? _id : "demo",
      createdAt: new Date(Date.now() - (minutesAgo + (texts.length - i - 1) * 3) * 60000).toISOString(),
    }));
    return { _id, fullName, lastMessage: history[_id].at(-1), unread: _id === "ella" ? 1 : 0 };
  });
  return { users, history, selectedId: users[0]._id };
}
