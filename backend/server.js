const express = require("express");
const cors = require("cors");
require("dotenv").config();
const mongoose = require("mongoose");
const Groq = require("groq-sdk");
const jwt = require("jsonwebtoken");

const app = express();
app.use(cors());
app.use(express.json());

const authRoutes = require("./routes/auth");
app.use("/auth", authRoutes);

const pdfRoutes = require("./routes/pdf");
app.use("/pdf", pdfRoutes);

const connectDB = require("./config/db");
const Chat = require("./models/Chat");

// ✅ DB Connection
connectDB();


// ✅ Auth Middleware
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Unauthorized" });

  try {
    const decoded = jwt.verify(token, "secret");
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
};

// ✅ Groq AI
const client = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// ✅ Chat Route
app.post("/chat", authMiddleware, async (req, res) => {
  try {
    const { message, mode } = req.body;

    console.log("Received:", message, mode);

    let systemPrompt = "You are a helpful AI for students. Give clear, well-formatted, and normal responses.";

    if (mode === "exam") {
      systemPrompt = "YOU ARE IN EXAM MODE. You MUST keep your answer extremely short. YOU MUST ONLY USE BULLET POINTS. Focus strictly on memorization and key exam facts. Do not write paragraphs.";
    }

    if (mode === "code") {
      systemPrompt = "YOU ARE IN CODE MODE. You must act as a Senior Software Engineer. Provide code snippets and EXPLAIN the code line by line with clear comments using a mix of simple Urdu and English. Only write code-related text.";
    }

    if (mode === "random") {
      systemPrompt = "YOU ARE IN RANDOM MODE. Before you answer the user's question, you MUST write a completely random, surprising, but true fun fact in a separate paragraph. Then answer the question.";
    }

    const response = await client.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { 
          role: "user", 
          content: `SYSTEM INSTRUCTIONS: ${systemPrompt}\n\nUSER QUESTION: ${message}` 
        },
      ],
    });

    const reply = response.choices[0].message.content;

    // ✅ Save to DB
    await Chat.create({
      userId: req.user.id,
      message,
      reply,
      mode,
    });

    res.json({ reply });

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ Get chat history
app.get("/chats", authMiddleware, async (req, res) => {
  const chats = await Chat.find({ userId: req.user.id }).sort({ date: -1 });
  res.json(chats);
});

// ✅ Delete all chat history
app.delete("/chats", authMiddleware, async (req, res) => {
  try {
    await Chat.deleteMany({ userId: req.user.id });
    res.json({ message: "History cleared successfully" });
  } catch (err) {
    res.status(500).json({ error: "Could not clear history" });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));