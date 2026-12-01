import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Plus,
  Sparkles,
  Users,
  Wand2,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, openLogin, openRegister, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/');
  };

  const handleAddPetClick = () => {
    setMobileOpen(false);
    if (!user) {
      openLogin();
      return;
    }
    navigate('/dashboard?tab=pets&add=1');
  };

  const handleExploreClick = (e) => {
    e.preventDefault();
    setMobileOpen(false);
    navigate('/');
    setTimeout(() => {
      document.getElementById('pets')?.scrollIntoView({ behavior: 'smooth' });
    }, 120);
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors ${
      isActive ? 'text-[#7b52c9]' : 'text-[#514568] hover:text-[#9c6ee0]'
    }`;

  return (
    <header className="glass-nav sticky top-0 z-50 border-b border-white/60">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-[#7652bd]"
        >
          <span>🐾</span>
          <span>PetVerse</span>
        </Link>

        <nav className="hidden items-center gap-5 lg:flex">
          <NavLink to="/" className={navLinkClass} end>
            Home
          </NavLink>
          <a
            href="/#pets"
            onClick={handleExploreClick}
            className="text-sm font-semibold text-[#514568] transition-colors hover:text-[#9c6ee0]"
          >
            Explore
          </a>
          <NavLink to="/community" className={navLinkClass}>
            <span className="inline-flex items-center gap-1">
              <Users className="h-4 w-4" />
              Community
            </span>
          </NavLink>
          <NavLink to="/lost-found" className={navLinkClass}>
            <span className="inline-flex items-center gap-1">
              <AlertTriangle className="h-4 w-4" />
              Lost & Found
            </span>
          </NavLink>
          <NavLink to="/vet-map" className={navLinkClass}>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-4 w-4" />
              Vet Map
            </span>
          </NavLink>
          <NavLink to="/ai-assistant" className={navLinkClass}>
            <span className="inline-flex items-center gap-1">
              <Wand2 className="h-4 w-4" />
              AI Matcher
            </span>
          </NavLink>
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <button
            type="button"
            onClick={handleAddPetClick}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#dcc8fa] bg-white/85 px-3.5 py-2 text-xs font-bold text-[#6e48b8] transition hover:bg-[#f4ecff]"
          >
            <Plus className="h-4 w-4" />
            Add Pet
          </button>

          {user ? (
            <>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#a77bea] to-[#7554c8] px-4 py-2 text-xs font-bold text-white shadow-md shadow-[#7d53be]/25 transition hover:-translate-y-0.5"
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
              <Link
                to="/dashboard?tab=profile"
                className="flex items-center gap-1.5 rounded-full border border-[#e6d7fa] bg-white/80 px-3 py-1.5 text-xs font-semibold text-[#4a3970] hover:bg-[#f8f3ff]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#8f68d2]" />
                <span>{user.username}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Logout"
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#e7daf9] bg-white/80 px-3 py-2 text-xs font-semibold text-[#6e5b8d] transition hover:bg-[#f7f0ff]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={openLogin}
                className="cursor-pointer rounded-full border-2 border-[#9565d8] px-4 py-1.5 text-xs font-bold text-[#8051c7] transition hover:bg-[#9565d8] hover:text-white"
              >
                Login
              </button>
              <button
                type="button"
                onClick={openRegister}
                className="cursor-pointer rounded-full bg-gradient-to-r from-[#a77bea] to-[#7554c8] px-4 py-2 text-xs font-bold text-white shadow-md shadow-[#7d53be]/25 transition hover:-translate-y-0.5"
              >
                Register
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="rounded-xl border border-[#e6d8fa] bg-white/80 p-2 text-[#6b48ad] lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-[#efe5fd] bg-white/95 px-4 py-4 backdrop-blur-xl lg:hidden"
          >
            <div className="flex flex-col gap-3">
              <NavLink to="/" end onClick={() => setMobileOpen(false)} className={navLinkClass}>
                Home
              </NavLink>
              <a
                href="/#pets"
                onClick={handleExploreClick}
                className="text-sm font-semibold text-[#514568]"
              >
                Explore Pets
              </a>
              <NavLink
                to="/community"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                Community Feed
              </NavLink>
              <NavLink
                to="/lost-found"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                Lost & Found Pets
              </NavLink>
              <NavLink
                to="/vet-map"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                T. Dasarahalli Vet Map
              </NavLink>
              <NavLink
                to="/ai-assistant"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                AI Pet Matcher & Care
              </NavLink>

              <div className="mt-2 flex flex-wrap gap-2 border-t border-[#f0e8fc] pt-3">
                <button
                  type="button"
                  onClick={handleAddPetClick}
                  className="inline-flex items-center gap-1 rounded-full border border-[#dcc8fa] bg-white px-4 py-2 text-sm font-bold text-[#6e48b8]"
                >
                  <Plus className="h-4 w-4" />
                  Add Pet
                </button>

                {user ? (
                  <>
                    <Link
                      to="/dashboard"
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#a77bea] to-[#7554c8] px-4 py-2 text-sm font-bold text-white"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      Dashboard ({user.username})
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#e2d3f8] px-4 py-2 text-sm font-semibold text-[#684c96]"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        openLogin();
                      }}
                      className="rounded-full border-2 border-[#9565d8] px-5 py-2 text-sm font-bold text-[#8051c7]"
                    >
                      Login
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        openRegister();
                      }}
                      className="rounded-full bg-gradient-to-r from-[#a77bea] to-[#7554c8] px-5 py-2 text-sm font-bold text-white"
                    >
                      Register
                    </button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
