import { AnimatePresence, motion } from 'framer-motion';
import { Bookmark, Heart, Info, MapPin, ShieldCheck, Sparkles } from 'lucide-react';
import { useState } from 'react';

export function InstagramPetCard({
  pet,
  isLiked,
  isSaved,
  onToggleLike,
  onToggleSave,
  onOpenDetails,
  onAdoptClick,
}) {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [showBurst, setShowBurst] = useState(false);

  const petId = pet._id || pet.id;

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-y * 10).toFixed(2)),
      rotateY: Number((x * 10).toFixed(2)),
    });
  };

  const resetTilt = () => setTilt({ rotateX: 0, rotateY: 0 });

  const handleDoubleClick = () => {
    if (!isLiked) {
      onToggleLike(petId);
    }
    setShowBurst(true);
    setTimeout(() => setShowBurst(false), 750);
  };

  const statusTone =
    pet.status === 'Adopted'
      ? 'text-indigo-700'
      : pet.status === 'Pending'
      ? 'text-amber-700'
      : 'text-[#2f855a]';

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{
        opacity: 1,
        y: 0,
        rotateX: tilt.rotateX,
        rotateY: tilt.rotateY,
      }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -8, scale: 1.015 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
      style={{ transformStyle: 'preserve-3d', perspective: 1000 }}
      className="glass-card group overflow-hidden rounded-3xl p-4 transition-shadow hover:shadow-2xl hover:shadow-[#7f57c2]/20"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-[#a77bea] via-[#d387e8] to-[#ff9ec7] p-0.5 shadow-sm">
            <img
              src={pet.image}
              alt={pet.name}
              className="h-full w-full rounded-full border-2 border-white object-cover"
              onError={(e) => {
                e.currentTarget.src = 'https://placehold.co/100x100?text=Pet';
              }}
            />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-[#392c59]">
              {pet.handle || `@${pet.name.toLowerCase()}.petverse`}
            </p>
            <p className="flex items-center gap-1 truncate text-xs text-[#7c7292]">
              <MapPin className="h-3 w-3 shrink-0 text-[#8f68d2]" />
              {pet.location || 'T. Dasarahalli, Bengaluru'}
            </p>
          </div>
        </div>

        <span className="shrink-0 rounded-full bg-[#f1e8ff] px-3 py-1 text-xs font-bold text-[#7852c4]">
          {pet.category}
        </span>
      </div>

      <div
        onDoubleClick={handleDoubleClick}
        className="relative cursor-pointer overflow-hidden rounded-2xl bg-[#f5efff]"
        title="Double-tap to favourite"
      >
        <img
          src={pet.image}
          alt={pet.name}
          onError={(e) => {
            e.currentTarget.src = 'https://placehold.co/600x400?text=PetVerse';
          }}
          className="h-60 w-full object-cover transition duration-500 group-hover:scale-105"
        />

        <span
          className={`absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-xs font-bold shadow-sm backdrop-blur-sm ${statusTone}`}
        >
          <Sparkles className="h-3 w-3 text-[#8f68d2]" />
          {pet.status}
        </span>

        {pet.vaccinated && (
          <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-[#5b389d] shadow-sm backdrop-blur-sm">
            <ShieldCheck className="h-3 w-3 text-emerald-600" />
            Vaccinated
          </span>
        )}

        <AnimatePresence>
          {showBurst && (
            <motion.div
              initial={{ scale: 0.3, opacity: 0 }}
              animate={{ scale: 1.25, opacity: 1 }}
              exit={{ scale: 1.5, opacity: 0 }}
              transition={{ duration: 0.45 }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <Heart className="h-20 w-20 fill-rose-500 text-white drop-shadow-xl" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleLike(petId)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
              isLiked
                ? 'bg-rose-100 text-rose-600'
                : 'bg-[#fff2f6] text-[#d96086] hover:bg-rose-100'
            }`}
          >
            <Heart className={`h-4 w-4 ${isLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
            {pet.likesCount ?? 0}
          </button>

          <button
            type="button"
            onClick={() => onOpenDetails(pet)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#efe8fc] px-3 py-1.5 text-xs font-bold text-[#6c4aa9] transition hover:bg-[#e3d6fa]"
          >
            <Info className="h-3.5 w-3.5" />
            Details
          </button>
        </div>

        <button
          type="button"
          onClick={() => onToggleSave(petId)}
          aria-label={isSaved ? 'Remove from favourites' : 'Save to favourites'}
          className={`cursor-pointer rounded-full p-2 transition ${
            isSaved
              ? 'bg-[#efe6ff] text-[#7652bd]'
              : 'text-[#84789c] hover:bg-[#f4edff] hover:text-[#7652bd]'
          }`}
        >
          <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-[#7652bd]' : ''}`} />
        </button>
      </div>

      <div className="mt-3 space-y-1.5">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-lg font-extrabold text-[#392c59]">
            {pet.name} <span className="text-sm font-semibold text-[#8a7da3]">· {pet.breed}</span>
          </h3>
          <span className="shrink-0 text-xs font-bold text-[#7c5cc2]">
            {pet.age} {pet.age === 1 ? 'yr' : 'yrs'}
          </span>
        </div>

        <p className="line-clamp-2 text-sm leading-relaxed text-[#6b6182]">{pet.caption}</p>

        <button
          type="button"
          onClick={() => onAdoptClick(pet)}
          className="mt-3 w-full cursor-pointer rounded-2xl bg-gradient-to-r from-[#a77bea] to-[#7554c8] py-2.5 text-sm font-bold text-white shadow-md shadow-[#8157cc]/20 transition hover:brightness-105"
        >
          Apply to Adopt {pet.name}
        </button>
      </div>
    </motion.article>
  );
}
