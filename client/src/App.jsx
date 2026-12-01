import { AnimatePresence } from 'framer-motion';
import { Route, Routes, useLocation } from 'react-router-dom';
import { AuthModal } from './components/AuthModal';
import { CloudBackground } from './components/CloudBackground';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { AuthProvider } from './context/AuthContext';
import { AiAssistantPage } from './pages/AiAssistantPage';
import { CommunityPage } from './pages/CommunityPage';
import { DashboardPage } from './pages/DashboardPage';
import { HomePage } from './pages/HomePage';
import { LostFoundPage } from './pages/LostFoundPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { VetMapPage } from './pages/VetMapPage';

function AppShell() {
  const location = useLocation();
  const isDashboard = location.pathname.startsWith('/dashboard');

  return (
    <div className="flex min-h-screen flex-col">
      {!isDashboard && <CloudBackground />}
      {!isDashboard && <Navbar />}

      <div className="flex-1">
        <ErrorBoundary>
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<HomePage />} />
              <Route path="/community" element={<CommunityPage />} />
              <Route path="/lost-found" element={<LostFoundPage />} />
              <Route path="/vet-map" element={<VetMapPage />} />
              <Route path="/ai-assistant" element={<AiAssistantPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </AnimatePresence>
        </ErrorBoundary>
      </div>

      {!isDashboard && <Footer />}
      <AuthModal />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
