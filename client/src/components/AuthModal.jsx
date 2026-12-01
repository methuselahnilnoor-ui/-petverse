import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, Lock, Mail, User, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

export function AuthModal() {
  const { authModal, openLogin, openRegister, closeAuthModal, login, register } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setError('');
    setPassword('');
    setConfirmPassword('');
  }, [authModal]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && authModal) {
        closeAuthModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [authModal, closeAuthModal]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (authModal === 'login') {
        await login(identifier, password);
      } else {
        if (password !== confirmPassword) {
          setError('Passwords do not match.');
          setSubmitting(false);
          return;
        }
        await register(username, email, password, confirmPassword);
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {authModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeAuthModal}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#23193c]/60 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-3xl border border-white/80 bg-white/95 p-8 shadow-2xl"
          >
            <button
              type="button"
              onClick={closeAuthModal}
              aria-label="Close authentication modal"
              className="absolute top-4 right-4 rounded-full p-1.5 text-[#8b7a9d] transition hover:bg-[#f4ecff] hover:text-[#7554bd]"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="text-center">
              <span className="inline-block rounded-full bg-[#f1e7ff] px-3.5 py-1 text-xs font-bold tracking-wider text-[#7e54c7] uppercase">
                {authModal === 'login' ? 'Welcome Back 💜' : 'Join PetVerse 🐾'}
              </span>
              <h2 className="mt-3 text-2xl font-extrabold text-[#392c59]">
                {authModal === 'login' ? 'Sign in to your account' : 'Create your PetVerse account'}
              </h2>
              <p className="mt-1 text-sm text-[#7a708d]">
                {authModal === 'login'
                  ? 'Access your dashboard, community posts, and saved pets.'
                  : 'Protected with bcrypt hashing and secure JWT sessions.'}
              </p>
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
              {authModal === 'register' ? (
                <>
                  <div className="relative">
                    <User className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[#9a86bb]" />
                    <input
                      type="text"
                      required
                      minLength={3}
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Choose Username"
                      className="w-full rounded-xl border border-[#e5d9f4] bg-[#fcfaff] py-3 pr-4 pl-10 text-sm outline-none transition focus:border-[#9565d8] focus:ring-2 focus:ring-[#9565d8]/20"
                    />
                  </div>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[#9a86bb]" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email Address"
                      className="w-full rounded-xl border border-[#e5d9f4] bg-[#fcfaff] py-3 pr-4 pl-10 text-sm outline-none transition focus:border-[#9565d8] focus:ring-2 focus:ring-[#9565d8]/20"
                    />
                  </div>
                </>
              ) : (
                <div className="relative">
                  <User className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[#9a86bb]" />
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Username or Email"
                    className="w-full rounded-xl border border-[#e5d9f4] bg-[#fcfaff] py-3 pr-4 pl-10 text-sm outline-none transition focus:border-[#9565d8] focus:ring-2 focus:ring-[#9565d8]/20"
                  />
                </div>
              )}

              <div className="relative">
                <Lock className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[#9a86bb]" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={authModal === 'login' ? 'Password' : 'Create Password (min 6 chars)'}
                  className="w-full rounded-xl border border-[#e5d9f4] bg-[#fcfaff] py-3 pr-4 pl-10 text-sm outline-none transition focus:border-[#9565d8] focus:ring-2 focus:ring-[#9565d8]/20"
                />
              </div>

              {authModal === 'register' && (
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[#9a86bb]" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm Password"
                    className="w-full rounded-xl border border-[#e5d9f4] bg-[#fcfaff] py-3 pr-4 pl-10 text-sm outline-none transition focus:border-[#9565d8] focus:ring-2 focus:ring-[#9565d8]/20"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#a879e8] to-[#7653c7] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#8051c7]/25 transition hover:-translate-y-0.5 disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {authModal === 'login' ? 'Login to PetVerse' : 'Create Account'}
              </button>
            </form>

            <p className="mt-5 text-center text-sm text-[#777087]">
              {authModal === 'login' ? (
                <>
                  New here?{' '}
                  <button
                    type="button"
                    onClick={openRegister}
                    className="cursor-pointer font-bold text-[#8051c7] hover:underline"
                  >
                    Create Account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={openLogin}
                    className="cursor-pointer font-bold text-[#8051c7] hover:underline"
                  >
                    Sign In
                  </button>
                </>
              )}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
