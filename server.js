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
  try {
    let messages = await readMessages();

    if (req.query.search) {
      const search = req.query.search.toLowerCase();
      messages = messages.filter(message => message.text.toLowerCase().includes(search));
    }
    
    if (req.query.sender) {
      const sender = req.query.sender.toLowerCase();
      messages = messages.filter(message => message.sender && message.sender.toLowerCase().includes(sender));
    }
    
    if (req.query.sort === "-date" ) {
      messages.sort((a, b) => new Date(b.date) - new Date(a.date));
    } else {
      messages.sort((a, b) => new Date(a.date) - new Date(b.date));
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || messages.length;
    const start = (page - 1) * limit;
    const end = start + limit;
    const paginatedMessages = messages.slice(start, end);

    res.json({
      total: messages.length,
      page,
      limit,
      data: paginatedMessages
    });
  } catch (error) {
    res.status(500).json({error: "Something went wrong."})
  }
});

app.get("/messages/:id", async (req, res) => {
  try {
    const messages = await readMessages();
    const messageId = req.params.id;
    const message = messages.find((m) => m.id === messageId);

    if (!message) {
      return res.status(404).json({ error: "Message not found." });
    }

    res.json(message);
  } catch (error) {
    res.status(500).json({error: "Something went wrong."})
  }
});

app.post("/messages", async (req, res) => {
  try {
    const messages = await readMessages();
    const { text, sender } = req.body;

    const newMessage = {
      id: randomUUID(),
      date: new Date().toISOString(),
      text,
      sender,
    };

    messages.push(newMessage);

    if (!text || !sender) {
      return res.status(400).json({ error: "'text' and 'sender' required." });
    }

    await writeMessages(messages);

    res.status(201).json(newMessage);
  } catch (error) {
    res.status(500).json({error: "Something went wrong."})
  }
});

app.put("/messages/:id", async (req, res) => {
  try {
    const messages = await readMessages();
    const messageId = req.params.id;
    const message = messages.find((m) => m.id === messageId);

    const { text, sender } = req.body;

    if (!message) {
      return res.status(404).json({ error: "Message not found." });
    }
    if (!text || !sender) {
      return res.status(400).json({ error: "'text' and 'sender' required." });
    }

    message.text = text;
    message.sender = sender;

    writeMessages(messages);

    res.json(message);
  } catch (error) {
    res.status(500).json({error: "Something went wrong."})
  }
});

app.delete("/messages/:id", async (req, res) => {
  try {
    const messages = await readMessages();
    const messageId = req.params.id;

    const deletedMessage = messages.find((m) => m.id === messageId);

    if (!deletedMessage) {
      return res.status(404).json({ error: "Message not found." });
    }

    const updatedMessages = messages.filter((m) => m.id !== messageId);

    await writeMessages(updatedMessages);

    res.json({
      message: "Message deleted succesfully",
      deletedMessage,
    });
  } catch (error) {
    res.status(500).json({ error: "Something went wrong." })
  }
});

app.listen(PORT, () => {
  console.log(`App listening on port: ${PORT}`);
});
