import React, { useEffect, useRef, useState } from 'react';
import {
  FileUp,
  Headphones,
  Layers,
  Mic,
  Play,
  Plus,
  Square,
  Video,
  X,
} from 'lucide-react';
import {
  AcademicActivity,
  Competency,
  MediaKind,
  MultimediaResource,
} from '../types/academic';
import { DynamicMediaPlayer } from './DynamicMediaPlayer';

interface MultimediaStudioViewProps {
  resources: MultimediaResource[];
  competencies: Competency[];
  activities: AcademicActivity[];
  onAddResource: (resource: MultimediaResource) => void;
}

export const MultimediaStudioView: React.FC<MultimediaStudioViewProps> = ({
  resources,
  competencies,
  activities,
  onAddResource,
}) => {
  const [selectedId, setSelectedId] = useState<string>(resources[0]?.id || '');
  const [kindFilter, setKindFilter] = useState<'all' | MediaKind>('all');
  const [showCreator, setShowCreator] = useState(false);

  // Creator state
  const [creatorKind, setCreatorKind] = useState<'capsule' | 'audio' | 'file'>('capsule');
  const [compCode, setCompCode] = useState(competencies[0]?.code || '210601014');
  const [actId, setActId] = useState(activities[0]?.id || '');
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [formula, setFormula] = useState('');
  const [transcript, setTranscript] = useState('');

  // Live audio recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recSeconds, setRecSeconds] = useState(0);
  const [recordedBlobUrl, setRecordedBlobUrl] = useState<string | null>(null);
  const [micMessage, setMicMessage] = useState('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (!isRecording) return;
    const id = window.setInterval(() => {
      setRecSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRecording]);

  const filteredResources = resources.filter((r) =>
    kindFilter === 'all' ? true : r.kind === kindFilter
  );

  const activeResource =
    resources.find((r) => r.id === selectedId) || filteredResources[0] || resources[0];

  const activeComp = competencies.find(
    (c) => c.code === activeResource?.competencyCode
  );

  const startRecording = async () => {
    setMicMessage('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicMessage(
        'Tu navegador no permite acceso directo al micrófono aquí; puedes escribir el guion abajo para generar la audio-nota con voz.'
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setRecordedBlobUrl(url);
        stream.getTracks().forEach((t) => t.stop());
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecSeconds(0);
      setRecordedBlobUrl(null);
      setIsRecording(true);
    } catch {
      setMicMessage(
        'No se pudo activar el micrófono. Escribe el guion de estudio abajo para generar la audio-nota interactiva.'
      );
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleSaveCustomResource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const id = `med-${Date.now()}`;
    const today = new Date().toISOString().split('T')[0];

    if (creatorKind === 'audio') {
      const newAudio: MultimediaResource = {
        id,
        activityId: actId || undefined,
        competencyCode: compCode,
        title: title.trim(),
        description: 'Nota de voz de ensayo para sustentación SENA.',
        kind: 'audio_nota',
        durationLabel: recordedBlobUrl
          ? `00:${String(Math.max(1, recSeconds)).padStart(2, '0')}`
          : '01:30',
        externalUrl: recordedBlobUrl || undefined,
        audioTranscript:
          transcript.trim() ||
          'Resumen de ensayo oral para la sustentación final de la competencia.',
        createdAt: today,
      };
      onAddResource(newAudio);
      setSelectedId(id);
    } else if (creatorKind === 'capsule') {
      const compObj = competencies.find((c) => c.code === compCode);
      const newCapsule: MultimediaResource = {
        id,
        activityId: actId || undefined,
        competencyCode: compCode,
        title: title.trim(),
        description: summary.trim() || 'Cápsula interactiva de repaso rápido.',
        kind: 'video_capsula',
        durationLabel: '01:45',
        imageUrl: compObj?.coverImage,
        createdAt: today,
        slides: [
          {
            heading: title.trim(),
            summary:
              summary.trim() ||
              'Concepto clave preparado para la entrega final de la competencia.',
            keyFormula: formula.trim() || undefined,
            durationSec: 6,
          },
        ],
      };
      onAddResource(newCapsule);
      setSelectedId(id);
    }

    setTitle('');
    setSummary('');
    setFormula('');
    setTranscript('');
    setRecordedBlobUrl(null);
    setShowCreator(false);
  };

  const handleUploadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const id = `med-${Date.now()}`;
    const today = new Date().toISOString().split('T')[0];
    const isAudio = file.type.startsWith('audio/');
    const newRes: MultimediaResource = {
      id,
      activityId: actId || undefined,
      competencyCode: compCode,
      title: title.trim() || file.name,
      description: `Recurso local adjunto (${Math.max(1, Math.round(file.size / 1024))} KB).`,
      kind: isAudio ? 'audio_nota' : 'archivo_adjunto',
      durationLabel: `${Math.max(1, Math.round(file.size / 1024))} KB`,
      externalUrl: url,
      localFileName: file.name,
      localFileType: file.type,
      createdAt: today,
    };
    onAddResource(newRes);
    setSelectedId(id);
    setTitle('');
    setShowCreator(false);
    e.target.value = '';
  };

  const getKindLabel = (kind: MediaKind) => {
    switch (kind) {
      case 'video_capsula':
        return 'Cápsula dinámica';
      case 'audio_nota':
        return 'Audio-nota';
      case 'guia_visual':
        return 'Guía visual';
      case 'archivo_adjunto':
        return 'Archivo adjunto';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Estudio multimedia y repaso dinámico
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Reproduce cápsulas por capítulos, guías visuales con fórmulas clave y audio-notas de ensayo para tus sustentaciones.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreator((s) => !s)}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 whitespace-nowrap shrink-0"
        >
          {showCreator ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showCreator ? 'Cerrar estudio' : 'Crear recurso o grabar voz'}
        </button>
      </div>

      {/* Inline dynamic resource creator */}
      {showCreator && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <h3 className="font-display text-base font-bold text-slate-900">
              Nuevo recurso multimedia dinámico
            </h3>
            <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
              {(
                [
                  { id: 'capsule', label: 'Cápsula interactiva' },
                  { id: 'audio', label: 'Audio-nota / Voz' },
                  { id: 'file', label: 'Subir archivo' },
                ] as const
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setCreatorKind(mode.id)}
                  className={`min-h-[38px] rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                    creatorKind === mode.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSaveCustomResource} className="mt-4 space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Competencia SENA
                </label>
                <select
                  value={compCode}
                  onChange={(e) => setCompCode(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                >
                  {competencies.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} · {c.shortName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Vincular a entrega (opcional)
                </label>
                <select
                  value={actId}
                  onChange={(e) => setActId(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                >
                  <option value="">Sin entrega específica</option>
                  {activities.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Título del recurso
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. Ensayo de sustentación financiera o Fórmula de margen"
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            {creatorKind === 'capsule' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Contenido clave de la cápsula
                  </label>
                  <textarea
                    rows={3}
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="Resume los pasos o argumentos principales para repasar rápido desde el celular..."
                    className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Fórmula o indicador destacado (opcional)
                  </label>
                  <input
                    type="text"
                    value={formula}
                    onChange={(e) => setFormula(e.target.value)}
                    placeholder="Ej. Rotación de Inventario = Costo de Ventas / Inventario Promedio"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200 px-3.5 font-mono text-xs text-slate-900 focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="min-h-[44px] rounded-xl bg-slate-900 px-5 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  Publicar cápsula dinámica
                </button>
              </>
            )}

            {creatorKind === 'audio' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Grabadora de ensayo oral
                    </p>
                    <p className="font-mono text-xs tabular-nums text-slate-500">
                      {isRecording
                        ? `Grabando · 00:${String(recSeconds).padStart(2, '0')}`
                        : recordedBlobUrl
                          ? `Audio listo (00:${String(recSeconds).padStart(2, '0')})`
                          : 'Graba tu nota de voz o escribe el guion abajo'}
                    </p>
                  </div>

                  {!isRecording ? (
                    <button
                      type="button"
                      onClick={startRecording}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-rose-600 px-4 text-xs font-semibold text-white hover:bg-rose-700"
                    >
                      <Mic className="h-4 w-4" />
                      Grabar voz
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={stopRecording}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      <Square className="h-3.5 w-3.5" />
                      Detener
                    </button>
                  )}
                </div>

                {micMessage && (
                  <p className="rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
                    {micMessage}
                  </p>
                )}

                {recordedBlobUrl && (
                  <audio controls src={recordedBlobUrl} className="w-full" />
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Guion de voz o puntos clave
                  </label>
                  <textarea
                    rows={3}
                    value={transcript}
                    onChange={(e) => setTranscript(e.target.value)}
                    placeholder="Escribe el texto para leerlo o escucharlo mediante síntesis de voz en español..."
                    className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="min-h-[44px] rounded-xl bg-slate-900 px-5 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  Guardar audio-nota
                </button>
              </div>
            )}

            {creatorKind === 'file' && (
              <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Selecciona un archivo desde tu teléfono o PC
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Compatible con videos MP4, notas de audio, imágenes de tableros y documentos PDF.
                  </p>
                </div>
                <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-emerald-700 px-4 text-xs font-semibold text-white hover:bg-emerald-800 whitespace-nowrap shrink-0">
                  <FileUp className="h-4 w-4" />
                  Elegir archivo
                  <input
                    type="file"
                    accept="image/*,video/*,audio/*,.pdf"
                    onChange={handleUploadFile}
                    className="sr-only"
                  />
                </label>
              </div>
            )}
          </form>
        </section>
      )}

      {/* Active Player Focal Anchor */}
      {activeResource && (
        <DynamicMediaPlayer
          resource={activeResource}
          competencyName={activeComp?.shortName}
        />
      )}

      {/* Filter Segmented Control */}
      <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1 no-scrollbar">
        {(
          [
            { id: 'all', label: 'Todos los recursos' },
            { id: 'video_capsula', label: 'Cápsulas' },
            { id: 'guia_visual', label: 'Guías visuales' },
            { id: 'audio_nota', label: 'Audio-notas' },
            { id: 'archivo_adjunto', label: 'Archivos' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setKindFilter(tab.id)}
            className={`min-h-[40px] rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              kindFilter === tab.id
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Resource Library Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredResources.map((res) => {
          const isSelected = activeResource?.id === res.id;
          const comp = competencies.find((c) => c.code === res.competencyCode);
          return (
            <button
              key={res.id}
              type="button"
              onClick={() => setSelectedId(res.id)}
              className={`flex flex-col rounded-2xl border p-4 text-left transition-all ${
                isSelected
                  ? 'border-emerald-600 bg-emerald-50/40 ring-1 ring-emerald-600'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="text-xs font-medium text-emerald-700">
                  {getKindLabel(res.kind)} · {res.competencyCode}
                </span>
                <span className="font-mono text-xs tabular-nums text-slate-500">
                  {res.durationLabel}
                </span>
              </div>

              <h3 className="mt-2 font-display text-base font-bold text-slate-900 line-clamp-2">
                {res.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 line-clamp-2">
                {res.description}
              </p>

              <div className="mt-auto flex w-full items-center justify-between pt-4 text-xs text-slate-500">
                <span className="truncate">{comp?.shortName || res.competencyCode}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 shrink-0">
                  {res.kind === 'audio_nota' ? (
                    <Headphones className="h-3.5 w-3.5" />
                  ) : res.kind === 'guia_visual' ? (
                    <Layers className="h-3.5 w-3.5" />
                  ) : (
                    <Video className="h-3.5 w-3.5" />
                  )}
                  <Play className="h-3 w-3" />
                  {isSelected ? 'Activo' : 'Abrir'}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
