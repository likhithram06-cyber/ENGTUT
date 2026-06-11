import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * TranscriptionStrip - Animated word-by-word text display
 */
export const TranscriptionStrip = ({ text, isAI = false, thinking = false }) => {
    const words = useMemo(() => {
        if (!text) return [];
        return text.toString().split(' ');
    }, [text]);

    if (!text && !thinking) return null;

    return (
        <div className="w-full max-w-2xl mx-auto glass p-6 rounded-2xl border border-brand-border bg-brand-bg/40 shadow-2xl backdrop-blur-md">
            <div className="flex flex-wrap justify-center items-center gap-x-1.5 min-h-[4rem]">
                {thinking ? (
                    <motion.p
                        animate={{ opacity: [0.4, 0.8, 0.4] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                        className="text-brand-gold text-lg italic tracking-widest uppercase"
                    >
                        {text || "Thinking..."}
                    </motion.p>
                ) : (
                    <AnimatePresence>
                        {words.map((word, i) => (
                            <motion.span
                                key={`${word}-${i}`}
                                initial={{ opacity: 0, scale: 0.9, y: 5 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                transition={{
                                    duration: 0.3,
                                    delay: 0.05 * i,
                                    type: "spring",
                                    stiffness: 100
                                }}
                                className={`text-lg ${isAI ? 'text-brand-text-primary' : 'text-brand-gold'}`}
                            >
                                {word}
                            </motion.span>
                        ))}
                    </AnimatePresence>
                )}
            </div>
        </div>
    );
};
