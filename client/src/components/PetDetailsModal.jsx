import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Calendar,
  Heart,
  MapPin,
  Printer,
  ShieldCheck,
  Stethoscope,
  Syringe,
  User,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { computeHealthReadiness, getVaccineDueStatus } from '../utils/healthHelpers';

export function PetDetailsModal({ pet, isFavorited, onToggleFavorite, onClose, onAdopt }) {
  const [tab, setTab] = useState('overview');
  const petId = pet?._id || pet?.id;

  useEffect(() => {
    setTab('overview');
  }, [petId]);

  const health = pet?.healthProfile || {};
  const vaccinations = pet?.vaccinations || [];
  const medicalLogs = pet?.medicalLogs || [];
  const readiness = computeHealthReadiness(pet);

  return (
    <AnimatePresence>
      {pet && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#23193c]/60 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            onClick={(e) => e.stopPropagation()}
            className="relative my-8 w-full max-w-xl overflow-hidden rounded-3xl bg-white shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close pet details"
              className="absolute top-4 right-4 z-10 rounded-full bg-white/90 p-2 text-[#56338f] shadow-md transition hover:bg-white"
            >
              <X className="h-5 w-5" />
            </button>

            <img src={pet.image} alt={pet.name} className="h-60 w-full object-cover" />

            <div className="p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-2xl font-extrabold text-[#392c59]">{pet.name} 🐾</h2>
                  <p className="text-sm font-semibold text-[#85789e]">
                    {pet.breed} · {pet.category} · {pet.gender || 'Unknown'} · {pet.size || 'Medium'}
                  </p>
                </div>
                <span className="rounded-full bg-[#efe7ff] px-3.5 py-1 text-xs font-bold text-[#7554bd]">
                  {pet.status}
                </span>
              </div>

              {/* Tabs */}
              <div className="mt-4 flex gap-2 border-b border-[#f0e8fc] pb-3">
                <button
                  type="button"
                  onClick={() => setTab('overview')}
                  className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold transition ${
                    tab === 'overview'
                      ? 'bg-[#8f68d2] text-white'
                      : 'bg-[#f6f0ff] text-[#6a4fa1]'
                  }`}
                >
                  Overview
                </button>
                <button
                  type="button"
                  onClick={() => setTab('health')}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                    tab === 'health'
                      ? 'bg-[#8f68d2] text-white'
                      : 'bg-[#f6f0ff] text-[#6a4fa1]'
                  }`}
                >
                  <Syringe className="h-3.5 w-3.5" />
                  Health & Vaccines ({vaccinations.length})
                </button>
              </div>

              {tab === 'overview' ? (
                <>
                  <div className="mt-4 grid grid-cols-2 gap-3 text-xs font-semibold text-[#5a4d75]">
                    <div className="flex items-center gap-2 rounded-2xl bg-[#f8f5ff] p-3">
                      <Calendar className="h-4 w-4 text-[#8963cc]" />
                      <span>
                        Age: {pet.age} {pet.age === 1 ? 'year' : 'years'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 rounded-2xl bg-[#f8f5ff] p-3">
                      <MapPin className="h-4 w-4 text-[#8963cc]" />
                      <span>{pet.location}</span>
                    </div>
                    <div className="flex items-center gap-2 rounded-2xl bg-[#f8f5ff] p-3">
                      <User className="h-4 w-4 text-[#8963cc]" />
                      <span>Listed by: {pet.ownerUsername || 'PetVerse Shelter'}</span>
                    </div>
                    <div className="flex items-center gap-2 rounded-2xl bg-[#f8f5ff] p-3">
                      <ShieldCheck className="h-4 w-4 text-emerald-600" />
                      <span>{pet.vaccinated ? 'Vaccinated' : 'Checkup Pending'}</span>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#6b6182]">{pet.caption}</p>
                </>
              ) : (
                <div className="mt-4 space-y-4">
                  <div className="flex items-center justify-between rounded-2xl bg-[#f5efff] px-4 py-2.5 text-xs">
                    <span className="font-bold text-[#56338f]">
                      Health Passport Score: {readiness.score}/100
                    </span>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="no-print inline-flex cursor-pointer items-center gap-1 rounded-full bg-white px-3 py-1 font-bold text-[#6e4aa8] shadow-2xs hover:bg-[#efe7ff]"
                    >
                      <Printer className="h-3 w-3" />
                      Print Card
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 text-xs font-semibold text-[#4c3c70] sm:grid-cols-3">
                    <div className="rounded-xl bg-[#f8f5ff] p-2.5">
                      <span className="block text-[10px] text-[#8a7da3] uppercase">
                        Spayed / Neutered
                      </span>
                      <span>{health.spayedNeutered ? 'Yes' : 'No'}</span>
                    </div>
                    <div className="rounded-xl bg-[#f8f5ff] p-2.5">
                      <span className="block text-[10px] text-[#8a7da3] uppercase">
                        Microchipped
                      </span>
                      <span>
                        {health.microchipped
                          ? health.microchipId
                            ? `Yes (${health.microchipId})`
                            : 'Yes'
                          : 'No'}
                      </span>
                    </div>
                    <div className="rounded-xl bg-[#f8f5ff] p-2.5">
                      <span className="block text-[10px] text-[#8a7da3] uppercase">Weight</span>
                      <span>{health.weightKg ? `${health.weightKg} kg` : 'Not recorded'}</span>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#faf7ff] p-3.5 text-xs text-[#57467b]">
                    <p className="flex items-center gap-1.5 font-bold text-[#56338f]">
                      <Activity className="h-3.5 w-3.5" />
                      Vet Notes, Diet & Allergies
                    </p>
                    <p className="mt-1">Allergies: {health.allergies || 'None known'}</p>
                    {health.dietPlan && <p className="mt-0.5">Diet Plan: {health.dietPlan}</p>}
                    <p className="mt-0.5 text-[#756893]">
                      {health.vetNotes || 'No vet notes recorded yet.'}
                    </p>
                  </div>

                  <div>
                    <p className="mb-2 text-xs font-bold tracking-wide text-[#7652bd] uppercase">
                      Vaccination History
                    </p>
                    {vaccinations.length === 0 ? (
                      <p className="rounded-xl bg-[#f8f5ff] p-3 text-xs text-[#827992]">
                        No vaccination entries recorded yet.
                      </p>
                    ) : (
                      <div className="max-h-36 space-y-2 overflow-y-auto pr-1">
                        {vaccinations.map((vac) => {
                          const due = getVaccineDueStatus(vac.nextDueDate);
                          return (
                            <div
                              key={vac._id}
                              className="flex items-center justify-between gap-3 rounded-xl border border-[#eee5fa] bg-white px-3.5 py-2.5 text-xs"
                            >
                              <div>
                                <div className="flex items-center gap-2">
                                  <p className="font-bold text-[#392c59]">{vac.vaccineName}</p>
                                  <span
                                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${due.tone}`}
                                  >
                                    {due.label}
                                  </span>
                                </div>
                                <p className="text-[#7e7494]">
                                  {vac.vetClinic} · Given{' '}
                                  {new Date(vac.administeredDate).toLocaleDateString()}
                                </p>
                              </div>
                              {vac.nextDueDate && (
                                <span className="shrink-0 rounded-full bg-[#efe7ff] px-2.5 py-0.5 text-[11px] font-bold text-[#6c4aa9]">
                                  Due {new Date(vac.nextDueDate).toLocaleDateString()}
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {medicalLogs.length > 0 && (
                    <div>
                      <p className="mb-2 flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#7652bd] uppercase">
                        <Stethoscope className="h-3.5 w-3.5" />
                        Recent Vet Visits ({medicalLogs.length})
                      </p>
                      <div className="max-h-32 space-y-2 overflow-y-auto pr-1">
                        {medicalLogs.map((log) => (
                          <div
                            key={log._id}
                            className="rounded-xl border border-[#eee5fa] bg-white px-3.5 py-2 text-xs"
                          >
                            <p className="font-bold text-[#392c59]">
                              {log.title}{' '}
                              <span className="font-semibold text-[#7554bd]">
                                ({log.visitType})
                              </span>
                            </p>
                            <p className="text-[#7e7494]">
                              {new Date(log.visitDate).toLocaleDateString()} · {log.vetClinic}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="mt-5 flex gap-3">
                {onToggleFavorite && (
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(petId)}
                    className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full px-5 py-3 text-sm font-bold transition ${
                      isFavorited
                        ? 'bg-rose-100 text-rose-600'
                        : 'border border-[#e4d5fb] bg-[#faf7ff] text-[#6e4aa8] hover:bg-[#f0e6ff]'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${isFavorited ? 'fill-rose-500' : ''}`} />
                    {isFavorited ? 'Saved' : 'Save'}
                  </button>
                )}

                <button
                  type="button"
                  disabled={pet.status === 'Adopted'}
                  onClick={() => onAdopt(pet)}
                  className="flex-1 cursor-pointer rounded-full bg-gradient-to-r from-[#a77bea] to-[#7554c8] py-3 text-sm font-bold text-white shadow-lg shadow-[#7d53be]/25 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {pet.status === 'Adopted'
                    ? `${pet.name} is Already Adopted`
                    : `Apply to Adopt ${pet.name}`}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
