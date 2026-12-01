import { AnimatePresence, motion } from 'framer-motion';
import { Award, Calendar, CheckCircle2, Heart, MapPin, Printer, Sparkles, X } from 'lucide-react';

export function AdoptionCertificateModal({ application, onClose }) {
  if (!application) return null;

  const pet = application.pet || {};
  const approvedEvent = [...(application.timeline || [])]
    .reverse()
    .find((ev) => ev.status === 'Approved');
  const approvedDate = approvedEvent?.createdAt || application.updatedAt || application.createdAt;
  const certId = `PV-${String(application._id || '').slice(-6).toUpperCase()}`;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#23193c]/65 p-4 backdrop-blur-sm"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.93, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.93, y: 12 }}
          onClick={(e) => e.stopPropagation()}
          className="relative my-8 w-full max-w-2xl overflow-hidden rounded-3xl border-4 border-[#e6e6fa] bg-gradient-to-br from-white via-[#faf7ff] to-[#efe7ff] p-7 shadow-2xl sm:p-10"
        >
          <div className="no-print absolute top-4 right-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#7554c8] px-4 py-2 text-xs font-bold text-white shadow-md hover:brightness-105"
            >
              <Printer className="h-3.5 w-3.5" />
              Print Certificate
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close adoption certificate"
              className="rounded-full bg-white p-2 text-[#8b7a9d] shadow-xs hover:bg-[#f4ecff]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="rounded-2xl border-2 border-dashed border-[#c7aee9] bg-white/85 p-6 text-center sm:p-8">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-tr from-[#a77bea] to-[#7554c8] text-white shadow-lg">
              <Award className="h-7 w-7" />
            </div>

            <p className="mt-3 text-[11px] font-extrabold tracking-[0.25em] text-[#8f68d2] uppercase">
              PetVerse Official Adoption Certificate
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#392c59] sm:text-3xl">
              Forever Home Match 💜
            </h2>

            <div className="mx-auto mt-5 flex max-w-md items-center gap-4 rounded-2xl bg-[#f7f2ff] p-4 text-left">
              {pet.image && (
                <img
                  src={pet.image}
                  alt={pet.name}
                  className="h-20 w-20 shrink-0 rounded-2xl border-2 border-white object-cover shadow-md"
                />
              )}
              <div>
                <p className="text-lg font-extrabold text-[#56338f]">{pet.name || 'Beloved Pet'}</p>
                <p className="text-xs font-semibold text-[#7a6d99]">
                  {pet.breed} · {pet.category}
                </p>
                <p className="mt-1 flex items-center gap-1 text-xs text-[#6a5c8a]">
                  <MapPin className="h-3.5 w-3.5 text-[#8f68d2]" />
                  {pet.location || 'Bengaluru'}
                </p>
              </div>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-[#574978]">
              This certifies that{' '}
              <span className="font-extrabold text-[#56338f]">{application.fullName}</span> has
              been officially approved to welcome{' '}
              <span className="font-extrabold text-[#56338f]">{pet.name}</span> into a safe,
              loving forever home.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-3 border-t border-[#efe7fc] pt-5 text-xs sm:grid-cols-3">
              <div className="rounded-xl bg-[#faf7ff] p-3">
                <span className="block text-[10px] font-bold text-[#8a7da3] uppercase">
                  Certificate ID
                </span>
                <span className="font-extrabold text-[#56338f]">{certId}</span>
              </div>
              <div className="rounded-xl bg-[#faf7ff] p-3">
                <span className="block text-[10px] font-bold text-[#8a7da3] uppercase">
                  Approved Date
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-[#392c59]">
                  <Calendar className="h-3 w-3 text-[#8f68d2]" />
                  {new Date(approvedDate).toLocaleDateString()}
                </span>
              </div>
              <div className="rounded-xl bg-[#faf7ff] p-3">
                <span className="block text-[10px] font-bold text-[#8a7da3] uppercase">
                  Status
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" />
                  Verified Match
                </span>
              </div>
            </div>

            <p className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#7554bd]">
              <Sparkles className="h-3.5 w-3.5" />
              PetVerse Shelter & Community Care
              <Heart className="h-3.5 w-3.5 fill-[#a77bea] text-[#a77bea]" />
            </p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
