import express from "express";
import cors from "cors";
import fs from "fs/promises";
import { randomUUID } from "crypto";

async function readMessages() {
  const data = await fs.readFile("data/messages.json", "utf8");
  return JSON.parse(data);
}

async function writeMessages(messages) {
  await fs.writeFile("data/messages.json", JSON.stringify(messages, null, 2));
}

const app = express();
const PORT = 3000;
app.use(express.json());
app.use(cors());

app.get("/", (req, res) => {
  res.send("Node.js Messages REST API - updated");
});

app.get("/messages", async (req, res) => {
  const messages = await readMessages();
  res.json(messages);
});

app.get("/messages/:id", async (req, res) => {
  const messages = await readMessages();
  const messageId = req.params.id;
  const message = messages.find((m) => m.id === messageId);
  res.json(message);
});

app.post("/messages", async (req, res) => {
  const messages = await readMessages();
  const { text, sender } = req.body;

  const newMessage = {
    id: randomUUID(),
    date: new Date().toISOString(),
    text,
    sender,
  };

  messages.push(newMessage);
  await writeMessages(messages);
  res.json(newMessage);
});

app.put("/messages/:id", async (req, res) => {
  const messages = await readMessages();
  const messageId = req.params.id;
  const message = messages.find((m) => m.id === messageId);

  const { text, sender } = req.body;
  message.text = text;
  message.sender = sender;

  writeMessages(messages);
  res.json(message);
});

app.delete("/messages/:id", async (req, res) => {
  const messages = await readMessages();
  const messageId = req.params.id;

  const deletedMessage = messages.find((m) => m.id === messageId);
  const updatedMessages = messages.filter((m) => m.id !== messageId);

  await writeMessages(updatedMessages);

  res.json({
    message: "Message deleted succesfully",
    deletedMessage,
  });
});

app.listen(PORT, () => {
  console.log(`App listening on port: ${PORT}`);
});
