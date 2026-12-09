import React, { useState } from 'react';
import { Bell, BellRing, CheckCircle2, Clock, Plus } from 'lucide-react';
import { AcademicActivity, Competency } from '../types/academic';
import { formatDateTimeES, getDaysRemaining } from '../utils/dateHelpers';

interface RemindersViewProps {
  activities: AcademicActivity[];
  competencies: Competency[];
  onToggleAck: (activityId: string, reminderId: string) => void;
  onSnoozeReminder: (activityId: string, reminderId: string, addDays: number) => void;
  onAddReminder: (activityId: string, label: string, triggerDate: string, leadDays: number) => void;
  onSelectActivity: (activityId: string) => void;
  onTestAlert: (message: string) => void;
}

export const RemindersView: React.FC<RemindersViewProps> = ({
  activities,
  competencies,
  onToggleAck,
  onSnoozeReminder,
  onAddReminder,
  onSelectActivity,
  onTestAlert,
}) => {
  const [selectedActivityId, setSelectedActivityId] = useState(
    activities[0]?.id || ''
  );
  const [newLabel, setNewLabel] = useState('');
  const [newDateTime, setNewDateTime] = useState('2026-12-10T09:00');
  const [filterMode, setFilterMode] = useState<'pendientes' | 'atendidos'>('pendientes');

  const allReminders = activities
    .flatMap((act) => {
      const comp = competencies.find((c) => c.code === act.competencyCode);
      return act.reminders.map((rem) => ({
        ...rem,
        activityTitle: act.title,
        dueDate: act.dueDate,
        competencyCode: act.competencyCode,
        competencyName: comp?.shortName || act.competencyCode,
      }));
    })
    .sort((a, b) => a.triggerDate.localeCompare(b.triggerDate));

  const visibleReminders = allReminders.filter((r) =>
    filterMode === 'pendientes' ? !r.acknowledged : r.acknowledged
  );

  const pendingCount = allReminders.filter((r) => !r.acknowledged).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedActivityId || !newLabel.trim() || !newDateTime) return;
    onAddReminder(selectedActivityId, newLabel.trim(), newDateTime, 0);
    setNewLabel('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Recordatorios y alertas académicas
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Anticipa cierres en Zajuna y ensayos de sustentación antes de la fecha límite.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onTestAlert(
              pendingCount > 0
                ? `Tienes ${pendingCount} recordatorios activos para tus próximas entregas SENA.`
                : 'Tus alertas académicas están al día. No hay avisos pendientes.'
            )
          }
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          <BellRing className="h-4 w-4 text-emerald-700" />
          Probar aviso inmediato
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Create reminder card */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 lg:col-span-4 lg:self-start">
          <h3 className="font-display text-base font-bold text-slate-900">
            Programar nuevo aviso
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Asocia un recordatorio puntual a cualquiera de tus entregas programadas.
          </p>

          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Entrega asociada
              </label>
              <select
                value={selectedActivityId}
                onChange={(e) => setSelectedActivityId(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
              >
                {activities.map((act) => (
                  <option key={act.id} value={act.id}>
                    {act.competencyCode} · {act.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Mensaje del recordatorio
              </label>
              <input
                type="text"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="Ej. Exportar PDF final y verificar firma GAES"
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Fecha y hora del aviso
              </label>
              <input
                type="datetime-local"
                value={newDateTime}
                onChange={(e) => setNewDateTime(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200 px-3 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
            >
              <Plus className="h-4 w-4" />
              Guardar recordatorio
            </button>
          </form>
        </section>

        {/* Right: Reminders list */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setFilterMode('pendientes')}
                className={`min-h-[40px] rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  filterMode === 'pendientes'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Activos ({pendingCount})
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('atendidos')}
                className={`min-h-[40px] rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  filterMode === 'atendidos'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Atendidos ({allReminders.length - pendingCount})
              </button>
            </div>

            <span className="font-mono text-xs tabular-nums text-slate-500">
              {visibleReminders.length} mostrados
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {visibleReminders.length === 0 ? (
              <div className="py-12 text-center">
                <Bell className="mx-auto h-8 w-8 text-slate-300" />
                <p className="mt-2.5 text-sm font-medium text-slate-700">
                  {filterMode === 'pendientes'
                    ? 'No tienes recordatorios pendientes'
                    : 'Aún no has marcado recordatorios como atendidos'}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Programa un aviso a la izquierda o desde el detalle de cualquier entrega.
                </p>
              </div>
            ) : (
              visibleReminders.map((rem) => {
                const triggerDay = rem.triggerDate.split('T')[0];
                const daysLeft = getDaysRemaining(triggerDay);
                const urgent = !rem.acknowledged && daysLeft <= 1;

                return (
                  <div
                    key={rem.id}
                    className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-emerald-700">
                          {rem.competencyCode}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{rem.competencyName}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-mono font-medium tabular-nums ${
                            urgent ? 'text-rose-700' : 'text-slate-600'
                          }`}
                        >
                          {formatDateTimeES(rem.triggerDate)}
                        </span>
                      </div>

                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {rem.label}
                      </p>

                      <button
                        type="button"
                        onClick={() => onSelectActivity(rem.activityId)}
                        className="mt-1 text-left text-xs font-medium text-slate-500 underline-offset-2 hover:text-emerald-700 hover:underline"
                      >
                        Entrega: {rem.activityTitle}
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {!rem.acknowledged && (
                        <button
                          type="button"
                          onClick={() => onSnoozeReminder(rem.activityId, rem.id, 1)}
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
                        >
                          <Clock className="h-3.5 w-3.5" />
                          Posponer 1d
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onToggleAck(rem.activityId, rem.id)}
                        className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                          rem.acknowledged
                            ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            : 'bg-emerald-700 text-white hover:bg-emerald-800'
                        }`}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        {rem.acknowledged ? 'Reactivar' : 'Atendido'}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
