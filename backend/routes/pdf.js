// const express = require("express");
// const multer = require("multer");
// const fs = require("fs");
// const router = express.Router();

// const upload = multer({ dest: "uploads/" });

// router.post("/upload", upload.single("file"), async (req, res) => {
//   const content = fs.readFileSync(req.file.path, "utf-8");

//   res.json({
//     summary: "PDF summary yahan ayegi (AI connect karo yahan)",
//   });
// });

// module.exports = router;


const express = require("express");
const multer = require("multer");
const pdf = require("pdf-parse");
const fs = require("fs");
const Groq = require("groq-sdk");

const router = express.Router();
const upload = multer({ dest: "uploads/" });

const client = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

router.post("/upload", upload.single("file"), async (req, res) => {
  const dataBuffer = fs.readFileSync(req.file.path);
  const data = await pdf(dataBuffer);

  const aiRes = await client.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      {
        role: "system",
        content: "Summarize this PDF and generate MCQs",
      },
      {
        role: "user",
        content: data.text,
      },
    ],
  });

  res.json({
    summary: aiRes.choices[0].message.content,
  });
});

module.exports = router;