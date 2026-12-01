import { ArrowLeft, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageTransition } from '../components/PageTransition';

export function NotFoundPage() {
  return (
    <PageTransition>
      <div className="relative z-10 mx-auto max-w-lg px-5 py-24 text-center">
        <div className="glass-card rounded-3xl p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#efe7ff] text-[#7554c8]">
            <Compass className="h-8 w-8" />
          </div>
          <p className="mt-4 text-xs font-extrabold tracking-widest text-[#8f68d2] uppercase">
            404 · Page Not Found
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-[#392c59]">
            Even our bloodhound couldn&apos;t sniff that route!
          </h1>
          <p className="mt-2 text-sm text-[#74698c]">
            Head back to PetVerse Home to browse adoptable companions, Lost & Found alerts, or our
            Vet Map.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#a77bea] to-[#7554c8] px-6 py-3 text-sm font-bold text-white shadow-md"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
        </div>
      </div>
    </PageTransition>
  );
}
