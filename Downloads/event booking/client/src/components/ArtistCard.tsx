import { motion } from "framer-motion";
import { Music } from "lucide-react";

interface Artist {
  name: string;
  genre?: string;
  image?: string;
  bio?: string;
}

interface ArtistCardProps {
  artist: Artist;
}

export default function ArtistCard({ artist }: ArtistCardProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.04, y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="group glass rounded-2xl p-6 text-center border border-white/10 hover:border-blue-500/40 transition-all cursor-pointer"
      style={{
        transition: "box-shadow 0.3s ease, border-color 0.3s ease",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.boxShadow =
          "0 0 20px rgba(59,130,246,0.3), 0 0 40px rgba(59,130,246,0.1)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.boxShadow = "none";
      }}
    >
      {/* Image */}
      <div className="relative mx-auto mb-4 h-28 w-28 sm:h-32 sm:w-32">
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-purple-600/20 to-blue-600/20 group-hover:from-purple-600/40 group-hover:to-blue-600/40 transition-all" />
        {artist.image ? (
          <img
            src={artist.image}
            alt={artist.name}
            className="relative h-full w-full rounded-full object-cover border-2 border-white/10 group-hover:border-blue-500/60 transition-all"
            style={{
              boxShadow: "0 0 0 rgba(59,130,246,0)",
            }}
          />
        ) : (
          <div className="relative h-full w-full rounded-full flex items-center justify-center bg-white/5 border-2 border-white/10 group-hover:border-blue-500/60 transition-all">
            <Music className="h-12 w-12 text-purple-400/50 group-hover:text-purple-400 transition-colors" />
          </div>
        )}

        {/* Glow ring on hover */}
        <motion.div
          className="absolute inset-[-3px] rounded-full border-2 border-blue-500/0 group-hover:border-blue-500/40 pointer-events-none"
          style={{
            boxShadow: "0 0 0px rgba(59,130,246,0)",
          }}
          whileHover={{
            boxShadow: "0 0 20px rgba(59,130,246,0.4)",
          }}
        />
      </div>

      {/* Name */}
      <h3
        className="text-lg font-bold text-white group-hover:text-blue-300 transition-colors mb-1"
        style={{ fontFamily: "'Space Mono', monospace" }}
      >
        {artist.name}
      </h3>

      {/* Genre tag */}
      {artist.genre && (
        <span className="inline-block px-3 py-1 text-xs font-medium rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/20 group-hover:bg-purple-500/25 group-hover:border-purple-500/40 transition-all">
          {artist.genre}
        </span>
      )}

      {/* Bio */}
      {artist.bio && (
        <p className="text-sm text-gray-500 mt-3 leading-relaxed line-clamp-3">
          {artist.bio}
        </p>
      )}
    </motion.div>
  );
}
