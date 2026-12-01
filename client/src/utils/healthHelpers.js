/**
 * Compute vaccination status badge metadata from a vaccination record's nextDueDate.
 */
export function getVaccineDueStatus(nextDueDate) {
  if (!nextDueDate) {
    return { label: 'Recorded', tone: 'bg-[#efe7ff] text-[#6c4aa9]' };
  }
  const now = Date.now();
  const dueMs = new Date(nextDueDate).getTime();
  const daysLeft = Math.ceil((dueMs - now) / (1000 * 60 * 60 * 24));

  if (daysLeft < 0) {
    return { label: 'Overdue', tone: 'bg-rose-100 text-rose-700' };
  }
  if (daysLeft <= 30) {
    return { label: `Due in ${daysLeft}d`, tone: 'bg-amber-100 text-amber-800' };
  }
  return { label: 'Up to Date', tone: 'bg-emerald-100 text-emerald-700' };
}

/**
 * Compute an overall 0-100 Pet Health Passport completeness/readiness score.
 */
export function computeHealthReadiness(pet) {
  if (!pet) return { score: 0, checks: [] };
  const hp = pet.healthProfile || {};
  const checks = [
    { label: 'Vaccinated', ok: Boolean(pet.vaccinated || pet.vaccinations?.length > 0), points: 30 },
    { label: 'Spayed / Neutered', ok: Boolean(hp.spayedNeutered), points: 20 },
    { label: 'Microchipped', ok: Boolean(hp.microchipped), points: 20 },
    { label: 'Weight & Checkup Logged', ok: Boolean(hp.weightKg && hp.lastCheckupDate), points: 15 },
    { label: 'Vet Visit History', ok: Boolean(pet.medicalLogs?.length > 0), points: 15 },
  ];
  const score = checks.reduce((acc, item) => acc + (item.ok ? item.points : 0), 0);
  return { score, checks };
}
