import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { MultimediaResource } from '../types/academic';

interface DynamicMediaPlayerProps {
  resource: MultimediaResource;
  competencyName?: string;
}

export const DynamicMediaPlayer: React.FC<DynamicMediaPlayerProps> = ({
  resource,
  competencyName,
}) => {
  const slides = useMemo(() => resource.slides ?? [], [resource.slides]);
  const [slideIndex, setSlideIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<1 | 1.25 | 1.5>(1);
  const [elapsedInSlide, setElapsedInSlide] = useState(0);
  const [voiceActive, setVoiceActive] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setSlideIndex(0);
    setIsPlaying(false);
    setElapsedInSlide(0);
    setAudioProgress(0);
    setImgFailed(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setVoiceActive(false);
  }, [resource.id]);

  // Slide / video capsule auto-advance engine
  useEffect(() => {
    if (!isPlaying || slides.length === 0) return;
    const currentSlide = slides[slideIndex];
    const targetSec = currentSlide?.durationSec || 5;
    const stepMs = 100;
    const timer = window.setInterval(() => {
      setElapsedInSlide((prev) => {
        const next = prev + (stepMs / 1000) * playbackRate;
        if (next >= targetSec) {
          if (slideIndex < slides.length - 1) {
            setSlideIndex((idx) => idx + 1);
            return 0;
          } else {
            setIsPlaying(false);
            return targetSec;
          }
        }
        return next;
      });
    }, stepMs);

    return () => window.clearInterval(timer);
  }, [isPlaying, slideIndex, slides, playbackRate]);

  // Audio-nota simulation + Web Speech API narration
  useEffect(() => {
    if (resource.kind !== 'audio_nota' || resource.externalUrl) return;
    if (!isPlaying) return;

    const timer = window.setInterval(() => {
      setAudioProgress((prev) => {
        if (prev >= 100) {
          setIsPlaying(false);
          setVoiceActive(false);
          return 100;
        }
        return Math.min(100, prev + 1.25 * playbackRate);
      });
    }, 250);

    return () => window.clearInterval(timer);
  }, [isPlaying, resource.kind, resource.externalUrl, playbackRate]);

  const togglePlay = () => {
    if (resource.kind === 'audio_nota') {
      if (resource.externalUrl && audioRef.current) {
        if (isPlaying) {
          audioRef.current.pause();
          setIsPlaying(false);
        } else {
          void audioRef.current.play();
          setIsPlaying(true);
        }
        return;
      }

      const nextPlaying = !isPlaying;
      if (audioProgress >= 100 && nextPlaying) {
        setAudioProgress(0);
      }
      setIsPlaying(nextPlaying);

      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        if (nextPlaying && resource.audioTranscript) {
          const utterance = new SpeechSynthesisUtterance(resource.audioTranscript);
          utterance.lang = 'es-CO';
          utterance.rate = playbackRate;
          utterance.onend = () => {
            setVoiceActive(false);
          };
          setVoiceActive(true);
          window.speechSynthesis.speak(utterance);
        } else {
          setVoiceActive(false);
        }
      }
      return;
    }

    if (slides.length > 0) {
      if (!isPlaying && slideIndex === slides.length - 1 && elapsedInSlide >= (slides[slideIndex]?.durationSec || 5)) {
        setSlideIndex(0);
        setElapsedInSlide(0);
      }
      setIsPlaying((p) => !p);
    }
  };

  const resetPlayback = () => {
    setIsPlaying(false);
    setSlideIndex(0);
    setElapsedInSlide(0);
    setAudioProgress(0);
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.pause();
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setVoiceActive(false);
  };

  const cycleRate = () => {
    setPlaybackRate((r) => (r === 1 ? 1.25 : r === 1.25 ? 1.5 : 1));
  };

  // Render uploaded local media file or external attachment
  if (resource.kind === 'archivo_adjunto') {
    const isImage = resource.localFileType?.startsWith('image/') || resource.imageUrl;
    const isVideo = resource.localFileType?.startsWith('video/');
    const isAudio = resource.localFileType?.startsWith('audio/');

    return (
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {isVideo && resource.externalUrl ? (
          <video
            controls
            src={resource.externalUrl}
            className="aspect-video w-full bg-slate-950 object-contain"
          />
        ) : isAudio && resource.externalUrl ? (
          <div className="p-5">
            <p className="text-sm font-semibold text-slate-900">{resource.title}</p>
            <p className="mt-1 text-xs text-slate-500">{resource.localFileName || resource.durationLabel}</p>
            <audio controls src={resource.externalUrl} className="mt-4 w-full" />
          </div>
        ) : isImage && (resource.externalUrl || resource.imageUrl) && !imgFailed ? (
          <div className="relative aspect-video w-full bg-slate-100">
            <img
              src={resource.externalUrl || resource.imageUrl}
              alt={resource.title}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
            />
          </div>
        ) : (
          <div className="flex flex-col items-start justify-between gap-4 bg-slate-50 p-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <FileText className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {resource.localFileName || resource.title}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {resource.competencyCode} · {resource.durationLabel}
                </p>
              </div>
            </div>
            {resource.externalUrl && (
              <a
                href={resource.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 whitespace-nowrap shrink-0"
              >
                Abrir documento
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        )}
      </div>
    );
  }

  // Render interactive Audio-Nota player
  if (resource.kind === 'audio_nota') {
    const barHeights = [28, 48, 72, 42, 86, 60, 36, 92, 68, 52, 80, 44, 64, 90, 50, 38, 74, 58, 40, 66, 46, 32, 54, 42];
    return (
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 text-white">
        {resource.externalUrl && (
          <audio
            ref={audioRef}
            src={resource.externalUrl}
            onEnded={() => setIsPlaying(false)}
            onTimeUpdate={(e) => {
              const el = e.currentTarget;
              if (el.duration) {
                setAudioProgress((el.currentTime / el.duration) * 100);
              }
            }}
          />
        )}
        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-emerald-400">
                Audio-nota · {resource.competencyCode} {competencyName ? `· ${competencyName}` : ''}
              </p>
              <h3 className="mt-1 font-display text-lg font-bold tracking-tight text-white text-balance">
                {resource.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={cycleRate}
              className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-700 bg-slate-800 px-3 text-xs font-mono font-semibold text-slate-200 transition-colors hover:bg-slate-700 whitespace-nowrap shrink-0"
              aria-label="Cambiar velocidad de reproducción"
            >
              {playbackRate}x
            </button>
          </div>

          <div className="mt-5 flex items-center gap-3">
            <button
              type="button"
              onClick={togglePlay}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white transition-transform hover:bg-emerald-500 active:scale-95"
              aria-label={isPlaying ? 'Pausar audio' : 'Reproducir audio'}
            >
              {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="ml-0.5 h-5 w-5" />}
            </button>

            <div
              className="flex flex-1 items-center gap-1 py-2"
              role="progressbar"
              aria-valuenow={Math.round(audioProgress)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              {barHeights.map((h, i) => {
                const barPct = ((i + 1) / barHeights.length) * 100;
                const filled = barPct <= audioProgress;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setAudioProgress(barPct)}
                    className="flex h-10 flex-1 items-center justify-center"
                    aria-label={`Saltar al ${Math.round(barPct)}%`}
                  >
                    <span
                      style={{ height: `${Math.max(22, h)}%` }}
                      className={`w-full rounded-full transition-colors ${
                        filled ? 'bg-emerald-400' : 'bg-slate-700'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={resetPlayback}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
              aria-label="Reiniciar audio"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          {resource.audioTranscript && (
            <div className="mt-5 border-t border-slate-800 pt-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Guion de sustentación</span>
                <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                  {voiceActive ? <Volume2 className="h-3.5 w-3.5 text-emerald-400" /> : <VolumeX className="h-3.5 w-3.5" />}
                  {resource.durationLabel}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">
                {resource.audioTranscript}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Interactive Video Cápsula or Guía Visual
  const activeSlide = slides[slideIndex];
  const slideDuration = activeSlide?.durationSec || 5;
  const slidePct = Math.min(100, Math.round((elapsedInSlide / slideDuration) * 100));

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 text-white">
      <div className="relative min-h-[260px] sm:min-h-[300px]">
        {resource.imageUrl && !imgFailed ? (
          <img
            src={resource.imageUrl}
            alt={resource.title}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 h-full w-full object-cover opacity-55"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/75 to-slate-950/35" />

        <div className="relative z-10 flex h-full min-h-[260px] flex-col justify-between p-5 sm:min-h-[300px] sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-emerald-300">
              {resource.kind === 'video_capsula' ? 'Cápsula dinámica' : 'Guía visual'} · {resource.competencyCode}
            </span>
            <span className="font-mono text-xs tabular-nums text-slate-300">
              {slides.length > 0 ? `Capítulo ${slideIndex + 1} / ${slides.length}` : resource.durationLabel}
            </span>
          </div>

          {activeSlide ? (
            <div className="my-4 space-y-3">
              <h3 className="font-display text-xl font-bold tracking-tight text-white text-balance sm:text-2xl">
                {activeSlide.heading}
              </h3>
              <p className="max-w-2xl text-sm leading-relaxed text-slate-200">
                {activeSlide.summary}
              </p>
              {activeSlide.keyFormula && (
                <div className="inline-block rounded-xl border border-emerald-400/30 bg-slate-900/85 px-3.5 py-2 font-mono text-xs text-emerald-300 backdrop-blur-sm">
                  {activeSlide.keyFormula}
                </div>
              )}
            </div>
          ) : (
            <div className="my-4">
              <h3 className="font-display text-xl font-bold text-white">{resource.title}</h3>
              <p className="mt-2 text-sm text-slate-200">{resource.description}</p>
            </div>
          )}

          {/* Controls bar */}
          {slides.length > 0 && (
            <div className="space-y-3">
              {/* Chapter progress segments */}
              <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${slides.length}, minmax(0, 1fr))` }}>
                {slides.map((s, idx) => {
                  const pct = idx < slideIndex ? 100 : idx === slideIndex ? slidePct : 0;
                  return (
                    <button
                      key={s.heading}
                      type="button"
                      onClick={() => {
                        setSlideIndex(idx);
                        setElapsedInSlide(0);
                      }}
                      className="group py-2"
                      aria-label={`Ir a ${s.heading}`}
                    >
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                        <div
                          className="h-full bg-emerald-400 transition-[width] duration-100"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 whitespace-nowrap shrink-0"
                  >
                    {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    {isPlaying ? 'Pausar' : 'Reproducir'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSlideIndex((i) => Math.max(0, i - 1));
                      setElapsedInSlide(0);
                    }}
                    disabled={slideIndex === 0}
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-white transition-colors hover:bg-white/20 disabled:opacity-35"
                    aria-label="Capítulo anterior"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSlideIndex((i) => Math.min(slides.length - 1, i + 1));
                      setElapsedInSlide(0);
                    }}
                    disabled={slideIndex === slides.length - 1}
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-white transition-colors hover:bg-white/20 disabled:opacity-35"
                    aria-label="Siguiente capítulo"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={cycleRate}
                    className="min-h-[44px] rounded-xl bg-white/10 px-3 font-mono text-xs font-semibold text-white transition-colors hover:bg-white/20 whitespace-nowrap shrink-0"
                  >
                    {playbackRate}x
                  </button>
                  <button
                    type="button"
                    onClick={resetPlayback}
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-white transition-colors hover:bg-white/20"
                    aria-label="Reiniciar cápsula"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
