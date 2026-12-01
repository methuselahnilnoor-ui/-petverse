import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  Loader2,
  MapPin,
  Plus,
  Search,
  Sparkles,
  Stethoscope,
  Users,
  Wand2,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AdoptModal } from '../components/AdoptModal';
import { InstagramPetCard } from '../components/InstagramPetCard';
import { PageTransition } from '../components/PageTransition';
import { PetDetailsModal } from '../components/PetDetailsModal';
import { PetFormModal } from '../components/PetFormModal';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

const CATEGORIES = [
  { label: 'All', value: 'All' },
  { label: 'Dogs', value: 'Dog' },
  { label: 'Cats', value: 'Cat' },
  { label: 'Rabbits', value: 'Rabbit' },
  { label: 'Birds', value: 'Bird' },
];

export function HomePage() {
  const { user, openLogin, toggleFavorite } = useAuth();
  const [pets, setPets] = useState([]);
  const [loadingPets, setLoadingPets] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [activePet, setActivePet] = useState(null);
  const [adoptPet, setAdoptPet] = useState(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [notice, setNotice] = useState('');

  const showToast = useCallback((message) => {
    setNotice(message);
    setTimeout(() => {
      setNotice((current) => (current === message ? '' : current));
    }, 4500);
  }, []);

  const fetchPets = useCallback(async () => {
    setLoadingPets(true);
    try {
      const params = new URLSearchParams({
        search: searchQuery.trim(),
        category: selectedCategory,
        status: statusFilter,
        sort: sortBy,
      });
      const data = await apiRequest(`/pets?${params.toString()}`);
      setPets(data.pets || []);
    } catch (err) {
      showToast(err.message || 'Could not load pets.');
    } finally {
      setLoadingPets(false);
    }
  }, [searchQuery, selectedCategory, statusFilter, sortBy, showToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPets();
    }, 180);
    return () => clearTimeout(timer);
  }, [fetchPets]);

  const favoriteSet = new Set((user?.favorites || []).map((id) => id.toString()));

  const handleToggleFavorite = async (petId) => {
    if (!user) {
      openLogin();
      showToast('Please sign in to save pets to your Favourites.');
      return;
    }
    try {
      const data = await toggleFavorite(petId);
      setPets((prev) => prev.map((p) => (p._id === petId ? data.pet : p)));
      if (activePet?._id === petId) {
        setActivePet(data.pet);
      }
      showToast(
        data.favorited
          ? `${data.pet.name} added to your Favourites! 💖`
          : `${data.pet.name} removed from Favourites.`
      );
    } catch (err) {
      showToast(err.message || 'Could not update favourite.');
    }
  };

  const handleOpenAddPet = () => {
    if (!user) {
      openLogin();
      showToast('Please sign in to publish a new pet listing.');
      return;
    }
    setAddModalOpen(true);
  };

  const handleAdoptClick = (pet) => {
    if (!user) {
      openLogin();
      showToast(`Please sign in to apply to adopt ${pet.name}.`);
      return;
    }
    if (pet.status === 'Adopted') {
      showToast(`${pet.name} has already found a forever home!`);
      return;
    }
    setAdoptPet(pet);
  };

  return (
    <PageTransition>
      <div className="relative z-10">
        {/* Toast Notice */}
        <AnimatePresence>
          {notice && (
            <motion.div
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              className="fixed top-20 right-5 z-50 max-w-sm rounded-2xl border border-[#e3d3fb] bg-white/95 px-4 py-3 text-sm font-semibold text-[#47336f] shadow-xl backdrop-blur-md"
            >
              {notice}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hero Section */}
        <section
          id="home"
          className="mx-auto flex min-h-[580px] max-w-7xl flex-col items-center justify-between gap-12 px-5 py-14 sm:px-8 lg:flex-row lg:py-20"
        >
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-xl text-center lg:text-left"
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-[#eee3ff] px-4 py-2 text-xs font-extrabold tracking-widest text-[#8055bd] uppercase shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              WELCOME TO PET PARADISE
            </span>

            <h1 className="mt-6 text-4xl leading-[1.1] font-extrabold tracking-tight text-[#30254d] sm:text-6xl">
              Happiness is{' '}
              <span className="block bg-gradient-to-r from-[#9b6de0] to-[#6e46b8] bg-clip-text text-transparent">
                Floating Here.
              </span>
            </h1>

            <p className="mt-5 text-base leading-relaxed text-[#706785] sm:text-lg">
              Discover adorable furry friends, check verified health & vaccination records, match
              with AI, and give a little life a forever home.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <a
                href="#pets"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#ae83eb] to-[#7653c7] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#7d53be]/30 transition hover:-translate-y-1 hover:shadow-xl"
              >
                Explore Pets
                <ArrowRight className="h-4 w-4" />
              </a>

              <Link
                to="/ai-assistant"
                className="glass-card inline-flex items-center gap-2 rounded-full px-5 py-3.5 text-sm font-bold text-[#6b46ad] transition hover:-translate-y-0.5 hover:bg-white"
              >
                <Wand2 className="h-4 w-4 text-[#8f68d2]" />
                AI Pet Matcher
              </Link>

              <Link
                to="/vet-map"
                className="glass-card inline-flex items-center gap-2 rounded-full px-5 py-3.5 text-sm font-bold text-[#6b46ad] transition hover:-translate-y-0.5 hover:bg-white"
              >
                <MapPin className="h-4 w-4 text-[#8f68d2]" />
                T. Dasarahalli Vets
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55 }}
            className="animate-float-hero relative h-72 w-72 shrink-0 sm:h-96 sm:w-96"
          >
            <div className="absolute -inset-4 rounded-full bg-gradient-to-tr from-[#d7baff]/40 via-[#bce4ff]/30 to-[#ffcbe3]/40 blur-2xl" />
            <img
              src="https://images.unsplash.com/photo-1552053831-71594a27632d?w=700"
              alt="Golden Retriever puppy"
              className="relative h-full w-full border-[10px] border-white/85 object-cover shadow-2xl shadow-[#5a4682]/20"
              style={{ borderRadius: '48% 52% 45% 55%' }}
            />
          </motion.div>
        </section>

        {/* Explore Pets Section */}
        <section id="pets" className="bg-white/55 px-5 py-20 backdrop-blur-sm sm:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl text-center">
              <span className="text-xs font-extrabold tracking-[0.2em] text-[#9a6cda] uppercase">
                MEET YOUR NEW BEST FRIEND
              </span>
              <h2 className="mt-2.5 text-3xl font-extrabold text-[#392c59] sm:text-4xl">
                Explore Our Little Stars 🐾
              </h2>
              <p className="mt-2 text-sm text-[#7f7593] sm:text-base">
                Double-tap a photo to favourite, inspect vaccination records, or submit a live
                adoption application.
              </p>
            </div>

            <div className="mx-auto mt-8 flex max-w-3xl flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-5 h-5 w-5 -translate-y-1/2 text-[#9a86bb]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search pets by name, breed, or location..."
                  className="w-full rounded-full border-2 border-[#eadfff] bg-white py-3.5 pr-6 pl-13 text-sm text-[#392c59] shadow-sm outline-none transition focus:border-[#a47add] focus:ring-4 focus:ring-[#a47add]/15"
                />
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort pets"
                className="rounded-full border-2 border-[#eadfff] bg-white px-5 py-3.5 text-sm font-semibold text-[#5b4880] outline-none focus:border-[#a47add]"
              >
                <option value="newest">Newest First</option>
                <option value="popular">Most Popular</option>
                <option value="age_asc">Youngest First</option>
                <option value="age_desc">Oldest First</option>
              </select>

              <button
                type="button"
                onClick={handleOpenAddPet}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#a77bea] to-[#7554c8] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:brightness-105"
              >
                <Plus className="h-4 w-4" />
                Add Pet
              </button>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.value;
                return (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setSelectedCategory(cat.value)}
                    className={`cursor-pointer rounded-full px-5 py-2 text-sm font-bold transition ${
                      active
                        ? 'bg-[#8f68d2] text-white shadow-md shadow-[#8f68d2]/30'
                        : 'border border-[#e5d7fa] bg-white text-[#6e5c87] hover:border-[#b794eb] hover:text-[#6f48b6]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() =>
                  setStatusFilter((prev) => (prev === 'Available' ? 'All' : 'Available'))
                }
                className={`cursor-pointer rounded-full px-5 py-2 text-sm font-bold transition ${
                  statusFilter === 'Available'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'border border-[#e5d7fa] bg-white text-[#6e5c87] hover:border-emerald-300'
                }`}
              >
                Available Only
              </button>
            </div>

            {loadingPets ? (
              <div className="mt-12 flex items-center justify-center gap-2 text-sm font-bold text-[#7554bd]">
                <Loader2 className="h-5 w-5 animate-spin" />
                Loading pets from MongoDB...
              </div>
            ) : pets.length === 0 ? (
              <div className="glass-card mx-auto mt-12 max-w-md rounded-3xl p-8 text-center">
                <p className="text-base font-bold text-[#4f3e75]">No pets matched your filters.</p>
                <p className="mt-1 text-sm text-[#7e7494]">
                  Try clearing your search or switching category filters.
                </p>
              </div>
            ) : (
              <motion.div
                layout
                className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3"
              >
                <AnimatePresence mode="popLayout">
                  {pets.map((pet) => {
                    const isFav = favoriteSet.has(pet._id);
                    return (
                      <InstagramPetCard
                        key={pet._id}
                        pet={pet}
                        isLiked={isFav}
                        isSaved={isFav}
                        onToggleLike={handleToggleFavorite}
                        onToggleSave={handleToggleFavorite}
                        onOpenDetails={setActivePet}
                        onAdoptClick={handleAdoptClick}
                      />
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            )}
          </div>
        </section>

        {/* Feature Spotlight Grid */}
        <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            <motion.div
              whileHover={{ y: -4 }}
              className="glass-card flex flex-col justify-between rounded-3xl p-6"
            >
              <div>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#efe5ff] text-[#7b52c9]">
                  <Stethoscope className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-lg font-extrabold text-[#392c59]">T. Dasarahalli Vets</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#6f6587]">
                  Live OpenStreetMap veterinary clinics with radius filter & directions.
                </p>
              </div>
              <Link
                to="/vet-map"
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#7554bd] hover:underline"
              >
                Open Vet Map <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </motion.div>

            <motion.div
              whileHover={{ y: -4 }}
              className="glass-card flex flex-col justify-between rounded-3xl p-6"
            >
              <div>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#ffeaf3] text-[#d35c89]">
                  <Users className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-lg font-extrabold text-[#392c59]">Community Feed</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#6f6587]">
                  Post pet stories, photos, likes, and comments persisted in MongoDB.
                </p>
              </div>
              <Link
                to="/community"
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#7554bd] hover:underline"
              >
                Visit Feed <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </motion.div>

            <motion.div
              whileHover={{ y: -4 }}
              className="glass-card flex flex-col justify-between rounded-3xl p-6"
            >
              <div>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                  <AlertTriangle className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-lg font-extrabold text-[#392c59]">Lost & Found Board</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#6f6587]">
                  Post urgent missing or found pet alerts and mark reunions.
                </p>
              </div>
              <Link
                to="/lost-found"
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#7554bd] hover:underline"
              >
                View Alerts <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </motion.div>

            <motion.div
              whileHover={{ y: -4 }}
              className="glass-card flex flex-col justify-between rounded-3xl p-6"
            >
              <div>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#efe5ff] text-[#7b52c9]">
                  <Wand2 className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-lg font-extrabold text-[#392c59]">AI Matcher & Care</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#6f6587]">
                  Lifestyle compatibility scoring + Gemini Pet-Care Assistant.
                </p>
              </div>
              <Link
                to="/ai-assistant"
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#7554bd] hover:underline"
              >
                Try AI Matcher <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </motion.div>
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="px-5 pt-4 pb-20 text-center sm:px-8">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-3xl font-extrabold text-[#392c59] sm:text-4xl">
              Every Pet Deserves a Home 💜
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#726888]">
              PetVerse connects loving people with adorable pets. Discover companions, verify
              vaccination records, find nearby vets, and give them a forever home.
            </p>
          </div>
        </section>

        <PetDetailsModal
          pet={activePet}
          isFavorited={Boolean(activePet && favoriteSet.has(activePet._id))}
          onToggleFavorite={handleToggleFavorite}
          onClose={() => setActivePet(null)}
          onAdopt={(pet) => {
            setActivePet(null);
            handleAdoptClick(pet);
          }}
        />

        <AdoptModal
          pet={adoptPet}
          onClose={() => setAdoptPet(null)}
          onSubmitted={(app) => {
            showToast(`Adoption application submitted for ${app.pet?.name || 'pet'}! 💜`);
          }}
        />

        <PetFormModal
          isOpen={addModalOpen}
          onClose={() => setAddModalOpen(false)}
          onSaved={(newPet) => {
            setPets((prev) => [newPet, ...prev]);
            showToast(`${newPet.name} has been published to PetVerse! 🐾`);
          }}
        />
      </div>
    </PageTransition>
  );
}
