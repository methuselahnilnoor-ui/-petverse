import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  Edit3,
  Heart,
  Home,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  MapPin,
  Menu,
  PawPrint,
  Plus,
  Search,
  Shield,
  Star,
  Syringe,
  Trash2,
  Upload,
  User,
  Users,
  Wand2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AdoptionCertificateModal } from '../components/AdoptionCertificateModal';
import { AdoptionTrackerCard } from '../components/AdoptionTrackerCard';
import { AdminAnalyticsPanel } from '../components/AdminAnalyticsPanel';
import { AdoptModal } from '../components/AdoptModal';
import { InstagramPetCard } from '../components/InstagramPetCard';
import { PageTransition } from '../components/PageTransition';
import { PetDetailsModal } from '../components/PetDetailsModal';
import { PetFormModal } from '../components/PetFormModal';
import { PetHealthModal } from '../components/PetHealthModal';
import { useAuth } from '../context/AuthContext';
import { apiRequest, uploadImage } from '../services/api';
import { computeHealthReadiness } from '../utils/healthHelpers';

const BASE_TABS = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'pets', label: 'Manage Pets', icon: PawPrint },
  { id: 'adoptions', label: 'Adoptions', icon: Heart },
  { id: 'favorites', label: 'Favourites', icon: Star },
  { id: 'profile', label: 'My Profile', icon: User },
];

export function DashboardPage() {
  const { user, setUser, loading, openLogin, openRegister, logout, toggleFavorite } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialTab = searchParams.get('tab') || 'overview';
  const [activeTab, setActiveTab] = useState(initialTab);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Pets & Health state
  const [pets, setPets] = useState([]);
  const [petsLoading, setPetsLoading] = useState(true);
  const [petFilterMode, setPetFilterMode] = useState('all');
  const [petSearch, setPetSearch] = useState('');
  const [petFormOpen, setPetFormOpen] = useState(false);
  const [editingPet, setEditingPet] = useState(null);
  const [healthPet, setHealthPet] = useState(null);
  const [deletingPet, setDeletingPet] = useState(null);

  // Favourites & Adopt state
  const [favoritePets, setFavoritePets] = useState([]);
  const [favsLoading, setFavsLoading] = useState(false);
  const [detailsPet, setDetailsPet] = useState(null);
  const [adoptPet, setAdoptPet] = useState(null);

  // Adoption Applications state
  const [myApplications, setMyApplications] = useState([]);
  const [incomingApplications, setIncomingApplications] = useState([]);
  const [adoptionsLoading, setAdoptionsLoading] = useState(false);
  const [adoptionFilter, setAdoptionFilter] = useState('All');
  const [certificateApp, setCertificateApp] = useState(null);

  // Admin state
  const [adminOverview, setAdminOverview] = useState(null);
  const [adminAnalytics, setAdminAnalytics] = useState(null);
  const [adminUsers, setAdminUsers] = useState([]);
  const [adminReports, setAdminReports] = useState([]);
  const [adminPosts, setAdminPosts] = useState([]);
  const [adminLoading, setAdminLoading] = useState(false);

  // Profile & password state
  const [profileForm, setProfileForm] = useState({
    username: '',
    bio: '',
    phone: '',
    location: '',
    avatar: '',
  });
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [pwSaving, setPwSaving] = useState(false);

  const [banner, setBanner] = useState({ type: '', text: '' });

  const showBanner = useCallback((type, text) => {
    setBanner({ type, text });
    setTimeout(() => {
      setBanner((cur) => (cur.text === text ? { type: '', text: '' } : cur));
    }, 4500);
  }, []);

  const menuTabs = useMemo(() => {
    if (user?.role === 'admin') {
      return [...BASE_TABS, { id: 'admin', label: 'Admin Panel', icon: Shield }];
    }
    return BASE_TABS;
  }, [user]);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && menuTabs.some((t) => t.id === tabParam)) {
      setActiveTab(tabParam);
    }
    if (searchParams.get('add') === '1' && user) {
      setActiveTab('pets');
      setEditingPet(null);
      setPetFormOpen(true);
      setSearchParams({ tab: 'pets' }, { replace: true });
    }
  }, [searchParams, setSearchParams, user, menuTabs]);

  useEffect(() => {
    if (user) {
      setProfileForm({
        username: user.username || '',
        bio: user.bio || '',
        phone: user.phone || '',
        location: user.location || '',
        avatar: user.avatar || '',
      });
    }
  }, [user]);

  const loadPets = useCallback(async () => {
    setPetsLoading(true);
    try {
      const data = await apiRequest('/pets');
      setPets(data.pets || []);
    } catch (err) {
      showBanner('error', err.message || 'Could not load pets.');
    } finally {
      setPetsLoading(false);
    }
  }, [showBanner]);

  const loadFavorites = useCallback(async () => {
    if (!user) return;
    setFavsLoading(true);
    try {
      const data = await apiRequest('/users/favorites');
      setFavoritePets(data.favorites || []);
    } catch (err) {
      showBanner('error', err.message || 'Could not load favourites.');
    } finally {
      setFavsLoading(false);
    }
  }, [user, showBanner]);

  const loadAdoptions = useCallback(async () => {
    if (!user) return;
    setAdoptionsLoading(true);
    try {
      const [mineRes, incomingRes] = await Promise.all([
        apiRequest('/adoptions/mine'),
        apiRequest('/adoptions/incoming'),
      ]);
      setMyApplications(mineRes.applications || []);
      setIncomingApplications(incomingRes.applications || []);
    } catch (err) {
      showBanner('error', err.message || 'Could not load applications.');
    } finally {
      setAdoptionsLoading(false);
    }
  }, [user, showBanner]);

  const loadAdminData = useCallback(async () => {
    if (user?.role !== 'admin') return;
    setAdminLoading(true);
    try {
      const [ov, an, us, mod] = await Promise.all([
        apiRequest('/admin/overview'),
        apiRequest('/admin/analytics'),
        apiRequest('/admin/users'),
        apiRequest('/admin/moderation'),
      ]);
      setAdminOverview(ov.stats);
      setAdminAnalytics(an.analytics);
      setAdminUsers(us.users || []);
      setAdminReports(mod.reports || []);
      setAdminPosts(mod.posts || []);
    } catch (err) {
      showBanner('error', err.message || 'Could not load admin analytics.');
    } finally {
      setAdminLoading(false);
    }
  }, [user, showBanner]);

  useEffect(() => {
    if (user) {
      loadPets();
      loadFavorites();
      loadAdoptions();
      if (user.role === 'admin') {
        loadAdminData();
      }
    }
  }, [user, loadPets, loadFavorites, loadAdoptions, loadAdminData]);

  const displayedPets = useMemo(() => {
    const q = petSearch.trim().toLowerCase();
    return pets.filter((pet) => {
      const isMine = pet.owner && user && pet.owner === user.id;
      if (petFilterMode === 'mine' && !isMine) return false;
      if (!q) return true;
      return (
        pet.name.toLowerCase().includes(q) ||
        pet.breed.toLowerCase().includes(q) ||
        (pet.location || '').toLowerCase().includes(q)
      );
    });
  }, [pets, petFilterMode, petSearch, user]);

  const canManagePet = (pet) => {
    if (!user) return false;
    if (user.role === 'admin') return true;
    return Boolean(pet.owner && pet.owner === user.id);
  };

  const handleConfirmDelete = async () => {
    if (!deletingPet) return;
    try {
      await apiRequest(`/pets/${deletingPet._id}`, { method: 'DELETE' });
      setPets((prev) => prev.filter((p) => p._id !== deletingPet._id));
      setFavoritePets((prev) => prev.filter((p) => p._id !== deletingPet._id));
      showBanner('success', `${deletingPet.name} was deleted from MongoDB.`);
      setDeletingPet(null);
    } catch (err) {
      showBanner('error', err.message || 'Delete failed.');
      setDeletingPet(null);
    }
  };

  const handleToggleFav = async (petId) => {
    try {
      const data = await toggleFavorite(petId);
      setPets((prev) => prev.map((p) => (p._id === petId ? data.pet : p)));
      if (data.favorited) {
        setFavoritePets((prev) =>
          prev.some((p) => p._id === petId) ? prev : [data.pet, ...prev]
        );
      } else {
        setFavoritePets((prev) => prev.filter((p) => p._id !== petId));
      }
      if (detailsPet?._id === petId) {
        setDetailsPet(data.pet);
      }
    } catch (err) {
      showBanner('error', err.message || 'Could not update favourite.');
    }
  };

  const handleWithdrawApp = async (appId) => {
    try {
      const data = await apiRequest(`/adoptions/${appId}/withdraw`, { method: 'PATCH' });
      setMyApplications((prev) =>
        prev.map((a) => (a._id === appId ? data.application : a))
      );
      loadPets();
      showBanner('success', 'Application withdrawn.');
    } catch (err) {
      showBanner('error', err.message);
    }
  };

  const handleUpdateAppStatus = async (appId, status, extra = {}) => {
    try {
      const data = await apiRequest(`/adoptions/${appId}/status`, {
        method: 'PATCH',
        body: { status, ...extra },
      });
      setIncomingApplications((prev) =>
        prev.map((a) => (a._id === appId ? data.application : a))
      );
      loadPets();
      if (user?.role === 'admin') loadAdminData();
      showBanner('success', `Application marked as ${status}.`);
    } catch (err) {
      showBanner('error', err.message);
    }
  };

  const handleAdminPetStatus = async (petId, status) => {
    try {
      const data = await apiRequest(`/admin/pets/${petId}/status`, {
        method: 'PATCH',
        body: { status },
      });
      setPets((prev) => prev.map((p) => (p._id === petId ? data.pet : p)));
      loadAdminData();
      showBanner('success', `Pet status updated to ${status}.`);
    } catch (err) {
      showBanner('error', err.message);
    }
  };

  const handleAdminToggleReport = async (rep) => {
    const nextStatus = rep.status === 'Active' ? 'Reunited' : 'Active';
    try {
      const data = await apiRequest(`/lost-found/${rep._id}/status`, {
        method: 'PATCH',
        body: { status: nextStatus },
      });
      setAdminReports((prev) => prev.map((r) => (r._id === rep._id ? data.report : r)));
      loadAdminData();
      showBanner('success', `Alert marked as ${nextStatus}.`);
    } catch (err) {
      showBanner('error', err.message);
    }
  };

  const handleAdminDeleteReport = async (id) => {
    try {
      await apiRequest(`/lost-found/${id}`, { method: 'DELETE' });
      setAdminReports((prev) => prev.filter((r) => r._id !== id));
      loadAdminData();
      showBanner('success', 'Lost & Found alert deleted.');
    } catch (err) {
      showBanner('error', err.message);
    }
  };

  const handleAdminDeletePost = async (id) => {
    try {
      await apiRequest(`/community/${id}`, { method: 'DELETE' });
      setAdminPosts((prev) => prev.filter((p) => p._id !== id));
      loadAdminData();
      showBanner('success', 'Community post removed.');
    } catch (err) {
      showBanner('error', err.message);
    }
  };

  const handleToggleUserRole = async (targetUser) => {
    const nextRole = targetUser.role === 'admin' ? 'user' : 'admin';
    try {
      const data = await apiRequest(`/admin/users/${targetUser.id}/role`, {
        method: 'PATCH',
        body: { role: nextRole },
      });
      setAdminUsers((prev) => prev.map((u) => (u.id === targetUser.id ? data.user : u)));
      showBanner('success', `${targetUser.username} is now ${nextRole}.`);
    } catch (err) {
      showBanner('error', err.message);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarUploading(true);
    try {
      const data = await uploadImage(file);
      setProfileForm((prev) => ({ ...prev, avatar: data.url }));
    } catch (err) {
      showBanner('error', err.message || 'Avatar upload failed.');
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileSaving(true);
    try {
      const data = await apiRequest('/users/profile', {
        method: 'PUT',
        body: profileForm,
      });
      setUser(data.user);
      showBanner('success', 'Your profile has been saved to MongoDB!');
    } catch (err) {
      showBanner('error', err.message || 'Could not update profile.');
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmNewPassword) {
      showBanner('error', 'New passwords do not match.');
      return;
    }
    setPwSaving(true);
    try {
      await apiRequest('/users/password', {
        method: 'PUT',
        body: {
          currentPassword: pwForm.currentPassword,
          newPassword: pwForm.newPassword,
        },
      });
      setPwForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
      showBanner('success', 'Password changed securely!');
    } catch (err) {
      showBanner('error', err.message || 'Could not change password.');
    } finally {
      setPwSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center text-sm font-bold text-[#7554bd]">
        Checking your PetVerse session...
      </div>
    );
  }

  if (!user) {
    return (
      <PageTransition>
        <div className="relative z-10 mx-auto max-w-lg px-5 py-20 text-center">
          <div className="glass-card rounded-3xl p-8">
            <span className="text-4xl">🐾</span>
            <h1 className="mt-3 text-2xl font-extrabold text-[#392c59]">
              Sign in to access your Dashboard
            </h1>
            <p className="mt-2 text-sm text-[#74698c]">
              Your PetVerse dashboard is protected by JWT authentication. Log in or create an
              account to manage pets, health records, adoptions, and favourites.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                onClick={openLogin}
                className="cursor-pointer rounded-full border-2 border-[#9565d8] px-6 py-2.5 text-sm font-bold text-[#8051c7] hover:bg-[#9565d8] hover:text-white"
              >
                Login
              </button>
              <button
                type="button"
                onClick={openRegister}
                className="cursor-pointer rounded-full bg-gradient-to-r from-[#a77bea] to-[#7554c8] px-6 py-2.5 text-sm font-bold text-white shadow-md"
              >
                Register
              </button>
            </div>
          </div>
        </div>
      </PageTransition>
    );
  }

  const favoriteSet = new Set((user.favorites || []).map((id) => id.toString()));

  const statCards = [
    {
      label: 'Total Pets',
      value: pets.length,
      sub: 'Live in MongoDB Atlas',
      accent: 'from-[#a77bea] to-[#7554c8]',
      icon: '🐶',
    },
    {
      label: 'Available Pets',
      value: pets.filter((p) => p.status === 'Available').length,
      sub: 'Looking for a home',
      accent: 'from-[#f472b6] to-[#db2777]',
      icon: '🏡',
    },
    {
      label: 'My Applications',
      value: myApplications.length,
      sub: `${myApplications.filter((a) => a.status === 'Approved').length} approved`,
      accent: 'from-[#60a5fa] to-[#3b82f6]',
      icon: '❤️',
    },
    {
      label: 'Favourites',
      value: user.favorites?.length || 0,
      sub: 'Saved to your account',
      accent: 'from-[#fbbf24] to-[#f59e0b]',
      icon: '⭐',
    },
  ];

  return (
    <PageTransition>
      <div className="relative z-10 flex min-h-screen bg-[#f7f5fc]">
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-[#23193c]/50 lg:hidden"
          />
        )}

        {/* Purple Gradient Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col justify-between bg-gradient-to-b from-[#8051c7] to-[#56338f] px-5 py-7 text-white shadow-xl transition-transform lg:static lg:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div>
            <div className="flex items-center justify-between">
              <Link to="/" className="text-2xl font-extrabold tracking-tight text-white">
                🐾 PetVerse
              </Link>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="rounded-lg p-1 text-white/80 hover:bg-white/15 lg:hidden"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-8 mb-3 px-3 text-[11px] font-bold tracking-widest text-white/60 uppercase">
              Main Menu
            </p>

            <nav className="space-y-1.5">
              {menuTabs.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition ${
                      active
                        ? 'bg-white/20 text-white shadow-sm'
                        : 'text-[#eee5ff] hover:bg-white/12 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    {item.id === 'favorites' && (
                      <span className="rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-bold">
                        {user.favorites?.length || 0}
                      </span>
                    )}
                    {item.id === 'adoptions' && myApplications.length > 0 && (
                      <span className="rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-bold">
                        {myApplications.length}
                      </span>
                    )}
                  </button>
                );
              })}

              <div className="my-4 border-t border-white/15 pt-4">
                <Link
                  to="/community"
                  className="flex items-center gap-3 rounded-xl px-4 py-2 text-sm font-semibold text-[#eee5ff] hover:bg-white/12"
                >
                  <Users className="h-4 w-4" />
                  Community Feed
                </Link>
                <Link
                  to="/lost-found"
                  className="flex items-center gap-3 rounded-xl px-4 py-2 text-sm font-semibold text-[#eee5ff] hover:bg-white/12"
                >
                  <AlertTriangle className="h-4 w-4" />
                  Lost & Found
                </Link>
                <Link
                  to="/vet-map"
                  className="flex items-center gap-3 rounded-xl px-4 py-2 text-sm font-semibold text-[#eee5ff] hover:bg-white/12"
                >
                  <MapPin className="h-4 w-4" />
                  Vet Map
                </Link>
                <Link
                  to="/ai-assistant"
                  className="flex items-center gap-3 rounded-xl px-4 py-2 text-sm font-semibold text-[#eee5ff] hover:bg-white/12"
                >
                  <Wand2 className="h-4 w-4" />
                  AI Matcher
                </Link>
                <Link
                  to="/"
                  className="flex items-center gap-3 rounded-xl px-4 py-2 text-sm font-semibold text-[#eee5ff] hover:bg-white/12"
                >
                  <Home className="h-4 w-4" />
                  Back to Home
                </Link>
              </div>
            </nav>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full cursor-pointer items-center gap-3 rounded-xl bg-white/10 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/20"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1 p-5 sm:p-8">
          <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open sidebar"
                className="rounded-xl border border-[#e5d9f4] bg-white p-2.5 text-[#56338f] shadow-xs lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-2xl font-extrabold text-[#56338f] sm:text-3xl">
                  Dashboard Overview
                </h1>
                <p className="text-sm text-[#887d98]">
                  Welcome back to your PetVerse world, {user.username}! 💜
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className="flex cursor-pointer items-center gap-3 rounded-full border border-[#eee5fa] bg-white px-4 py-2 shadow-sm transition hover:border-[#d3bdf7]"
            >
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.username}
                  className="h-9 w-9 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-tr from-[#a77bea] to-[#7554c8] text-sm font-extrabold text-white">
                  {user.username[0].toUpperCase()}
                </div>
              )}
              <div className="text-left">
                <p className="text-sm font-bold text-[#392c59]">{user.username}</p>
                <p className="text-[11px] font-semibold text-[#8475a3] uppercase">
                  {user.role} · {user.location || 'PetVerse Member'}
                </p>
              </div>
            </button>
          </header>

          {banner.text && (
            <div
              className={`mb-6 flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold ${
                banner.type === 'error'
                  ? 'border-rose-200 bg-rose-50 text-rose-700'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-700'
              }`}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {banner.text}
            </div>
          )}

          {/* Overview Stats */}
          {activeTab === 'overview' && (
            <section className="mb-8">
              <h2 className="mb-4 text-lg font-extrabold text-[#392c59]">Your Pet Statistics</h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {statCards.map((card) => (
                  <motion.div
                    key={card.label}
                    whileHover={{ y: -4 }}
                    className="rounded-2xl border border-[#eee8f8] bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">{card.icon}</span>
                      <span
                        className={`h-2.5 w-10 rounded-full bg-gradient-to-r ${card.accent}`}
                      />
                    </div>
                    <p className="mt-3 text-xs font-bold tracking-wide text-[#8b7b9d] uppercase">
                      {card.label}
                    </p>
                    <p className="mt-1 text-3xl font-extrabold text-[#56338f]">{card.value}</p>
                    <p className="mt-1 text-xs text-[#8a7da3]">{card.sub}</p>
                  </motion.div>
                ))}
              </div>
            </section>
          )}

          {/* Manage Pets */}
          {(activeTab === 'overview' || activeTab === 'pets') && (
            <section className="rounded-3xl border border-[#eee8f8] bg-white p-6 shadow-sm">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-extrabold text-[#392c59]">Manage Pets 🐾</h2>
                  <p className="text-sm text-[#827992]">
                    Add pets with real photos, update health & vaccination records, or apply to adopt.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setEditingPet(null);
                    setPetFormOpen(true);
                  }}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#a879e8] to-[#7554c8] px-5 py-2.5 text-sm font-bold text-white shadow-md transition hover:brightness-105"
                >
                  <Plus className="h-4 w-4" />
                  Add New Pet
                </button>
              </div>

              <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1 sm:max-w-sm">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9a86bb]" />
                  <input
                    type="text"
                    value={petSearch}
                    onChange={(e) => setPetSearch(e.target.value)}
                    placeholder="Filter pets by name, breed, location..."
                    className="w-full rounded-full border border-[#e5d9f4] bg-[#fcfaff] py-2.5 pr-4 pl-10 text-sm outline-none focus:border-[#9565d8]"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPetFilterMode('all')}
                    className={`cursor-pointer rounded-full px-4 py-2 text-xs font-bold transition ${
                      petFilterMode === 'all'
                        ? 'bg-[#8f68d2] text-white'
                        : 'bg-[#f4edff] text-[#6d53a1]'
                    }`}
                  >
                    All Pets ({pets.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setPetFilterMode('mine')}
                    className={`cursor-pointer rounded-full px-4 py-2 text-xs font-bold transition ${
                      petFilterMode === 'mine'
                        ? 'bg-[#8f68d2] text-white'
                        : 'bg-[#f4edff] text-[#6d53a1]'
                    }`}
                  >
                    My Listings ({pets.filter((p) => p.owner === user.id).length})
                  </button>
                </div>
              </div>

              {petsLoading ? (
                <div className="flex items-center justify-center gap-2 py-12 text-sm font-bold text-[#7554bd]">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Loading pets from MongoDB...
                </div>
              ) : displayedPets.length === 0 ? (
                <div className="rounded-2xl bg-[#f9f6ff] p-10 text-center">
                  <p className="text-base font-bold text-[#4a3970]">
                    {petFilterMode === 'mine'
                      ? 'You have not added any pet listings yet.'
                      : 'No pets matched your filter.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingPet(null);
                      setPetFormOpen(true);
                    }}
                    className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#8f68d2] px-5 py-2.5 text-xs font-bold text-white"
                  >
                    <Plus className="h-4 w-4" />
                    Add Your First Pet
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {displayedPets.map((pet) => {
                    const editable = canManagePet(pet);
                    const healthScore = computeHealthReadiness(pet).score;
                    return (
                      <div
                        key={pet._id}
                        className="flex flex-col justify-between rounded-2xl border border-[#eee6fa] bg-[#fbf9ff] p-4 transition hover:-translate-y-1 hover:shadow-md"
                      >
                        <div>
                          <div className="relative">
                            <img
                              src={pet.image}
                              alt={pet.name}
                              className="h-44 w-full rounded-xl object-cover"
                            />
                            <span className="absolute top-2.5 left-2.5 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-bold text-[#5b389d]">
                              {editable ? 'Editable' : pet.ownerUsername || 'Shelter'}
                            </span>
                            <span className="absolute right-2.5 bottom-2.5 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                              Passport {healthScore}%
                            </span>
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-2">
                            <h3 className="text-lg font-extrabold text-[#56338f]">{pet.name}</h3>
                            <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-bold text-emerald-700">
                              {pet.status}
                            </span>
                          </div>
                          <p className="mt-1 text-xs font-semibold text-[#8475a3]">
                            {pet.breed} · {pet.age} {pet.age === 1 ? 'year' : 'years'} ·{' '}
                            {pet.vaccinations?.length || 0} vaccines
                          </p>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                          {editable ? (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingPet(pet);
                                  setPetFormOpen(true);
                                }}
                                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl bg-[#efe7ff] py-2 text-xs font-bold text-[#6c4aa9] hover:bg-[#e3d5fc]"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => setHealthPet(pet)}
                                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl bg-emerald-50 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                              >
                                <Syringe className="h-3.5 w-3.5" />
                                Health
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingPet(pet)}
                                aria-label={`Delete ${pet.name}`}
                                className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => setDetailsPet(pet)}
                                className="flex-1 cursor-pointer rounded-xl bg-[#efe7ff] py-2 text-xs font-bold text-[#6c4aa9] hover:bg-[#e3d5fc]"
                              >
                                Health & Info
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleFav(pet._id)}
                                className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl py-2 text-xs font-bold ${
                                  favoriteSet.has(pet._id)
                                    ? 'bg-rose-100 text-rose-600'
                                    : 'bg-white text-[#6c4aa9]'
                                }`}
                              >
                                <Heart
                                  className={`h-3.5 w-3.5 ${
                                    favoriteSet.has(pet._id) ? 'fill-rose-500' : ''
                                  }`}
                                />
                                {favoriteSet.has(pet._id) ? 'Saved' : 'Save'}
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* Adoptions Tab */}
          {activeTab === 'adoptions' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#eee8f8] bg-white px-5 py-3.5 shadow-2xs">
                <span className="text-xs font-extrabold tracking-wide text-[#56338f] uppercase">
                  Filter Applications
                </span>
                <div className="flex flex-wrap gap-2">
                  {['All', 'Pending', 'Under Review', 'Meet & Greet', 'Approved', 'Rejected', 'Withdrawn'].map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setAdoptionFilter(st)}
                        className={`cursor-pointer rounded-full px-3 py-1 text-xs font-bold transition ${
                          adoptionFilter === st
                            ? 'bg-[#7554c8] text-white'
                            : 'bg-[#f4edff] text-[#6d53a1] hover:bg-[#e8dbfd]'
                        }`}
                      >
                        {st}
                      </button>
                    )
                  )}
                </div>
              </div>

              <section className="rounded-3xl border border-[#eee8f8] bg-white p-6 shadow-sm">
                <h2 className="text-xl font-extrabold text-[#392c59]">
                  My Adoption Applications ❤️
                </h2>
                <p className="mt-1 text-sm text-[#827992]">
                  Track every milestone live from submission through Meet & Greet and Approval.
                </p>

                {adoptionsLoading ? (
                  <div className="flex items-center gap-2 py-8 text-sm font-bold text-[#7554bd]">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading applications...
                  </div>
                ) : myApplications.filter(
                    (a) => adoptionFilter === 'All' || a.status === adoptionFilter
                  ).length === 0 ? (
                  <div className="mt-5 rounded-2xl bg-[#f9f6ff] p-8 text-center">
                    <p className="text-sm font-bold text-[#4a3970]">
                      {myApplications.length === 0
                        ? 'You have not submitted any adoption applications yet.'
                        : `No applications in "${adoptionFilter}" status.`}
                    </p>
                    <Link
                      to="/"
                      className="mt-3 inline-block rounded-full bg-[#8f68d2] px-5 py-2 text-xs font-bold text-white"
                    >
                      Explore Pets
                    </Link>
                  </div>
                ) : (
                  <div className="mt-5 space-y-4">
                    {myApplications
                      .filter((a) => adoptionFilter === 'All' || a.status === adoptionFilter)
                      .map((app) => (
                        <AdoptionTrackerCard
                          key={app._id}
                          application={app}
                          mode="applicant"
                          onWithdraw={handleWithdrawApp}
                          onOpenCertificate={setCertificateApp}
                        />
                      ))}
                  </div>
                )}
              </section>

              <section className="rounded-3xl border border-[#eee8f8] bg-white p-6 shadow-sm">
                <h2 className="text-xl font-extrabold text-[#392c59]">
                  Incoming Adoption Requests ({incomingApplications.length})
                </h2>
                <p className="mt-1 text-sm text-[#827992]">
                  Review applications submitted for your pet listings
                  {user.role === 'admin' ? ' (plus all shelter applications as admin).' : '.'}
                </p>

                {incomingApplications.filter(
                  (a) => adoptionFilter === 'All' || a.status === adoptionFilter
                ).length === 0 ? (
                  <p className="mt-4 rounded-2xl bg-[#f9f6ff] p-6 text-sm text-[#766b8d]">
                    No matching incoming adoption requests right now.
                  </p>
                ) : (
                  <div className="mt-5 space-y-4">
                    {incomingApplications
                      .filter((a) => adoptionFilter === 'All' || a.status === adoptionFilter)
                      .map((app) => (
                        <AdoptionTrackerCard
                          key={app._id}
                          application={app}
                          mode="reviewer"
                          onStatusChange={handleUpdateAppStatus}
                          onOpenCertificate={setCertificateApp}
                        />
                      ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* Favourites Tab */}
          {activeTab === 'favorites' && (
            <section className="rounded-3xl border border-[#eee8f8] bg-white p-6 shadow-sm">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-extrabold text-[#392c59]">Your Favourites ⭐</h2>
                  <p className="text-sm text-[#827992]">
                    Saved persistently in MongoDB across all devices and sessions.
                  </p>
                </div>
                <Link
                  to="/"
                  className="rounded-full bg-[#f4edff] px-4 py-2 text-xs font-bold text-[#6e4aa8] hover:bg-[#e8dbfd]"
                >
                  Browse More Pets
                </Link>
              </div>

              {favsLoading ? (
                <div className="flex items-center justify-center gap-2 py-12 text-sm font-bold text-[#7554bd]">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Loading your favourites...
                </div>
              ) : favoritePets.length === 0 ? (
                <div className="rounded-2xl bg-[#f9f6ff] p-10 text-center">
                  <p className="text-base font-bold text-[#4a3970]">No favourite pets yet 💜</p>
                  <p className="mt-1 text-sm text-[#7e7494]">
                    Double-tap or click the heart on any pet card on the homepage to save it here.
                  </p>
                  <Link
                    to="/"
                    className="mt-4 inline-block rounded-full bg-[#8f68d2] px-5 py-2.5 text-xs font-bold text-white"
                  >
                    Explore Pets
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {favoritePets.map((pet) => (
                    <InstagramPetCard
                      key={pet._id}
                      pet={pet}
                      isLiked
                      isSaved
                      onToggleLike={handleToggleFav}
                      onToggleSave={handleToggleFav}
                      onOpenDetails={setDetailsPet}
                      onAdoptClick={(p) => setAdoptPet(p)}
                    />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
              <section className="rounded-3xl border border-[#eee8f8] bg-white p-6 shadow-sm xl:col-span-2">
                <h2 className="text-xl font-extrabold text-[#392c59]">Edit My Profile 👤</h2>
                <p className="mt-1 text-sm text-[#827992]">
                  Update your public PetVerse info and avatar in MongoDB.
                </p>

                <form onSubmit={handleProfileSave} className="mt-6 space-y-4">
                  <div className="flex flex-col gap-4 rounded-2xl border border-[#efe7fc] bg-[#faf7ff] p-4 sm:flex-row sm:items-center">
                    {profileForm.avatar ? (
                      <img
                        src={profileForm.avatar}
                        alt={profileForm.username}
                        className="h-20 w-20 rounded-full border-4 border-white object-cover shadow-md"
                      />
                    ) : (
                      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-tr from-[#a77bea] to-[#7554c8] text-2xl font-extrabold text-white shadow-md">
                        {user.username[0].toUpperCase()}
                      </div>
                    )}
                    <div className="flex-1 space-y-2">
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#efe7ff] px-4 py-2 text-xs font-bold text-[#6c4aa9] hover:bg-[#e3d5fc]">
                        {avatarUploading ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Upload className="h-4 w-4" />
                        )}
                        {avatarUploading ? 'Uploading Avatar...' : 'Upload Avatar Photo'}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleAvatarUpload}
                          className="hidden"
                        />
                      </label>
                      <input
                        type="text"
                        value={profileForm.avatar}
                        onChange={(e) =>
                          setProfileForm((prev) => ({ ...prev, avatar: e.target.value }))
                        }
                        placeholder="Or paste avatar URL (https://...)"
                        className="w-full rounded-xl border border-[#e5d9f4] bg-white px-3.5 py-2 text-xs outline-none focus:border-[#9565d8]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#6d5d8c] uppercase">
                        Username
                      </label>
                      <input
                        type="text"
                        required
                        minLength={3}
                        value={profileForm.username}
                        onChange={(e) =>
                          setProfileForm((prev) => ({ ...prev, username: e.target.value }))
                        }
                        className="w-full rounded-xl border border-[#e5d9f4] bg-[#fcfaff] px-4 py-2.5 text-sm outline-none focus:border-[#9565d8]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#6d5d8c] uppercase">
                        Email (verified)
                      </label>
                      <input
                        type="email"
                        disabled
                        value={user.email}
                        className="w-full rounded-xl border border-[#eee5fa] bg-[#f4f0fa] px-4 py-2.5 text-sm text-[#7f7497]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#6d5d8c] uppercase">
                        Phone
                      </label>
                      <input
                        type="text"
                        value={profileForm.phone}
                        onChange={(e) =>
                          setProfileForm((prev) => ({ ...prev, phone: e.target.value }))
                        }
                        placeholder="+91 ..."
                        className="w-full rounded-xl border border-[#e5d9f4] bg-[#fcfaff] px-4 py-2.5 text-sm outline-none focus:border-[#9565d8]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#6d5d8c] uppercase">
                        Location
                      </label>
                      <input
                        type="text"
                        value={profileForm.location}
                        onChange={(e) =>
                          setProfileForm((prev) => ({ ...prev, location: e.target.value }))
                        }
                        placeholder="T. Dasarahalli, Bengaluru"
                        className="w-full rounded-xl border border-[#e5d9f4] bg-[#fcfaff] px-4 py-2.5 text-sm outline-none focus:border-[#9565d8]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#6d5d8c] uppercase">
                      Bio
                    </label>
                    <textarea
                      rows={3}
                      maxLength={300}
                      value={profileForm.bio}
                      onChange={(e) =>
                        setProfileForm((prev) => ({ ...prev, bio: e.target.value }))
                      }
                      placeholder="Tell adopters or shelters about yourself and your love for pets..."
                      className="w-full rounded-xl border border-[#e5d9f4] bg-[#fcfaff] p-3.5 text-sm outline-none focus:border-[#9565d8]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={profileSaving || avatarUploading}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#a77bea] to-[#7554c8] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:brightness-105 disabled:opacity-60"
                  >
                    {profileSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                    Save Profile
                  </button>
                </form>
              </section>

              <section className="rounded-3xl border border-[#eee8f8] bg-white p-6 shadow-sm">
                <div className="flex items-center gap-2">
                  <Lock className="h-5 w-5 text-[#7554bd]" />
                  <h2 className="text-lg font-extrabold text-[#392c59]">Security</h2>
                </div>
                <p className="mt-1 text-xs text-[#827992]">
                  Change your password (verified and re-hashed with bcrypt).
                </p>

                <form onSubmit={handlePasswordChange} className="mt-5 space-y-3.5">
                  <input
                    type="password"
                    required
                    value={pwForm.currentPassword}
                    onChange={(e) =>
                      setPwForm((prev) => ({ ...prev, currentPassword: e.target.value }))
                    }
                    placeholder="Current Password"
                    className="w-full rounded-xl border border-[#e5d9f4] bg-[#fcfaff] px-4 py-2.5 text-sm outline-none focus:border-[#9565d8]"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={pwForm.newPassword}
                    onChange={(e) =>
                      setPwForm((prev) => ({ ...prev, newPassword: e.target.value }))
                    }
                    placeholder="New Password (min 6 chars)"
                    className="w-full rounded-xl border border-[#e5d9f4] bg-[#fcfaff] px-4 py-2.5 text-sm outline-none focus:border-[#9565d8]"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={pwForm.confirmNewPassword}
                    onChange={(e) =>
                      setPwForm((prev) => ({ ...prev, confirmNewPassword: e.target.value }))
                    }
                    placeholder="Confirm New Password"
                    className="w-full rounded-xl border border-[#e5d9f4] bg-[#fcfaff] px-4 py-2.5 text-sm outline-none focus:border-[#9565d8]"
                  />
                  <button
                    type="submit"
                    disabled={pwSaving}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#56338f] py-3 text-sm font-bold text-white transition hover:bg-[#6942a8] disabled:opacity-60"
                  >
                    {pwSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                    Update Password
                  </button>
                </form>
              </section>
            </div>
          )}

          {/* Admin Panel Tab */}
          {activeTab === 'admin' && user.role === 'admin' && (
            <AdminAnalyticsPanel
              currentUser={user}
              overview={adminOverview}
              analytics={adminAnalytics}
              users={adminUsers}
              pets={pets}
              applications={incomingApplications}
              moderationReports={adminReports}
              moderationPosts={adminPosts}
              loading={adminLoading}
              onRefresh={loadAdminData}
              onToggleUserRole={handleToggleUserRole}
              onUpdatePetStatus={handleAdminPetStatus}
              onToggleReportStatus={handleAdminToggleReport}
              onDeleteReport={handleAdminDeleteReport}
              onDeletePost={handleAdminDeletePost}
              onOpenAdoptionsTab={() => setActiveTab('adoptions')}
            />
          )}
        </main>

        {/* Modals */}
        <PetFormModal
          isOpen={petFormOpen}
          initialPet={editingPet}
          onClose={() => {
            setPetFormOpen(false);
            setEditingPet(null);
          }}
          onSaved={(savedPet, isEdit) => {
            if (isEdit) {
              setPets((prev) => prev.map((p) => (p._id === savedPet._id ? savedPet : p)));
              setFavoritePets((prev) =>
                prev.map((p) => (p._id === savedPet._id ? savedPet : p))
              );
              showBanner('success', `${savedPet.name} updated in MongoDB!`);
            } else {
              setPets((prev) => [savedPet, ...prev]);
              showBanner('success', `${savedPet.name} published to MongoDB!`);
            }
          }}
        />

        <PetHealthModal
          pet={healthPet}
          onClose={() => setHealthPet(null)}
          onPetUpdated={(updatedPet) => {
            setHealthPet(updatedPet);
            setPets((prev) => prev.map((p) => (p._id === updatedPet._id ? updatedPet : p)));
            showBanner('success', `Health & vaccination records saved for ${updatedPet.name}!`);
          }}
        />

        <AnimatePresence>
          {deletingPet && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeletingPet(null)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-[#23193c]/60 p-4 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.94, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.94, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl"
              >
                <h3 className="text-xl font-extrabold text-[#392c59]">
                  Delete {deletingPet.name}?
                </h3>
                <p className="mt-2 text-sm text-[#766b8d]">
                  This will permanently remove {deletingPet.name}'s listing from MongoDB.
                </p>
                <div className="mt-6 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setDeletingPet(null)}
                    className="flex-1 cursor-pointer rounded-full border border-[#e3d4fa] py-2.5 text-sm font-bold text-[#674e98]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmDelete}
                    className="flex-1 cursor-pointer rounded-full bg-rose-600 py-2.5 text-sm font-bold text-white hover:bg-rose-700"
                  >
                    Delete
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <PetDetailsModal
          pet={detailsPet}
          isFavorited={Boolean(detailsPet && favoriteSet.has(detailsPet._id))}
          onToggleFavorite={handleToggleFav}
          onClose={() => setDetailsPet(null)}
          onAdopt={(pet) => {
            setDetailsPet(null);
            setAdoptPet(pet);
          }}
        />

        <AdoptModal
          pet={adoptPet}
          onClose={() => setAdoptPet(null)}
          onSubmitted={() => {
            loadAdoptions();
            showBanner('success', 'Adoption application submitted!');
          }}
        />

        <AdoptionCertificateModal
          application={certificateApp}
          onClose={() => setCertificateApp(null)}
        />
      </div>
    </PageTransition>
  );
}
