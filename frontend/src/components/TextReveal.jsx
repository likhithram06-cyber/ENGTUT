import { motion } from "framer-motion";
import { useReducedMotion } from "../hooks/useReducedMotion";

export const TextReveal = ({ text, delay = 0 }) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <span>{text}</span>;
  }

  const words = text.split(" ");

  return (
    <motion.span>
      {words.map((word, i) => (
        <motion.span
          key={`${word}-${i}`}
          style={{ display: "inline-block", marginRight: "0.25em" }}
          initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{
            delay: delay + i * 0.04,
            duration: 0.3,
            ease: [0.25, 0.1, 0.25, 1],
          }}
        >
          {word}
        </motion.span>
      ))}
    </motion.span>
  );
};
