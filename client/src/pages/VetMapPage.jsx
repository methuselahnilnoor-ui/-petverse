import L from 'leaflet';
import { ExternalLink, Loader2, MapPin, Navigation, Phone, RefreshCw, Stethoscope } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Circle, MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import { PageTransition } from '../components/PageTransition';
import { apiRequest } from '../services/api';

const DEFAULT_CENTER = { lat: 13.0439, lng: 77.513, label: 'T. Dasarahalli, Bengaluru' };

const centerPinIcon = L.divIcon({
  className: 'petverse-pin',
  html: `<div style="width:22px;height:22px;border-radius:9999px;background:#7554c8;border:3px solid #fff;box-shadow:0 4px 12px rgba(80,45,140,0.45);"></div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

const vetPinIcon = L.divIcon({
  className: 'petverse-pin',
  html: `<div style="display:flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:9999px;background:linear-gradient(135deg,#a77bea,#7554c8);color:#fff;font-size:15px;border:2.5px solid #fff;box-shadow:0 6px 14px rgba(90,55,150,0.4);">🐾</div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -14],
});

function FlyToClinic({ target }) {
  const map = useMap();
  useEffect(() => {
    if (target) {
      map.flyTo([target.lat, target.lng], 15, { duration: 0.8 });
    }
  }, [map, target]);
  return null;
}

export function VetMapPage() {
  const [radius, setRadius] = useState(10000);
  const [clinics, setClinics] = useState([]);
  const [source, setSource] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedClinic, setSelectedClinic] = useState(null);

  const fetchVets = useCallback(async (selectedRadius) => {
    setLoading(true);
    setInfoMessage('');
    try {
      const data = await apiRequest(`/vets/nearby?radius=${selectedRadius}`);
      setClinics(data.clinics || []);
      setSource(data.source || '');
      if (data.message) {
        setInfoMessage(data.message);
      }
    } catch (err) {
      setInfoMessage(err.message || 'Unable to load veterinary map data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVets(radius);
  }, [fetchVets, radius]);

  return (
    <PageTransition>
      <div className="relative z-10 mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eee3ff] px-4 py-1.5 text-xs font-extrabold tracking-wider text-[#8055bd] uppercase">
              <Stethoscope className="h-3.5 w-3.5" />
              Live OpenStreetMap Directory
            </span>
            <h1 className="mt-3 text-3xl font-extrabold text-[#392c59] sm:text-4xl">
              Vet Clinics Near T. Dasarahalli 🏥
            </h1>
            <p className="mt-1.5 text-sm text-[#74698c] sm:text-base">
              Real-time veterinary clinic locations fetched from OpenStreetMap around T. Dasarahalli,
              Peenya, and Jalahalli, Bengaluru.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[3000, 6000, 10000].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRadius(r)}
                className={`cursor-pointer rounded-full px-4 py-2 text-xs font-bold transition ${
                  radius === r
                    ? 'bg-[#8f68d2] text-white shadow-md'
                    : 'border border-[#e2d2fa] bg-white text-[#6a5691] hover:bg-[#f6efff]'
                }`}
              >
                {r / 1000} km radius
              </button>
            ))}
            <button
              type="button"
              onClick={() => fetchVets(radius)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#e2d2fa] bg-white px-4 py-2 text-xs font-bold text-[#6a5691] hover:bg-[#f6efff]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {infoMessage && (
          <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            {infoMessage}
          </div>
        )}

        <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Clinic Sidebar List */}
          <div className="glass-card flex max-h-[540px] flex-col rounded-3xl p-5 lg:col-span-4">
            <div className="flex items-center justify-between border-b border-[#efe7fc] pb-3">
              <h2 className="text-base font-extrabold text-[#392c59]">
                Nearby Vets ({clinics.length})
              </h2>
              <span className="rounded-full bg-[#f1e7ff] px-2.5 py-0.5 text-[11px] font-bold text-[#7852c4]">
                {source === 'overpass-unavailable' ? 'OSM Offline' : 'Live OSM'}
              </span>
            </div>

            <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1">
              {loading ? (
                <div className="flex items-center justify-center gap-2 py-12 text-sm font-semibold text-[#7554bd]">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Searching OpenStreetMap...
                </div>
              ) : clinics.length === 0 ? (
                <div className="rounded-2xl bg-[#f8f5ff] p-5 text-center text-sm text-[#6f6488]">
                  <p className="font-bold text-[#4a3970]">
                    No OpenStreetMap-tagged clinics found within {radius / 1000} km.
                  </p>
                  <p className="mt-1 text-xs">
                    Try expanding to a 10 km radius or search directly on Google Maps / OpenStreetMap.
                  </p>
                  <a
                    href="https://www.google.com/maps/search/veterinary+clinic+near+T+Dasarahalli+Bengaluru"
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#8f68d2] px-4 py-2 text-xs font-bold text-white"
                  >
                    Search on Google Maps
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              ) : (
                clinics.map((clinic) => {
                  const isSelected = selectedClinic?.id === clinic.id;
                  return (
                    <button
                      key={clinic.id}
                      type="button"
                      onClick={() => setSelectedClinic(clinic)}
                      className={`w-full cursor-pointer rounded-2xl border p-4 text-left transition ${
                        isSelected
                          ? 'border-[#8f68d2] bg-[#f4ecff] shadow-md'
                          : 'border-[#eee5fc] bg-white/80 hover:border-[#cbb2f5] hover:bg-white'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-extrabold text-[#392c59]">{clinic.name}</h3>
                        <span className="shrink-0 rounded-full bg-[#ede2ff] px-2.5 py-0.5 text-[11px] font-bold text-[#7149bd]">
                          {clinic.distanceKm} km
                        </span>
                      </div>
                      <p className="mt-1.5 flex items-start gap-1.5 text-xs text-[#72678a]">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8f68d2]" />
                        <span>{clinic.address}</span>
                      </p>
                      {clinic.phone && (
                        <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[#5b4587]">
                          <Phone className="h-3 w-3" />
                          {clinic.phone}
                        </p>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Interactive Leaflet Map */}
          <div className="glass-card overflow-hidden rounded-3xl p-2 lg:col-span-8">
            <div className="h-[460px] w-full overflow-hidden rounded-2xl sm:h-[520px]">
              <MapContainer
                center={[DEFAULT_CENTER.lat, DEFAULT_CENTER.lng]}
                zoom={13}
                className="h-full w-full"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <Circle
                  center={[DEFAULT_CENTER.lat, DEFAULT_CENTER.lng]}
                  radius={radius}
                  pathOptions={{
                    color: '#8f68d2',
                    fillColor: '#a77bea',
                    fillOpacity: 0.08,
                    weight: 1.5,
                  }}
                />

                <Marker position={[DEFAULT_CENTER.lat, DEFAULT_CENTER.lng]} icon={centerPinIcon}>
                  <Popup>
                    <strong>T. Dasarahalli, Bengaluru</strong>
                    <br />
                    Search Center ({radius / 1000} km radius)
                  </Popup>
                </Marker>

                {clinics.map((clinic) => (
                  <Marker
                    key={clinic.id}
                    position={[clinic.lat, clinic.lng]}
                    icon={vetPinIcon}
                    eventHandlers={{
                      click: () => setSelectedClinic(clinic),
                    }}
                  >
                    <Popup>
                      <div className="space-y-1.5 text-xs">
                        <p className="text-sm font-extrabold text-[#392c59]">{clinic.name}</p>
                        <p className="text-[#6b6085]">{clinic.address}</p>
                        <p className="font-bold text-[#7554bd]">{clinic.distanceKm} km away</p>
                        {clinic.openingHours && <p>Hours: {clinic.openingHours}</p>}
                        <div className="flex gap-2 pt-1">
                          <a
                            href={`https://www.google.com/maps/dir/?api=1&destination=${clinic.lat},${clinic.lng}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-full bg-[#8f68d2] px-3 py-1 font-bold text-white"
                          >
                            <Navigation className="h-3 w-3" />
                            Directions
                          </a>
                          <a
                            href={clinic.osmUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-full bg-[#efe7ff] px-3 py-1 font-bold text-[#6e4aa8]"
                          >
                            OSM
                          </a>
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                ))}

                <FlyToClinic target={selectedClinic} />
              </MapContainer>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
