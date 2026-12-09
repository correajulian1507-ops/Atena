import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  LogOut,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { ApprenticeProfile, UserRole } from '../types/academic';

interface LandingPageProps {
  authLoading: boolean;
  userEmail: string | null;
  userName: string | null;
  isAuthorizedAdmin: boolean;
  existingProfile: ApprenticeProfile | null;
  authError: string | null;
  onSignInForRole: (role: UserRole) => void;
  onCompleteApprenticeOnboarding: (
    profile: Omit<ApprenticeProfile, 'uid'>,
    seedStarter: boolean
  ) => Promise<void>;
  onEnterWorkspace: (role: UserRole) => void;
  onSignOut: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  authLoading,
  userEmail,
  userName,
  isAuthorizedAdmin,
  existingProfile,
  authError,
  onSignInForRole,
  onCompleteApprenticeOnboarding,
  onEnterWorkspace,
  onSignOut,
}) => {
  const [selectedRoleCard, setSelectedRoleCard] = useState<UserRole | null>(null);
  const [displayName, setDisplayName] = useState(
    existingProfile?.displayName || userName || ''
  );
  const [fichaNumber, setFichaNumber] = useState(
    existingProfile?.fichaNumber || '2904815'
  );
  const [gaesGroup, setGaesGroup] = useState(
    existingProfile?.gaesGroup || 'GAES 04'
  );
  const [trimester, setTrimester] = useState(
    String(existingProfile?.trimester || 5)
  );
  const [seedStarter, setSeedStarter] = useState(true);
  const [submittingProfile, setSubmittingProfile] = useState(false);
  const [formError, setFormError] = useState('');

  const handleOnboardingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = (displayName || userName || '').trim();
    if (cleanName.length < 2) {
      setFormError('Ingresa tu nombre completo para identificarte ante el administrador.');
      return;
    }
    if (fichaNumber.trim().length < 2) {
      setFormError('Ingresa el número de tu ficha SENA.');
      return;
    }
    setFormError('');
    setSubmittingProfile(true);
    try {
      await onCompleteApprenticeOnboarding(
        {
          displayName: cleanName,
          fichaNumber: fichaNumber.trim(),
          gaesGroup: gaesGroup.trim() || 'GAES 01',
          trimester: Number(trimester) || 5,
        },
        seedStarter
      );
    } finally {
      setSubmittingProfile(false);
    }
  };

  const scrollToRoles = () => {
    const el = document.getElementById('roles');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar Contract: Single row, 3 zones */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#inicio"
            className="font-display text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Ruta SENA
          </a>

          {/* Zone 2: Clean single-line nav links */}
          <nav
            className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex"
            aria-label="Secciones principales"
          >
            <a
              href="#inicio"
              className="transition-colors hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              Inicio
            </a>
            <a
              href="#roles"
              className="transition-colors hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              Roles de acceso
            </a>
            <a
              href="#capacidades"
              className="transition-colors hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              Funcionamiento
            </a>
            <a
              href="#evidencias"
              className="transition-colors hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              Competencias
            </a>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={scrollToRoles}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-700 px-4 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 whitespace-nowrap shrink-0"
            >
              Seleccionar rol
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Split */}
        <section
          id="inicio"
          className="mx-auto max-w-7xl px-4 pb-12 pt-10 sm:px-6 lg:pb-20 lg:pt-16"
        >
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-xs font-semibold tracking-wide text-emerald-700">
                Tecnólogo en Gestión Empresarial · SENA
              </p>
              <h1
                className="mt-3 font-display font-extrabold tracking-tight text-slate-900 text-balance"
                style={{ fontSize: 'clamp(2.1rem, 4vw, 3.4rem)', lineHeight: 1.08 }}
              >
                Cronograma académico y revisión única de entregas finales
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600">
                Cada aprendiz programa sus entregas por norma de competencia, registra notas claves, activa recordatorios y prepara cápsulas multimedia. Un único administrador centraliza y valida el avance de todo el grupo.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={scrollToRoles}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-emerald-700 px-6 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 whitespace-nowrap"
                >
                  Elegir rol de ingreso
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href="#capacidades"
                  className="inline-flex min-h-[48px] items-center px-2 text-sm font-semibold text-slate-700 underline-offset-4 hover:text-slate-900 hover:underline whitespace-nowrap"
                >
                  Cómo funciona
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[260px] overflow-hidden rounded-3xl border border-slate-200 bg-slate-200 lg:min-h-[380px]">
                <img
                  src="/src/assets/images/sena_project_defense_1796644345294.jpg"
                  alt="Aprendices de Gestión Empresarial preparando la sustentación de su proyecto formativo"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4-column quantitative context strip */}
          <div className="mt-10 grid grid-cols-2 gap-4 border-y border-slate-200 py-6 lg:grid-cols-4">
            <div>
              <p className="font-mono text-2xl font-bold tabular-nums text-slate-900">7</p>
              <p className="mt-0.5 text-xs text-slate-600">
                Competencias TGO estructuradas
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold tabular-nums text-slate-900">
                Múltiples
              </p>
              <p className="mt-0.5 text-xs text-slate-600">
                Aprendices con cronograma propio
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold tabular-nums text-emerald-700">
                1 único
              </p>
              <p className="mt-0.5 text-xs text-slate-600">
                Administrador para revisión global
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold tabular-nums text-slate-900">
                100%
              </p>
              <p className="mt-0.5 text-xs text-slate-600">
                Sincronizado para móvil y escritorio
              </p>
            </div>
          </div>
        </section>

        {/* Role Selection Section */}
        <section
          id="roles"
          className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14"
        >
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Selecciona tu perfil de acceso
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
                El sistema separa la gestión individual de cada aprendiz de la consola única de revisión y aprobación del administrador.
              </p>
            </div>

            {userEmail && (
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                <span>
                  Sesión iniciada: <strong className="text-slate-900">{userEmail}</strong>
                </span>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 font-medium text-slate-700 hover:bg-slate-50"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Cambiar cuenta
                </button>
              </div>
            )}
          </div>

          {authError && (
            <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {authError}
            </div>
          )}

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Card 1: Aprendiz */}
            <div
              className={`flex flex-col rounded-3xl border bg-white p-6 transition-all sm:p-8 ${
                selectedRoleCard === 'aprendiz'
                  ? 'border-emerald-700 ring-1 ring-emerald-700'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-emerald-700">
                    Rol Aprendiz · Múltiples usuarios
                  </p>
                  <h3 className="mt-1.5 font-display text-2xl font-bold text-slate-900">
                    Espacio del Aprendiz
                  </h3>
                </div>
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                  <GraduationCap className="h-6 w-6" />
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Diseñado para que cada aprendiz de Gestión Empresarial administre sus entregas finales, marque criterios RAP, guarde notas claves, programe recordatorios y adjunte cápsulas o audio-notas de sustentación.
              </p>

              <ul className="mt-5 space-y-2.5 border-t border-slate-100 pt-5 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <span>Cronograma personal por ficha, GAES y trimestre SENA.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <span>Visualización en tiempo real del dictamen y observaciones del administrador.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <span>Estudio multimedia móvil con cápsulas interactivas y notas de voz.</span>
                </li>
              </ul>

              <div className="mt-auto pt-6">
                {!userEmail ? (
                  <button
                    type="button"
                    disabled={authLoading}
                    onClick={() => {
                      setSelectedRoleCard('aprendiz');
                      onSignInForRole('aprendiz');
                    }}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-60"
                  >
                    {authLoading && selectedRoleCard === 'aprendiz'
                      ? 'Conectando cuenta...'
                      : 'Ingresar como Aprendiz con Google'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : existingProfile ? (
                  <div className="space-y-3 border-t border-slate-100 pt-4">
                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <span>
                        Perfil activo:{' '}
                        <strong className="text-slate-900">
                          {existingProfile.displayName}
                        </strong>
                      </span>
                      <span className="font-mono tabular-nums">
                        Ficha {existingProfile.fichaNumber} · {existingProfile.gaesGroup}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onEnterWorkspace('aprendiz')}
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
                    >
                      Entrar a mi cronograma de Aprendiz
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={handleOnboardingSubmit}
                    className="space-y-3 border-t border-slate-100 pt-4"
                  >
                    <p className="text-xs font-semibold text-slate-800">
                      Completa tu registro de Aprendiz (única vez)
                    </p>
                    {formError && (
                      <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
                        {formError}
                      </p>
                    )}
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Nombre completo del aprendiz"
                      className="min-h-[44px] w-full rounded-xl border border-slate-200 px-3.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                    />
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={fichaNumber}
                        onChange={(e) => setFichaNumber(e.target.value)}
                        placeholder="Ficha"
                        aria-label="Número de ficha"
                        className="min-h-[44px] rounded-xl border border-slate-200 px-3 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                      />
                      <input
                        type="text"
                        value={gaesGroup}
                        onChange={(e) => setGaesGroup(e.target.value)}
                        placeholder="GAES"
                        aria-label="Grupo GAES"
                        className="min-h-[44px] rounded-xl border border-slate-200 px-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                      />
                      <select
                        value={trimester}
                        onChange={(e) => setTrimester(e.target.value)}
                        aria-label="Trimestre"
                        className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-2.5 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                      >
                        {[1, 2, 3, 4, 5, 6].map((t) => (
                          <option key={t} value={t}>
                            Trim. {t}
                          </option>
                        ))}
                      </select>
                    </div>
                    <label className="flex items-center gap-2 text-xs text-slate-600">
                      <input
                        type="checkbox"
                        checked={seedStarter}
                        onChange={(e) => setSeedStarter(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                      />
                      Cargar entregas base de competencias TGO SENA para iniciar rápido
                    </label>
                    <button
                      type="submit"
                      disabled={submittingProfile}
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-60"
                    >
                      {submittingProfile
                        ? 'Creando cronograma...'
                        : 'Guardar perfil y abrir cronograma'}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Card 2: Administrador Único */}
            <div
              className={`flex flex-col rounded-3xl border bg-white p-6 transition-all sm:p-8 ${
                selectedRoleCard === 'administrador'
                  ? 'border-slate-900 ring-1 ring-slate-900'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-slate-600">
                    Rol Administrador · Cuenta única autorizada
                  </p>
                  <h3 className="mt-1.5 font-display text-2xl font-bold text-slate-900">
                    Consola del Administrador
                  </h3>
                </div>
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-900">
                  <ShieldCheck className="h-6 w-6" />
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Un único administrador centraliza la revisión académica de todos los aprendices registrados, consulta sus evidencias multimedia y emite aprobaciones o solicitudes de ajuste.
              </p>

              <ul className="mt-5 space-y-2.5 border-t border-slate-100 pt-5 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-slate-900" />
                  <span>Directorio unificado con el progreso de cada aprendiz por ficha y GAES.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-slate-900" />
                  <span>Revisión directa de criterios RAP, notas claves y multimedia adjunta.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-slate-900" />
                  <span>Control exclusivo de aprobación final y observaciones técnicas.</span>
                </li>
              </ul>

              <div className="mt-auto pt-6">
                {!userEmail ? (
                  <button
                    type="button"
                    disabled={authLoading}
                    onClick={() => {
                      setSelectedRoleCard('administrador');
                      onSignInForRole('administrador');
                    }}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
                  >
                    {authLoading && selectedRoleCard === 'administrador'
                      ? 'Verificando administrador...'
                      : 'Ingresar como Administrador con Google'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : isAuthorizedAdmin ? (
                  <div className="space-y-3 border-t border-slate-100 pt-4">
                    <p className="text-xs font-medium text-emerald-700">
                      Acceso verificado como administrador único del sistema.
                    </p>
                    <button
                      type="button"
                      onClick={() => onEnterWorkspace('administrador')}
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
                    >
                      Abrir Consola de Revisión
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3 border-t border-slate-100 pt-4">
                    <p className="rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-900">
                      La cuenta <strong>{userEmail}</strong> corresponde al rol de Aprendiz. Solo el administrador único autorizado puede abrir la consola global de revisión.
                    </p>
                    <button
                      type="button"
                      onClick={onSignOut}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                    >
                      Cambiar a la cuenta de Administrador
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Capabilities & Editorial Proof Section */}
        <section
          id="capacidades"
          className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14"
        >
          <div className="grid grid-cols-1 gap-8 border-t border-slate-200 pt-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 text-balance">
                Flujo de trabajo estructurado entre aprendices y administrador
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Cada etapa mantiene sincronizados los cronogramas individuales con el panel de auditoría académica.
              </p>
            </div>

            <div className="divide-y divide-slate-200 lg:col-span-7">
              <div className="pb-5">
                <h3 className="font-display text-base font-bold text-slate-900">
                  01. Programación individual por norma de competencia
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Cada aprendiz organiza fechas límite en Zajuna o Territorium, desglosa criterios RAP y controla horas estimadas desde su teléfono.
                </p>
              </div>
              <div className="py-5">
                <h3 className="font-display text-base font-bold text-slate-900">
                  02. Notas claves, recordatorios y estudio multimedia
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Fija fórmulas financieras, lineamientos GTC 185, alertas anticipadas y ensayos de sustentación en audio o cápsulas interactivas.
                </p>
              </div>
              <div className="pt-5">
                <h3 className="font-display text-base font-bold text-slate-900">
                  03. Revisión centralizada por un único administrador
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  El administrador revisa el tablero consolidado de todos los aprendices, escucha sus ensayos, deja observaciones y aprueba entregas finales.
                </p>
              </div>
            </div>
          </div>

          <div
            id="evidencias"
            className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3"
          >
            <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="aspect-4/3 bg-slate-100">
                <img
                  src="/src/assets/images/financial_strategy_desk_1796644345950.jpg"
                  alt="Control financiero y flujo de caja"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-4">
                <p className="font-mono text-xs text-emerald-700">210601013 · Finanzas</p>
                <h3 className="mt-1 font-display text-sm font-bold text-slate-900">
                  Flujo de caja y punto de equilibrio
                </h3>
              </div>
            </article>

            <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="aspect-4/3 bg-slate-100">
                <img
                  src="/src/assets/images/talent_workshop_board_1796644346033.jpg"
                  alt="Dirección del talento humano"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-4">
                <p className="font-mono text-xs text-emerald-700">260101027 · Talento Humano</p>
                <h3 className="mt-1 font-display text-sm font-bold text-slate-900">
                  Manuales de funciones y bienestar
                </h3>
              </div>
            </article>

            <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="aspect-4/3 bg-slate-100">
                <img
                  src="/src/assets/images/supply_logistics_model_1796644346487.jpg"
                  alt="Logística y control de inventarios ABC"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-4">
                <p className="font-mono text-xs text-emerald-700">210101005 · Logística</p>
                <h3 className="mt-1 font-display text-sm font-bold text-slate-900">
                  Modelo ABC y kárdex sistematizado
                </h3>
              </div>
            </article>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6">
          <span className="font-display font-bold text-slate-800">Ruta SENA</span>
          <span>Programa TGO en Gestión Empresarial · Control de entregas finales</span>
        </div>
      </footer>
    </div>
  );
};
