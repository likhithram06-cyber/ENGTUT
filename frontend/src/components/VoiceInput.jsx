import { useEffect, useRef } from "react";
import { useChat } from "../hooks/useChat";

export const VoiceInput = ({ listening, setListening }) => {
  const { chat } = useChat();
  const recognitionRef = useRef(null);
  const finalTranscriptRef = useRef("");
  const isFinalRef = useRef(false);
  const chatRef = useRef(chat);
  const setListeningRef = useRef(setListening);

  useEffect(() => {
    chatRef.current = chat;
  }, [chat]);

  useEffect(() => {
    setListeningRef.current = setListening;
  }, [setListening]);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.error("Speech Recognition not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-GB";

    recognition.onresult = (event) => {
      let finalTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }

      if (finalTranscript) {
        finalTranscriptRef.current = finalTranscript.trim();
        isFinalRef.current = true;
      }
    };

    recognition.onend = () => {
      if (isFinalRef.current && finalTranscriptRef.current) {
        chatRef.current(finalTranscriptRef.current);
        finalTranscriptRef.current = "";
        isFinalRef.current = false;
      }
      setListeningRef.current(false);
    };

    recognition.onerror = () => {
      setListeningRef.current(false);
    };

    recognitionRef.current = recognition;

    return () => recognitionRef.current?.abort();
  }, []);

  useEffect(() => {
    if (!recognitionRef.current) return;

    if (listening) {
      try {
        recognitionRef.current.start();
      } catch {
        // already started
      }
    } else {
      recognitionRef.current.stop();
    }
  }, [listening]);

  return null;
};
