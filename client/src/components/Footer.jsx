import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="relative z-10 bg-[#35264f] px-6 py-10 text-center text-white">
      <div className="mx-auto max-w-5xl space-y-3">
        <h2 className="text-2xl font-extrabold text-[#d7baff]">🐾 PetVerse</h2>
        <p className="text-sm text-[#e3d7f7]">Made with 💜 for every furry friend.</p>
        <div className="flex flex-wrap justify-center gap-5 pt-1 text-xs font-semibold text-[#cbb7ee]">
          <Link to="/" className="hover:text-white">
            Home
          </Link>
          <Link to="/community" className="hover:text-white">
            Community Feed
          </Link>
          <Link to="/lost-found" className="hover:text-white">
            Lost & Found
          </Link>
          <Link to="/vet-map" className="hover:text-white">
            T. Dasarahalli Vet Map
          </Link>
          <Link to="/ai-assistant" className="hover:text-white">
            AI Matcher & Care
          </Link>
          <Link to="/dashboard" className="hover:text-white">
            Dashboard
          </Link>
        </div>
        <p className="pt-2 text-xs text-[#a998ca]">© 2026 PetVerse — Anti-Gravity Pet World</p>
      </div>
    </footer>
  );
}
