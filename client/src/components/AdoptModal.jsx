import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Heart, Loader2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

export function AdoptModal({ pet, onClose, onSubmitted }) {
  const { user } = useAuth();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    city: 'T. Dasarahalli, Bengaluru',
    housingType: 'Apartment',
    hasOtherPets: false,
    experience: '',
    reason: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedApp, setSubmittedApp] = useState(null);

  useEffect(() => {
    if (pet && user) {
      setForm({
        fullName: user.username || '',
        email: user.email || '',
        phone: user.phone || '',
        city: user.location || 'T. Dasarahalli, Bengaluru',
        housingType: 'Apartment',
        hasOtherPets: false,
        experience: '',
        reason: '',
      });
      setError('');
      setSubmittedApp(null);
    }
  }, [pet, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await apiRequest('/adoptions', {
        method: 'POST',
        body: {
          petId: pet._id,
          ...form,
        },
      });
      setSubmittedApp(data.application);
      if (onSubmitted) onSubmitted(data.application);
    } catch (err) {
      setError(err.message || 'Could not submit application.');
    } finally {
      setSubmitting(false);
    }
  };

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
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="relative my-8 w-full max-w-lg rounded-3xl border border-white/80 bg-white p-6 shadow-2xl sm:p-8"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close adoption modal"
              className="absolute top-4 right-4 rounded-full p-1.5 text-[#8b7a9d] hover:bg-[#f4ecff] hover:text-[#7554bd]"
            >
              <X className="h-5 w-5" />
            </button>

            {submittedApp ? (
              <div className="py-6 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  <CheckCircle2 className="h-9 w-9" />
                </div>
                <h2 className="mt-4 text-2xl font-extrabold text-[#392c59]">
                  Application Submitted! 💜
                </h2>
                <p className="mt-2 text-sm text-[#74698c]">
                  Your request to adopt <strong>{pet.name}</strong> has been saved to MongoDB with
                  status <span className="font-bold text-[#7554bd]">{submittedApp.status}</span>.
                  Track updates anytime in Dashboard → Adoptions.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Link
                    to="/dashboard?tab=adoptions"
                    onClick={onClose}
                    className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#a77bea] to-[#7554c8] px-6 py-3 text-sm font-bold text-white shadow-md"
                  >
                    Track Live Status
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={onClose}
                    className="cursor-pointer rounded-full border border-[#e3d4fa] bg-white px-6 py-3 text-sm font-bold text-[#6e4aa8] hover:bg-[#f6f0ff]"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3">
                  <img
                    src={pet.image}
                    alt={pet.name}
                    className="h-14 w-14 rounded-2xl object-cover shadow-sm"
                  />
                  <div>
                    <h2 className="text-xl font-extrabold text-[#56338f]">
                      Adopt {pet.name} 🐾
                    </h2>
                    <p className="text-xs font-semibold text-[#8475a3]">
                      {pet.breed} · {pet.age} {pet.age === 1 ? 'yr' : 'yrs'} · {pet.location}
                    </p>
                  </div>
                </div>

                {error && (
                  <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      value={form.fullName}
                      onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                      placeholder="Full Name"
                      className="rounded-xl border border-[#e5d9f4] bg-[#fcfaff] px-4 py-2.5 text-sm outline-none focus:border-[#9565d8]"
                    />
                    <input
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                      placeholder="Phone Number (+91 ...)"
                      className="rounded-xl border border-[#e5d9f4] bg-[#fcfaff] px-4 py-2.5 text-sm outline-none focus:border-[#9565d8]"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                      placeholder="Email Address"
                      className="rounded-xl border border-[#e5d9f4] bg-[#fcfaff] px-4 py-2.5 text-sm outline-none focus:border-[#9565d8]"
                    />
                    <input
                      type="text"
                      required
                      value={form.city}
                      onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                      placeholder="Neighborhood / City"
                      className="rounded-xl border border-[#e5d9f4] bg-[#fcfaff] px-4 py-2.5 text-sm outline-none focus:border-[#9565d8]"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <select
                      value={form.housingType}
                      onChange={(e) => setForm((p) => ({ ...p, housingType: e.target.value }))}
                      className="rounded-xl border border-[#e5d9f4] bg-[#fcfaff] px-4 py-2.5 text-sm outline-none focus:border-[#9565d8]"
                    >
                      <option value="Apartment">Apartment</option>
                      <option value="Independent House">Independent House</option>
                      <option value="Farm/Villa">Farm / Villa</option>
                    </select>

                    <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#e5d9f4] bg-[#fcfaff] px-4 py-2.5 text-sm font-semibold text-[#4e3d72]">
                      <input
                        type="checkbox"
                        checked={form.hasOtherPets}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, hasOtherPets: e.target.checked }))
                        }
                        className="h-4 w-4 accent-[#7554c8]"
                      />
                      Other pets at home
                    </label>
                  </div>

                  <input
                    type="text"
                    value={form.experience}
                    onChange={(e) => setForm((p) => ({ ...p, experience: e.target.value }))}
                    placeholder="Previous pet care experience (optional)"
                    className="w-full rounded-xl border border-[#e5d9f4] bg-[#fcfaff] px-4 py-2.5 text-sm outline-none focus:border-[#9565d8]"
                  />

                  <textarea
                    rows={3}
                    required
                    value={form.reason}
                    onChange={(e) => setForm((p) => ({ ...p, reason: e.target.value }))}
                    placeholder={`Why would your home be great for ${pet.name}?`}
                    className="w-full rounded-xl border border-[#e5d9f4] bg-[#fcfaff] p-3.5 text-sm outline-none focus:border-[#9565d8]"
                  />

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#a77bea] to-[#7554c8] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#7d53be]/25 transition hover:brightness-105 disabled:opacity-60"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Heart className="h-4 w-4" />
                    )}
                    Submit Adoption Application
                  </button>
                </form>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
