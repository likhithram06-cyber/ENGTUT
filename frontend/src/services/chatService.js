import axios from "axios";

const API_URL = "http://localhost:3000";

export const postChatMessage = async (message, personality, history) => {
    try {
        const response = await axios.post(`${API_URL}/chat`, {
            message,
            personality,
            history,
        });

        // The backend returns an array of messages
        // The spec expects { message, emotion, suggestions }
        // We'll map the backend's first message to this format.
        if (response.data && response.data.messages && response.data.messages.length > 0) {
            const firstMsg = response.data.messages[0];
            return {
                message: firstMsg.text,
                emotion: firstMsg.facialExpression || "neutral",
                suggestions: firstMsg.suggestions || [], // Assuming backend might provide this later
                animation: firstMsg.animation,
                lipsync: firstMsg.lipsync,
                audio: firstMsg.audio
            };
        }

        throw new Error("Invalid response format from backend");
    } catch (error) {
        console.error("Chat API call failed:", error);
        throw error;
    }
};
