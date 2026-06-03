import { useState, useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Music,
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ImageIcon,
} from "lucide-react";

interface ImageGalleryProps {
  images: string[];
}

export default function ImageGallery({ images }: ImageGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const hasImages = images.length > 0;
  const currentImage = hasImages ? images[selectedIndex] : null;

  const goNext = useCallback(() => {
    if (!hasImages) return;
    setSelectedIndex((prev) => (prev + 1) % images.length);
  }, [hasImages, images.length]);

  const goPrev = useCallback(() => {
    if (!hasImages) return;
    setSelectedIndex((prev) => (prev - 1 + images.length) % images.length);
  }, [hasImages, images.length]);

  // Keyboard nav in lightbox
  useEffect(() => {
    if (!lightboxOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [lightboxOpen, goNext, goPrev]);

  // Lock body scroll when lightbox is open
  useEffect(() => {
    if (lightboxOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [lightboxOpen]);

  if (!hasImages) {
    return (
      <div className="glass rounded-xl flex flex-col items-center justify-center py-20 gap-4">
        <div className="flex items-center justify-center h-20 w-20 rounded-full bg-white/5 border border-white/10">
          <Music className="h-10 w-10 text-purple-400/50" />
        </div>
        <p className="text-sm text-gray-500">No images available</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3">
        {/* Featured image */}
        <div
          className="relative group rounded-xl overflow-hidden neon-border cursor-pointer aspect-video bg-black"
          onClick={() => setLightboxOpen(true)}
        >
          <AnimatePresence mode="wait">
            <motion.img
              key={currentImage}
              src={currentImage!}
              alt={`Gallery image ${selectedIndex + 1}`}
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="w-full h-full object-cover"
            />
          </AnimatePresence>

          {/* Hover overlay */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              whileHover={{ opacity: 1, scale: 1 }}
              className="opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <div className="flex items-center justify-center h-12 w-12 rounded-full bg-white/20 backdrop-blur-sm border border-white/30">
                <ZoomIn className="h-5 w-5 text-white" />
              </div>
            </motion.div>
          </div>

          {/* Image counter */}
          <div className="absolute bottom-3 right-3 flex items-center gap-1.5 bg-black/60 backdrop-blur-sm rounded-lg px-2.5 py-1 text-xs text-gray-300">
            <ImageIcon className="h-3 w-3" />
            {selectedIndex + 1} / {images.length}
          </div>
        </div>

        {/* Thumbnail strip */}
        {images.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
            {images.map((img, i) => (
              <button
                key={i}
                onClick={() => setSelectedIndex(i)}
                className={`relative shrink-0 h-16 w-20 sm:h-20 sm:w-24 rounded-lg overflow-hidden border-2 transition-all ${
                  i === selectedIndex
                    ? "border-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.4)] ring-1 ring-purple-500/30"
                    : "border-white/10 opacity-60 hover:opacity-100 hover:border-white/30"
                }`}
              >
                <img
                  src={img}
                  alt={`Thumbnail ${i + 1}`}
                  className="w-full h-full object-cover"
                />
                {i === selectedIndex && (
                  <motion.div
                    layoutId="thumbnail-highlight"
                    className="absolute inset-0 border-2 border-purple-400 rounded-lg"
                  />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox overlay */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-lg"
            onClick={() => setLightboxOpen(false)}
          >
            {/* Close button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setLightboxOpen(false);
              }}
              className="absolute top-4 right-4 z-10 flex items-center justify-center h-10 w-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 transition-colors"
              aria-label="Close lightbox"
            >
              <X className="h-5 w-5 text-white" />
            </button>

            {/* Previous */}
            {images.length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                className="absolute left-4 z-10 flex items-center justify-center h-12 w-12 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 transition-colors"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-6 w-6 text-white" />
              </button>
            )}

            {/* Image */}
            <div
              className="max-w-[90vw] max-h-[85vh] flex items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={selectedIndex}
                  src={images[selectedIndex]}
                  alt={`Lightbox image ${selectedIndex + 1}`}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.25 }}
                  className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl"
                />
              </AnimatePresence>
            </div>

            {/* Next */}
            {images.length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                className="absolute right-4 z-10 flex items-center justify-center h-12 w-12 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 transition-colors"
                aria-label="Next image"
              >
                <ChevronRight className="h-6 w-6 text-white" />
              </button>
            )}

            {/* Counter */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/60 backdrop-blur-sm rounded-full px-4 py-2 text-sm text-gray-300">
              {selectedIndex + 1} / {images.length}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
