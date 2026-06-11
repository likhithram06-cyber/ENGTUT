import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * MessageBubble - Individual chat message with cinematic styling
 */
export const MessageBubble = ({ message, isAI }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 15, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
                duration: 0.4,
                ease: [0.19, 1, 0.22, 1]
            }}
            className={`flex w-full mb-6 ${isAI ? 'justify-start' : 'justify-end'}`}
        >
            <div
                className={`max-w-[85%] px-5 py-3.5 shadow-xl transition-all duration-300 ${isAI
                        ? 'bg-brand-panel border-l-2 border-brand-gold rounded-3xl rounded-tl-sm'
                        : 'bg-brand-surface border border-brand-border rounded-3xl rounded-tr-sm text-brand-text-primary'
                    }`}
            >
                <p className={`text-[15px] leading-relaxed tracking-wide ${isAI ? 'font-sans' : 'font-sans opacity-95'}`}>
                    {message}
                </p>
            </div>
        </motion.div>
    );
};
