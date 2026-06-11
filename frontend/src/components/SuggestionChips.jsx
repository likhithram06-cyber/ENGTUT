import React from 'react';
import { motion } from 'framer-motion';

/**
 * SuggestionChips - Pill buttons for follow-up prompts
 */
export const SuggestionChips = ({ suggestions = [], onSelect }) => {
    if (!suggestions || suggestions.length === 0) return null;

    return (
        <div className="flex flex-wrap gap-2.5 mt-2 mb-6 px-1">
            {suggestions.map((text, idx) => (
                <motion.button
                    key={idx}
                    whileHover={{
                        scale: 1.02,
                        borderColor: '#E8C96A',
                        backgroundColor: 'rgba(201,168,76,0.05)'
                    }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onSelect(text)}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * idx }}
                    className="px-4 py-2 rounded-full border border-brand-gold text-brand-gold text-[13px] font-medium bg-brand-bg/40 backdrop-blur-sm transition-colors duration-200"
                >
                    {text}
                </motion.button>
            ))}
        </div>
    );
};
