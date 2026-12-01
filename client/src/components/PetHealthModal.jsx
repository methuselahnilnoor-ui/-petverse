import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  FileHeart,
  Loader2,
  Plus,
  Printer,
  ShieldCheck,
  Stethoscope,
  Syringe,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiRequest } from '../services/api';
import { computeHealthReadiness, getVaccineDueStatus } from '../utils/healthHelpers';

function WeightSparkline({ entries = [] }) {
  if (!entries || entries.length < 2) return null;
  const values = entries.map((e) => Number(e.weightKg));
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const width = 260;
  const height = 64;
  const pad = 8;

  const points = values
    .map((val, i) => {
      const x = pad + (i / (values.length - 1)) * (width - pad * 2);
      const y = height - pad - ((val - min) / span) * (height - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="rounded-2xl border border-[#e7dbfb] bg-white p-3.5">
      <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold text-[#6e4aa8]">
        <span>Weight Trend</span>
        <span>
          {values[0]} kg → {values[values.length - 1]} kg
        </span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-16 w-full overflow-visible">
        <polyline
          fill="none"
          stroke="#8f68d2"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
        />
        {values.map((val, i) => {
          const x = pad + (i / (values.length - 1)) * (width - pad * 2);
          const y = height - pad - ((val - min) / span) * (height - pad * 2);
          return <circle key={i} cx={x} cy={y} r="4" fill="#56338f" stroke="#fff" strokeWidth="1.5" />;
        })}
      </svg>
    </div>
  );
}

export function PetHealthModal({ pet, onClose, onPetUpdated }) {
  const [tab, setTab] = useState('profile');
  const [health, setHealth] = useState({
    spayedNeutered: true,
    microchipped: false,
    microchipId: '',
    bloodType: '',
    weightKg: '',
    lastCheckupDate: '',
    allergies: 'None known',
    dietPlan: '',
    medicalConditions: 'None reported',
    insuranceStatus: 'Shelter Covered',
    vetNotes: '',
    weightNote: '',
  });
  const [vacForm, setVacForm] = useState({
    vaccineName: '',
    administeredDate: '',
    nextDueDate: '',
    vetClinic: 'T. Dasarahalli Pet Clinic',
    notes: '',
  });
  const [logForm, setLogForm] = useState({
    title: '',
    visitType: 'Checkup',
    visitDate: new Date().toISOString().slice(0, 10),
    vetName: '',
    vetClinic: 'T. Dasarahalli Pet Clinic',
    diagnosis: '',
    prescription: '',
    nextFollowUpDate: '',
  });
  const [savingHealth, setSavingHealth] = useState(false);
  const [addingVac, setAddingVac] = useState(false);
  const [addingLog, setAddingLog] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (pet) {
      const hp = pet.healthProfile || {};
      setHealth({
        spayedNeutered: Boolean(hp.spayedNeutered),
        microchipped: Boolean(hp.microchipped),
        microchipId: hp.microchipId || '',
        bloodType: hp.bloodType || '',
        weightKg: hp.weightKg ?? '',
        lastCheckupDate: hp.lastCheckupDate
          ? new Date(hp.lastCheckupDate).toISOString().slice(0, 10)
          : '',
        allergies: hp.allergies || 'None known',
        dietPlan: hp.dietPlan || '',
        medicalConditions: hp.medicalConditions || 'None reported',
        insuranceStatus: hp.insuranceStatus || 'Shelter Covered',
        vetNotes: hp.vetNotes || '',
        weightNote: '',
      });
      setTab('profile');
      setError('');
    }
  }, [pet]);

  const handleSaveHealth = async (e) => {
    e.preventDefault();
    setSavingHealth(true);
    setError('');
    try {
      const data = await apiRequest(`/pets/${pet._id}/health`, {
        method: 'PUT',
        body: health,
      });
      onPetUpdated(data.pet);
    } catch (err) {
      setError(err.message || 'Could not update health summary.');
    } finally {
      setSavingHealth(false);
    }
  };

  const handleAddVaccine = async (e) => {
    e.preventDefault();
    setAddingVac(true);
    setError('');
    try {
      const data = await apiRequest(`/pets/${pet._id}/vaccinations`, {
        method: 'POST',
        body: vacForm,
      });
      onPetUpdated(data.pet);
      setVacForm({
        vaccineName: '',
        administeredDate: '',
        nextDueDate: '',
        vetClinic: 'T. Dasarahalli Pet Clinic',
        notes: '',
      });
    } catch (err) {
      setError(err.message || 'Could not add vaccination.');
    } finally {
      setAddingVac(false);
    }
  };

  const handleDeleteVaccine = async (recordId) => {
    setError('');
    try {
      const data = await apiRequest(`/pets/${pet._id}/vaccinations/${recordId}`, {
        method: 'DELETE',
      });
      onPetUpdated(data.pet);
    } catch (err) {
      setError(err.message || 'Could not remove vaccination.');
    }
  };

  const handleAddMedicalLog = async (e) => {
    e.preventDefault();
    setAddingLog(true);
    setError('');
    try {
      const data = await apiRequest(`/pets/${pet._id}/medical-logs`, {
        method: 'POST',
        body: logForm,
      });
      onPetUpdated(data.pet);
      setLogForm({
        title: '',
        visitType: 'Checkup',
        visitDate: new Date().toISOString().slice(0, 10),
        vetName: '',
        vetClinic: 'T. Dasarahalli Pet Clinic',
        diagnosis: '',
        prescription: '',
        nextFollowUpDate: '',
      });
    } catch (err) {
      setError(err.message || 'Could not add medical log.');
    } finally {
      setAddingLog(false);
    }
  };

  const handleDeleteMedicalLog = async (logId) => {
    setError('');
    try {
      const data = await apiRequest(`/pets/${pet._id}/medical-logs/${logId}`, {
        method: 'DELETE',
      });
      onPetUpdated(data.pet);
    } catch (err) {
      setError(err.message || 'Could not remove medical log.');
    }
  };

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
            className="relative my-8 w-full max-w-3xl rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="no-print absolute top-4 right-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#f4edff] px-3 py-1.5 text-xs font-bold text-[#6e4aa8] hover:bg-[#e6dafc]"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Passport
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close health records"
                className="rounded-full p-1.5 text-[#8b7a9d] hover:bg-[#f4ecff] hover:text-[#7554bd]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 pr-28">
              <img
                src={pet.image}
                alt={pet.name}
                className="h-12 w-12 rounded-2xl object-cover shadow-sm"
              />
              <div>
                <div className="flex items-center gap-2">
                  <FileHeart className="h-5 w-5 text-[#7554bd]" />
                  <h2 className="text-xl font-extrabold text-[#56338f]">
                    Digital Health Passport · {pet.name}
                  </h2>
                </div>
                <p className="text-xs font-semibold text-[#8475a3]">
                  {pet.breed} · Health Readiness: {readiness.score}%
                </p>
              </div>
            </div>

            {/* Health Readiness Meter */}
            <div className="mt-4 rounded-2xl border border-[#efe7fc] bg-gradient-to-r from-[#faf7ff] to-[#f2ebff] p-4">
              <div className="flex items-center justify-between text-xs font-bold text-[#56338f]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  Passport Verification Score
                </span>
                <span>{readiness.score} / 100</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#a77bea] to-emerald-500 transition-all"
                  style={{ width: `${readiness.score}%` }}
                />
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {readiness.checks.map((c) => (
                  <span
                    key={c.label}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      c.ok ? 'bg-emerald-100 text-emerald-700' : 'bg-white text-[#8c7ea8]'
                    }`}
                  >
                    {c.ok ? '✓' : '○'} {c.label}
                  </span>
                ))}
              </div>
            </div>

            {/* Tabs */}
            <div className="no-print mt-4 flex flex-wrap gap-2 border-b border-[#efe7fc] pb-3">
              {[
                { id: 'profile', label: 'Vitals & Passport', icon: Activity },
                {
                  id: 'vaccinations',
                  label: `Vaccinations (${pet.vaccinations?.length || 0})`,
                  icon: Syringe,
                },
                {
                  id: 'logs',
                  label: `Vet Visits (${pet.medicalLogs?.length || 0})`,
                  icon: Stethoscope,
                },
              ].map((t) => {
                const Icon = t.icon;
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                      active
                        ? 'bg-[#7554c8] text-white shadow-xs'
                        : 'bg-[#f6f0ff] text-[#6a4fa1] hover:bg-[#ebdefe]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {t.label}
                  </button>
                );
              })}
            </div>

            {error && (
              <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700">
                {error}
              </div>
            )}

            {tab === 'profile' && (
              <form
                onSubmit={handleSaveHealth}
                className="mt-4 space-y-3 rounded-2xl border border-[#efe7fc] bg-[#faf7ff] p-4"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#e5d9f4] bg-white px-3.5 py-2 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={health.spayedNeutered}
                      onChange={(e) =>
                        setHealth((p) => ({ ...p, spayedNeutered: e.target.checked }))
                      }
                      className="accent-[#7554c8]"
                    />
                    Spayed / Neutered
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#e5d9f4] bg-white px-3.5 py-2 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={health.microchipped}
                      onChange={(e) =>
                        setHealth((p) => ({ ...p, microchipped: e.target.checked }))
                      }
                      className="accent-[#7554c8]"
                    />
                    Microchipped
                  </label>

                  <input
                    type="text"
                    value={health.microchipId}
                    onChange={(e) => setHealth((p) => ({ ...p, microchipId: e.target.value }))}
                    placeholder="Microchip ID (e.g. PV-IND-900142)"
                    className="rounded-xl border border-[#e5d9f4] bg-white px-3.5 py-2 text-xs outline-none focus:border-[#9565d8]"
                  />
                  <input
                    type="text"
                    value={health.bloodType}
                    onChange={(e) => setHealth((p) => ({ ...p, bloodType: e.target.value }))}
                    placeholder="Blood Type (optional)"
                    className="rounded-xl border border-[#e5d9f4] bg-white px-3.5 py-2 text-xs outline-none focus:border-[#9565d8]"
                  />

                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={health.weightKg}
                    onChange={(e) => setHealth((p) => ({ ...p, weightKg: e.target.value }))}
                    placeholder="Current Weight (kg)"
                    className="rounded-xl border border-[#e5d9f4] bg-white px-3.5 py-2 text-xs outline-none focus:border-[#9565d8]"
                  />
                  <input
                    type="date"
                    value={health.lastCheckupDate}
                    onChange={(e) => setHealth((p) => ({ ...p, lastCheckupDate: e.target.value }))}
                    className="rounded-xl border border-[#e5d9f4] bg-white px-3.5 py-2 text-xs outline-none focus:border-[#9565d8]"
                  />
                </div>

                <WeightSparkline entries={pet.weightHistory} />

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={health.allergies}
                    onChange={(e) => setHealth((p) => ({ ...p, allergies: e.target.value }))}
                    placeholder="Allergies"
                    className="rounded-xl border border-[#e5d9f4] bg-white px-3.5 py-2 text-xs outline-none focus:border-[#9565d8]"
                  />
                  <input
                    type="text"
                    value={health.dietPlan}
                    onChange={(e) => setHealth((p) => ({ ...p, dietPlan: e.target.value }))}
                    placeholder="Diet Plan (e.g. Grain-free kibble)"
                    className="rounded-xl border border-[#e5d9f4] bg-white px-3.5 py-2 text-xs outline-none focus:border-[#9565d8]"
                  />
                  <input
                    type="text"
                    value={health.medicalConditions}
                    onChange={(e) =>
                      setHealth((p) => ({ ...p, medicalConditions: e.target.value }))
                    }
                    placeholder="Medical Conditions"
                    className="rounded-xl border border-[#e5d9f4] bg-white px-3.5 py-2 text-xs outline-none focus:border-[#9565d8]"
                  />
                  <input
                    type="text"
                    value={health.insuranceStatus}
                    onChange={(e) => setHealth((p) => ({ ...p, insuranceStatus: e.target.value }))}
                    placeholder="Insurance / Coverage Status"
                    className="rounded-xl border border-[#e5d9f4] bg-white px-3.5 py-2 text-xs outline-none focus:border-[#9565d8]"
                  />
                </div>

                <textarea
                  rows={2}
                  value={health.vetNotes}
                  onChange={(e) => setHealth((p) => ({ ...p, vetNotes: e.target.value }))}
                  placeholder="General vet notes"
                  className="w-full rounded-xl border border-[#e5d9f4] bg-white p-3 text-xs outline-none focus:border-[#9565d8]"
                />

                <button
                  type="submit"
                  disabled={savingHealth}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#a77bea] to-[#7554c8] px-5 py-2 text-xs font-bold text-white shadow-sm"
                >
                  {savingHealth && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Save Health Passport
                </button>
              </form>
            )}

            {tab === 'vaccinations' && (
              <div className="mt-4 space-y-3">
                <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
                  {(pet.vaccinations || []).length === 0 ? (
                    <p className="rounded-xl bg-[#faf7ff] p-4 text-xs text-[#7c7193]">
                      No vaccinations recorded yet. Add the first vaccine record below.
                    </p>
                  ) : (
                    (pet.vaccinations || []).map((vac) => {
                      const due = getVaccineDueStatus(vac.nextDueDate);
                      return (
                        <div
                          key={vac._id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-[#eee5fa] bg-[#fcfaff] px-3.5 py-2.5 text-xs"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-bold text-[#392c59]">{vac.vaccineName}</p>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${due.tone}`}
                              >
                                {due.label}
                              </span>
                            </div>
                            <p className="mt-0.5 text-[#7c7193]">
                              {vac.vetClinic} · Given{' '}
                              {new Date(vac.administeredDate).toLocaleDateString()}
                              {vac.nextDueDate
                                ? ` · Next: ${new Date(vac.nextDueDate).toLocaleDateString()}`
                                : ''}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteVaccine(vac._id)}
                            className="cursor-pointer rounded-full p-1.5 text-rose-500 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>

                <form
                  onSubmit={handleAddVaccine}
                  className="grid grid-cols-1 gap-2.5 rounded-2xl border border-[#efe7fc] bg-[#faf7ff] p-4 sm:grid-cols-2"
                >
                  <input
                    type="text"
                    required
                    value={vacForm.vaccineName}
                    onChange={(e) => setVacForm((p) => ({ ...p, vaccineName: e.target.value }))}
                    placeholder="Vaccine Name (e.g. Rabies)"
                    className="rounded-xl border border-[#e5d9f4] bg-white px-3 py-2 text-xs outline-none focus:border-[#9565d8]"
                  />
                  <input
                    type="text"
                    value={vacForm.vetClinic}
                    onChange={(e) => setVacForm((p) => ({ ...p, vetClinic: e.target.value }))}
                    placeholder="Vet Clinic"
                    className="rounded-xl border border-[#e5d9f4] bg-white px-3 py-2 text-xs outline-none focus:border-[#9565d8]"
                  />
                  <div>
                    <label className="mb-0.5 block text-[10px] font-bold text-[#7f7494]">
                      Administered Date
                    </label>
                    <input
                      type="date"
                      required
                      value={vacForm.administeredDate}
                      onChange={(e) =>
                        setVacForm((p) => ({ ...p, administeredDate: e.target.value }))
                      }
                      className="w-full rounded-xl border border-[#e5d9f4] bg-white px-3 py-2 text-xs outline-none focus:border-[#9565d8]"
                    />
                  </div>
                  <div>
                    <label className="mb-0.5 block text-[10px] font-bold text-[#7f7494]">
                      Next Due Date (optional)
                    </label>
                    <input
                      type="date"
                      value={vacForm.nextDueDate}
                      onChange={(e) => setVacForm((p) => ({ ...p, nextDueDate: e.target.value }))}
                      className="w-full rounded-xl border border-[#e5d9f4] bg-white px-3 py-2 text-xs outline-none focus:border-[#9565d8]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={addingVac}
                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#a77bea] to-[#7554c8] py-2.5 text-xs font-bold text-white sm:col-span-2"
                  >
                    {addingVac ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Plus className="h-3.5 w-3.5" />
                    )}
                    Add Vaccination Record
                  </button>
                </form>
              </div>
            )}

            {tab === 'logs' && (
              <div className="mt-4 space-y-3">
                <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
                  {(pet.medicalLogs || []).length === 0 ? (
                    <p className="rounded-xl bg-[#faf7ff] p-4 text-xs text-[#7c7193]">
                      No vet visit logs recorded yet. Log checkups, dental visits, or prescriptions
                      below.
                    </p>
                  ) : (
                    (pet.medicalLogs || []).map((log) => (
                      <div
                        key={log._id}
                        className="flex items-start justify-between gap-3 rounded-xl border border-[#eee5fa] bg-[#fcfaff] px-3.5 py-2.5 text-xs"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-[#efe7ff] px-2 py-0.5 text-[10px] font-bold text-[#6c4aa9]">
                              {log.visitType}
                            </span>
                            <p className="font-bold text-[#392c59]">{log.title}</p>
                          </div>
                          <p className="mt-0.5 text-[#7c7193]">
                            {new Date(log.visitDate).toLocaleDateString()} · {log.vetClinic}
                            {log.vetName ? ` (${log.vetName})` : ''}
                          </p>
                          {log.diagnosis && (
                            <p className="mt-0.5 text-[#544675]">Diagnosis: {log.diagnosis}</p>
                          )}
                          {log.prescription && (
                            <p className="text-[#6c4aa9]">Rx: {log.prescription}</p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteMedicalLog(log._id)}
                          className="cursor-pointer rounded-full p-1.5 text-rose-500 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <form
                  onSubmit={handleAddMedicalLog}
                  className="grid grid-cols-1 gap-2.5 rounded-2xl border border-[#efe7fc] bg-[#faf7ff] p-4 sm:grid-cols-2"
                >
                  <input
                    type="text"
                    required
                    value={logForm.title}
                    onChange={(e) => setLogForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="Visit Title (e.g. Annual Wellness Check)"
                    className="rounded-xl border border-[#e5d9f4] bg-white px-3 py-2 text-xs outline-none focus:border-[#9565d8]"
                  />
                  <select
                    value={logForm.visitType}
                    onChange={(e) => setLogForm((p) => ({ ...p, visitType: e.target.value }))}
                    className="rounded-xl border border-[#e5d9f4] bg-white px-3 py-2 text-xs outline-none focus:border-[#9565d8]"
                  >
                    <option value="Checkup">Checkup</option>
                    <option value="Deworming">Deworming</option>
                    <option value="Treatment">Treatment</option>
                    <option value="Dental">Dental</option>
                    <option value="Surgery">Surgery</option>
                    <option value="Emergency">Emergency</option>
                  </select>
                  <input
                    type="date"
                    required
                    value={logForm.visitDate}
                    onChange={(e) => setLogForm((p) => ({ ...p, visitDate: e.target.value }))}
                    className="rounded-xl border border-[#e5d9f4] bg-white px-3 py-2 text-xs outline-none focus:border-[#9565d8]"
                  />
                  <input
                    type="text"
                    value={logForm.vetClinic}
                    onChange={(e) => setLogForm((p) => ({ ...p, vetClinic: e.target.value }))}
                    placeholder="Clinic Name"
                    className="rounded-xl border border-[#e5d9f4] bg-white px-3 py-2 text-xs outline-none focus:border-[#9565d8]"
                  />
                  <input
                    type="text"
                    value={logForm.vetName}
                    onChange={(e) => setLogForm((p) => ({ ...p, vetName: e.target.value }))}
                    placeholder="Veterinarian Name (optional)"
                    className="rounded-xl border border-[#e5d9f4] bg-white px-3 py-2 text-xs outline-none focus:border-[#9565d8]"
                  />
                  <input
                    type="text"
                    value={logForm.diagnosis}
                    onChange={(e) => setLogForm((p) => ({ ...p, diagnosis: e.target.value }))}
                    placeholder="Diagnosis / Findings"
                    className="rounded-xl border border-[#e5d9f4] bg-white px-3 py-2 text-xs outline-none focus:border-[#9565d8]"
                  />
                  <input
                    type="text"
                    value={logForm.prescription}
                    onChange={(e) => setLogForm((p) => ({ ...p, prescription: e.target.value }))}
                    placeholder="Prescription / Care Instructions"
                    className="rounded-xl border border-[#e5d9f4] bg-white px-3 py-2 text-xs outline-none focus:border-[#9565d8] sm:col-span-2"
                  />

                  <button
                    type="submit"
                    disabled={addingLog}
                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#a77bea] to-[#7554c8] py-2.5 text-xs font-bold text-white sm:col-span-2"
                  >
                    {addingLog ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Plus className="h-3.5 w-3.5" />
                    )}
                    Log Vet Visit
                  </button>
                </form>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
