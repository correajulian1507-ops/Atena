import React, { useState } from 'react';
import { CalendarPlus, X } from 'lucide-react';
import {
  AcademicActivity,
  ActivityPriority,
  Competency,
  DeliverableType,
  DeliveryPlatform,
} from '../types/academic';

interface ActivityFormModalProps {
  competencies: Competency[];
  initialActivity?: AcademicActivity | null;
  defaultCompetencyCode?: string;
  onClose: () => void;
  onSave: (payload: {
    id?: string;
    competencyCode: string;
    title: string;
    deliverableType: DeliverableType;
    platform: DeliveryPlatform;
    dueDate: string;
    dueTime: string;
    estimatedHours: number;
    priority: ActivityPriority;
    trimester: number;
    initialCriterion?: string;
    initialNote?: string;
    autoRemindDays?: number;
  }) => void;
}

export const ActivityFormModal: React.FC<ActivityFormModalProps> = ({
  competencies,
  initialActivity,
  defaultCompetencyCode,
  onClose,
  onSave,
}) => {
  const [competencyCode, setCompetencyCode] = useState(
    initialActivity?.competencyCode || defaultCompetencyCode || competencies[0]?.code || '210601014'
  );
  const selectedComp = competencies.find((c) => c.code === competencyCode);

  const [title, setTitle] = useState(initialActivity?.title || '');
  const [deliverableType, setDeliverableType] = useState<DeliverableType>(
    initialActivity?.deliverableType || 'Evidencia de Producto'
  );
  const [platform, setPlatform] = useState<DeliveryPlatform>(
    initialActivity?.platform || 'Zajuna'
  );
  const [dueDate, setDueDate] = useState(initialActivity?.dueDate || '2026-12-15');
  const [dueTime, setDueTime] = useState(initialActivity?.dueTime || '23:59');
  const [estimatedHours, setEstimatedHours] = useState(
    String(initialActivity?.estimatedHours || 6)
  );
  const [priority, setPriority] = useState<ActivityPriority>(
    initialActivity?.priority || 'alta'
  );
  const [trimester, setTrimester] = useState(
    String(initialActivity?.trimester || selectedComp?.trimester || 5)
  );
  const [initialCriterion, setInitialCriterion] = useState('');
  const [initialNote, setInitialNote] = useState('');
  const [autoRemindDays, setAutoRemindDays] = useState('1');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('Escribe el título de la entrega final o actividad.');
      return;
    }
    onSave({
      id: initialActivity?.id,
      competencyCode,
      title: title.trim(),
      deliverableType,
      platform,
      dueDate,
      dueTime,
      estimatedHours: Math.max(1, Number(estimatedHours) || 4),
      priority,
      trimester: Number(trimester) || 5,
      initialCriterion: initialCriterion.trim() || undefined,
      initialNote: initialNote.trim() || undefined,
      autoRemindDays: Number(autoRemindDays),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/45 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={initialActivity ? 'Editar entrega final' : 'Programar entrega final'}
    >
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative z-10 flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:max-w-lg sm:rounded-3xl">
        <div className="pt-3 sm:hidden">
          <div className="mx-auto h-1.5 w-10 rounded-full bg-slate-300" />
        </div>

        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              {initialActivity ? 'Editar entrega programada' : 'Programar nueva entrega final'}
            </h2>
            <p className="text-xs text-slate-500">
              TGO en Gestión Empresarial · SENA
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
            aria-label="Cerrar formulario"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
          {errorMsg && (
            <div className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Competencia del programa
            </label>
            <select
              value={competencyCode}
              onChange={(e) => {
                const code = e.target.value;
                setCompetencyCode(code);
                const found = competencies.find((c) => c.code === code);
                if (found) setTrimester(String(found.trimester));
              }}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            >
              {competencies.map((comp) => (
                <option key={comp.code} value={comp.code}>
                  {comp.code} · {comp.shortName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Título de la entrega o actividad final
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setErrorMsg('');
              }}
              placeholder="Ej. Entrega Final: Informe de Auditoría y Plan de Mejora"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Tipo de evidencia
              </label>
              <select
                value={deliverableType}
                onChange={(e) => setDeliverableType(e.target.value as DeliverableType)}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
              >
                <option value="Evidencia de Producto">Evidencia de Producto</option>
                <option value="Evidencia de Desempeño">Evidencia de Desempeño</option>
                <option value="Sustentación Final">Sustentación Final</option>
                <option value="Portafolio Digital">Portafolio Digital</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Medio de entrega
              </label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value as DeliveryPlatform)}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
              >
                <option value="Zajuna">Zajuna</option>
                <option value="Territorium">Territorium</option>
                <option value="Ambiente SENA">Ambiente SENA</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Fecha límite
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200 px-3 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Hora límite
              </label>
              <input
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200 px-3 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Trimestre</label>
              <select
                value={trimester}
                onChange={(e) => setTrimester(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
              >
                {[1, 2, 3, 4, 5, 6].map((t) => (
                  <option key={t} value={t}>
                    T{t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Horas est.</label>
              <input
                type="number"
                min={1}
                max={60}
                value={estimatedHours}
                onChange={(e) => setEstimatedHours(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200 px-3 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Prioridad</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as ActivityPriority)}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
              >
                <option value="alta">Alta</option>
                <option value="media">Media</option>
                <option value="baja">Baja</option>
              </select>
            </div>
          </div>

          {!initialActivity && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Primer criterio de evaluación (opcional)
                </label>
                <input
                  type="text"
                  value={initialCriterion}
                  onChange={(e) => setInitialCriterion(e.target.value)}
                  placeholder="Ej. Incluir tabla de indicadores de gestión en PDF"
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Nota clave inicial (opcional)
                </label>
                <textarea
                  rows={2}
                  value={initialNote}
                  onChange={(e) => setInitialNote(e.target.value)}
                  placeholder="Ej. El instructor revisará normas APA y viabilidad operativa..."
                  className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Recordatorio automático
                </label>
                <select
                  value={autoRemindDays}
                  onChange={(e) => setAutoRemindDays(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                >
                  <option value="1">Avisar 1 día antes</option>
                  <option value="2">Avisar 2 días antes</option>
                  <option value="3">Avisar 3 días antes</option>
                  <option value="7">Avisar 1 semana antes</option>
                  <option value="0">Sin recordatorio automático</option>
                </select>
              </div>
            </>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-700 px-5 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
            >
              <CalendarPlus className="h-4 w-4" />
              {initialActivity ? 'Guardar cambios' : 'Programar entrega'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
