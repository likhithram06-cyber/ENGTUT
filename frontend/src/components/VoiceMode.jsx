import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AvatarStage } from './AvatarStage';
import { TranscriptionStrip } from './TranscriptionStrip';


/**
 * VoiceMode - Fullscreen cinematic voice interface
 */
export const VoiceMode = ({
    active,
    onClose,
    avatarState,
    avatarEmotion,
    lipsync,
    transcription,
    isThinking,
    thinkingText,
    isListening
}) => {
    if (!active) return null;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-between"
        >
            {/* Exit Button - Top Right */}
            <button
                onClick={onClose}
                className="absolute top-8 right-8 z-[60] p-3 text-brand-text-secondary hover:text-brand-gold transition-colors duration-300"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>

            {/* Avatar Container */}
            <div className="w-full h-[75%] relative">
                <AvatarStage
                    state={avatarState}
                    emotion={avatarEmotion}
                    lipsync={lipsync}
                />

                {/* Ambient Listening Glow */}
                <AnimatePresence>
                    {isListening && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: [0.1, 0.4, 0.1], scale: [0.8, 1.2, 0.8] }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 3, repeat: Infinity }}
                            className="absolute inset-x-0 bottom-0 top-[60%] flex items-center justify-center bg-brand-gold/10 blur-[100px] pointer-events-none"
                        />
                    )}
                </AnimatePresence>
            </div>

            {/* Transcription Area - Bottom */}
            <div className="w-full pb-16 px-6 z-[60]">
                <TranscriptionStrip
                    text={isThinking ? thinkingText : transcription}
                    isAI={avatarState === 'speaking' || isThinking}
                    thinking={isThinking}
                />

                {/* Status indicator */}
                <div className="flex justify-center mt-6">
                    <motion.div
                        className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500 border-2 ${isListening ? 'border-brand-gold bg-brand-gold/20 shadow-[0_0_20px_rgba(201,168,76,0.3)]' : 'border-brand-border bg-brand-bg/60'
                            }`}
                        animate={isListening ? { scale: [1, 1.1, 1] } : { scale: 1 }}
                        transition={{ duration: 1, repeat: Infinity }}
                    >
                        <div className={`w-3 h-3 rounded-full ${isListening ? 'bg-brand-gold' : 'bg-brand-border'}`} />
                    </motion.div>
                </div>
            </div>
        </motion.div>
    );
};
