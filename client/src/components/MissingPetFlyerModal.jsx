import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Calendar, MapPin, Phone, Printer, Sparkles, X } from 'lucide-react';

export function MissingPetFlyerModal({ report, onClose }) {
  if (!report) return null;

  const isLost = report.reportType === 'Lost';

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#23193c]/70 p-4 backdrop-blur-sm"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 10 }}
          onClick={(e) => e.stopPropagation()}
          className="relative my-8 w-full max-w-lg overflow-hidden rounded-3xl border-4 border-[#e6e6fa] bg-white shadow-2xl"
        >
          <div className="no-print absolute top-3 right-3 z-10 flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-[#56338f] shadow-md hover:bg-[#f4ecff]"
            >
              <Printer className="h-3.5 w-3.5" />
              Print Poster
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close flyer"
              className="rounded-full bg-white/90 p-1.5 text-[#6d5c8c] shadow-md hover:bg-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div
            className={`px-6 py-5 text-center text-white ${
              isLost
                ? 'bg-gradient-to-r from-rose-600 to-rose-500'
                : 'bg-gradient-to-r from-amber-500 to-orange-500'
            }`}
          >
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-[0.22em] uppercase">
              <AlertTriangle className="h-4 w-4" />
              {isLost ? 'URGENT MISSING PET ALERT' : 'FOUND PET — SEEKING FAMILY'}
            </p>
            <h2 className="mt-1 text-3xl font-extrabold tracking-tight">{report.petName}</h2>
            <p className="text-xs font-semibold opacity-95">
              {report.species} · {report.breed} {report.color ? `· ${report.color}` : ''}
            </p>
          </div>

          <div className="p-6 text-center">
            {report.image && (
              <img
                src={report.image}
                alt={report.petName}
                className="mx-auto h-64 w-full rounded-2xl border-2 border-[#efe7fc] object-cover shadow-sm"
              />
            )}

            {report.rewardOffered && (
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-4 py-1 text-xs font-extrabold text-amber-800">
                <Sparkles className="h-3.5 w-3.5" />
                {report.rewardOffered}
              </div>
            )}

            <p className="mt-4 text-sm leading-relaxed text-[#4b3e68]">{report.description}</p>

            <div className="mt-4 grid grid-cols-1 gap-2 rounded-2xl bg-[#faf7ff] p-4 text-left text-xs sm:grid-cols-2">
              <p className="flex items-start gap-1.5 font-semibold text-[#392c59]">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#7554c8]" />
                <span>Last Seen: {report.location}</span>
              </p>
              <p className="flex items-center gap-1.5 font-semibold text-[#392c59]">
                <Calendar className="h-4 w-4 shrink-0 text-[#7554c8]" />
                <span>Date: {new Date(report.lastSeenDate).toLocaleDateString()}</span>
              </p>
            </div>

            <div className="mt-4 rounded-2xl bg-[#56338f] p-4 text-white">
              <p className="text-[11px] font-bold tracking-wider text-[#dfd1fa] uppercase">
                If seen or found, please call immediately
              </p>
              <p className="mt-1 inline-flex items-center gap-2 text-xl font-extrabold">
                <Phone className="h-5 w-5" />
                {report.contactPhone}
              </p>
              <p className="text-xs text-[#e6e6fa]">Contact: {report.contactName} · PetVerse Alert</p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
