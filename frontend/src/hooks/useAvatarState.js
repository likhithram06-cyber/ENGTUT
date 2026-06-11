import { useState, useCallback } from "react";

/**
 * Hook to manage avatar state: idle → listening → thinking → speaking → emotional_response
 */
export const useAvatarState = () => {
    const [state, setState] = useState("idle");
    const [emotion, setEmotion] = useState("neutral");
    const [lipsync, setLipsync] = useState(null);
    const [currentText, setCurrentText] = useState("");

    const startListening = useCallback(() => {
        setState("listening");
        setEmotion("listening");
    }, []);

    const stopListening = useCallback(() => {
        setState("idle");
        setEmotion("neutral");
    }, []);

    const startThinking = useCallback(() => {
        setState("thinking");
        setEmotion("thinking");
    }, []);

    const startSpeaking = useCallback((text, lipsyncData, responseEmotion) => {
        setState("speaking");
        setEmotion(responseEmotion || "happy");
        setLipsync(lipsyncData);
        setCurrentText(text);
    }, []);

    const stopSpeaking = useCallback(() => {
        setState("idle");
        setEmotion("neutral");
        setLipsync(null);
        setCurrentText("");
    }, []);

    return {
        state,
        setState,
        emotion,
        setEmotion,
        lipsync,
        setLipsync,
        currentText,
        setCurrentText,
        startListening,
        stopListening,
        startThinking,
        startSpeaking,
        stopSpeaking,
    };
};
