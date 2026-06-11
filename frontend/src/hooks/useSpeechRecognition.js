import { useState, useRef, useCallback, useEffect } from "react";

export const useSpeechRecognition = (onResult, onEnd, onInterim) => {
    const recognitionRef = useRef(null);
    const [isReady] = useState(() => {
        if (typeof window === "undefined") return false;
        return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
    });

    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

        if (SpeechRecognition) {
            const recognition = new SpeechRecognition();
            recognition.continuous = true;
            recognition.interimResults = true;
            recognition.lang = 'en-US';

            recognition.onresult = (event) => {
                let interimTranscript = '';
                let finalTranscript = '';

                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                        finalTranscript += event.results[i][0].transcript;
                    } else {
                        interimTranscript += event.results[i][0].transcript;
                    }
                }

                if (finalTranscript && onResult) {
                    onResult(finalTranscript.trim());
                }

                if (interimTranscript && onInterim) {
                    onInterim(interimTranscript.trim());
                }
            };

            recognition.onend = () => {
                if (onEnd) onEnd();
            };

            recognitionRef.current = recognition;
        } else {
            console.error("Speech Recognition not supported in this browser.");
        }

        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
        };
    }, [onResult, onEnd, onInterim]);

    const start = useCallback(() => {
        if (recognitionRef.current) {
            try {
                recognitionRef.current.start();
            } catch (err) {
                console.warn("Speech Recognition already started", err);
            }
        }
    }, []);

    const stop = useCallback(() => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }
    }, []);

    return { start, stop, isReady };
};
