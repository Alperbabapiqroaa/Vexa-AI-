
const express = require("express");
const path = require("path");

const app = express();
app.use(express.json({ limit: "10mb" }));
app.use(express.static(__dirname));

app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Mesaj boş." });
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: message }]
          }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(500).json({
        error: data.error?.message || "Gemini bağlantı hatası."
      });
    }

    res.json({
      reply: data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("") || "Yanıt alınamadı."
    });
  } catch (error) {
    res.status(500).json({ error: "Sunucu bağlantı hatası." });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Vexa hazır: " + PORT));
