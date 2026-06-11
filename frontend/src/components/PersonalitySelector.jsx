import React from 'react';
import { motion } from 'framer-motion';

/**
 * PersonalitySelector - Tab toggle for AI persona
 */
export const PersonalitySelector = ({ current, onSelect }) => {
    const personas = ["Professional", "Friendly", "Tutor", "Companion"];

    return (
        <div className="flex bg-brand-surface border border-brand-border rounded-xl p-1 shadow-inner">
            {personas.map((persona) => (
                <button
                    key={persona}
                    onClick={() => onSelect(persona)}
                    className={`relative px-4 py-1.5 text-[12px] font-medium tracking-wide transition-colors duration-300 z-10 ${current === persona
                            ? 'text-brand-text-primary'
                            : 'text-brand-text-secondary hover:text-brand-text-primary'
                        }`}
                >
                    {persona}
                    {current === persona && (
                        <motion.div
                            layoutId="active-tab"
                            className="absolute inset-x-0 bottom-0 h-[1.5px] bg-brand-gold mx-2 z-0 shadow-[0_1px_4px_rgba(201,168,76,0.3)]"
                            transition={{
                                type: "spring",
                                bounce: 0.15,
                                duration: 0.5
                            }}
                        />
                    )}
                </button>
            ))}
        </div>
    );
};
