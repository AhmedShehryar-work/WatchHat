import { motion } from "framer-motion";

export default function Background() {
  return (
    <>
      {/* Base */}
      <div className="fixed inset-0 -z-50 bg-[#090909]" />

      {/* Grid */}
      <div className="grid-bg" />

      {/* Left Glow */}
      <motion.div
        className="fixed -left-40 -top-40 -z-40 h-[650px] w-[650px] rounded-full bg-[#FFD400]/15 blur-[150px]"
        animate={{
          x: [0, 40, -20, 0],
          y: [0, 30, -30, 0],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Right Glow */}
      <motion.div
        className="fixed -bottom-40 -right-40 -z-40 h-[600px] w-[600px] rounded-full bg-[#FFD400]/10 blur-[160px]"
        animate={{
          x: [0, -30, 30, 0],
          y: [0, -40, 20, 0],
        }}
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Center Glow */}
      <motion.div
        className="fixed left-1/2 top-1/2 -z-40 h-[350px] w-[350px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FFD400]/5 blur-[130px]"
        animate={{
          scale: [1, 1.25, 1],
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
        }}
      />
    </>
  );
}