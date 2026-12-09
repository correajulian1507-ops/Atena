import React, { useState } from 'react';
import { BookOpen, CalendarPlus, ChevronRight } from 'lucide-react';
import { AcademicActivity, Competency } from '../types/academic';

interface CompetenciesViewProps {
  competencies: Competency[];
  activities: AcademicActivity[];
  onFilterByCompetency: (code: string) => void;
  onScheduleForCompetency: (code: string) => void;
}

export const CompetenciesView: React.FC<CompetenciesViewProps> = ({
  competencies,
  activities,
  onFilterByCompetency,
  onScheduleForCompetency,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 text-balance">
            Competencias TGO en Gestión Empresarial
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Consulta los resultados de aprendizaje (RAP), docentes asignados y el avance de tus entregas finales por norma de competencia laboral SENA.
          </p>
        </div>
        <span className="font-mono text-xs tabular-nums text-slate-500">
          {competencies.length} competencias activas
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {competencies.map((comp) => {
          const compActivities = activities.filter((a) => a.competencyCode === comp.code);
          const completed = compActivities.filter((a) => a.status === 'entregada').length;
          const pct =
            compActivities.length > 0
              ? Math.round((completed / compActivities.length) * 100)
              : 0;
          const showImg = comp.coverImage && !failedImages[comp.code];

          return (
            <article
              key={comp.code}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition-shadow hover:shadow-md"
            >
              <div className="relative h-36 w-full overflow-hidden bg-slate-100">
                {showImg ? (
                  <img
                    src={comp.coverImage}
                    alt={comp.shortName}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [comp.code]: true }))
                    }
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-between bg-gradient-to-br from-emerald-900 via-emerald-800 to-slate-900 p-5 text-white">
                    <div>
                      <span className="font-mono text-xs text-emerald-300">
                        NCL {comp.code}
                      </span>
                      <p className="mt-1 font-display text-base font-bold">
                        {comp.shortName}
                      </p>
                    </div>
                    <BookOpen className="h-8 w-8 text-emerald-300/70" />
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-semibold text-emerald-700">
                    {comp.code}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Trimestre {comp.trimester}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{comp.totalHours}h</span>
                </div>

                <h3 className="mt-1.5 font-display text-base font-bold text-slate-900">
                  {comp.shortName}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                  {comp.fullName}
                </p>

                <div className="mt-4 border-t border-slate-100 pt-3">
                  <p className="text-xs text-slate-500">
                    <span className="font-medium text-slate-700">Enfoque RAP:</span>{' '}
                    {comp.rapSummary}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    <span className="font-medium text-slate-700">Instructor:</span>{' '}
                    {comp.instructor}
                  </p>
                </div>

                <div className="mt-auto pt-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600">
                      Entregas: <strong className="font-mono tabular-nums">{completed}/{compActivities.length}</strong>
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-emerald-700">
                      {pct}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-600 transition-[width] duration-200"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onFilterByCompetency(comp.code)}
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap"
                    >
                      Ver entregas
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onScheduleForCompetency(comp.code)}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 whitespace-nowrap shrink-0"
                    >
                      <CalendarPlus className="h-3.5 w-3.5" />
                      Programar
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
