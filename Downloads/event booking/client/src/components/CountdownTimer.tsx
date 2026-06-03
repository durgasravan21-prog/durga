import { useEffect, useState, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles } from "lucide-react";

interface CountdownTimerProps {
  targetDate: string | Date;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function calcTimeLeft(target: Date): TimeLeft | null {
  const diff = target.getTime() - Date.now();
  if (diff <= 0) return null;
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

const flipVariants = {
  initial: { opacity: 0, y: -20, rotateX: -90, scale: 0.8 },
  animate: { opacity: 1, y: 0, rotateX: 0, scale: 1 },
  exit: { opacity: 0, y: 20, rotateX: 90, scale: 0.8 },
};

function TimeUnit({ value, label }: { value: number; label: string }) {
  const display = String(value).padStart(2, "0");

  return (
    <div className="glass neon-border rounded-xl p-3 sm:p-4 text-center min-w-[70px] sm:min-w-[90px] relative overflow-hidden group">
      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-purple-500/5 to-transparent pointer-events-none" />

      <div className="relative z-10" style={{ perspective: "200px" }}>
        <AnimatePresence mode="popLayout">
          <motion.span
            key={display}
            variants={flipVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="block text-3xl sm:text-4xl md:text-5xl font-bold bg-gradient-to-b from-purple-300 to-purple-500 bg-clip-text text-transparent font-mono"
            style={{ fontFamily: "'Space Mono', monospace" }}
          >
            {display}
          </motion.span>
        </AnimatePresence>
      </div>

      <p className="text-[10px] sm:text-xs text-gray-400 mt-1.5 uppercase tracking-widest font-medium">
        {label}
      </p>

      {/* Pulse dot */}
      <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse opacity-50" />
    </div>
  );
}

function Separator() {
  return (
    <div className="flex flex-col items-center justify-center gap-2 pb-5">
      <motion.span
        animate={{ opacity: [1, 0.3, 1] }}
        transition={{ duration: 1, repeat: Infinity, ease: "easeInOut" }}
        className="block w-1.5 h-1.5 rounded-full bg-purple-400"
      />
      <motion.span
        animate={{ opacity: [1, 0.3, 1] }}
        transition={{
          duration: 1,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 0.5,
        }}
        className="block w-1.5 h-1.5 rounded-full bg-purple-400"
      />
    </div>
  );
}

export default function CountdownTimer({ targetDate }: CountdownTimerProps) {
  const target = useMemo(
    () =>
      typeof targetDate === "string" ? new Date(targetDate) : targetDate,
    [targetDate],
  );

  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(() =>
    calcTimeLeft(target),
  );

  useEffect(() => {
    const id = setInterval(() => {
      setTimeLeft(calcTimeLeft(target));
    }, 1000);
    return () => clearInterval(id);
  }, [target]);

  if (!timeLeft) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex items-center justify-center gap-3 py-8"
      >
        <motion.div
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
        >
          <Sparkles className="h-8 w-8 text-purple-400" />
        </motion.div>
        <span className="text-2xl sm:text-3xl font-bold text-neon neon-glow">
          Event Started!
        </span>
        <motion.div
          animate={{ rotate: [0, -360] }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
        >
          <Sparkles className="h-8 w-8 text-blue-400" />
        </motion.div>
      </motion.div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 md:gap-4">
      <TimeUnit value={timeLeft.days} label="Days" />
      <Separator />
      <TimeUnit value={timeLeft.hours} label="Hours" />
      <Separator />
      <TimeUnit value={timeLeft.minutes} label="Minutes" />
      <Separator />
      <TimeUnit value={timeLeft.seconds} label="Seconds" />
    </div>
  );
}
