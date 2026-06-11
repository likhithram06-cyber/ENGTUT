import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import fetch from "node-fetch";

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());
const port = 3000;

const generateLipSyncFromText = (text) => {
  const words = text.toLowerCase().split(/\s+/);
  const mouthCues = [];
  let currentTime = 0;

  const phonemeMap = {
    b: "B",
    m: "B",
    p: "B",
    a: "A",
    o: "A",
    aw: "A",
    au: "A",
    e: "E",
    i: "E",
    y: "E",
    ee: "E",
    u: "U",
    w: "U",
    oo: "U",
    f: "F",
    v: "F",
    th: "D",
    default: "X",
  };

  words.forEach((word) => {
    const duration = Math.max(word.length * 0.08, 0.3);
    const phonemes = word.split("").filter((char) => /[a-z]/.test(char));

    if (phonemes.length > 0) {
      const segmentDuration = duration / phonemes.length;

      phonemes.forEach((phoneme, index) => {
        const phonemeType = phonemeMap[phoneme] || phonemeMap.default;
        mouthCues.push({
          start: currentTime + index * segmentDuration,
          end: currentTime + (index + 1) * segmentDuration,
          value: phonemeType,
        });
      });
    }

    currentTime += duration + 0.1;
  });

  return {
    metadata: { duration: currentTime },
    mouthCues,
  };
};

const emotionToAnimation = (emotion) => {
  const map = {
    happy: "Talking_1",
    encouraging: "Talking_2",
    thinking: "Thinking",
    sad: "Sad",
    angry: "Angry",
    surprised: "Surprised",
    neutral: Math.random() < 0.5 ? "Talking_1" : "Talking_2",
  };
  return map[emotion] || "Talking_1";
};

const emotionToFacialExpression = (emotion) => {
  const map = {
    happy: "smile",
    encouraging: "smile",
    thinking: "thinking",
    sad: "sad",
    angry: "angry",
    surprised: "surprised",
    neutral: "default",
  };
  return map[emotion] || "default";
};

const callGroq = async (messages) => {
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      temperature: 0.7,
      response_format: { type: "json_object" },
      messages,
    }),
  });

  if (!response.ok) {
    throw new Error(`Groq API error: ${response.statusText}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
};

app.get("/", (req, res) => {
  res.send("ENGTUT English Tutor backend running");
});

app.post("/chat", async (req, res) => {
  const {
    message: userMessage,
    messages: conversationHistory = [],
  } = req.body;

  if (!userMessage) {
    const welcomeText = "Hello! I'm Nova, your English tutor. What would you like to practice today?";
    return res.send({
      messages: [
        {
          text: welcomeText,
          facialExpression: "smile",
          animation: "Talking_1",
          lipsync: generateLipSyncFromText(welcomeText),
          audio: "",
        },
      ],
      chips: [
        "Practice past tense",
        "Help with pronunciation",
        "Review vocabulary",
      ],
    });
  }

  try {
    const systemPrompt = `You are Nova, a friendly and encouraging English tutor. You MUST always respond with a valid JSON object in this exact format:
{
  "text": "your spoken response here. Adjust the length and detail of your response dynamically based on the user's message (e.g., provide detailed explanations if they ask for details, or a short one-liner if they ask a quick question). Make sure it sounds natural and human.",
  "emotion": "one of: happy, sad, angry, surprised, thinking, encouraging, neutral",
  "chips": ["short follow-up suggestion 1", "short follow-up suggestion 2", "short follow-up suggestion 3"]
}
Only help with English language learning. If asked anything else, politely redirect.`;

    const history = conversationHistory.slice(-10);
    const groqMessages = [
      { role: "system", content: systemPrompt },
      ...history,
    ];

    const aiResponse = await callGroq(groqMessages);
    const parsedResponse = JSON.parse(aiResponse);

    const messageText = parsedResponse.text || "I understand. Tell me more.";
    const emotion = parsedResponse.emotion || "neutral";
    const chips = parsedResponse.chips || [];

    const messages = [
      {
        text: messageText,
        facialExpression: emotionToFacialExpression(emotion),
        animation: emotionToAnimation(emotion),
        lipsync: generateLipSyncFromText(messageText),
        audio: "",
      },
    ];

    res.send({ messages, chips });
  } catch (error) {
    console.error("API error:", error);
    const fallbackText =
      "I'm sorry, I'm experiencing some technical difficulties. Let's try again in a moment.";
    res.send({
      messages: [
        {
          text: fallbackText,
          facialExpression: "sad",
          animation: "Talking_1",
          lipsync: generateLipSyncFromText(fallbackText),
          audio: "",
        },
      ],
      chips: [],
    });
  }
});

app.listen(port, () => {
  console.log(`ENGTUT English Tutor backend running on port ${port}`);
});
