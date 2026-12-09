import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileWarning,
  Film,
  LayoutDashboard,
  LogOut,
  Search,
  Users,
  X,
} from 'lucide-react';
import {
  AcademicActivity,
  ApprenticeProfile,
  Competency,
  MultimediaResource,
  ReviewStatus,
} from '../types/academic';
import {
  formatShortDateES,
  getNoteCategoryLabel,
  getStatusLabel,
} from '../utils/dateHelpers';
import { DynamicMediaPlayer } from './DynamicMediaPlayer';

interface AdminReviewDashboardProps {
  adminEmail: string;
  apprentices: ApprenticeProfile[];
  activities: AcademicActivity[];
  mediaResources: MultimediaResource[];
  competencies: Competency[];
  onSubmitReview: (
    activityId: string,
    reviewStatus: ReviewStatus,
    feedback: string
  ) => Promise<void>;
  onReturnToLanding: () => void;
  onSignOut: () => void;
}

type AdminTab = 'resumen' | 'aprendices' | 'entregas';

export const AdminReviewDashboard: React.FC<AdminReviewDashboardProps> = ({
  adminEmail,
  apprentices,
  activities,
  mediaResources,
  competencies,
  onSubmitReview,
  onReturnToLanding,
  onSignOut,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('resumen');
  const [selectedApprenticeUid, setSelectedApprenticeUid] = useState<string>('todos');
  const [reviewFilter, setReviewFilter] = useState<'todas' | ReviewStatus>('todas');
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectingId, setInspectingId] = useState<string | null>(null);
  const [draftReviewStatus, setDraftReviewStatus] =
    useState<ReviewStatus>('aprobada');
  const [draftFeedback, setDraftFeedback] = useState('');
  const [savingReview, setSavingReview] = useState(false);

  const pendingReviewCount = activities.filter(
    (a) => (a.reviewStatus || 'sin_revisar') === 'sin_revisar'
  ).length;
  const approvedCount = activities.filter(
    (a) => a.reviewStatus === 'aprobada'
  ).length;
  const adjustmentsCount = activities.filter(
    (a) => a.reviewStatus === 'requiere_ajustes'
  ).length;

  const filteredActivities = useMemo(() => {
    return [...activities]
      .filter((act) => {
        if (
          selectedApprenticeUid !== 'todos' &&
          act.ownerId !== selectedApprenticeUid
        ) {
          return false;
        }
        const rStatus = act.reviewStatus || 'sin_revisar';
        if (reviewFilter !== 'todas' && rStatus !== reviewFilter) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const match =
            act.title.toLowerCase().includes(q) ||
            (act.ownerName?.toLowerCase().includes(q) ?? false) ||
            act.competencyCode.toLowerCase().includes(q);
          if (!match) return false;
        }
        return true;
      })
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }, [activities, selectedApprenticeUid, reviewFilter, searchQuery]);

  const inspectingActivity =
    activities.find((a) => a.id === inspectingId) || null;

  const openInspector = (act: AcademicActivity) => {
    setInspectingId(act.id);
    setDraftReviewStatus(act.reviewStatus || 'sin_revisar');
    setDraftFeedback(act.reviewFeedback || '');
  };

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inspectingActivity) return;
    setSavingReview(true);
    try {
      await onSubmitReview(
        inspectingActivity.id,
        draftReviewStatus,
        draftFeedback.trim()
      );
      setInspectingId(null);
    } finally {
      setSavingReview(false);
    }
  };

  const getReviewLabel = (rs?: ReviewStatus) => {
    switch (rs) {
      case 'aprobada':
        return { text: 'Aprobada', cls: 'text-emerald-700' };
      case 'requiere_ajustes':
        return { text: 'Requiere ajustes', cls: 'text-amber-700' };
      default:
        return { text: 'Sin revisar', cls: 'text-slate-600' };
    }
  };

  const inspectingApprentice = apprentices.find(
    (ap) => ap.uid === inspectingActivity?.ownerId
  );
  const inspectingMedia = inspectingActivity
    ? mediaResources.filter(
        (m) =>
          m.ownerId === inspectingActivity.ownerId &&
          (m.activityId === inspectingActivity.id ||
            m.competencyCode === inspectingActivity.competencyCode)
      )
    : [];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20 lg:pb-10">
      {/* Top Bar Contract: Single row, 3 zones */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-[52px] max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:h-16">
          <button
            type="button"
            onClick={() => setActiveTab('resumen')}
            className="font-display text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Ruta SENA
          </button>

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Navegación administrador">
            {(
              [
                { id: 'resumen', label: 'Panorama' },
                { id: 'aprendices', label: 'Aprendices' },
                { id: 'entregas', label: 'Entregas por revisar' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative py-5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === tab.id
                    ? 'font-semibold text-slate-900'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 bg-slate-900" />
                )}
              </button>
            ))}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={onReturnToLanding}
              className="inline-flex min-h-[40px] lg:min-h-[44px] items-center gap-2 rounded-xl bg-slate-900 px-3.5 lg:px-4 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              Cambiar rol
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
        {/* Context bar below header */}
        <div className="mb-6 flex flex-col justify-between gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold text-emerald-700">
              Consola del Administrador Único · {adminEmail}
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Revisión centralizada de aprendices
            </h1>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex min-h-[40px] items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:self-auto"
          >
            <LogOut className="h-3.5 w-3.5" />
            Cerrar sesión
          </button>
        </div>

        {/* Metrics row */}
        <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-4">
            <p className="text-xs text-slate-500">Aprendices activos</p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900">
              {apprentices.length}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">Con ficha registrada</p>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-4">
            <p className="text-xs text-slate-500">Pendientes de revisión</p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-amber-700">
              {pendingReviewCount}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">De {activities.length} totales</p>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-4">
            <p className="text-xs text-slate-500">Requieren ajustes</p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-rose-700">
              {adjustmentsCount}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">Con observaciones</p>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-4">
            <p className="text-xs text-slate-500">Entregas aprobadas</p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-700">
              {approvedCount}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              {mediaResources.length} recursos multimedia
            </p>
          </div>
        </div>

        {(activeTab === 'resumen' || activeTab === 'aprendices') && (
          <section className="mb-8 rounded-2xl border border-slate-200/90 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Directorio de aprendices
                </h2>
                <p className="text-xs text-slate-500">
                  Selecciona un aprendiz para filtrar sus entregas, notas claves y evidencias multimedia.
                </p>
              </div>
              {selectedApprenticeUid !== 'todos' && (
                <button
                  type="button"
                  onClick={() => setSelectedApprenticeUid('todos')}
                  className="min-h-[38px] rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Ver todos los aprendices
                </button>
              )}
            </div>

            {apprentices.length === 0 ? (
              <div className="py-10 text-center">
                <Users className="mx-auto h-8 w-8 text-slate-300" />
                <p className="mt-2 text-sm font-medium text-slate-700">
                  Aún no hay aprendices registrados en Firestore
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Cuando los aprendices ingresen desde la página de inicio con su cuenta Google y completen su ficha, aparecerán aquí.
                </p>
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                {apprentices.map((ap) => {
                  const apActs = activities.filter((a) => a.ownerId === ap.uid);
                  const apApproved = apActs.filter(
                    (a) => a.reviewStatus === 'aprobada'
                  ).length;
                  const apPending = apActs.filter(
                    (a) => (a.reviewStatus || 'sin_revisar') === 'sin_revisar'
                  ).length;
                  const isSelected = selectedApprenticeUid === ap.uid;

                  return (
                    <button
                      key={ap.uid}
                      type="button"
                      onClick={() => {
                        setSelectedApprenticeUid(isSelected ? 'todos' : ap.uid);
                        if (activeTab === 'aprendices') setActiveTab('entregas');
                      }}
                      className={`rounded-2xl border p-4 text-left transition-all ${
                        isSelected
                          ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="font-mono font-semibold text-emerald-700">
                          Ficha {ap.fichaNumber}
                        </span>
                        <span>
                          {ap.gaesGroup} · Trim. {ap.trimester}
                        </span>
                      </div>
                      <h3 className="mt-1.5 font-display text-base font-bold text-slate-900">
                        {ap.displayName}
                      </h3>
                      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 font-mono text-xs tabular-nums text-slate-600">
                        <span>{apActs.length} entregas</span>
                        <span className="text-amber-700">{apPending} por revisar</span>
                        <span className="text-emerald-700">{apApproved} aprobadas</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {(activeTab === 'resumen' || activeTab === 'entregas') && (
          <section className="space-y-4">
            <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar por aprendiz, competencia o entrega..."
                  className="min-h-[44px] w-full rounded-xl bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/20"
                />
              </div>

              <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1 no-scrollbar">
                {(
                  [
                    { id: 'todas', label: 'Todas' },
                    { id: 'sin_revisar', label: 'Sin revisar' },
                    { id: 'requiere_ajustes', label: 'Ajustes' },
                    { id: 'aprobada', label: 'Aprobadas' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setReviewFilter(tab.id)}
                    className={`min-h-[38px] rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                      reviewFilter === tab.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredActivities.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center">
                <ClipboardCheck className="mx-auto h-8 w-8 text-slate-300" />
                <p className="mt-2 text-sm font-medium text-slate-700">
                  No hay entregas registradas bajo este filtro
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredActivities.map((act) => {
                  const rev = getReviewLabel(act.reviewStatus);
                  const comp = competencies.find((c) => c.code === act.competencyCode);
                  const doneCount = act.checklist.filter((c) => c.done).length;
                  const mediaCount = mediaResources.filter(
                    (m) =>
                      m.ownerId === act.ownerId &&
                      (m.activityId === act.id || m.competencyCode === act.competencyCode)
                  ).length;

                  return (
                    <article
                      key={act.id}
                      className="rounded-2xl border border-slate-200/90 bg-white transition-all hover:border-slate-300"
                    >
                      <button
                        type="button"
                        onClick={() => openInspector(act)}
                        className="w-full p-4 text-left sm:p-5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-semibold text-slate-900">
                              {act.ownerName || 'Aprendiz'}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono text-emerald-700">
                              {act.competencyCode}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{comp?.shortName}</span>
                          </div>

                          <span className={`inline-flex items-center gap-1 font-semibold ${rev.cls}`}>
                            {act.reviewStatus === 'aprobada' && (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            )}
                            {act.reviewStatus === 'requiere_ajustes' && (
                              <FileWarning className="h-3.5 w-3.5" />
                            )}
                            {(!act.reviewStatus || act.reviewStatus === 'sin_revisar') && (
                              <Clock className="h-3.5 w-3.5" />
                            )}
                            {rev.text}
                          </span>
                        </div>

                        <h3 className="mt-1.5 font-display text-base font-bold text-slate-900">
                          {act.title}
                        </h3>

                        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
                          <span className="font-mono tabular-nums">
                            Entrega: {formatShortDateES(act.dueDate)} · {act.platform} · Estado:{' '}
                            {getStatusLabel(act.status)}
                          </span>
                          <span className="font-mono tabular-nums text-slate-500">
                            {doneCount}/{act.checklist.length} criterios · {act.notes.length} notas ·{' '}
                            {mediaCount} media
                          </span>
                        </div>

                        {act.reviewFeedback && (
                          <p className="mt-2.5 border-t border-slate-100 pt-2.5 text-xs text-slate-700">
                            <strong>Tu observación:</strong> {act.reviewFeedback}
                          </p>
                        )}
                      </button>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </main>

      {/* Mobile Bottom Nav */}
      <nav
        aria-label="Navegación móvil administrador"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md lg:hidden"
      >
        <div className="grid h-[60px] grid-cols-3 items-center">
          {(
            [
              { id: 'resumen', label: 'Panorama', icon: <LayoutDashboard className="h-5 w-5" /> },
              { id: 'aprendices', label: 'Aprendices', icon: <Users className="h-5 w-5" /> },
              { id: 'entregas', label: 'Entregas', icon: <ClipboardCheck className="h-5 w-5" /> },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 ${
                activeTab === item.id ? 'text-slate-900' : 'text-slate-500'
              }`}
            >
              {item.icon}
              <span className="text-[11px] font-medium">{item.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Admin Review Inspector Drawer / Bottom Sheet */}
      {inspectingActivity && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/45 backdrop-blur-xs md:items-stretch md:justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Revisión de entrega"
        >
          <div
            className="absolute inset-0"
            onClick={() => setInspectingId(null)}
            aria-hidden="true"
          />

          <div className="relative z-10 flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl md:h-full md:max-h-none md:max-w-xl md:rounded-none md:rounded-l-3xl">
            <div className="pt-3 md:hidden">
              <div className="mx-auto h-1.5 w-10 rounded-full bg-slate-300" />
            </div>

            <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
              <div>
                <p className="text-xs text-slate-500">
                  <strong className="text-slate-900">
                    {inspectingActivity.ownerName}
                  </strong>
                  {inspectingApprentice && (
                    <>
                      {' '}
                      · Ficha {inspectingApprentice.fichaNumber} ·{' '}
                      {inspectingApprentice.gaesGroup}
                    </>
                  )}
                </p>
                <h2 className="mt-1 font-display text-lg font-bold text-slate-900">
                  {inspectingActivity.title}
                </h2>
                <p className="mt-0.5 font-mono text-xs text-slate-500">
                  {inspectingActivity.competencyCode} · {formatShortDateES(inspectingActivity.dueDate)} ·{' '}
                  {getStatusLabel(inspectingActivity.status)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectingId(null)}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
                aria-label="Cerrar revisión"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
              {/* Apprentice Checklist */}
              <div>
                <h3 className="text-xs font-semibold text-slate-700">
                  Criterios RAP completados por el aprendiz
                </h3>
                <div className="mt-2 divide-y divide-slate-100 border-y border-slate-100">
                  {inspectingActivity.checklist.length === 0 ? (
                    <p className="py-3 text-xs text-slate-500">Sin criterios registrados.</p>
                  ) : (
                    inspectingActivity.checklist.map((item) => (
                      <div key={item.id} className="flex items-center gap-2.5 py-2.5 text-sm">
                        <CheckCircle2
                          className={`h-4 w-4 shrink-0 ${
                            item.done ? 'text-emerald-600' : 'text-slate-300'
                          }`}
                        />
                        <span className={item.done ? 'text-slate-900' : 'text-slate-500'}>
                          {item.text}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Apprentice Notes */}
              <div>
                <h3 className="text-xs font-semibold text-slate-700">
                  Notas claves del aprendiz
                </h3>
                <div className="mt-2 space-y-2.5">
                  {inspectingActivity.notes.length === 0 ? (
                    <p className="text-xs text-slate-500">Sin notas claves.</p>
                  ) : (
                    inspectingActivity.notes.map((n) => (
                      <div key={n.id} className="rounded-xl bg-slate-50 p-3.5">
                        <p className="text-xs font-semibold text-emerald-700">
                          {getNoteCategoryLabel(n.category)} · {n.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-700">
                          {n.content}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Multimedia Preview */}
              <div>
                <h3 className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <Film className="h-3.5 w-3.5 text-emerald-700" />
                  Multimedia vinculada ({inspectingMedia.length})
                </h3>
                <div className="mt-2 space-y-3">
                  {inspectingMedia.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      El aprendiz no ha adjuntado recursos multimedia en esta competencia.
                    </p>
                  ) : (
                    inspectingMedia.slice(0, 2).map((res) => (
                      <DynamicMediaPlayer key={res.id} resource={res} />
                    ))
                  )}
                </div>
              </div>

              {/* Official Admin Review Form */}
              <form
                onSubmit={handleSaveReview}
                className="space-y-4 border-t border-slate-200 pt-5"
              >
                <h3 className="font-display text-base font-bold text-slate-900">
                  Dictamen de revisión del Administrador
                </h3>

                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'sin_revisar', label: 'Sin revisar' },
                      { id: 'requiere_ajustes', label: 'Ajustes' },
                      { id: 'aprobada', label: 'Aprobar' },
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setDraftReviewStatus(st.id)}
                      className={`min-h-[44px] rounded-xl border text-xs font-semibold transition-colors ${
                        draftReviewStatus === st.id
                          ? st.id === 'aprobada'
                            ? 'border-emerald-700 bg-emerald-700 text-white'
                            : st.id === 'requiere_ajustes'
                              ? 'border-amber-600 bg-amber-600 text-white'
                              : 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Observaciones para el aprendiz
                  </label>
                  <textarea
                    rows={3}
                    value={draftFeedback}
                    onChange={(e) => setDraftFeedback(e.target.value)}
                    placeholder="Indica si la evidencia cumple con la norma técnica o qué ajustes debe realizar antes de la sustentación..."
                    className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingReview}
                  className="min-h-[48px] w-full rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
                >
                  {savingReview ? 'Guardando dictamen...' : 'Guardar revisión oficial'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
