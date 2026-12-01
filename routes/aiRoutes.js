import express from 'express';
import mongoose from 'mongoose';
import { Pet } from '../models/Pet.js';

const router = express.Router();

const GEMINI_MODEL = 'gemini-2.5-flash';

function clamp(val, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(val)));
}

function scorePetForLifestyle(pet, answers) {
  const {
    preferredCategory = 'Any',
    housingType = 'Apartment',
    activityLevel = 'Moderate',
    kidsAtHome = false,
    firstTimeOwner = true,
    experienceLevel,
    otherPetsAtHome = 'None',
    preferredSize = 'Any',
    preferredAge = 'Any',
    dailyAloneHours = '2-5 hrs',
  } = answers;

  const isFirstTime =
    experienceLevel ? experienceLevel === 'First-Time' : Boolean(firstTimeOwner);

  let spaceFit = 70;
  let energyMatch = 70;
  let familySocial = 72;
  let careReadiness = 75;
  const reasons = [];
  const considerations = [];

  // Category preference
  let categoryBonus = 0;
  if (preferredCategory !== 'Any') {
    if (pet.category === preferredCategory) {
      categoryBonus = 18;
      reasons.push(`Exact match for your preferred ${pet.category} companion`);
    } else {
      categoryBonus = -18;
    }
  } else {
    categoryBonus = 8;
  }

  // Space & Housing fit
  if (housingType === 'Apartment') {
    if (pet.size === 'Small' || pet.category === 'Cat' || pet.category === 'Rabbit') {
      spaceFit = 95;
      reasons.push(`${pet.size} ${pet.category.toLowerCase()} suited for apartment living`);
    } else if (pet.size === 'Large') {
      spaceFit = activityLevel === 'High' ? 74 : 52;
      considerations.push('Large breed will appreciate scheduled outdoor exercise');
    } else {
      spaceFit = 82;
    }
  } else {
    spaceFit = 94;
    reasons.push(`Thrives with room to roam in your ${housingType.toLowerCase()}`);
  }

  if (preferredSize !== 'Any') {
    if (pet.size === preferredSize) {
      spaceFit = clamp(spaceFit + 6);
      reasons.push(`Matches your ${preferredSize.toLowerCase()} size preference`);
    } else {
      spaceFit = clamp(spaceFit - 10);
    }
  }

  // Energy & Schedule match
  if (activityLevel === 'High') {
    if (pet.category === 'Dog') {
      energyMatch = 96;
      reasons.push('Great partner for daily runs, walks, and active play');
    } else {
      energyMatch = 72;
    }
  } else if (activityLevel === 'Low') {
    if (pet.category === 'Cat' || pet.category === 'Rabbit') {
      energyMatch = 94;
      reasons.push('Calm indoor routine fits a relaxed home pace');
    } else if (pet.size === 'Small') {
      energyMatch = 80;
    } else {
      energyMatch = 56;
      considerations.push('Needs regular daily walks despite a relaxed routine');
    }
  } else {
    energyMatch = 86;
  }

  if (dailyAloneHours === '5+ hrs') {
    if (pet.category === 'Cat' || pet.category === 'Rabbit') {
      energyMatch = clamp(energyMatch + 5);
    } else if (pet.age < 1.5) {
      energyMatch = clamp(energyMatch - 14);
      considerations.push('Young pups need frequent daytime check-ins');
    }
  }

  // Family & Social fit
  const caption = `${pet.caption || ''} ${pet.healthProfile?.vetNotes || ''}`;
  if (kidsAtHome) {
    if (/gentle|friendly|cuddly|social|playful|calm/i.test(caption)) {
      familySocial = 95;
      reasons.push('Gentle, social temperament noted in shelter profile');
    } else {
      familySocial = 76;
    }
  }
  if (otherPetsAtHome !== 'None') {
    if (/social|friendly|playful|gentle/i.test(caption)) {
      familySocial = clamp(familySocial + 4);
    } else {
      considerations.push(`Plan a slow introduction with existing ${otherPetsAtHome.toLowerCase()}`);
    }
  }

  // Age preference & Care readiness
  if (preferredAge === 'Young' && pet.age <= 2) {
    careReadiness = clamp(careReadiness + 8);
  } else if (preferredAge === 'Adult' && pet.age >= 2 && pet.age <= 5) {
    careReadiness = clamp(careReadiness + 8);
  } else if (preferredAge === 'Senior' && pet.age >= 5) {
    careReadiness = clamp(careReadiness + 10);
  } else if (preferredAge !== 'Any') {
    careReadiness = clamp(careReadiness - 8);
  }

  if (pet.vaccinated) {
    careReadiness = clamp(careReadiness + 12);
    if (isFirstTime) {
      reasons.push('Vaccinated and vet-checked — ideal for first-time parents');
    }
  } else {
    careReadiness = clamp(careReadiness - 10);
    considerations.push('Schedule initial booster checkup after adoption');
  }

  if (isFirstTime && pet.age >= 1) {
    careReadiness = clamp(careReadiness + 6);
  }

  const rawScore =
    spaceFit * 0.28 +
    energyMatch * 0.28 +
    familySocial * 0.22 +
    careReadiness * 0.22 +
    categoryBonus;

  return {
    score: clamp(rawScore, 40, 99),
    breakdown: {
      spaceFit: clamp(spaceFit),
      energyMatch: clamp(energyMatch),
      familySocial: clamp(familySocial),
      careReadiness: clamp(careReadiness),
    },
    reasons: reasons.slice(0, 4),
    considerations: considerations.slice(0, 2),
  };
}

function buildTransitionChecklist(pet) {
  if (!pet) return [];
  const base = [
    `Prepare a quiet lavender-calm corner with fresh water and ${pet.name}'s bed before arrival.`,
    pet.healthProfile?.dietPlan
      ? `Stock recommended diet: ${pet.healthProfile.dietPlan}.`
      : `Keep feeding consistent with ${pet.name}'s current shelter diet for the first 5 days.`,
    `Book a welcome wellness check at a nearby T. Dasarahalli / Bengaluru vet clinic within week 1.`,
  ];
  if (pet.category === 'Dog') {
    base.push('Keep walks short and predictable for the first 3 days while building leash trust.');
  } else if (pet.category === 'Cat') {
    base.push('Start in one cozy room with litter box, scratcher, and high perch before full-home access.');
  } else {
    base.push('Provide fresh greens/hay and quiet supervision as they explore safe floor space.');
  }
  return base;
}

function buildOfflineCareReply(message, pet) {
  const q = message.toLowerCase();
  const petIntro = pet
    ? `Tailored for **${pet.name}** (${pet.breed}, ${pet.age} yrs${
        pet.healthProfile?.allergies ? `, allergies: ${pet.healthProfile.allergies}` : ''
      }):\n\n`
    : '';

  if (/vaccin|shot|rabies|booster|deworm/i.test(q)) {
    return `${petIntro}**Bengaluru Vaccination & Deworming Essentials:**
• Core vaccines: Dogs need Rabies + DHPPiL (7-in-1/9-in-1) annual boosters; Cats need Rabies + FVRCP/Tricat.
• Deworming: Typically every 3 months for adult pets and monthly for young puppies/kittens under 6 months.
• Tip: Always log each clinic date in PetVerse's **Digital Health Passport** so due-date reminders stay green.
• For urgent symptoms or missed boosters, book a visit via our **T. Dasarahalli Vet Map**.`;
  }

  if (/food|diet|feed|eat|nutrition|allergy/i.test(q)) {
    return `${petIntro}**Balanced Nutrition & Feeding Guide:**
• Keep transitions gradual over 7 days (mix 25% new food with 75% current food at first) to prevent tummy upset.
• Avoid toxic foods: chocolate, grapes/raisins, onions, garlic, xylitol, and cooked chicken bones.
• Hydration: Refresh filtered water bowls twice daily, especially during warm Bengaluru afternoons.
${pet?.healthProfile?.dietPlan ? `• Recorded Shelter Plan: ${pet.healthProfile.dietPlan}.` : ''}`;
  }

  if (/first|week|settl|adopt|nervous|home|apartment/i.test(q)) {
    return `${petIntro}**First 7 Days After Adoption (3-3-3 Rule):**
• Days 1–3: Offer a quiet decompression space, predictable meal times, and gentle reassurance.
• Week 1–3: Establish toilet/walk routines and positive reinforcement with small treats.
• Enrichment: Puzzle feeders, chew toys, and 15-minute sniff walks help apartment pets feel secure quickly.
• Consult a licensed veterinarian right away if you notice lethargy, refusal to eat >24h, or fever.`;
  }

  return `${petIntro}**PetVerse Smart Care Guide:**
• Maintain a consistent feeding, hydration, and gentle exercise routine suited to age and breed.
• Keep vaccination, microchip, and vet checkup notes updated in PetVerse's **Health Passport**.
• Use the **Vet Map** page to locate nearby clinics around T. Dasarahalli, Peenya, and Jalahalli.
• *Note: Live Gemini AI chat activates automatically once \`GEMINI_API_KEY\` is added to \`server/.env\`. Always consult a licensed vet for urgent medical symptoms.*`;
}

async function callGemini(prompt) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.6,
        maxOutputTokens: 600,
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Gemini API HTTP ${response.status}: ${errText.slice(0, 150)}`);
  }

  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
}

/**
 * GET /api/ai/status
 * Report whether a Gemini API key is configured on the server.
 */
router.get('/status', (_req, res) => {
  res.json({
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    model: GEMINI_MODEL,
  });
});

/**
 * POST /api/ai/match
 * Rank real available MongoDB pets against multi-factor lifestyle criteria.
 */
router.post('/match', async (req, res, next) => {
  try {
    const answers = req.body || {};
    const availablePets = await Pet.find({ status: 'Available' });

    if (availablePets.length === 0) {
      return res.json({
        mode: 'smart-scoring',
        summary: 'No available pets right now.',
        matches: [],
        transitionChecklist: [],
      });
    }

    const scored = availablePets
      .map((pet) => {
        const result = scorePetForLifestyle(pet, answers);
        return { pet, ...result };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    let aiSummary = null;
    let mode = 'smart-scoring';

    if (process.env.GEMINI_API_KEY?.trim()) {
      try {
        const candidateLines = scored
          .slice(0, 3)
          .map(
            (m, i) =>
              `${i + 1}. ${m.pet.name} (${m.pet.breed}, ${m.pet.category}, ${m.pet.age} yrs, ${m.pet.size}, score ${m.score}%): ${m.pet.caption}`
          )
          .join('\n');
        const prompt = `You are PetVerse's warm adoption advisor. User lifestyle: ${JSON.stringify(
          answers
        )}. Top available pets:\n${candidateLines}\nGive a concise 3-sentence recommendation explaining why #1 is the best match and how to prepare.`;
        aiSummary = await callGemini(prompt);
        if (aiSummary) {
          mode = 'gemini-ai';
        }
      } catch {
        // Fallback transparently to deterministic multi-factor scoring
      }
    }

    return res.json({
      mode,
      summary:
        aiSummary ||
        `Top match: ${scored[0].pet.name} (${scored[0].score}% compatibility) — strong fit for your ${
          answers.housingType || 'home'
        } and ${answers.activityLevel || 'moderate'} daily pace.`,
      matches: scored,
      transitionChecklist: buildTransitionChecklist(scored[0]?.pet),
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * POST /api/ai/chat
 * Pet-Care Assistant powered by Gemini API when configured, with intelligent care guide fallback.
 */
router.post('/chat', async (req, res) => {
  const message = (req.body.message || '').trim();
  const { petId } = req.body || {};

  if (!message) {
    return res.status(400).json({ message: 'Please type a pet-care question.' });
  }

  let pet = null;
  if (petId && mongoose.Types.ObjectId.isValid(petId)) {
    pet = await Pet.findById(petId).lean();
  }

  if (!process.env.GEMINI_API_KEY?.trim()) {
    return res.json({
      configured: false,
      mode: 'offline-guide',
      model: 'PetVerse Care Guide',
      reply: buildOfflineCareReply(message, pet),
    });
  }

  try {
    const petContext = pet
      ? `\nSelected pet context: ${pet.name} (${pet.breed}, ${pet.category}, ${pet.age} yrs, allergies: ${
          pet.healthProfile?.allergies || 'none'
        }, diet: ${pet.healthProfile?.dietPlan || 'standard'}).`
      : '';

    const prompt = `You are PetVerse's friendly veterinary & pet-care assistant for adopters in Bengaluru, India. Answer clearly in 3-5 helpful bullet points or short paragraphs, and remind the user to consult a licensed vet for urgent medical symptoms.${petContext}\n\nUser question: ${message}`;
    const reply = await callGemini(prompt);

    if (!reply) {
      return res.json({
        configured: true,
        mode: 'offline-guide',
        model: 'PetVerse Care Guide',
        reply: buildOfflineCareReply(message, pet),
      });
    }

    return res.json({ configured: true, mode: 'gemini-ai', model: GEMINI_MODEL, reply });
  } catch {
    return res.json({
      configured: true,
      mode: 'offline-guide',
      model: 'PetVerse Care Guide (Fallback)',
      reply: buildOfflineCareReply(message, pet),
    });
  }
});

export default router;
