import React from 'react';
import {
  Calendar,
  FileText,
  MapPin,
  ShieldCheck,
  AlertTriangle,
  Clock
} from 'lucide-react';

export default function TimelineView() {
  const events = [
    {
      year: '2020',
      title: 'Original Land Record',
      description:
        'Khasra parcel recorded in the revenue database with agricultural land-use classification.',
      icon: FileText,
      status: 'Verified',
      type: 'normal'
    },
    {
      year: '2021',
      title: 'Cadastral Boundary Verified',
      description:
        'Parcel boundary cross-checked with cadastral GIS records and existing revenue maps.',
      icon: MapPin,
      status: 'Verified',
      type: 'normal'
    },
    {
      year: '2023',
      title: 'Mutation Record Updated',
      description:
        'Revenue record updated after a registered transaction. Entity and ownership records reconciled.',
      icon: ShieldCheck,
      status: 'Verified',
      type: 'normal'
    },
    {
      year: '2025',
      title: 'Anomaly Detected',
      description:
        'Automated integrity analysis identified a potential discrepancy between revenue and spatial records.',
      icon: AlertTriangle,
      status: 'Under Scrutiny',
      type: 'warning'
    },
    {
      year: '2026',
      title: 'Satellite Change Detection',
      description:
        'Recent satellite imagery indicates construction and possible boundary changes requiring field verification.',
      icon: MapPin,
      status: 'High Priority',
      type: 'danger'
    }
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
            <Clock className="w-5 h-5 text-amber-400" />
          </div>

          <div>
            <h2 className="text-lg font-bold text-white">
              Land Record Timeline
            </h2>

            <p className="text-xs text-slate-400">
              Chronological history of revenue, GIS and AI-detected land
              integrity events.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
        <div className="relative">
          <div className="absolute left-5 top-2 bottom-2 w-px bg-slate-700"></div>

          <div className="space-y-8">
            {events.map((event, index) => {
              const Icon = event.icon;

              return (
                <div
                  key={index}
                  className="relative flex gap-5"
                >
                  <div
                    className={`relative z-10 w-10 h-10 rounded-full border flex items-center justify-center shrink-0 ${
                      event.type === 'danger'
                        ? 'bg-red-500/10 border-red-500/40'
                        : event.type === 'warning'
                        ? 'bg-amber-500/10 border-amber-500/40'
                        : 'bg-emerald-500/10 border-emerald-500/40'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 ${
                        event.type === 'danger'
                          ? 'text-red-400'
                          : event.type === 'warning'
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                      }`}
                    />
                  </div>

                  <div className="flex-1 bg-slate-950 border border-slate-800 rounded-xl p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-mono font-bold text-amber-400">
                          {event.year}
                        </span>

                        <h3 className="text-sm font-bold text-white mt-1">
                          {event.title}
                        </h3>
                      </div>

                      <span
                        className={`w-fit text-[10px] px-2 py-1 rounded-full border font-bold ${
                          event.type === 'danger'
                            ? 'bg-red-500/10 text-red-400 border-red-500/30'
                            : event.type === 'warning'
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                            : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                        }`}
                      >
                        {event.status}
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 mt-3 leading-relaxed">
                      {event.description}
                    </p>

                    <div className="flex items-center gap-1.5 mt-3 text-[10px] text-slate-500">
                      <Calendar className="w-3 h-3" />
                      <span>Recorded in Bhu-Drishti AI Integrity Timeline</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}