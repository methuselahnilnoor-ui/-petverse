import { AnimatePresence, motion } from 'framer-motion';
import { ImagePlus, Loader2, Upload, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiRequest, uploadImage } from '../services/api';

const EMPTY_FORM = {
  name: '',
  breed: '',
  category: 'Dog',
  age: 1,
  gender: 'Unknown',
  size: 'Medium',
  location: 'T. Dasarahalli, Bengaluru',
  caption: '',
  image: '',
  status: 'Available',
  vaccinated: true,
};

export function PetFormModal({ isOpen, initialPet = null, onClose, onSaved }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const isEdit = Boolean(initialPet?._id);

  useEffect(() => {
    if (initialPet) {
      setForm({
        name: initialPet.name || '',
        breed: initialPet.breed || '',
        category: initialPet.category || 'Dog',
        age: initialPet.age ?? 1,
        gender: initialPet.gender || 'Unknown',
        size: initialPet.size || 'Medium',
        location: initialPet.location || 'T. Dasarahalli, Bengaluru',
        caption: initialPet.caption || '',
        image: initialPet.image || '',
        status: initialPet.status || 'Available',
        vaccinated: initialPet.vaccinated ?? true,
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setError('');
  }, [initialPet, isOpen]);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const data = await uploadImage(file);
      setForm((prev) => ({ ...prev, image: data.url }));
    } catch (err) {
      setError(err.message || 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.image.trim()) {
      setError('Please upload a pet photo or paste an image URL.');
      return;
    }

    setSaving(true);
    try {
      const endpoint = isEdit ? `/pets/${initialPet._id}` : '/pets';
      const method = isEdit ? 'PUT' : 'POST';
      const data = await apiRequest(endpoint, {
        method,
        body: {
          ...form,
          age: Number(form.age),
        },
      });
      onSaved(data.pet, isEdit);
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save pet.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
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
            className="relative my-8 w-full max-w-xl rounded-3xl border border-white/80 bg-white p-6 shadow-2xl sm:p-8"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close pet form"
              className="absolute top-4 right-4 rounded-full p-1.5 text-[#8b7a9d] hover:bg-[#f4ecff] hover:text-[#7554bd]"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="text-2xl font-extrabold text-[#56338f]">
              {isEdit ? `Edit ${initialPet.name} 🐾` : 'Add a New Pet 🐾'}
            </h2>
            <p className="mt-1 text-sm text-[#7a708d]">
              {isEdit
                ? 'Update pet details directly in MongoDB.'
                : 'Publish a new pet listing with a real photo upload or image URL.'}
            </p>

            {error && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {/* Image upload & preview */}
              <div className="flex flex-col gap-3 rounded-2xl border border-dashed border-[#d8c4f8] bg-[#faf7ff] p-4 sm:flex-row sm:items-center">
                <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-xs">
                  {form.image ? (
                    <img
                      src={form.image}
                      alt="Pet preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ImagePlus className="h-8 w-8 text-[#b094e2]" />
                  )}
                </div>

                <div className="flex-1 space-y-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#efe7ff] px-4 py-2 text-xs font-bold text-[#6c4aa9] transition hover:bg-[#e3d5fc]">
                    {uploading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4" />
                    )}
                    {uploading ? 'Uploading...' : 'Upload Photo'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    value={form.image}
                    onChange={(e) => setForm((prev) => ({ ...prev, image: e.target.value }))}
                    placeholder="Or paste an image URL (https://...)"
                    className="w-full rounded-xl border border-[#e5d9f4] bg-white px-3.5 py-2 text-xs outline-none focus:border-[#9565d8]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Pet Name (e.g. Bella)"
                  className="rounded-xl border border-[#e5d9f4] bg-[#fcfaff] px-4 py-2.5 text-sm outline-none focus:border-[#9565d8]"
                />
                <input
                  type="text"
                  required
                  value={form.breed}
                  onChange={(e) => setForm((prev) => ({ ...prev, breed: e.target.value }))}
                  placeholder="Breed (e.g. Indie / Golden Retriever)"
                  className="rounded-xl border border-[#e5d9f4] bg-[#fcfaff] px-4 py-2.5 text-sm outline-none focus:border-[#9565d8]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <select
                  value={form.category}
                  onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                  className="rounded-xl border border-[#e5d9f4] bg-[#fcfaff] px-3 py-2.5 text-sm outline-none focus:border-[#9565d8]"
                >
                  <option value="Dog">Dog</option>
                  <option value="Cat">Cat</option>
                  <option value="Rabbit">Rabbit</option>
                  <option value="Bird">Bird</option>
                  <option value="Other">Other</option>
                </select>

                <input
                  type="number"
                  required
                  min="0"
                  max="40"
                  step="0.5"
                  value={form.age}
                  onChange={(e) => setForm((prev) => ({ ...prev, age: e.target.value }))}
                  placeholder="Age (yrs)"
                  className="rounded-xl border border-[#e5d9f4] bg-[#fcfaff] px-3 py-2.5 text-sm outline-none focus:border-[#9565d8]"
                />

                <select
                  value={form.gender}
                  onChange={(e) => setForm((prev) => ({ ...prev, gender: e.target.value }))}
                  className="rounded-xl border border-[#e5d9f4] bg-[#fcfaff] px-3 py-2.5 text-sm outline-none focus:border-[#9565d8]"
                >
                  <option value="Unknown">Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>

                <select
                  value={form.size}
                  onChange={(e) => setForm((prev) => ({ ...prev, size: e.target.value }))}
                  className="rounded-xl border border-[#e5d9f4] bg-[#fcfaff] px-3 py-2.5 text-sm outline-none focus:border-[#9565d8]"
                >
                  <option value="Small">Small</option>
                  <option value="Medium">Medium</option>
                  <option value="Large">Large</option>
                </select>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm((prev) => ({ ...prev, location: e.target.value }))}
                  placeholder="Location (e.g. T. Dasarahalli, Bengaluru)"
                  className="rounded-xl border border-[#e5d9f4] bg-[#fcfaff] px-4 py-2.5 text-sm outline-none focus:border-[#9565d8]"
                />

                {isEdit ? (
                  <select
                    value={form.status}
                    onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
                    className="rounded-xl border border-[#e5d9f4] bg-[#fcfaff] px-4 py-2.5 text-sm outline-none focus:border-[#9565d8]"
                  >
                    <option value="Available">Available</option>
                    <option value="Pending">Pending</option>
                    <option value="Adopted">Adopted</option>
                  </select>
                ) : (
                  <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#e5d9f4] bg-[#fcfaff] px-4 py-2.5 text-sm font-semibold text-[#4e3d72]">
                    <input
                      type="checkbox"
                      checked={form.vaccinated}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, vaccinated: e.target.checked }))
                      }
                      className="h-4 w-4 accent-[#7554c8]"
                    />
                    Vaccinated & Vet Checked
                  </label>
                )}
              </div>

              <textarea
                rows={3}
                value={form.caption}
                onChange={(e) => setForm((prev) => ({ ...prev, caption: e.target.value }))}
                placeholder="Write a short bio/story about personality, habits, and ideal home..."
                className="w-full rounded-xl border border-[#e5d9f4] bg-[#fcfaff] p-3.5 text-sm outline-none focus:border-[#9565d8]"
              />

              <button
                type="submit"
                disabled={saving || uploading}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#a77bea] to-[#7554c8] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#7d53be]/25 transition hover:brightness-105 disabled:opacity-60"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                {isEdit ? 'Save Pet Changes' : 'Publish Pet Listing'}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
