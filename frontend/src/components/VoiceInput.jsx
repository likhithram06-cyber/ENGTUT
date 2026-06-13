import { useCallback, useEffect, useRef } from "react";
import { useChat } from "../hooks/useChat";

export const VoiceInput = ({ listening, setListening }) => {
  const { chat, setUserTranscription } = useChat();
  const recognitionRef = useRef(null);
  const silenceTimeoutRef = useRef(null);
  const currentTranscriptRef = useRef("");

  const chatRef = useRef(chat);
  const setListeningRef = useRef(setListening);
  const setUserTranscriptionRef = useRef(setUserTranscription);

  useEffect(() => {
    chatRef.current = chat;
  }, [chat]);

  useEffect(() => {
    setListeningRef.current = setListening;
  }, [setListening]);

  useEffect(() => {
    setUserTranscriptionRef.current = setUserTranscription;
  }, [setUserTranscription]);

  const submitMessage = useCallback((text) => {
    if (silenceTimeoutRef.current) {
      clearTimeout(silenceTimeoutRef.current);
      silenceTimeoutRef.current = null;
    }
    const trimmed = text.trim();
    if (!trimmed) return;

    recognitionRef.current?.stop();
    setListeningRef.current(false);
    setUserTranscriptionRef.current("");
    chatRef.current(trimmed);
    currentTranscriptRef.current = "";
  }, []);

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
      let interimTranscript = "";
      let finalTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      const text = (finalTranscript || interimTranscript).trim();
      if (text) {
        currentTranscriptRef.current = text;
        setUserTranscriptionRef.current(text);

        // VAD Silence Detection
        if (silenceTimeoutRef.current) {
          clearTimeout(silenceTimeoutRef.current);
        }

        silenceTimeoutRef.current = setTimeout(() => {
          submitMessage(text);
        }, 1500); // 1.5 seconds silence threshold
      }
    };

    recognition.onend = () => {
      if (silenceTimeoutRef.current) {
        clearTimeout(silenceTimeoutRef.current);
        silenceTimeoutRef.current = null;
      }
      if (currentTranscriptRef.current.trim()) {
        submitMessage(currentTranscriptRef.current);
      }
      setListeningRef.current(false);
    };

    recognition.onerror = (e) => {
      console.error("SpeechRecognition error:", e);
      setListeningRef.current(false);
    };

    recognitionRef.current = recognition;

    return () => {
      if (silenceTimeoutRef.current) {
        clearTimeout(silenceTimeoutRef.current);
      }
      recognitionRef.current?.abort();
    };
  }, [submitMessage]);

  useEffect(() => {
    if (!recognitionRef.current) return;

    if (listening) {
      try {
        recognitionRef.current.start();
      } catch {
        // already started
      }
    } else {
      if (silenceTimeoutRef.current) {
        clearTimeout(silenceTimeoutRef.current);
        silenceTimeoutRef.current = null;
      }
      recognitionRef.current.stop();
    }
  }, [listening]);

  return null;
};
