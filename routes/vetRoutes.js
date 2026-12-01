import express from 'express';

const router = express.Router();

// T. Dasarahalli, Bengaluru coordinates
const DASARAHALLI_CENTER = {
  lat: 13.0439,
  lng: 77.513,
  label: 'T. Dasarahalli, Bengaluru',
};

const CACHE_TTL_MS = 15 * 60 * 1000;
let cachedVets = null;
let cachedAt = 0;

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Number((2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(2));
}

function formatOsmAddress(tags = {}) {
  const parts = [
    tags['addr:housename'],
    tags['addr:street'],
    tags['addr:suburb'] || tags['addr:neighbourhood'],
    tags['addr:city'],
  ].filter(Boolean);
  return parts.join(', ') || tags['addr:full'] || 'Near T. Dasarahalli, Bengaluru';
}

/**
 * GET /api/vets/nearby
 * Query OpenStreetMap Overpass API for real veterinary clinics near T. Dasarahalli.
 */
router.get('/nearby', async (req, res) => {
  const radiusMeters = Math.min(Math.max(Number(req.query.radius) || 6000, 1000), 15000);
  const now = Date.now();

  if (cachedVets && now - cachedAt < CACHE_TTL_MS && radiusMeters === 6000) {
    return res.json({
      source: 'openstreetmap-cache',
      center: DASARAHALLI_CENTER,
      radiusMeters,
      clinics: cachedVets,
    });
  }

  const overpassQuery = `[out:json][timeout:6];(node["amenity"="veterinary"](around:${radiusMeters},${DASARAHALLI_CENTER.lat},${DASARAHALLI_CENTER.lng});way["amenity"="veterinary"](around:${radiusMeters},${DASARAHALLI_CENTER.lat},${DASARAHALLI_CENTER.lng}););out center tags;`;

  try {
    let clinics = [];
    let source = 'openstreetmap-live';

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);

      const response = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          'User-Agent': 'PetVerse/1.0 (educational-pet-adoption-app)',
        },
        body: `data=${encodeURIComponent(overpassQuery)}`,
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (response.ok) {
        const data = await response.json();
        clinics = (data.elements || [])
          .map((el) => {
            const lat = el.lat ?? el.center?.lat;
            const lng = el.lon ?? el.center?.lon;
            if (typeof lat !== 'number' || typeof lng !== 'number') return null;

            const tags = el.tags || {};
            return {
              id: `${el.type}-${el.id}`,
              name: tags.name || 'Veterinary Clinic (OpenStreetMap)',
              lat,
              lng,
              address: formatOsmAddress(tags),
              phone: tags.phone || tags['contact:phone'] || '',
              openingHours: tags.opening_hours || '',
              distanceKm: haversineKm(DASARAHALLI_CENTER.lat, DASARAHALLI_CENTER.lng, lat, lng),
              osmUrl: `https://www.openstreetmap.org/${el.type}/${el.id}`,
            };
          })
          .filter(Boolean);
      }
    } catch {
      // Overpass timed out or rejected; continue to Nominatim fallback below.
    }

    // Fallback to OpenStreetMap Nominatim search around Bengaluru North-West if Overpass returned empty/timed out
    if (clinics.length === 0) {
      const nomController = new AbortController();
      const nomTimer = setTimeout(() => nomController.abort(), 7000);
      const nominatimUrl =
        'https://nominatim.openstreetmap.org/search?' +
        new URLSearchParams({
          q: 'veterinary clinic Bengaluru',
          format: 'jsonv2',
          addressdetails: '1',
          limit: '20',
          viewbox: '77.45,13.10,77.60,12.98',
          bounded: '1',
        });

      const nomRes = await fetch(nominatimUrl, {
        headers: {
          Accept: 'application/json',
          'User-Agent': 'PetVerse/1.0 (educational-pet-adoption-app)',
        },
        signal: nomController.signal,
      });
      clearTimeout(nomTimer);

      if (!nomRes.ok) {
        throw new Error(`Nominatim HTTP ${nomRes.status}`);
      }

      const nomData = await nomRes.json();
      source = 'openstreetmap-nominatim';
      clinics = nomData
        .map((place) => {
          const lat = Number(place.lat);
          const lng = Number(place.lon);
          const distanceKm = haversineKm(
            DASARAHALLI_CENTER.lat,
            DASARAHALLI_CENTER.lng,
            lat,
            lng
          );
          return {
            id: `osm-${place.place_id}`,
            name: place.name || place.display_name?.split(',')[0] || 'Veterinary Clinic',
            lat,
            lng,
            address: place.display_name || 'Bengaluru',
            phone: '',
            openingHours: '',
            distanceKm,
            osmUrl: `https://www.openstreetmap.org/${place.osm_type}/${place.osm_id}`,
          };
        })
        .filter((item) => item.distanceKm <= radiusMeters / 1000);
    }

    clinics.sort((a, b) => a.distanceKm - b.distanceKm);

    if (radiusMeters === 6000 && clinics.length > 0) {
      cachedVets = clinics;
      cachedAt = now;
    }

    return res.json({
      source,
      center: DASARAHALLI_CENTER,
      radiusMeters,
      clinics,
    });
  } catch (error) {
    return res.json({
      source: 'overpass-unavailable',
      center: DASARAHALLI_CENTER,
      radiusMeters,
      clinics: [],
      message:
        'Live OpenStreetMap clinic lookup is temporarily unavailable. You can still pan/zoom the interactive T. Dasarahalli map or open OpenStreetMap search.',
      errorDetail: error.message,
    });
  }
});

export default router;
