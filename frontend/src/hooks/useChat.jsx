import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

const backendUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState();
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const historyRef = useRef([]);
  const [chips, setChips] = useState([]);
  const [mode, setMode] = useState("chat");
  const [lastUserMessage, setLastUserMessage] = useState("");
  const [chatMessages, setChatMessages] = useState([]);
  const [splitPct, setSplitPct] = useState(55);
  const [isDragging, setIsDragging] = useState(false);
  const [userTranscription, setUserTranscription] = useState("");
  const [avatarTranscription, setAvatarTranscription] = useState("");

  const cameraZoomed = mode === "chat";

  useEffect(() => {
    setUserTranscription("");
    setAvatarTranscription("");
  }, [mode]);

  const chat = useCallback(async (userMessage) => {
    if (!userMessage?.trim()) return;

    const trimmed = userMessage.trim();
    setChips([]);
    setLastUserMessage(trimmed);
    setUserTranscription("");
    setAvatarTranscription("");
    setChatMessages((prev) => [...prev, { text: trimmed, isAI: false }]);

    const userEntry = { role: "user", content: trimmed };
    const updatedHistory = [...historyRef.current, userEntry].slice(-10);
    historyRef.current = updatedHistory;
    setHistory(updatedHistory);

    setLoading(true);
    try {
      const data = await fetch(`${backendUrl}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          messages: updatedHistory,
        }),
      });
      const resp = await data.json();

      const assistantText = resp.messages[0]?.text || "";
      const assistantEntry = { role: "assistant", content: assistantText };
      const withAssistant = [...historyRef.current, assistantEntry].slice(-10);
      historyRef.current = withAssistant;
      setHistory(withAssistant);

      setChips(resp.chips || []);
      setChatMessages((prev) => [
        ...prev,
        { text: assistantText, isAI: true, chips: resp.chips || [] },
      ]);
      setMessages((msgs) => [...msgs, ...resp.messages]);
    } catch (err) {
      console.error("Chat error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const onMessagePlayed = useCallback(() => {
    setMessages((msgs) => msgs.slice(1));
  }, []);

  const stopSpeaking = useCallback(() => {
    setMessages([]);
    setMessage(null);
    setAvatarTranscription("");
    try {
      window.speechSynthesis.cancel();
    } catch (e) {
      console.error("Failed to cancel speech synthesis:", e);
    }
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      setMessage(messages[0]);
    } else {
      setMessage(null);
    }
  }, [messages]);

  return (
    <ChatContext.Provider
      value={{
        chat,
        loading,
        message,
        messages,
        onMessagePlayed,
        history,
        chips,
        setChips,
        mode,
        setMode,
        cameraZoomed,
        lastUserMessage,
        chatMessages,
        splitPct,
        setSplitPct,
        isDragging,
        setIsDragging,
        userTranscription,
        setUserTranscription,
        avatarTranscription,
        setAvatarTranscription,
        stopSpeaking,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error("useChat must be used within a ChatProvider");
  }
  return context;
};
