import { useRef, useCallback } from "react";

export const useSpeechSynthesis = (onStart, onEnd, onBoundary) => {
    const synth = useRef(window.speechSynthesis);
    const utteranceRef = useRef(null);

    const speak = useCallback((text, rate = 1.0) => {
        // Cancel any current speaking
        synth.current.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utteranceRef.current = utterance;

        // Use a warmer voice if available
        const voices = synth.current.getVoices();
        // Prefer English female voices for the 'female.glb' if it's the default
        const preferredVoice = voices.find(v => v.lang.startsWith('en') && v.name.toLowerCase().includes('female'))
            || voices.find(v => v.lang.startsWith('en'))
            || voices[0];

        if (preferredVoice) {
            utterance.voice = preferredVoice;
        }

        utterance.rate = rate;
        utterance.pitch = 1.0;

        utterance.onstart = () => {
            if (onStart) onStart();
        };

        utterance.onend = () => {
            if (onEnd) onEnd();
        };

        utterance.onboundary = (event) => {
            if (onBoundary && event.name === 'word') {
                // Find the word by index
                const word = text.slice(event.charIndex, text.indexOf(' ', event.charIndex) !== -1 ? text.indexOf(' ', event.charIndex) : undefined);
                onBoundary(word, event.charIndex);
            }
        };

        synth.current.speak(utterance);
    }, [onStart, onEnd, onBoundary]);

    const cancel = useCallback(() => {
        synth.current.cancel();
    }, []);

    return { speak, cancel };
};
