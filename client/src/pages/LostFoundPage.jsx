import L from 'leaflet';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Crosshair,
  Eye,
  LayoutGrid,
  Loader2,
  Map as MapIcon,
  MapPin,
  Phone,
  Plus,
  Printer,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Circle, MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { MissingPetFlyerModal } from '../components/MissingPetFlyerModal';
import { PageTransition } from '../components/PageTransition';
import { useAuth } from '../context/AuthContext';
import { apiRequest, uploadImage } from '../services/api';

const NEIGHBORHOODS = [
  { label: 'T. Dasarahalli', lat: 13.0439, lng: 77.513 },
  { label: 'Peenya', lat: 13.0329, lng: 77.5273 },
  { label: 'Jalahalli', lat: 13.0504, lng: 77.5474 },
  { label: 'Yeshwanthpur', lat: 13.0285, lng: 77.5409 },
  { label: 'Bagalagunte', lat: 13.0584, lng: 77.5037 },
  { label: 'Hebbal', lat: 13.0358, lng: 77.597 },
];

const EMPTY_REPORT = {
  reportType: 'Lost',
  petName: '',
  species: 'Dog',
  breed: '',
  color: '',
  location: 'T. Dasarahalli, Bengaluru',
  lat: 13.0439,
  lng: 77.513,
  lastSeenDate: new Date().toISOString().slice(0, 10),
  description: '',
  contactName: '',
  contactPhone: '',
  rewardOffered: '',
  microchipNumber: '',
  image: '',
};

function createAlertIcon(reportType, status, selected) {
  const isReunited = status === 'Reunited';
  const bg = isReunited
    ? 'linear-gradient(135deg,#34d399,#059669)'
    : reportType === 'Lost'
    ? 'linear-gradient(135deg,#fb7185,#e11d48)'
    : 'linear-gradient(135deg,#fbbf24,#d97706)';
  const emoji = isReunited ? '✓' : reportType === 'Lost' ? '!' : '🐾';
  const ring = selected ? '0 0 0 5px rgba(143,104,210,0.45),' : '';

  return L.divIcon({
    className: 'petverse-pin',
    html: `<div style="display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:9999px;background:${bg};color:#fff;font-size:14px;font-weight:800;border:2.5px solid #fff;box-shadow:${ring}0 6px 14px rgba(50,30,90,0.35);">${emoji}</div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -14],
  });
}

const sightingPinIcon = L.divIcon({
  className: 'petverse-pin',
  html: `<div style="display:flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:9999px;background:#8f68d2;color:#fff;font-size:11px;font-weight:800;border:2px solid #fff;box-shadow:0 4px 10px rgba(80,45,140,0.4);">👁</div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

const pickerPinIcon = L.divIcon({
  className: 'petverse-pin',
  html: `<div style="width:26px;height:26px;border-radius:9999px;background:#7554c8;border:3px solid #fff;box-shadow:0 0 0 5px rgba(167,123,234,0.35),0 6px 14px rgba(80,45,140,0.45);"></div>`,
  iconSize: [26, 26],
  iconAnchor: [13, 13],
});

function FlyToPoint({ target, zoom = 14 }) {
  const map = useMap();
  useEffect(() => {
    if (target?.lat && target?.lng) {
      map.flyTo([target.lat, target.lng], zoom, { duration: 0.7 });
    }
  }, [map, target, zoom]);
  return null;
}

function MapClickPicker({ position, onPick }) {
  useMapEvents({
    click(e) {
      onPick({
        lat: Number(e.latlng.lat.toFixed(5)),
        lng: Number(e.latlng.lng.toFixed(5)),
      });
    },
  });
  return position?.lat && position?.lng ? (
    <Marker position={[position.lat, position.lng]} icon={pickerPinIcon} />
  ) : null;
}

export function LostFoundPage() {
  const { user, openLogin } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('split'); // 'split' | 'map' | 'grid'
  const [selectedReportId, setSelectedReportId] = useState(null);
  const [mapFocus, setMapFocus] = useState({ lat: 13.0439, lng: 77.513, zoom: 13 });

  // Create modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_REPORT);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Sighting modal state
  const [sightingReport, setSightingReport] = useState(null);
  const [sightingForm, setSightingForm] = useState({
    note: '',
    location: '',
    lat: 13.0439,
    lng: 77.513,
    sightedAt: new Date().toISOString().slice(0, 16),
  });
  const [savingSighting, setSavingSighting] = useState(false);

  // Flyer modal state
  const [flyerReport, setFlyerReport] = useState(null);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        reportType: typeFilter,
        status: statusFilter,
        search: search.trim(),
      });
      const data = await apiRequest(`/lost-found?${params.toString()}`);
      setReports(data.reports || []);
    } catch (err) {
      setError(err.message || 'Could not load Lost & Found reports.');
    } finally {
      setLoading(false);
    }
  }, [typeFilter, statusFilter, search]);

  useEffect(() => {
    const timer = setTimeout(() => fetchReports(), 180);
    return () => clearTimeout(timer);
  }, [fetchReports]);

  const selectedReport = useMemo(
    () => reports.find((r) => r._id === selectedReportId) || null,
    [reports, selectedReportId]
  );

  const stats = useMemo(() => {
    const activeLost = reports.filter((r) => r.status === 'Active' && r.reportType === 'Lost').length;
    const activeFound = reports.filter((r) => r.status === 'Active' && r.reportType === 'Found').length;
    const reunited = reports.filter((r) => r.status === 'Reunited').length;
    return { activeLost, activeFound, reunited };
  }, [reports]);

  const handleOpenModal = () => {
    if (!user) {
      openLogin();
      return;
    }
    setForm({
      ...EMPTY_REPORT,
      contactName: user.username || '',
      contactPhone: user.phone || '',
      location: user.location || 'T. Dasarahalli, Bengaluru',
    });
    setError('');
    setModalOpen(true);
  };

  const handleUseMyGps = (target) => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported in this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
        };
        if (target === 'report') {
          setForm((p) => ({ ...p, ...coords }));
        } else {
          setSightingForm((p) => ({ ...p, ...coords }));
        }
      },
      () => setError('Could not access GPS location. Click the map to drop a pin instead.')
    );
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const data = await uploadImage(file);
      setForm((p) => ({ ...p, image: data.url }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleCreateReport = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const data = await apiRequest('/lost-found', {
        method: 'POST',
        body: form,
      });
      setReports((prev) => [data.report, ...prev]);
      setSelectedReportId(data.report._id);
      if (data.report.coordinates?.lat) {
        setMapFocus({
          lat: data.report.coordinates.lat,
          lng: data.report.coordinates.lng,
          zoom: 15,
        });
      }
      setModalOpen(false);
    } catch (err) {
      setError(err.message || 'Could not submit alert.');
    } finally {
      setSaving(false);
    }
  };

  const handleOpenSighting = (report) => {
    if (!user) {
      openLogin();
      return;
    }
    setSightingReport(report);
    setSightingForm({
      note: '',
      location: report.location,
      lat: report.coordinates?.lat || 13.0439,
      lng: report.coordinates?.lng || 77.513,
      sightedAt: new Date().toISOString().slice(0, 16),
    });
  };

  const handleSubmitSighting = async (e) => {
    e.preventDefault();
    if (!sightingReport) return;
    setSavingSighting(true);
    setError('');
    try {
      const data = await apiRequest(`/lost-found/${sightingReport._id}/sightings`, {
        method: 'POST',
        body: sightingForm,
      });
      setReports((prev) => prev.map((r) => (r._id === data.report._id ? data.report : r)));
      setSelectedReportId(data.report._id);
      setMapFocus({ lat: sightingForm.lat, lng: sightingForm.lng, zoom: 15 });
      setSightingReport(null);
    } catch (err) {
      setError(err.message || 'Could not log sighting.');
    } finally {
      setSavingSighting(false);
    }
  };

  const handleToggleStatus = async (report) => {
    const nextStatus = report.status === 'Active' ? 'Reunited' : 'Active';
    try {
      const data = await apiRequest(`/lost-found/${report._id}/status`, {
        method: 'PATCH',
        body: { status: nextStatus },
      });
      setReports((prev) => prev.map((r) => (r._id === report._id ? data.report : r)));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await apiRequest(`/lost-found/${id}`, { method: 'DELETE' });
      setReports((prev) => prev.filter((r) => r._id !== id));
      if (selectedReportId === id) setSelectedReportId(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSelectReport = (report) => {
    setSelectedReportId(report._id);
    if (report.coordinates?.lat && report.coordinates?.lng) {
      setMapFocus({ lat: report.coordinates.lat, lng: report.coordinates.lng, zoom: 15 });
    }
  };

  return (
    <PageTransition>
      <div className="relative z-10 mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ffeaf3] px-4 py-1.5 text-xs font-extrabold tracking-wider text-[#d14d7f] uppercase">
              <AlertTriangle className="h-3.5 w-3.5" />
              Live Neighborhood Pin-Drop & Sighting Map
            </span>
            <h1 className="mt-3 text-3xl font-extrabold text-[#392c59] sm:text-4xl">
              Lost & Found Pets Map 🐾
            </h1>
            <p className="mt-1.5 text-sm text-[#74698c] sm:text-base">
              Pin last-seen spots, log live community sightings, and print flyers across T.
              Dasarahalli & Bengaluru.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex rounded-full border border-[#e3d4fa] bg-white p-1 text-xs font-bold">
              {[
                { id: 'split', label: 'Map + List', icon: MapIcon },
                { id: 'map', label: 'Full Map', icon: MapPin },
                { id: 'grid', label: 'Cards', icon: LayoutGrid },
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setViewMode(m.id)}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1.5 transition ${
                      viewMode === m.id ? 'bg-[#8f68d2] text-white' : 'text-[#6a5691]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {m.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleOpenModal}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#a77bea] to-[#7554c8] px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#7d53be]/25 transition hover:brightness-105"
            >
              <Plus className="h-4 w-4" />
              Post Lost / Found Alert
            </button>
          </div>
        </div>

        {/* Live Status Counters + Neighborhood Quick Jump */}
        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="glass-card flex flex-wrap items-center gap-3 rounded-3xl p-4 lg:col-span-5">
            <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-extrabold text-rose-700">
              {stats.activeLost} Active Lost
            </span>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-800">
              {stats.activeFound} Active Found
            </span>
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-700">
              {stats.reunited} Reunited 🎉
            </span>
          </div>

          <div className="glass-card flex flex-wrap items-center gap-2 rounded-3xl p-4 lg:col-span-7">
            <span className="text-xs font-extrabold text-[#6d53a1] uppercase">Jump Map:</span>
            {NEIGHBORHOODS.map((n) => (
              <button
                key={n.label}
                type="button"
                onClick={() => setMapFocus({ lat: n.lat, lng: n.lng, zoom: 14 })}
                className="cursor-pointer rounded-full bg-[#f4edff] px-3 py-1 text-xs font-bold text-[#6d53a1] transition hover:bg-[#8f68d2] hover:text-white"
              >
                {n.label}
              </button>
            ))}
          </div>
        </div>

        {/* Search & Filters */}
        <div className="glass-card mt-4 flex flex-col gap-4 rounded-3xl p-4 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 md:max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#9a86bb]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by pet name, breed, color, or area..."
              className="w-full rounded-full border border-[#e5d9f4] bg-white py-2.5 pr-4 pl-11 text-sm outline-none focus:border-[#9565d8]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {['All', 'Lost', 'Found'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`cursor-pointer rounded-full px-4 py-2 text-xs font-bold transition ${
                  typeFilter === t
                    ? 'bg-[#8f68d2] text-white'
                    : 'bg-[#f4edff] text-[#6d53a1] hover:bg-[#e8dbfd]'
                }`}
              >
                {t === 'All' ? 'All Alerts' : `${t} Pets`}
              </button>
            ))}

            {['All', 'Active', 'Reunited'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`cursor-pointer rounded-full px-4 py-2 text-xs font-bold transition ${
                  statusFilter === st
                    ? 'bg-[#56338f] text-white'
                    : 'border border-[#e5d9f4] bg-white text-[#6d53a1]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {error}
          </div>
        )}

        {/* Map + Reports Workspace */}
        <div
          className={`mt-6 grid grid-cols-1 gap-6 ${
            viewMode === 'split' ? 'lg:grid-cols-12' : ''
          }`}
        >
          {/* Interactive Leaflet Map */}
          {viewMode !== 'grid' && (
            <div
              className={`glass-card overflow-hidden rounded-3xl p-2 ${
                viewMode === 'split' ? 'lg:col-span-6' : ''
              }`}
            >
              <div
                className={`w-full overflow-hidden rounded-2xl ${
                  viewMode === 'map' ? 'h-[560px]' : 'h-[460px] lg:h-[600px]'
                }`}
              >
                <MapContainer center={[13.0439, 77.513]} zoom={13} className="h-full w-full">
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />

                  <FlyToPoint target={mapFocus} zoom={mapFocus.zoom} />

                  {selectedReport?.coordinates?.lat && (
                    <Circle
                      center={[selectedReport.coordinates.lat, selectedReport.coordinates.lng]}
                      radius={1000}
                      pathOptions={{
                        color: selectedReport.reportType === 'Lost' ? '#e11d48' : '#d97706',
                        fillColor: '#a77bea',
                        fillOpacity: 0.1,
                        weight: 1.5,
                      }}
                    />
                  )}

                  {reports.map((report) => {
                    const lat = report.coordinates?.lat;
                    const lng = report.coordinates?.lng;
                    if (!lat || !lng) return null;
                    const isSelected = report._id === selectedReportId;

                    return (
                      <div key={report._id}>
                        <Marker
                          position={[lat, lng]}
                          icon={createAlertIcon(report.reportType, report.status, isSelected)}
                          eventHandlers={{
                            click: () => setSelectedReportId(report._id),
                          }}
                        >
                          <Popup>
                            <div className="min-w-[190px] space-y-1.5 text-xs">
                              {report.image && (
                                <img
                                  src={report.image}
                                  alt={report.petName}
                                  className="h-24 w-full rounded-xl object-cover"
                                />
                              )}
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-extrabold text-[#392c59]">
                                  {report.petName}
                                </span>
                                <span className="rounded-full bg-[#efe7ff] px-2 py-0.5 text-[10px] font-bold text-[#6c4aa9]">
                                  {report.reportType} · {report.status}
                                </span>
                              </div>
                              <p className="text-[#6b6085]">{report.location}</p>
                              <a
                                href={`tel:${report.contactPhone}`}
                                className="inline-flex items-center gap-1 font-bold text-[#7554bd]"
                              >
                                <Phone className="h-3 w-3" />
                                {report.contactPhone}
                              </a>
                            </div>
                          </Popup>
                        </Marker>

                        {(report.sightings || []).map((s) => (
                          <Marker key={s._id} position={[s.lat, s.lng]} icon={sightingPinIcon}>
                            <Popup>
                              <div className="space-y-1 text-xs">
                                <p className="font-bold text-[#56338f]">
                                  Sighting of {report.petName}
                                </p>
                                <p className="text-[#4a3e66]">{s.note}</p>
                                <p className="text-[11px] text-[#7e7494]">
                                  By @{s.reporterUsername} ·{' '}
                                  {new Date(s.sightedAt || s.createdAt).toLocaleString()}
                                </p>
                              </div>
                            </Popup>
                          </Marker>
                        ))}
                      </div>
                    );
                  })}
                </MapContainer>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-[11px] font-bold text-[#61557c]">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-600" /> Lost
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Found
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" /> Reunited
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#8f68d2]" /> Sighting Tip
                  </span>
                </div>
                <span>Click any pin or card to focus</span>
              </div>
            </div>
          )}

          {/* Reports List / Grid */}
          {viewMode !== 'map' && (
            <div className={viewMode === 'split' ? 'lg:col-span-6' : ''}>
              {loading ? (
                <div className="glass-card flex items-center justify-center gap-2 rounded-3xl p-12 text-sm font-bold text-[#7554bd]">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Loading Lost & Found alerts...
                </div>
              ) : reports.length === 0 ? (
                <div className="glass-card rounded-3xl p-10 text-center">
                  <p className="text-lg font-extrabold text-[#392c59]">
                    No matching alerts right now 🎉
                  </p>
                  <p className="mt-1 text-sm text-[#766b8d]">
                    Try clearing filters or click "Post Lost / Found Alert" if a pet needs help.
                  </p>
                </div>
              ) : (
                <div
                  className={`grid gap-5 ${
                    viewMode === 'split'
                      ? 'max-h-[650px] grid-cols-1 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-1'
                      : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
                  }`}
                >
                  {reports.map((report) => {
                    const canModify =
                      user && (report.reporter === user.id || user.role === 'admin');
                    const isReunited = report.status === 'Reunited';
                    const isSelected = report._id === selectedReportId;

                    return (
                      <motion.article
                        key={report._id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        onClick={() => handleSelectReport(report)}
                        className={`glass-card flex cursor-pointer flex-col justify-between overflow-hidden rounded-3xl p-5 transition ${
                          isSelected ? 'ring-2 ring-[#8f68d2]' : 'hover:shadow-lg'
                        }`}
                      >
                        <div>
                          <div className="flex flex-col gap-4 sm:flex-row">
                            {report.image && (
                              <img
                                src={report.image}
                                alt={report.petName}
                                className="h-40 w-full shrink-0 rounded-2xl object-cover sm:h-32 sm:w-32"
                              />
                            )}

                            <div className="flex-1">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span
                                  className={`rounded-full px-3 py-0.5 text-[11px] font-extrabold uppercase ${
                                    report.reportType === 'Lost'
                                      ? 'bg-rose-100 text-rose-700'
                                      : 'bg-amber-100 text-amber-800'
                                  }`}
                                >
                                  {report.reportType} {report.species}
                                </span>

                                <span
                                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                    isReunited
                                      ? 'bg-emerald-100 text-emerald-700'
                                      : 'bg-[#efe7ff] text-[#7554bd]'
                                  }`}
                                >
                                  {isReunited && <CheckCircle2 className="h-3 w-3" />}
                                  {report.status}
                                </span>
                              </div>

                              <h2 className="mt-2 text-lg font-extrabold text-[#392c59]">
                                {report.petName}
                              </h2>
                              <p className="text-xs font-semibold text-[#8475a3]">
                                {report.breed} {report.color ? `· ${report.color}` : ''}
                              </p>

                              <div className="mt-2 space-y-1 text-xs text-[#61557c]">
                                <p className="flex items-center gap-1.5">
                                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#8f68d2]" />
                                  {report.location}
                                </p>
                                <p className="flex items-center gap-1.5">
                                  <Calendar className="h-3.5 w-3.5 shrink-0 text-[#8f68d2]" />
                                  {new Date(report.lastSeenDate).toLocaleDateString()}
                                  {report.sightings?.length > 0 && (
                                    <span className="ml-1 rounded-full bg-[#efe7ff] px-2 py-0.5 text-[10px] font-bold text-[#6c4aa9]">
                                      {report.sightings.length} sighting
                                      {report.sightings.length > 1 ? 's' : ''}
                                    </span>
                                  )}
                                </p>
                              </div>
                            </div>
                          </div>

                          <p className="mt-3 text-xs leading-relaxed text-[#574978] sm:text-sm">
                            {report.description}
                          </p>

                          {report.rewardOffered && (
                            <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-800">
                              <Sparkles className="h-3 w-3" />
                              {report.rewardOffered}
                            </p>
                          )}
                        </div>

                        <div
                          className="mt-4 space-y-2.5 border-t border-[#efe7fc] pt-3"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center justify-between rounded-2xl bg-[#f8f5ff] px-3.5 py-2 text-xs">
                            <span className="font-bold text-[#4a3970]">{report.contactName}</span>
                            <a
                              href={`tel:${report.contactPhone}`}
                              className="inline-flex items-center gap-1 font-bold text-[#7554bd] hover:underline"
                            >
                              <Phone className="h-3.5 w-3.5" />
                              {report.contactPhone}
                            </a>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {!isReunited && (
                              <button
                                type="button"
                                onClick={() => handleOpenSighting(report)}
                                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl bg-[#efe7ff] py-2 text-xs font-bold text-[#6c4aa9] hover:bg-[#e3d4fc]"
                              >
                                <Eye className="h-3.5 w-3.5" />
                                Report Sighting
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setFlyerReport(report)}
                              className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-[#e5d9f4] bg-white px-3 py-2 text-xs font-bold text-[#56338f] hover:bg-[#faf7ff]"
                            >
                              <Printer className="h-3.5 w-3.5" />
                              Flyer
                            </button>

                            {canModify && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleToggleStatus(report)}
                                  className="cursor-pointer rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                                >
                                  {isReunited ? 'Reopen' : 'Reunited'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDelete(report._id)}
                                  aria-label="Delete alert"
                                  className="cursor-pointer rounded-xl bg-rose-50 px-2.5 py-2 text-rose-600 hover:bg-rose-100"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </motion.article>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Create Alert Modal with Pin-Drop Map */}
        <AnimatePresence>
          {modalOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#23193c]/60 p-4 backdrop-blur-sm"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 10 }}
                onClick={(e) => e.stopPropagation()}
                className="relative my-8 w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
              >
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="absolute top-4 right-4 rounded-full p-1.5 text-[#8b7a9d] hover:bg-[#f4ecff]"
                >
                  <X className="h-5 w-5" />
                </button>

                <h2 className="text-2xl font-extrabold text-[#56338f]">
                  Post Lost or Found Pet Alert 🐾
                </h2>

                <form onSubmit={handleCreateReport} className="mt-5 space-y-3.5">
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={form.reportType}
                      onChange={(e) => setForm((p) => ({ ...p, reportType: e.target.value }))}
                      className="rounded-xl border border-[#e5d9f4] bg-[#fcfaff] px-4 py-2.5 text-sm font-semibold outline-none focus:border-[#9565d8]"
                    >
                      <option value="Lost">Lost Pet</option>
                      <option value="Found">Found Pet</option>
                    </select>
                    <select
                      value={form.species}
                      onChange={(e) => setForm((p) => ({ ...p, species: e.target.value }))}
                      className="rounded-xl border border-[#e5d9f4] bg-[#fcfaff] px-4 py-2.5 text-sm font-semibold outline-none focus:border-[#9565d8]"
                    >
                      <option value="Dog">Dog</option>
                      <option value="Cat">Cat</option>
                      <option value="Rabbit">Rabbit</option>
                      <option value="Bird">Bird</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <input
                      type="text"
                      required
                      value={form.petName}
                      onChange={(e) => setForm((p) => ({ ...p, petName: e.target.value }))}
                      placeholder="Pet Name / Title"
                      className="rounded-xl border border-[#e5d9f4] px-3.5 py-2.5 text-sm outline-none focus:border-[#9565d8]"
                    />
                    <input
                      type="text"
                      value={form.breed}
                      onChange={(e) => setForm((p) => ({ ...p, breed: e.target.value }))}
                      placeholder="Breed"
                      className="rounded-xl border border-[#e5d9f4] px-3.5 py-2.5 text-sm outline-none focus:border-[#9565d8]"
                    />
                    <input
                      type="text"
                      value={form.color}
                      onChange={(e) => setForm((p) => ({ ...p, color: e.target.value }))}
                      placeholder="Color / Collar"
                      className="rounded-xl border border-[#e5d9f4] px-3.5 py-2.5 text-sm outline-none focus:border-[#9565d8]"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      value={form.location}
                      onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                      placeholder="Last Seen / Found Location"
                      className="rounded-xl border border-[#e5d9f4] px-3.5 py-2.5 text-sm outline-none focus:border-[#9565d8]"
                    />
                    <input
                      type="date"
                      required
                      value={form.lastSeenDate}
                      onChange={(e) => setForm((p) => ({ ...p, lastSeenDate: e.target.value }))}
                      className="rounded-xl border border-[#e5d9f4] px-3.5 py-2.5 text-sm outline-none focus:border-[#9565d8]"
                    />
                  </div>

                  {/* Interactive Pin-Drop Mini Map */}
                  <div className="rounded-2xl border border-[#e5d9f4] bg-[#faf7ff] p-3">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#56338f]">
                        Click map to pin exact last-seen spot ({form.lat}, {form.lng})
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleUseMyGps('report')}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-[#6c4aa9] shadow-2xs"
                        >
                          <Crosshair className="h-3 w-3" />
                          Use My GPS
                        </button>
                        {NEIGHBORHOODS.slice(0, 3).map((n) => (
                          <button
                            key={n.label}
                            type="button"
                            onClick={() =>
                              setForm((p) => ({
                                ...p,
                                lat: n.lat,
                                lng: n.lng,
                                location: `${n.label}, Bengaluru`,
                              }))
                            }
                            className="cursor-pointer rounded-full bg-[#efe7ff] px-2.5 py-1 text-[11px] font-bold text-[#6c4aa9]"
                          >
                            {n.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="h-44 w-full overflow-hidden rounded-xl">
                      <MapContainer center={[form.lat, form.lng]} zoom={13} className="h-full w-full">
                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        <FlyToPoint target={{ lat: form.lat, lng: form.lng }} zoom={14} />
                        <MapClickPicker
                          position={{ lat: form.lat, lng: form.lng }}
                          onPick={(coords) => setForm((p) => ({ ...p, ...coords }))}
                        />
                      </MapContainer>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      value={form.contactName}
                      onChange={(e) => setForm((p) => ({ ...p, contactName: e.target.value }))}
                      placeholder="Contact Name"
                      className="rounded-xl border border-[#e5d9f4] px-3.5 py-2.5 text-sm outline-none focus:border-[#9565d8]"
                    />
                    <input
                      type="tel"
                      required
                      value={form.contactPhone}
                      onChange={(e) => setForm((p) => ({ ...p, contactPhone: e.target.value }))}
                      placeholder="Contact Phone"
                      className="rounded-xl border border-[#e5d9f4] px-3.5 py-2.5 text-sm outline-none focus:border-[#9565d8]"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={form.rewardOffered}
                      onChange={(e) => setForm((p) => ({ ...p, rewardOffered: e.target.value }))}
                      placeholder="Reward (optional, e.g. ₹2,000)"
                      className="rounded-xl border border-[#e5d9f4] px-3.5 py-2 text-xs outline-none focus:border-[#9565d8]"
                    />
                    <input
                      type="text"
                      value={form.microchipNumber}
                      onChange={(e) => setForm((p) => ({ ...p, microchipNumber: e.target.value }))}
                      placeholder="Microchip # (optional)"
                      className="rounded-xl border border-[#e5d9f4] px-3.5 py-2 text-xs outline-none focus:border-[#9565d8]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#efe7ff] px-4 py-2 text-xs font-bold text-[#6c4aa9]">
                      {uploading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Upload className="h-4 w-4" />
                      )}
                      {uploading ? 'Uploading...' : 'Upload Photo'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                    <input
                      type="text"
                      value={form.image}
                      onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))}
                      placeholder="Or paste photo URL (optional)"
                      className="flex-1 rounded-xl border border-[#e5d9f4] px-3.5 py-2 text-xs outline-none focus:border-[#9565d8]"
                    />
                  </div>

                  <textarea
                    rows={2}
                    required
                    value={form.description}
                    onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                    placeholder="Describe distinctive markings, collar, or behavior..."
                    className="w-full rounded-xl border border-[#e5d9f4] p-3 text-sm outline-none focus:border-[#9565d8]"
                  />

                  <button
                    type="submit"
                    disabled={saving || uploading}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#a77bea] to-[#7554c8] py-3.5 text-sm font-bold text-white shadow-lg"
                  >
                    {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                    Publish Alert on Map
                  </button>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Community Sighting Modal */}
        <AnimatePresence>
          {sightingReport && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSightingReport(null)}
              className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#23193c]/60 p-4 backdrop-blur-sm"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 10 }}
                onClick={(e) => e.stopPropagation()}
                className="relative my-8 w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl"
              >
                <button
                  type="button"
                  onClick={() => setSightingReport(null)}
                  className="absolute top-4 right-4 rounded-full p-1.5 text-[#8b7a9d] hover:bg-[#f4ecff]"
                >
                  <X className="h-5 w-5" />
                </button>
                <h2 className="text-xl font-extrabold text-[#56338f]">
                  Report Sighting · {sightingReport.petName} 👁️
                </h2>
                <p className="mt-1 text-xs text-[#766b8d]">
                  Click on the map where you spotted this pet to drop a live community sighting pin.
                </p>

                <form onSubmit={handleSubmitSighting} className="mt-4 space-y-3">
                  <div className="h-44 w-full overflow-hidden rounded-2xl border border-[#e5d9f4]">
                    <MapContainer
                      center={[sightingForm.lat, sightingForm.lng]}
                      zoom={14}
                      className="h-full w-full"
                    >
                      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                      <MapClickPicker
                        position={{ lat: sightingForm.lat, lng: sightingForm.lng }}
                        onPick={(coords) => setSightingForm((p) => ({ ...p, ...coords }))}
                      />
                    </MapContainer>
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-semibold text-[#6d5c8c]">
                    <span>
                      Pinned: {sightingForm.lat}, {sightingForm.lng}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleUseMyGps('sighting')}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#efe7ff] px-2.5 py-1 font-bold text-[#6c4aa9]"
                    >
                      <Crosshair className="h-3 w-3" />
                      Use My GPS
                    </button>
                  </div>

                  <input
                    type="text"
                    required
                    value={sightingForm.location}
                    onChange={(e) => setSightingForm((p) => ({ ...p, location: e.target.value }))}
                    placeholder="Street / Landmark"
                    className="w-full rounded-xl border border-[#e5d9f4] px-3.5 py-2 text-sm outline-none focus:border-[#9565d8]"
                  />

                  <input
                    type="datetime-local"
                    value={sightingForm.sightedAt}
                    onChange={(e) => setSightingForm((p) => ({ ...p, sightedAt: e.target.value }))}
                    className="w-full rounded-xl border border-[#e5d9f4] px-3.5 py-2 text-xs outline-none focus:border-[#9565d8]"
                  />

                  <textarea
                    rows={2}
                    required
                    value={sightingForm.note}
                    onChange={(e) => setSightingForm((p) => ({ ...p, note: e.target.value }))}
                    placeholder="Direction headed, condition, collar visible..."
                    className="w-full rounded-xl border border-[#e5d9f4] p-3 text-sm outline-none focus:border-[#9565d8]"
                  />

                  <button
                    type="submit"
                    disabled={savingSighting}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#a77bea] to-[#7554c8] py-3 text-sm font-bold text-white shadow-md"
                  >
                    {savingSighting && <Loader2 className="h-4 w-4 animate-spin" />}
                    Pin Sighting to Map
                  </button>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <MissingPetFlyerModal report={flyerReport} onClose={() => setFlyerReport(null)} />
      </div>
    </PageTransition>
  );
}
