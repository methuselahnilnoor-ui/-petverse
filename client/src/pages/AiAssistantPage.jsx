import { motion } from 'framer-motion';
import {
  Bot,
  CheckCircle2,
  GitCompare,
  Loader2,
  MessageSquareHeart,
  Send,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { AdoptModal } from '../components/AdoptModal';
import { PageTransition } from '../components/PageTransition';
import { PetDetailsModal } from '../components/PetDetailsModal';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

const QUICK_PROMPTS = [
  'What is the vaccination schedule in Bengaluru?',
  'How do I settle a newly adopted pet in an apartment?',
  'What should I feed my pet during the first week?',
  'How to introduce a new pet to existing pets?',
];

export function AiAssistantPage() {
  const { user, openLogin, toggleFavorite } = useAuth();
  const [activeTab, setActiveTab] = useState('matcher'); // 'matcher' | 'chat'
  const [availablePets, setAvailablePets] = useState([]);

  // AI Pet Matcher state
  const [quiz, setQuiz] = useState({
    preferredCategory: 'Any',
    housingType: 'Apartment',
    activityLevel: 'Moderate',
    experienceLevel: 'First-Time',
    otherPetsAtHome: 'None',
    preferredSize: 'Any',
    preferredAge: 'Any',
    dailyAloneHours: '2-5 hrs',
    kidsAtHome: false,
  });
  const [matching, setMatching] = useState(false);
  const [matchResult, setMatchResult] = useState(null);
  const [compareMode, setCompareMode] = useState(false);
  const [detailsPet, setDetailsPet] = useState(null);
  const [adoptPet, setAdoptPet] = useState(null);

  // Pet-Care Chat state
  const [aiStatus, setAiStatus] = useState({ geminiConfigured: false, model: '' });
  const [selectedPetId, setSelectedPetId] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hi! I am the PetVerse Pet-Care Assistant. Pick a specific pet above or ask me about nutrition, Bengaluru vaccination schedules, or settling a newly adopted friend at home.',
    },
  ]);

  useEffect(() => {
    apiRequest('/ai/status')
      .then((data) => setAiStatus(data))
      .catch(() => {});
    apiRequest('/pets?status=Available')
      .then((data) => setAvailablePets(data.pets || []))
      .catch(() => {});
  }, []);

  const handleRunMatcher = async (e) => {
    e.preventDefault();
    setMatching(true);
    try {
      const data = await apiRequest('/ai/match', {
        method: 'POST',
        body: quiz,
      });
      setMatchResult(data);
    } finally {
      setMatching(false);
    }
  };

  const sendCareQuestion = async (questionText) => {
    const text = questionText.trim();
    if (!text || chatLoading) return;

    setMessages((prev) => [...prev, { role: 'user', text }]);
    setChatInput('');
    setChatLoading(true);

    try {
      const data = await apiRequest('/ai/chat', {
        method: 'POST',
        body: { message: text, petId: selectedPetId || undefined },
      });
      setMessages((prev) => [...prev, { role: 'assistant', text: data.reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: err.message || 'Unable to reach the AI assistant right now.',
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleSendChat = async (e) => {
    e.preventDefault();
    await sendCareQuestion(chatInput);
  };

  const favoriteSet = new Set((user?.favorites || []).map((id) => id.toString()));

  const handleAdopt = (pet) => {
    if (!user) {
      openLogin();
      return;
    }
    setAdoptPet(pet);
  };

  return (
    <PageTransition>
      <div className="relative z-10 mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eee3ff] px-4 py-1.5 text-xs font-extrabold tracking-wider text-[#8055bd] uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            9-Factor Compatibility & Care AI
          </span>
          <h1 className="mt-3 text-3xl font-extrabold text-[#392c59] sm:text-4xl">
            AI Pet Matcher & Care Assistant ✨
          </h1>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-[#74698c] sm:text-base">
            Score real available pets in MongoDB across space, energy, family fit, and care
            readiness — then chat with our Pet-Care Assistant.
          </p>

          <div className="mt-6 inline-flex rounded-full border border-[#e4d5fb] bg-white/85 p-1.5 shadow-sm">
            <button
              type="button"
              onClick={() => setActiveTab('matcher')}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2 text-xs font-bold transition sm:text-sm ${
                activeTab === 'matcher'
                  ? 'bg-gradient-to-r from-[#a77bea] to-[#7554c8] text-white shadow-sm'
                  : 'text-[#6a5691]'
              }`}
            >
              <Wand2 className="h-4 w-4" />
              Pet Matcher Quiz
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('chat')}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2 text-xs font-bold transition sm:text-sm ${
                activeTab === 'chat'
                  ? 'bg-gradient-to-r from-[#a77bea] to-[#7554c8] text-white shadow-sm'
                  : 'text-[#6a5691]'
              }`}
            >
              <MessageSquareHeart className="h-4 w-4" />
              Pet-Care Assistant
            </button>
          </div>
        </div>

        {activeTab === 'matcher' ? (
          <div className="mt-9 grid grid-cols-1 gap-7 lg:grid-cols-12">
            <form
              onSubmit={handleRunMatcher}
              className="glass-card space-y-4 rounded-3xl p-6 lg:col-span-5"
            >
              <h2 className="text-xl font-extrabold text-[#56338f]">Your Lifestyle Profile</h2>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#6d5d8c] uppercase">
                    Companion
                  </label>
                  <select
                    value={quiz.preferredCategory}
                    onChange={(e) =>
                      setQuiz((p) => ({ ...p, preferredCategory: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#e5d9f4] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#9565d8]"
                  >
                    <option value="Any">Open to Any</option>
                    <option value="Dog">Dog</option>
                    <option value="Cat">Cat</option>
                    <option value="Rabbit">Rabbit</option>
                    <option value="Bird">Bird</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#6d5d8c] uppercase">
                    Home Type
                  </label>
                  <select
                    value={quiz.housingType}
                    onChange={(e) => setQuiz((p) => ({ ...p, housingType: e.target.value }))}
                    className="w-full rounded-xl border border-[#e5d9f4] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#9565d8]"
                  >
                    <option value="Apartment">Apartment</option>
                    <option value="Independent House">Independent House</option>
                    <option value="Farm/Villa">Farm / Villa</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#6d5d8c] uppercase">
                    Activity Level
                  </label>
                  <select
                    value={quiz.activityLevel}
                    onChange={(e) => setQuiz((p) => ({ ...p, activityLevel: e.target.value }))}
                    className="w-full rounded-xl border border-[#e5d9f4] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#9565d8]"
                  >
                    <option value="Low">Relaxed / Indoors</option>
                    <option value="Moderate">Moderate Walks</option>
                    <option value="High">High Energy</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#6d5d8c] uppercase">
                    Experience
                  </label>
                  <select
                    value={quiz.experienceLevel}
                    onChange={(e) =>
                      setQuiz((p) => ({ ...p, experienceLevel: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#e5d9f4] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#9565d8]"
                  >
                    <option value="First-Time">First-Time Parent</option>
                    <option value="Some Experience">Some Experience</option>
                    <option value="Experienced">Experienced Owner</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#6d5d8c] uppercase">
                    Size
                  </label>
                  <select
                    value={quiz.preferredSize}
                    onChange={(e) => setQuiz((p) => ({ ...p, preferredSize: e.target.value }))}
                    className="w-full rounded-xl border border-[#e5d9f4] bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-[#9565d8]"
                  >
                    <option value="Any">Any Size</option>
                    <option value="Small">Small</option>
                    <option value="Medium">Medium</option>
                    <option value="Large">Large</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#6d5d8c] uppercase">
                    Age Stage
                  </label>
                  <select
                    value={quiz.preferredAge}
                    onChange={(e) => setQuiz((p) => ({ ...p, preferredAge: e.target.value }))}
                    className="w-full rounded-xl border border-[#e5d9f4] bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-[#9565d8]"
                  >
                    <option value="Any">Any Age</option>
                    <option value="Young">Young (≤2y)</option>
                    <option value="Adult">Adult (2-5y)</option>
                    <option value="Senior">Senior (5y+)</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#6d5d8c] uppercase">
                    Alone / Day
                  </label>
                  <select
                    value={quiz.dailyAloneHours}
                    onChange={(e) =>
                      setQuiz((p) => ({ ...p, dailyAloneHours: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#e5d9f4] bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-[#9565d8]"
                  >
                    <option value="< 2 hrs">&lt; 2 hrs</option>
                    <option value="2-5 hrs">2-5 hrs</option>
                    <option value="5+ hrs">5+ hrs</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold text-[#6d5d8c] uppercase">
                  Other Pets at Home
                </label>
                <select
                  value={quiz.otherPetsAtHome}
                  onChange={(e) => setQuiz((p) => ({ ...p, otherPetsAtHome: e.target.value }))}
                  className="w-full rounded-xl border border-[#e5d9f4] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#9565d8]"
                >
                  <option value="None">No Other Pets</option>
                  <option value="Dogs">Other Dog(s)</option>
                  <option value="Cats">Other Cat(s)</option>
                  <option value="Small Pets">Small Pets</option>
                </select>
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#e5d9f4] bg-white px-4 py-3 text-sm font-semibold text-[#4e3d72]">
                <input
                  type="checkbox"
                  checked={quiz.kidsAtHome}
                  onChange={(e) => setQuiz((p) => ({ ...p, kidsAtHome: e.target.checked }))}
                  className="h-4 w-4 accent-[#7554c8]"
                />
                Children in the household
              </label>

              <button
                type="submit"
                disabled={matching}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#a77bea] to-[#7554c8] py-3.5 text-sm font-bold text-white shadow-lg"
              >
                {matching ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                Find My Best Matches
              </button>
            </form>

            <div className="space-y-4 lg:col-span-7">
              {!matchResult ? (
                <div className="glass-card flex h-full flex-col items-center justify-center rounded-3xl p-10 text-center">
                  <Wand2 className="h-12 w-12 text-[#8f68d2]" />
                  <h3 className="mt-4 text-xl font-extrabold text-[#392c59]">
                    Ready to meet your ideal companion?
                  </h3>
                  <p className="mt-2 max-w-md text-sm text-[#766b8d]">
                    Complete your 9-point lifestyle profile to calculate compatibility across Space,
                    Energy, Family Fit, and Care Readiness for real pets in MongoDB.
                  </p>
                </div>
              ) : (
                <>
                  <div className="glass-card rounded-3xl p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-extrabold tracking-wider text-[#7554bd] uppercase">
                        {matchResult.mode === 'gemini-ai'
                          ? 'Gemini AI Recommendation'
                          : 'Multi-Factor Compatibility Summary'}
                      </span>
                      <div className="flex items-center gap-2">
                        {matchResult.matches.length >= 2 && (
                          <button
                            type="button"
                            onClick={() => setCompareMode((p) => !p)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#efe7ff] px-3 py-1 text-[11px] font-bold text-[#6c4aa9]"
                          >
                            <GitCompare className="h-3.5 w-3.5" />
                            {compareMode ? 'Card View' : 'Compare Top 3'}
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#463669]">
                      {matchResult.summary}
                    </p>
                  </div>

                  {compareMode && matchResult.matches.length >= 2 ? (
                    <div className="glass-card overflow-x-auto rounded-3xl p-5">
                      <h3 className="mb-3 text-sm font-extrabold text-[#56338f]">
                        Side-by-Side Match Comparison
                      </h3>
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#efe7fc] text-[#8475a3] uppercase">
                            <th className="py-2 pr-3">Trait</th>
                            {matchResult.matches.slice(0, 3).map((m) => (
                              <th key={m.pet._id} className="py-2 pr-3 font-extrabold text-[#392c59]">
                                {m.pet.name} ({m.score}%)
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#f5efff]">
                          <tr>
                            <td className="py-2.5 pr-3 font-bold text-[#6d5c8c]">Breed / Age</td>
                            {matchResult.matches.slice(0, 3).map((m) => (
                              <td key={m.pet._id} className="py-2.5 pr-3">
                                {m.pet.breed} · {m.pet.age}y
                              </td>
                            ))}
                          </tr>
                          <tr>
                            <td className="py-2.5 pr-3 font-bold text-[#6d5c8c]">Space Fit</td>
                            {matchResult.matches.slice(0, 3).map((m) => (
                              <td key={m.pet._id} className="py-2.5 pr-3 font-bold text-[#7554bd]">
                                {m.breakdown?.spaceFit ?? m.score}%
                              </td>
                            ))}
                          </tr>
                          <tr>
                            <td className="py-2.5 pr-3 font-bold text-[#6d5c8c]">Energy Match</td>
                            {matchResult.matches.slice(0, 3).map((m) => (
                              <td key={m.pet._id} className="py-2.5 pr-3 font-bold text-[#7554bd]">
                                {m.breakdown?.energyMatch ?? m.score}%
                              </td>
                            ))}
                          </tr>
                          <tr>
                            <td className="py-2.5 pr-3 font-bold text-[#6d5c8c]">Family Fit</td>
                            {matchResult.matches.slice(0, 3).map((m) => (
                              <td key={m.pet._id} className="py-2.5 pr-3 font-bold text-[#7554bd]">
                                {m.breakdown?.familySocial ?? m.score}%
                              </td>
                            ))}
                          </tr>
                          <tr>
                            <td className="py-2.5 pr-3 font-bold text-[#6d5c8c]">Action</td>
                            {matchResult.matches.slice(0, 3).map((m) => (
                              <td key={m.pet._id} className="py-2.5 pr-3">
                                <button
                                  type="button"
                                  onClick={() => handleAdopt(m.pet)}
                                  className="cursor-pointer rounded-full bg-[#7554c8] px-3 py-1 font-bold text-white"
                                >
                                  Adopt
                                </button>
                              </td>
                            ))}
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    matchResult.matches.map(({ pet, score, breakdown, reasons, considerations }, idx) => (
                      <motion.div
                        key={pet._id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`glass-card rounded-3xl p-5 ${
                          idx === 0 ? 'ring-2 ring-[#a77bea]' : ''
                        }`}
                      >
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                          <img
                            src={pet.image}
                            alt={pet.name}
                            className="h-36 w-full rounded-2xl object-cover sm:w-36"
                          />
                          <div className="flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                {idx === 0 && (
                                  <span className="mb-1 inline-block rounded-full bg-[#efe7ff] px-2.5 py-0.5 text-[10px] font-extrabold text-[#6c4aa9] uppercase">
                                    ★ Top Soulmate Match
                                  </span>
                                )}
                                <h3 className="text-lg font-extrabold text-[#392c59]">
                                  {pet.name}{' '}
                                  <span className="text-sm font-semibold text-[#8475a3]">
                                    · {pet.breed} ({pet.size}, {pet.age}y)
                                  </span>
                                </h3>
                              </div>
                              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-700">
                                {score}% Match
                              </span>
                            </div>

                            {breakdown && (
                              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                                {[
                                  { label: 'Space Fit', val: breakdown.spaceFit },
                                  { label: 'Energy', val: breakdown.energyMatch },
                                  { label: 'Family', val: breakdown.familySocial },
                                  { label: 'Care Ready', val: breakdown.careReadiness },
                                ].map((b) => (
                                  <div key={b.label} className="rounded-xl bg-white/80 p-2 text-[11px]">
                                    <div className="flex justify-between font-bold text-[#56338f]">
                                      <span>{b.label}</span>
                                      <span>{b.val}%</span>
                                    </div>
                                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#efe7fc]">
                                      <div
                                        className="h-full rounded-full bg-[#8f68d2]"
                                        style={{ width: `${b.val}%` }}
                                      />
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}

                            <ul className="mt-3 space-y-1 text-xs text-[#5d4e7f]">
                              {reasons.map((r) => (
                                <li key={r} className="flex items-center gap-1.5">
                                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#8f68d2]" />
                                  {r}
                                </li>
                              ))}
                              {(considerations || []).map((c) => (
                                <li key={c} className="text-[11px] font-semibold text-amber-700">
                                  • Note: {c}
                                </li>
                              ))}
                            </ul>

                            <div className="mt-3 flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => handleAdopt(pet)}
                                className="cursor-pointer rounded-full bg-gradient-to-r from-[#a77bea] to-[#7554c8] px-4 py-2 text-xs font-bold text-white"
                              >
                                Apply to Adopt
                              </button>
                              <button
                                type="button"
                                onClick={() => setDetailsPet(pet)}
                                className="cursor-pointer rounded-full bg-[#efe7ff] px-4 py-2 text-xs font-bold text-[#6c4aa9]"
                              >
                                View Profile & Health
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))
                  )}

                  {matchResult.transitionChecklist?.length > 0 && (
                    <div className="glass-card rounded-3xl p-5">
                      <h3 className="text-sm font-extrabold text-[#56338f]">
                        First 7 Days Transition Checklist for {matchResult.matches[0]?.pet?.name}
                      </h3>
                      <ul className="mt-2.5 space-y-1.5 text-xs text-[#544675]">
                        {matchResult.transitionChecklist.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="glass-card mx-auto mt-9 max-w-3xl overflow-hidden rounded-3xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#efe7fc] bg-white/80 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#efe7ff] text-[#7554bd]">
                  <Bot className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-sm font-extrabold text-[#392c59]">
                    PetVerse Care Assistant
                  </h2>
                  <p className="text-[11px] font-semibold text-[#8475a3]">
                    {aiStatus.geminiConfigured
                      ? `Connected to Gemini (${aiStatus.model})`
                      : 'Smart Pet-Care Guide Active (add GEMINI_API_KEY for live Gemini)'}
                  </p>
                </div>
              </div>

              <select
                value={selectedPetId}
                onChange={(e) => setSelectedPetId(e.target.value)}
                aria-label="Select pet context"
                className="rounded-full border border-[#e5d9f4] bg-[#faf7ff] px-3.5 py-1.5 text-xs font-bold text-[#56338f] outline-none"
              >
                <option value="">General Pet Advice</option>
                {availablePets.map((p) => (
                  <option key={p._id} value={p._id}>
                    Context: {p.name} ({p.breed})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap gap-2 border-b border-[#f2ebfc] bg-[#faf7ff] px-6 py-3">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendCareQuestion(q)}
                  className="cursor-pointer rounded-full border border-[#e3d4fa] bg-white px-3 py-1 text-[11px] font-bold text-[#6c4aa9] transition hover:bg-[#efe7ff]"
                >
                  {q}
                </button>
              ))}
            </div>

            <div className="h-96 space-y-3 overflow-y-auto bg-[#faf7ff]/70 p-6">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[82%] whitespace-pre-line rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-gradient-to-r from-[#a77bea] to-[#7554c8] text-white'
                        : 'border border-[#eee5fa] bg-white text-[#3c2f5b] shadow-xs'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="flex items-center gap-2 text-xs font-bold text-[#7554bd]">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Thinking...
                </div>
              )}
            </div>

            <form
              onSubmit={handleSendChat}
              className="flex gap-2 border-t border-[#efe7fc] bg-white p-4"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask about pet food, puppy vaccinations, or adoption prep..."
                className="flex-1 rounded-full border border-[#e5d9f4] bg-[#fcfaff] px-5 py-2.5 text-sm outline-none focus:border-[#9565d8]"
              />
              <button
                type="submit"
                disabled={chatLoading}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#a77bea] to-[#7554c8] px-5 py-2.5 text-sm font-bold text-white"
              >
                <Send className="h-4 w-4" />
                Send
              </button>
            </form>
          </div>
        )}

        <PetDetailsModal
          pet={detailsPet}
          isFavorited={Boolean(detailsPet && favoriteSet.has(detailsPet._id))}
          onToggleFavorite={user ? toggleFavorite : openLogin}
          onClose={() => setDetailsPet(null)}
          onAdopt={(pet) => {
            setDetailsPet(null);
            handleAdopt(pet);
          }}
        />

        <AdoptModal
          pet={adoptPet}
          onClose={() => setAdoptPet(null)}
          onSubmitted={() => {}}
        />
      </div>
    </PageTransition>
  );
}
