import React, { useState } from 'react';
import {
  Bell,
  Check,
  CheckCircle2,
  Clock,
  FileUp,
  NotebookPen,
  Pencil,
  Pin,
  Plus,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import {
  AcademicActivity,
  ActivityStatus,
  Competency,
  MultimediaResource,
  NoteCategory,
} from '../types/academic';
import {
  formatDateTimeES,
  formatShortDateES,
  getDueLabel,
  getNoteCategoryLabel,
  getStatusLabel,
} from '../utils/dateHelpers';
import { DynamicMediaPlayer } from './DynamicMediaPlayer';

interface ActivityDetailSheetProps {
  activity: AcademicActivity;
  competency?: Competency;
  linkedMedia: MultimediaResource[];
  onClose: () => void;
  onEdit: (activity: AcademicActivity) => void;
  onDelete: (activityId: string) => void;
  onStatusChange: (activityId: string, status: ActivityStatus) => void;
  onToggleChecklist: (activityId: string, itemId: string) => void;
  onAddChecklistItem: (activityId: string, text: string) => void;
  onAddNote: (
    activityId: string,
    title: string,
    content: string,
    category: NoteCategory
  ) => void;
  onTogglePinNote: (activityId: string, noteId: string) => void;
  onDeleteNote: (activityId: string, noteId: string) => void;
  onAddReminder: (activityId: string, label: string, triggerDate: string, leadDays: number) => void;
  onToggleReminderAck: (activityId: string, reminderId: string) => void;
  onAttachLocalMedia: (activityId: string, competencyCode: string, file: File) => void;
}

type DetailTab = 'criterios' | 'notas' | 'avisos' | 'media';

export const ActivityDetailSheet: React.FC<ActivityDetailSheetProps> = ({
  activity,
  competency,
  linkedMedia,
  onClose,
  onEdit,
  onDelete,
  onStatusChange,
  onToggleChecklist,
  onAddChecklistItem,
  onAddNote,
  onTogglePinNote,
  onDeleteNote,
  onAddReminder,
  onToggleReminderAck,
  onAttachLocalMedia,
}) => {
  const [activeTab, setActiveTab] = useState<DetailTab>('criterios');
  const [newCheckText, setNewCheckText] = useState('');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteCategory, setNoteCategory] = useState<NoteCategory>('tip');
  const [remLabel, setRemLabel] = useState('Revisión previa de entrega');
  const [remDateTime, setRemDateTime] = useState(`${activity.dueDate}T18:00`);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const dueInfo = getDueLabel(activity.dueDate, activity.status);
  const doneCount = activity.checklist.filter((c) => c.done).length;
  const totalCount = activity.checklist.length;
  const progressPct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  const handleCheckSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCheckText.trim()) return;
    onAddChecklistItem(activity.id, newCheckText.trim());
    setNewCheckText('');
  };

  const handleNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;
    onAddNote(activity.id, noteTitle.trim(), noteContent.trim(), noteCategory);
    setNoteTitle('');
    setNoteContent('');
  };

  const handleQuickReminder = (leadDays: number, label: string) => {
    const [y, m, d] = activity.dueDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() - leadDays);
    const yyyy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    onAddReminder(activity.id, label, `${yyyy}-${mm}-${dd}T09:00`, leadDays);
  };

  const handleCustomReminderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!remLabel.trim() || !remDateTime) return;
    onAddReminder(activity.id, remLabel.trim(), remDateTime, 0);
    setRemLabel('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onAttachLocalMedia(activity.id, activity.competencyCode, file);
      e.target.value = '';
    }
  };

  const dueToneText =
    dueInfo.tone === 'rose'
      ? 'text-rose-700'
      : dueInfo.tone === 'amber'
        ? 'text-amber-700'
        : dueInfo.tone === 'emerald'
          ? 'text-emerald-700'
          : 'text-slate-600';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/45 backdrop-blur-xs md:items-stretch md:justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={activity.title}
    >
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative z-10 flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl md:h-full md:max-h-none md:max-w-xl md:rounded-none md:rounded-l-3xl">
        {/* Grab handle mobile */}
        <div className="pt-3 md:hidden">
          <div className="mx-auto h-1.5 w-10 rounded-full bg-slate-300" />
        </div>

        {/* Header */}
        <div className="border-b border-slate-100 px-5 pb-4 pt-3 sm:px-6 sm:pt-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                <span className="font-mono font-medium text-slate-700">
                  {activity.competencyCode}
                </span>
                <span aria-hidden="true">·</span>
                <span>Trimestre {activity.trimester}</span>
                <span aria-hidden="true">·</span>
                <span>{activity.platform}</span>
                <span aria-hidden="true">·</span>
                <span className={`font-semibold ${dueToneText}`}>{dueInfo.text}</span>
              </div>
              <h2 className="mt-1.5 font-display text-lg font-bold leading-snug text-slate-900 text-balance sm:text-xl">
                {activity.title}
              </h2>
              {competency && (
                <p className="mt-1 text-xs text-slate-500">{competency.shortName} · Instructor: {competency.instructor}</p>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
              aria-label="Cerrar detalle"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Schedule meta + Status switcher */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 font-mono text-xs tabular-nums text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                {formatShortDateES(activity.dueDate)} · {activity.dueTime}
              </span>
              <span aria-hidden="true">·</span>
              <span>{activity.estimatedHours}h proyectadas</span>
            </div>

            <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
              {(['pendiente', 'en_curso', 'entregada'] as ActivityStatus[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  disabled={activity.reviewStatus === 'aprobada'}
                  onClick={() => onStatusChange(activity.id, st)}
                  className={`min-h-[36px] rounded-lg px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 ${
                    activity.status === st
                      ? st === 'entregada'
                        ? 'bg-emerald-700 text-white shadow-xs'
                        : 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {getStatusLabel(st)}
                </button>
              ))}
            </div>
          </div>

          {activity.reviewStatus && activity.reviewStatus !== 'sin_revisar' && (
            <div
              className={`mt-3 rounded-xl px-3.5 py-2.5 text-xs ${
                activity.reviewStatus === 'aprobada'
                  ? 'bg-emerald-50 text-emerald-900'
                  : 'bg-amber-50 text-amber-900'
              }`}
            >
              <p className="font-semibold">
                {activity.reviewStatus === 'aprobada'
                  ? 'Entrega aprobada por el Administrador (registro bloqueado)'
                  : 'El Administrador solicitó ajustes en esta entrega'}
              </p>
              {activity.reviewFeedback && (
                <p className="mt-1 leading-relaxed">{activity.reviewFeedback}</p>
              )}
            </div>
          )}

          {/* Detail Navigation Tabs */}
          <div className="mt-4 grid grid-cols-4 gap-1 rounded-xl bg-slate-100 p-1">
            {(
              [
                { id: 'criterios', label: `Criterios (${doneCount}/${totalCount})` },
                { id: 'notas', label: `Notas (${activity.notes.length})` },
                { id: 'avisos', label: `Avisos (${activity.reminders.length})` },
                { id: 'media', label: `Media (${linkedMedia.length})` },
              ] as { id: DetailTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[40px] rounded-lg px-2 text-xs font-medium transition-colors truncate ${
                  activeTab === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {activeTab === 'criterios' && (
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span className="font-medium text-slate-800">Avance de criterios de entrega</span>
                  <span className="font-mono font-semibold tabular-nums text-emerald-700">
                    {progressPct}%
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-[width] duration-200"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              <div className="divide-y divide-slate-100 border-y border-slate-100">
                {activity.checklist.length === 0 ? (
                  <p className="py-6 text-center text-sm text-slate-500">
                    Aún no hay criterios registrados para esta entrega.
                  </p>
                ) : (
                  activity.checklist.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onToggleChecklist(activity.id, item.id)}
                      className="flex min-h-[52px] w-full items-start gap-3 py-3 text-left transition-colors hover:bg-slate-50/70"
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                          item.done
                            ? 'border-emerald-700 bg-emerald-700 text-white'
                            : 'border-slate-300 bg-white text-transparent'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                      </span>
                      <span
                        className={`text-sm leading-snug ${
                          item.done ? 'text-slate-400 line-through' : 'text-slate-800'
                        }`}
                      >
                        {item.text}
                      </span>
                    </button>
                  ))
                )}
              </div>

              <form onSubmit={handleCheckSubmit} className="flex gap-2">
                <input
                  type="text"
                  value={newCheckText}
                  onChange={(e) => setNewCheckText(e.target.value)}
                  placeholder="Agregar criterio o RAP por validar..."
                  className="min-h-[44px] flex-1 rounded-xl border border-slate-200 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  <Plus className="h-4 w-4" />
                  Añadir
                </button>
              </form>
            </div>
          )}

          {activeTab === 'notas' && (
            <div className="space-y-6">
              <form onSubmit={handleNoteSubmit} className="space-y-3 border-b border-slate-100 pb-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">Nueva nota clave</span>
                  <div className="flex gap-1">
                    {(['tip', 'rubrica', 'normativa', 'sustentacion'] as NoteCategory[]).map(
                      (cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setNoteCategory(cat)}
                          className={`min-h-[32px] rounded-lg px-2 text-[11px] font-medium transition-colors whitespace-nowrap ${
                            noteCategory === cat
                              ? 'bg-emerald-700 text-white'
                              : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {getNoteCategoryLabel(cat)}
                        </button>
                      )
                    )}
                  </div>
                </div>
                <input
                  type="text"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="Título breve (ej. Fórmulas financieras o cita GTC 185)"
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none"
                />
                <textarea
                  rows={3}
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Anota indicaciones del instructor, criterios de rúbrica o puntos clave para sustentar..."
                  className="w-full rounded-xl border border-slate-200 p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
                >
                  <NotebookPen className="h-4 w-4" />
                  Guardar nota clave
                </button>
              </form>

              <div className="divide-y divide-slate-100">
                {activity.notes.length === 0 ? (
                  <p className="py-6 text-center text-sm text-slate-500">
                    Sin notas registradas aún. Agrega tips o requisitos de rúbrica arriba.
                  </p>
                ) : (
                  [...activity.notes]
                    .sort((a, b) => Number(b.pinned) - Number(a.pinned))
                    .map((note) => (
                      <div key={note.id} className="py-4 first:pt-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2 text-xs text-slate-500">
                              <span className="font-medium text-emerald-700">
                                {getNoteCategoryLabel(note.category)}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">
                                {formatShortDateES(note.updatedAt)}
                              </span>
                              {note.pinned && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-medium text-amber-700">Fijada</span>
                                </>
                              )}
                            </div>
                            <h4 className="mt-1 text-sm font-semibold text-slate-900">
                              {note.title}
                            </h4>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onTogglePinNote(activity.id, note.id)}
                              className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                                note.pinned
                                  ? 'bg-amber-50 text-amber-700'
                                  : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                              }`}
                              aria-label={note.pinned ? 'Desfijar nota' : 'Fijar nota'}
                            >
                              <Pin className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteNote(activity.id, note.id)}
                              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-700"
                              aria-label="Eliminar nota"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">{note.content}</p>
                      </div>
                    ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'avisos' && (
            <div className="space-y-6">
              <div>
                <p className="text-xs font-semibold text-slate-700">Programación rápida</p>
                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  {[
                    { days: 1, label: '24 horas antes' },
                    { days: 3, label: '3 días antes' },
                    { days: 7, label: '1 semana antes' },
                  ].map((preset) => (
                    <button
                      key={preset.days}
                      type="button"
                      onClick={() =>
                        handleQuickReminder(
                          preset.days,
                          `Recordatorio (${preset.label}): ${activity.title}`
                        )
                      }
                      className="min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-800 transition-colors hover:border-emerald-600 hover:bg-emerald-50 hover:text-emerald-800"
                    >
                      + {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <form
                onSubmit={handleCustomReminderSubmit}
                className="space-y-3 border-y border-slate-100 py-4"
              >
                <p className="text-xs font-semibold text-slate-700">Recordatorio personalizado</p>
                <input
                  type="text"
                  value={remLabel}
                  onChange={(e) => setRemLabel(e.target.value)}
                  placeholder="Mensaje del aviso..."
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 px-3.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                />
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="datetime-local"
                    value={remDateTime}
                    onChange={(e) => setRemDateTime(e.target.value)}
                    className="min-h-[44px] flex-1 rounded-xl border border-slate-200 px-3 font-mono text-xs text-slate-900 focus:border-emerald-600 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    <Bell className="h-4 w-4" />
                    Programar aviso
                  </button>
                </div>
              </form>

              <div className="divide-y divide-slate-100">
                {activity.reminders.length === 0 ? (
                  <p className="py-4 text-center text-sm text-slate-500">
                    No hay avisos programados para esta entrega.
                  </p>
                ) : (
                  activity.reminders.map((rem) => (
                    <div key={rem.id} className="flex items-center justify-between gap-3 py-3.5">
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-medium ${
                            rem.acknowledged ? 'text-slate-400 line-through' : 'text-slate-900'
                          }`}
                        >
                          {rem.label}
                        </p>
                        <p className="mt-0.5 font-mono text-xs tabular-nums text-slate-500">
                          {formatDateTimeES(rem.triggerDate)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleReminderAck(activity.id, rem.id)}
                        className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          rem.acknowledged
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {rem.acknowledged ? 'Atendido' : 'Marcar listo'}
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'media' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 p-4">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Adjuntar evidencia o recurso local
                  </p>
                  <p className="text-xs text-slate-500">
                    Sube imágenes, videos cortos, audios de repaso o guías PDF.
                  </p>
                </div>
                <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-emerald-700 px-4 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 whitespace-nowrap shrink-0">
                  <FileUp className="h-4 w-4" />
                  Subir archivo
                  <input
                    type="file"
                    accept="image/*,video/*,audio/*,.pdf"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
              </div>

              {linkedMedia.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 py-8 text-center">
                  <Video className="mx-auto h-7 w-7 text-slate-400" />
                  <p className="mt-2 text-sm font-medium text-slate-700">
                    Sin multimedia asociada todavía
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Adjunta un archivo arriba o crea una cápsula desde la pestaña Multimedia.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {linkedMedia.map((res) => (
                    <DynamicMediaPlayer
                      key={res.id}
                      resource={res}
                      competencyName={competency?.shortName}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/80 px-5 py-3.5 sm:px-6">
          {activity.reviewStatus === 'aprobada' ? (
            <p className="text-xs font-medium text-emerald-700">
              Entrega validada y cerrada por el Administrador.
            </p>
          ) : (
            <>
              {confirmDelete ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-rose-700">¿Eliminar entrega?</span>
                  <button
                    type="button"
                    onClick={() => onDelete(activity.id)}
                    className="min-h-[40px] rounded-xl bg-rose-600 px-3 text-xs font-semibold text-white hover:bg-rose-700"
                  >
                    Confirmar
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="min-h-[40px] rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700"
                  >
                    Cancelar
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-50 whitespace-nowrap"
                >
                  <Trash2 className="h-4 w-4" />
                  Eliminar
                </button>
              )}

              <button
                type="button"
                onClick={() => onEdit(activity)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <Pencil className="h-4 w-4" />
                Editar programación
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
