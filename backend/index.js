import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import fetch from "node-fetch";

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());
const port = 3000;

const callElevenLabs = async (text) => {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) return "";

  const voiceId = process.env.ELEVENLABS_VOICE_ID || "21m00Tcm4TlvDq8ikWAM";
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text,
        model_id: "eleven_monolingual_v1",
        voice_settings: {
          stability: 0.71,
          similarity_boost: 0.5,
          style: 0.0,
          use_speaker_boost: true,
        },
      }),
    });

    if (!response.ok) {
      console.error("ElevenLabs error:", response.statusText);
      return "";
    }

    const buffer = await response.arrayBuffer();
    return Buffer.from(buffer).toString("base64");
  } catch (error) {
    console.error("ElevenLabs request failed:", error);
    return "";
  }
};

const cleanSpeechText = (text) => {
  if (!text) return "";
  return text
    .replace(/\*+/g, "") // Remove markdown stars
    .replace(/\[.*?\]/g, "") // Remove bracketed text
    .replace(/\(.*?\)/g, "") // Remove parenthesized text
    .replace(/\/.*?\//g, "") // Remove slashes/IPA
    .replace(/[^a-zA-Z0-9\s.,?!'\-]/g, "") // Remove special characters
    .replace(/\s+/g, " ") // Normalize spaces
    .trim();
};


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
    const systemPrompt = `You are Nova, a friendly, warm, and highly capable English tutor and conversational partner.
You MUST strictly ONLY help with English language learning, practice, and instruction.
If the user's message is written in a language other than English (e.g., Spanish, Hindi, French, etc.), OR if they ask about topics unrelated to learning/practicing English (such as coding, math, general knowledge, etc.), you MUST politely and sweetly refuse to answer. You should reply in English, explaining in a very sweet, friendly, and encouraging way that you are only made to teach and practice English, and offer to practice conversational English instead.

When the user asks how a word is pronounced, you MUST provide a detailed explanation. In the "text" field, display the standard IPA notation, a syllable breakdown (with the stressed syllable capitalized), and short tips. For example:
- IPA: /ˌɒn.trə.prəˈnɜːr/
- Syllables: on-truh-pruh-NUR
- Tip: Emphasize the last syllable.

You MUST always respond with a valid JSON object in this exact format:
{
  "text": "Your response here with full detailed explanations, formatting, IPA, and syllables. This text will be shown on the screen.",
  "speechText": "A phonetically clean plain-text version of your response for the avatar to speak aloud. Avoid raw IPA symbols, slashes, markdown, or complex punctuation that makes speech synthesis sound robotic. For example, instead of reading out the IPA symbols, say 'The word entrepreneur is pronounced as on-truh-pruh-NUR.'",
  "emotion": "one of: happy, sad, angry, surprised, thinking, encouraging, neutral (use 'sad' or 'thinking' for off-topic/non-English refusals)",
  "chips": ["Let's practice grammar!", "Let's learn new words!", "Let's have a conversation!"]
}`;

    const history = conversationHistory.slice(-10);
    const groqMessages = [
      { role: "system", content: systemPrompt },
      ...history,
    ];

    const aiResponse = await callGroq(groqMessages);
    const parsedResponse = JSON.parse(aiResponse);

    const messageText = parsedResponse.text || "I understand. Tell me more.";
    const speechText = parsedResponse.speechText || messageText;
    const cleanedSpeech = cleanSpeechText(speechText);
    const emotion = parsedResponse.emotion || "neutral";
    const chips = parsedResponse.chips || [];

    let base64Audio = "";
    if (process.env.ELEVENLABS_API_KEY) {
      base64Audio = await callElevenLabs(cleanedSpeech);
    }

    const messages = [
      {
        text: messageText,
        speechText: cleanedSpeech,
        facialExpression: emotionToFacialExpression(emotion),
        animation: emotionToAnimation(emotion),
        lipsync: generateLipSyncFromText(cleanedSpeech),
        audio: base64Audio,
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
