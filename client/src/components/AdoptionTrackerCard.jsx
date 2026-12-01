import {
  Award,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Home,
  MapPin,
  Phone,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';

const STEPS = [
  { key: 'Pending', label: 'Submitted' },
  { key: 'Under Review', label: 'Under Review' },
  { key: 'Meet & Greet', label: 'Meet & Greet' },
  { key: 'Approved', label: 'Approved' },
];

const STATUS_BADGE = {
  Pending: 'bg-amber-100 text-amber-800',
  'Under Review': 'bg-indigo-100 text-indigo-700',
  'Meet & Greet': 'bg-purple-100 text-purple-700',
  Approved: 'bg-emerald-100 text-emerald-700',
  Rejected: 'bg-rose-100 text-rose-700',
  Withdrawn: 'bg-slate-100 text-slate-600',
};

function getStepIndex(status) {
  const idx = STEPS.findIndex((s) => s.key === status);
  return idx >= 0 ? idx : 0;
}

export function AdoptionTrackerCard({
  application,
  mode = 'applicant',
  onWithdraw,
  onStatusChange,
  onOpenCertificate,
}) {
  const [expanded, setExpanded] = useState(false);
  const [note, setNote] = useState(application.reviewerNote || '');
  const [meetDate, setMeetDate] = useState('');
  const [meetLocation, setMeetLocation] = useState('T. Dasarahalli PetVerse Center');
  const [showMeetForm, setShowMeetForm] = useState(false);

  const isClosedNegative = application.status === 'Rejected' || application.status === 'Withdrawn';
  const isActive = ['Pending', 'Under Review', 'Meet & Greet'].includes(application.status);
  const currentStep = getStepIndex(application.status);
  const timeline = application.timeline || [];

  return (
    <div className="rounded-2xl border border-[#e9defc] bg-[#fcfaff] p-5 transition hover:border-[#d5bdf8] hover:shadow-sm">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="flex items-start gap-4">
          {application.pet?.image && (
            <img
              src={application.pet.image}
              alt={application.pet.name}
              className="h-16 w-16 shrink-0 rounded-2xl border-2 border-white object-cover shadow-sm"
            />
          )}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-extrabold text-[#392c59]">
                {mode === 'reviewer'
                  ? `${application.fullName} → ${application.pet?.name || 'Pet'}`
                  : application.pet?.name || 'Pet Listing'}
              </h3>
              <span className="text-xs font-semibold text-[#8475a3]">
                · {application.pet?.breed}
              </span>
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#73688d]">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-[#8f68d2]" />
                Applied {new Date(application.createdAt).toLocaleDateString()}
              </span>
              <span className="inline-flex items-center gap-1">
                <Home className="h-3.5 w-3.5 text-[#8f68d2]" />
                {application.housingType}
              </span>
              {mode === 'reviewer' && (
                <span className="inline-flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5 text-[#8f68d2]" />
                  {application.phone} · {application.city}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-3.5 py-1 text-xs font-bold ${
              STATUS_BADGE[application.status] || 'bg-slate-100 text-slate-700'
            }`}
          >
            {application.status}
          </span>

          {application.status === 'Approved' && onOpenCertificate && (
            <button
              type="button"
              onClick={() => onOpenCertificate(application)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-gradient-to-r from-[#a77bea] to-[#7554c8] px-3.5 py-1 text-xs font-bold text-white shadow-sm hover:brightness-105"
            >
              <Award className="h-3.5 w-3.5" />
              Certificate
            </button>
          )}

          {mode === 'applicant' && isActive && onWithdraw && (
            <button
              type="button"
              onClick={() => onWithdraw(application._id)}
              className="cursor-pointer rounded-full border border-rose-200 px-3 py-1 text-xs font-bold text-rose-600 hover:bg-rose-50"
            >
              Withdraw
            </button>
          )}
        </div>
      </div>

      {/* 4-Step Visual Progress Stepper */}
      {!isClosedNegative ? (
        <div className="mt-5 rounded-2xl bg-white p-4 shadow-2xs">
          <div className="grid grid-cols-4 gap-2">
            {STEPS.map((step, idx) => {
              const reached = idx <= currentStep;
              const isCurrent = idx === currentStep;
              return (
                <div key={step.key} className="relative flex flex-col items-center text-center">
                  {idx < STEPS.length - 1 && (
                    <div
                      className={`absolute top-3.5 left-1/2 h-0.5 w-full ${
                        idx < currentStep ? 'bg-[#8f68d2]' : 'bg-[#ece4f9]'
                      }`}
                    />
                  )}
                  <div
                    className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold transition ${
                      reached
                        ? 'bg-gradient-to-r from-[#a77bea] to-[#7554c8] text-white shadow-sm'
                        : 'border border-[#e2d3f8] bg-[#f8f5ff] text-[#9b8cb9]'
                    } ${isCurrent ? 'ring-4 ring-[#e6e6fa]' : ''}`}
                  >
                    {reached ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                  </div>
                  <span
                    className={`mt-1.5 text-[11px] font-bold ${
                      reached ? 'text-[#56338f]' : 'text-[#9d90b8]'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>

          {application.meetAndGreetDate && (
            <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl bg-[#f5efff] px-3.5 py-2 text-xs font-semibold text-[#5b389d]">
              <span className="inline-flex items-center gap-1">
                <Sparkles className="h-3.5 w-3.5" />
                Meet & Greet: {new Date(application.meetAndGreetDate).toLocaleString()}
              </span>
              {application.meetAndGreetLocation && (
                <span className="inline-flex items-center gap-1 text-[#7152ae]">
                  <MapPin className="h-3.5 w-3.5" />
                  {application.meetAndGreetLocation}
                </span>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-rose-50/70 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
          <XCircle className="h-4 w-4 shrink-0" />
          <span>
            This application is {application.status.toLowerCase()}.
            {application.reviewerNote ? ` Note: ${application.reviewerNote}` : ''}
          </span>
        </div>
      )}

      {mode === 'reviewer' && (
        <div className="mt-3 rounded-xl bg-white p-3 text-xs text-[#544675]">
          <p className="font-bold text-[#56338f]">Adopter Statement:</p>
          <p className="mt-0.5 leading-relaxed">{application.reason}</p>
          {application.experience && (
            <p className="mt-1 text-[#7a6d99]">Experience: {application.experience}</p>
          )}
        </div>
      )}

      {application.reviewerNote && !isClosedNegative && (
        <p className="mt-3 rounded-xl bg-[#f4edff] px-3.5 py-2 text-xs font-semibold text-[#5b389d]">
          Reviewer Note: {application.reviewerNote}
        </p>
      )}

      {/* Reviewer Actions */}
      {mode === 'reviewer' && isActive && onStatusChange && (
        <div className="mt-4 space-y-2.5 border-t border-[#efe7fc] pt-3">
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional note for applicant..."
              className="min-w-[180px] flex-1 rounded-full border border-[#e5d9f4] bg-white px-3.5 py-1.5 text-xs outline-none focus:border-[#9565d8]"
            />
            <button
              type="button"
              onClick={() => onStatusChange(application._id, 'Under Review', { reviewerNote: note })}
              className="cursor-pointer rounded-full bg-indigo-50 px-3.5 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
            >
              Review
            </button>
            <button
              type="button"
              onClick={() => setShowMeetForm((prev) => !prev)}
              className="cursor-pointer rounded-full bg-purple-100 px-3.5 py-1.5 text-xs font-bold text-purple-700 hover:bg-purple-200"
            >
              Schedule Meet & Greet
            </button>
            <button
              type="button"
              onClick={() => onStatusChange(application._id, 'Approved', { reviewerNote: note })}
              className="cursor-pointer rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              Approve
            </button>
            <button
              type="button"
              onClick={() => onStatusChange(application._id, 'Rejected', { reviewerNote: note })}
              className="cursor-pointer rounded-full bg-rose-50 px-3.5 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-100"
            >
              Reject
            </button>
          </div>

          {showMeetForm && (
            <div className="grid grid-cols-1 gap-2 rounded-2xl bg-white p-3 sm:grid-cols-3">
              <input
                type="datetime-local"
                value={meetDate}
                onChange={(e) => setMeetDate(e.target.value)}
                className="rounded-xl border border-[#e5d9f4] px-3 py-1.5 text-xs outline-none focus:border-[#9565d8]"
              />
              <input
                type="text"
                value={meetLocation}
                onChange={(e) => setMeetLocation(e.target.value)}
                placeholder="Meet & Greet location"
                className="rounded-xl border border-[#e5d9f4] px-3 py-1.5 text-xs outline-none focus:border-[#9565d8]"
              />
              <button
                type="button"
                onClick={() => {
                  onStatusChange(application._id, 'Meet & Greet', {
                    reviewerNote: note,
                    meetAndGreetDate: meetDate || new Date(Date.now() + 86400000).toISOString(),
                    meetAndGreetLocation: meetLocation,
                  });
                  setShowMeetForm(false);
                }}
                className="cursor-pointer rounded-xl bg-[#7554c8] px-3 py-1.5 text-xs font-bold text-white hover:brightness-105"
              >
                Confirm Meet & Greet
              </button>
            </div>
          )}
        </div>
      )}

      {/* Expandable Activity Timeline */}
      <div className="mt-3 flex items-center justify-between border-t border-[#f0e8fc] pt-2.5">
        <button
          type="button"
          onClick={() => setExpanded((p) => !p)}
          className="inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-[#7554bd] hover:underline"
        >
          <Clock className="h-3.5 w-3.5" />
          Activity Timeline ({timeline.length || 1})
          {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
        <span className="text-[11px] text-[#9588b3]">
          Updated {new Date(application.updatedAt || application.createdAt).toLocaleDateString()}
        </span>
      </div>

      {expanded && (
        <div className="mt-3 space-y-2 border-l-2 border-[#d8c4f8] pl-4">
          {(timeline.length > 0
            ? timeline
            : [
                {
                  _id: 'init',
                  status: application.status,
                  note: 'Application recorded in PetVerse.',
                  updatedBy: application.fullName,
                  createdAt: application.createdAt,
                },
              ]
          ).map((ev) => (
            <div key={ev._id} className="rounded-xl bg-white px-3 py-2 text-xs shadow-2xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#56338f]">{ev.status}</span>
                <span className="text-[11px] text-[#8d7fa8]">
                  {new Date(ev.createdAt).toLocaleString()}
                </span>
              </div>
              {ev.note && <p className="mt-0.5 text-[#61557c]">{ev.note}</p>}
              {ev.updatedBy && (
                <p className="mt-0.5 text-[10px] font-semibold text-[#9a8cb8]">
                  By {ev.updatedBy}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
