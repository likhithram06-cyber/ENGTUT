/**
 * Maps emotions to blendshapes and posture shifts.
 */
export const EmotionController = {
    emotions: {
        neutral: {
            blendshapes: { mouthSmile: 0.1, eyeSquint: 0, mouthOpen: 0 },
            posture: { lean: 0, tilt: 0, swayScale: 1 },
            ttsRate: 1.0,
        },
        happy: {
            blendshapes: { mouthSmile: 0.6, eyeSquint: 0.2, mouthOpen: 0 },
            posture: { lean: 0.05, tilt: 0.05, swayScale: 1.2 },
            ttsRate: 1.1,
        },
        thinking: {
            blendshapes: { mouthSmile: 0, eyeSquint: 0.1, browInnerUp: 0.3 },
            posture: { lean: -0.05, tilt: 0.15, swayScale: 0.5 },
            ttsRate: 0.9,
        },
        confident: {
            blendshapes: { mouthSmile: 0.3, eyeSquint: 0.1, browDown: 0.1 },
            posture: { lean: -0.1, tilt: 0, swayScale: 0.8 },
            ttsRate: 1.05,
        },
        sad: {
            blendshapes: { mouthSmile: -0.3, browInnerUp: 0.5, eyeWide: -0.1 },
            posture: { lean: 0.1, tilt: -0.1, swayScale: 0.3 },
            ttsRate: 0.8,
        },
        surprised: {
            blendshapes: { eyeWideUp: 0.5, mouthOpen: 0.2, browOuterUp: 0.4 },
            posture: { lean: -0.2, tilt: 0, swayScale: 1.5 },
            ttsRate: 1.2,
        },
        listening: {
            blendshapes: { mouthSmile: 0.1, eyeSquint: 0, browUp: 0.1 },
            posture: { lean: 0.15, tilt: 0.05, swayScale: 0.7 },
            ttsRate: 1.0,
        }
    },

    getEmotionSettings(emotion = "neutral") {
        return this.emotions[emotion] || this.emotions.neutral;
    }
};
