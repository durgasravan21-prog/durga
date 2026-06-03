import { motion } from "framer-motion";
import { Clock, Mic2, CalendarClock } from "lucide-react";

interface ScheduleItem {
  time: string;
  title: string;
  description?: string;
  artist?: string;
}

interface ScheduleTimelineProps {
  schedule: ScheduleItem[];
}

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
} as const;

const itemVariants = {
  hidden: { opacity: 0, x: -30, scale: 0.95 },
  visible: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: {
      type: "spring" as const,
      stiffness: 200,
      damping: 20,
    },
  },
};

const dotVariants = {
  hidden: { scale: 0, opacity: 0 },
  visible: {
    scale: 1,
    opacity: 1,
    transition: {
      type: "spring" as const,
      stiffness: 300,
      damping: 15,
    },
  },
};

export default function ScheduleTimeline({ schedule }: ScheduleTimelineProps) {
  if (!schedule || schedule.length === 0) {
    return (
      <div className="glass rounded-xl flex flex-col items-center justify-center py-16 gap-4">
        <div className="flex items-center justify-center h-16 w-16 rounded-full bg-white/5 border border-white/10">
          <CalendarClock className="h-8 w-8 text-purple-400/50" />
        </div>
        <p className="text-lg font-semibold text-gray-400" style={{ fontFamily: "'Space Mono', monospace" }}>
          Schedule TBA
        </p>
        <p className="text-sm text-gray-600">Stay tuned for updates</p>
      </div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-50px" }}
      className="relative pl-6 sm:pl-8"
    >
      {/* Vertical neon line */}
      <div
        className="absolute left-[11px] sm:left-[15px] top-2 bottom-2 w-[2px]"
        style={{
          background: "linear-gradient(to bottom, rgba(168,85,247,0.6), rgba(59,130,246,0.3), rgba(168,85,247,0.1))",
          boxShadow: "0 0 8px rgba(168,85,247,0.4), 0 0 16px rgba(168,85,247,0.2)",
        }}
      />

      <div className="space-y-6">
        {schedule.map((item, index) => (
          <motion.div
            key={index}
            variants={itemVariants}
            className="relative flex gap-4 sm:gap-6"
          >
            {/* Dot on the line */}
            <motion.div
              variants={dotVariants}
              className="absolute -left-6 sm:-left-8 top-4 flex items-center justify-center"
            >
              <div className="relative">
                <div
                  className="h-3 w-3 rounded-full bg-purple-500"
                  style={{
                    boxShadow: "0 0 10px rgba(168,85,247,0.8), 0 0 20px rgba(168,85,247,0.4)",
                  }}
                />
                {/* Outer ring pulse */}
                <div className="absolute inset-[-4px] rounded-full border border-purple-500/30 animate-ping" style={{ animationDuration: "3s" }} />
              </div>
            </motion.div>

            {/* Content card */}
            <div className="flex-1 glass rounded-xl p-4 sm:p-5 border border-purple-500/10 hover:border-purple-500/30 transition-all group">
              <div className="flex flex-col sm:flex-row sm:items-start gap-3">
                {/* Time badge */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <Clock className="h-3.5 w-3.5 text-purple-400" />
                  <span
                    className="text-sm font-bold text-purple-400"
                    style={{ fontFamily: "'Space Mono', monospace" }}
                  >
                    {item.time}
                  </span>
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <h4 className="text-base font-bold text-white group-hover:text-purple-300 transition-colors">
                    {item.title}
                  </h4>

                  {item.artist && (
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <Mic2 className="h-3.5 w-3.5 text-blue-400" />
                      <span className="text-sm text-blue-400 font-medium">
                        {item.artist}
                      </span>
                    </div>
                  )}

                  {item.description && (
                    <p className="text-sm text-gray-400 mt-2 leading-relaxed">
                      {item.description}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
