import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Bell,
  BookOpen,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Film,
  LogOut,
  NotebookPen,
  Pin,
  Play,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import { ADMIN_EMAIL, auth, googleProvider } from './firebase';
import {
  createActivityDoc,
  createMediaResourceDoc,
  deleteActivityDoc,
  fetchApprenticeProfile,
  reviewActivityDoc,
  saveApprenticeProfile,
  seedApprenticeStarterData,
  subscribeAdminOverview,
  subscribeApprenticeData,
  updateActivityDoc,
} from './services/firestoreService';
import {
  AcademicActivity,
  ActivityPriority,
  ActivityStatus,
  ApprenticeProfile,
  AppTab,
  DeliverableType,
  DeliveryPlatform,
  MultimediaResource,
  NoteCategory,
  ReviewStatus,
  UserRole,
} from './types/academic';
import { SENA_COMPETENCIES } from './data/senaCurriculum';
import {
  buildDateWindow,
  formatDayChip,
  formatShortDateES,
  getDaysRemaining,
  getDueLabel,
  getNoteCategoryLabel,
  getStatusLabel,
} from './utils/dateHelpers';
import { LandingPage } from './components/LandingPage';
import { AdminReviewDashboard } from './components/AdminReviewDashboard';
import { ActivityDetailSheet } from './components/ActivityDetailSheet';
import { ActivityFormModal } from './components/ActivityFormModal';
import { CompetenciesView } from './components/CompetenciesView';
import { RemindersView } from './components/RemindersView';
import { MultimediaStudioView } from './components/MultimediaStudioView';

export default function App() {
  // Auth & Role routing state
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [activeRole, setActiveRole] = useState<UserRole | null>(null);
  const [apprenticeProfile, setApprenticeProfile] =
    useState<ApprenticeProfile | null>(null);

  // Apprentice workspace state
  const [activeTab, setActiveTab] = useState<AppTab>('cronograma');
  const [activities, setActivities] = useState<AcademicActivity[]>([]);
  const [mediaResources, setMediaResources] = useState<MultimediaResource[]>([]);

  // Admin overview state
  const [adminApprentices, setAdminApprentices] = useState<ApprenticeProfile[]>([]);
  const [adminActivities, setAdminActivities] = useState<AcademicActivity[]>([]);
  const [adminMedia, setAdminMedia] = useState<MultimediaResource[]>([]);

  // Filters for Cronograma
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'todas' | ActivityStatus>('todas');
  const [competencyFilter, setCompetencyFilter] = useState<string>('todas');
  const [selectedDate, setSelectedDate] = useState<string>('todas');

  // Modals / Sheets
  const [selectedActivityId, setSelectedActivityId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<AcademicActivity | null>(null);
  const [defaultFormCompetency, setDefaultFormCompetency] = useState<string | undefined>(
    undefined
  );

  // Toast alert banner
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const isAuthorizedAdmin =
    Boolean(currentUser?.emailVerified) &&
    currentUser?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  // Firebase Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      setAuthError(null);
      if (user) {
        try {
          const profile = await fetchApprenticeProfile(user.uid);
          setApprenticeProfile(profile);
        } catch {
          setApprenticeProfile(null);
        }
      } else {
        setApprenticeProfile(null);
        setActiveRole(null);
        setActivities([]);
        setMediaResources([]);
        setAdminApprentices([]);
        setAdminActivities([]);
        setAdminMedia([]);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Firestore real-time subscription based on active role
  useEffect(() => {
    if (!authReady || !currentUser || !activeRole) return;

    if (activeRole === 'administrador' && isAuthorizedAdmin) {
      return subscribeAdminOverview(
        setAdminApprentices,
        setAdminActivities,
        setAdminMedia
      );
    }

    if (activeRole === 'aprendiz') {
      return subscribeApprenticeData(
        currentUser.uid,
        setActivities,
        setMediaResources
      );
    }
  }, [authReady, currentUser, activeRole, isAuthorizedAdmin]);

  useEffect(() => {
    if (!toastMsg) return;
    const id = window.setTimeout(() => setToastMsg(null), 4500);
    return () => window.clearTimeout(id);
  }, [toastMsg]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
  };

  const triggerSystemAndInAppAlert = (msg: string) => {
    showToast(msg);
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification('Ruta SENA · TGO Gestión Empresarial', { body: msg });
      } else if (Notification.permission !== 'denied') {
        void Notification.requestPermission().then((perm) => {
          if (perm === 'granted') {
            new Notification('Ruta SENA · TGO Gestión Empresarial', { body: msg });
          }
        });
      }
    }
  };

  const handleSignInForRole = async (intendedRole: UserRole) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const user = cred.user;
      const isAdminAccount =
        user.emailVerified &&
        user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

      if (intendedRole === 'administrador') {
        if (isAdminAccount) {
          setActiveRole('administrador');
        } else {
          setAuthError(
            `La cuenta ${user.email || ''} no está autorizada como administrador único. Puedes continuar como Aprendiz o cambiar de cuenta.`
          );
        }
      } else {
        const profile = await fetchApprenticeProfile(user.uid);
        setApprenticeProfile(profile);
        if (profile) {
          setActiveRole('aprendiz');
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      if (!message.includes('popup-closed-by-user')) {
        setAuthError(
          'No se pudo iniciar sesión con Google. Verifica las ventanas emergentes e intenta de nuevo.'
        );
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleCompleteOnboarding = async (
    profileData: Omit<ApprenticeProfile, 'uid'>,
    seedStarter: boolean
  ) => {
    if (!currentUser || !currentUser.email) return;
    await saveApprenticeProfile(currentUser.uid, currentUser.email, profileData);
    if (seedStarter) {
      await seedApprenticeStarterData(currentUser.uid, profileData.displayName);
    }
    const saved: ApprenticeProfile = {
      uid: currentUser.uid,
      ...profileData,
    };
    setApprenticeProfile(saved);
    setActiveRole('aprendiz');
    showToast('Perfil de Aprendiz configurado en la nube.');
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setActiveRole(null);
    setSelectedActivityId(null);
  };

  const dateWindow = useMemo(() => buildDateWindow(-3, 22), []);

  const filteredActivities = useMemo(() => {
    return [...activities]
      .filter((act) => {
        if (statusFilter !== 'todas' && act.status !== statusFilter) return false;
        if (competencyFilter !== 'todas' && act.competencyCode !== competencyFilter) {
          return false;
        }
        if (selectedDate !== 'todas' && act.dueDate !== selectedDate) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const comp = SENA_COMPETENCIES.find((c) => c.code === act.competencyCode);
          const matches =
            act.title.toLowerCase().includes(q) ||
            act.competencyCode.toLowerCase().includes(q) ||
            (comp?.shortName.toLowerCase().includes(q) ?? false) ||
            act.deliverableType.toLowerCase().includes(q);
          if (!matches) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.status === 'entregada' && b.status !== 'entregada') return 1;
        if (a.status !== 'entregada' && b.status === 'entregada') return -1;
        return a.dueDate.localeCompare(b.dueDate);
      });
  }, [activities, statusFilter, competencyFilter, selectedDate, searchQuery]);

  // Metrics
  const totalCount = activities.length;
  const deliveredCount = activities.filter((a) => a.status === 'entregada').length;
  const overallPct = totalCount > 0 ? Math.round((deliveredCount / totalCount) * 100) : 0;
  const upcomingWeekCount = activities.filter((a) => {
    if (a.status === 'entregada') return false;
    const days = getDaysRemaining(a.dueDate);
    return days >= 0 && days <= 7;
  }).length;
  const activeRemindersCount = activities.reduce(
    (sum, a) => sum + a.reminders.filter((r) => !r.acknowledged).length,
    0
  );
  const pinnedNotes = useMemo(
    () =>
      activities.flatMap((a) =>
        a.notes
          .filter((n) => n.pinned)
          .map((n) => ({
            ...n,
            activityId: a.id,
            activityTitle: a.title,
            competencyCode: a.competencyCode,
          }))
      ),
    [activities]
  );

  const selectedActivity =
    activities.find((a) => a.id === selectedActivityId) || null;

  // Loading gate
  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="font-display text-sm font-semibold text-slate-600">
          Cargando Ruta SENA...
        </p>
      </div>
    );
  }

  // Landing Page when no role is active yet
  if (!currentUser || !activeRole) {
    return (
      <LandingPage
        authLoading={authLoading}
        userEmail={currentUser?.email ?? null}
        userName={currentUser?.displayName ?? null}
        isAuthorizedAdmin={isAuthorizedAdmin}
        existingProfile={apprenticeProfile}
        authError={authError}
        onSignInForRole={handleSignInForRole}
        onCompleteApprenticeOnboarding={handleCompleteOnboarding}
        onEnterWorkspace={(role) => {
          if (role === 'administrador' && !isAuthorizedAdmin) {
            setAuthError('Esta cuenta no corresponde al administrador único autorizado.');
            return;
          }
          setActiveRole(role);
        }}
        onSignOut={handleSignOut}
      />
    );
  }

  // Single Administrator Dashboard
  if (activeRole === 'administrador' && isAuthorizedAdmin) {
    return (
      <>
        {toastMsg && (
          <div
            role="status"
            className="fixed right-4 top-16 z-50 flex max-w-sm items-center gap-3 rounded-2xl border border-emerald-200 bg-slate-900 px-4 py-3 text-xs font-medium text-white shadow-lg lg:top-20"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span className="flex-1 leading-snug">{toastMsg}</span>
            <button
              type="button"
              onClick={() => setToastMsg(null)}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
              aria-label="Cerrar notificación"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
        <AdminReviewDashboard
          adminEmail={currentUser.email || ADMIN_EMAIL}
          apprentices={adminApprentices}
          activities={adminActivities}
          mediaResources={adminMedia}
          competencies={SENA_COMPETENCIES}
          onSubmitReview={async (activityId, reviewStatus, feedback) => {
            await reviewActivityDoc(activityId, reviewStatus, feedback);
            showToast('Dictamen de revisión guardado para el aprendiz.');
          }}
          onReturnToLanding={() => setActiveRole(null)}
          onSignOut={handleSignOut}
        />
      </>
    );
  }

  // Apprentice Handlers backed by Firestore
  const ownerName =
    apprenticeProfile?.displayName || currentUser.displayName || 'Aprendiz SENA';

  const handleSaveActivity = async (payload: {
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
  }) => {
    const today = new Date().toISOString().split('T')[0];

    if (payload.id) {
      await updateActivityDoc(payload.id, {
        competencyCode: payload.competencyCode,
        title: payload.title,
        deliverableType: payload.deliverableType,
        platform: payload.platform,
        dueDate: payload.dueDate,
        dueTime: payload.dueTime,
        estimatedHours: payload.estimatedHours,
        priority: payload.priority,
        trimester: payload.trimester,
      });
      showToast('Entrega actualizada en Firestore.');
    } else {
      const reminders = [];
      if (payload.autoRemindDays && payload.autoRemindDays > 0) {
        const [y, m, d] = payload.dueDate.split('-').map(Number);
        const dt = new Date(y, m - 1, d);
        dt.setDate(dt.getDate() - payload.autoRemindDays);
        const yyyy = dt.getFullYear();
        const mm = String(dt.getMonth() + 1).padStart(2, '0');
        const dd = String(dt.getDate()).padStart(2, '0');
        reminders.push({
          id: `rem-${Date.now()}`,
          activityId: 'pending',
          label: `Recordatorio (${payload.autoRemindDays}d antes): ${payload.title}`,
          triggerDate: `${yyyy}-${mm}-${dd}T09:00`,
          leadDays: payload.autoRemindDays,
          acknowledged: false,
        });
      }

      await createActivityDoc(currentUser.uid, ownerName, {
        competencyCode: payload.competencyCode,
        title: payload.title,
        deliverableType: payload.deliverableType,
        platform: payload.platform,
        dueDate: payload.dueDate,
        dueTime: payload.dueTime,
        estimatedHours: payload.estimatedHours,
        status: 'pendiente',
        priority: payload.priority,
        trimester: payload.trimester,
        checklist: payload.initialCriterion
          ? [{ id: `chk-${Date.now()}`, text: payload.initialCriterion, done: false }]
          : [],
        notes: payload.initialNote
          ? [
              {
                id: `not-${Date.now()}`,
                title: 'Nota clave inicial',
                content: payload.initialNote,
                category: 'tip',
                updatedAt: today,
                pinned: true,
              },
            ]
          : [],
        reminders,
      });

      setSelectedDate('todas');
      setStatusFilter('todas');
      setActiveTab('cronograma');
      showToast('Entrega final programada y visible para el administrador.');
    }

    setIsFormOpen(false);
    setEditingActivity(null);
    setDefaultFormCompetency(undefined);
  };

  const handleDeleteActivity = async (activityId: string) => {
    await deleteActivityDoc(activityId);
    setSelectedActivityId(null);
    showToast('Entrega eliminada del cronograma.');
  };

  const handleStatusChange = async (activityId: string, status: ActivityStatus) => {
    await updateActivityDoc(activityId, { status });
    showToast(`Estado actualizado a "${getStatusLabel(status)}".`);
  };

  const handleToggleChecklist = async (activityId: string, itemId: string) => {
    const target = activities.find((a) => a.id === activityId);
    if (!target || target.reviewStatus === 'aprobada') return;
    const nextChecklist = target.checklist.map((c) =>
      c.id === itemId ? { ...c, done: !c.done } : c
    );
    await updateActivityDoc(activityId, { checklist: nextChecklist });
  };

  const handleAddChecklistItem = async (activityId: string, text: string) => {
    const target = activities.find((a) => a.id === activityId);
    if (!target || target.reviewStatus === 'aprobada') return;
    const nextChecklist = [
      ...target.checklist,
      { id: `chk-${Date.now()}`, text, done: false },
    ];
    await updateActivityDoc(activityId, { checklist: nextChecklist });
  };

  const handleAddNote = async (
    activityId: string,
    title: string,
    content: string,
    category: NoteCategory
  ) => {
    const target = activities.find((a) => a.id === activityId);
    if (!target || target.reviewStatus === 'aprobada') return;
    const today = new Date().toISOString().split('T')[0];
    const nextNotes = [
      {
        id: `not-${Date.now()}`,
        title,
        content,
        category,
        updatedAt: today,
        pinned: true,
      },
      ...target.notes,
    ];
    await updateActivityDoc(activityId, { notes: nextNotes });
    showToast('Nota clave guardada.');
  };

  const handleTogglePinNote = async (activityId: string, noteId: string) => {
    const target = activities.find((a) => a.id === activityId);
    if (!target || target.reviewStatus === 'aprobada') return;
    const nextNotes = target.notes.map((n) =>
      n.id === noteId ? { ...n, pinned: !n.pinned } : n
    );
    await updateActivityDoc(activityId, { notes: nextNotes });
  };

  const handleDeleteNote = async (activityId: string, noteId: string) => {
    const target = activities.find((a) => a.id === activityId);
    if (!target || target.reviewStatus === 'aprobada') return;
    const nextNotes = target.notes.filter((n) => n.id !== noteId);
    await updateActivityDoc(activityId, { notes: nextNotes });
  };

  const handleAddReminder = async (
    activityId: string,
    label: string,
    triggerDate: string,
    leadDays: number
  ) => {
    const target = activities.find((a) => a.id === activityId);
    if (!target || target.reviewStatus === 'aprobada') return;
    const nextReminders = [
      ...target.reminders,
      {
        id: `rem-${Date.now()}`,
        activityId,
        label,
        triggerDate,
        leadDays,
        acknowledged: false,
      },
    ];
    await updateActivityDoc(activityId, { reminders: nextReminders });
    showToast('Recordatorio programado.');
  };

  const handleToggleReminderAck = async (activityId: string, reminderId: string) => {
    const target = activities.find((a) => a.id === activityId);
    if (!target || target.reviewStatus === 'aprobada') return;
    const nextReminders = target.reminders.map((r) =>
      r.id === reminderId ? { ...r, acknowledged: !r.acknowledged } : r
    );
    await updateActivityDoc(activityId, { reminders: nextReminders });
  };

  const handleSnoozeReminder = async (
    activityId: string,
    reminderId: string,
    addDays: number
  ) => {
    const target = activities.find((a) => a.id === activityId);
    if (!target || target.reviewStatus === 'aprobada') return;
    const nextReminders = target.reminders.map((r) => {
      if (r.id !== reminderId) return r;
      const [datePart, timePart = '09:00'] = r.triggerDate.split('T');
      const [y, m, d] = datePart.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      dt.setDate(dt.getDate() + addDays);
      const yyyy = dt.getFullYear();
      const mm = String(dt.getMonth() + 1).padStart(2, '0');
      const dd = String(dt.getDate()).padStart(2, '0');
      return { ...r, triggerDate: `${yyyy}-${mm}-${dd}T${timePart}` };
    });
    await updateActivityDoc(activityId, { reminders: nextReminders });
    showToast('Recordatorio pospuesto 1 día.');
  };

  const handleAttachLocalMedia = async (
    activityId: string,
    competencyCode: string,
    file: File
  ) => {
    const url = URL.createObjectURL(file);
    const isAudio = file.type.startsWith('audio/');
    await createMediaResourceDoc(currentUser.uid, {
      activityId,
      competencyCode,
      title: file.name,
      description: `Evidencia adjunta (${Math.max(1, Math.round(file.size / 1024))} KB).`,
      kind: isAudio ? 'audio_nota' : 'archivo_adjunto',
      durationLabel: `${Math.max(1, Math.round(file.size / 1024))} KB`,
      externalUrl: url,
      localFileName: file.name,
      localFileType: file.type,
    });
    showToast(`Archivo "${file.name}" registrado en tu entrega.`);
  };

  // Ring math for progress KPI
  const ringRadius = 20;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc - (overallPct / 100) * ringCirc;

  const navItems: { id: AppTab; label: string; mobileLabel: string; icon: React.ReactNode }[] = [
    {
      id: 'cronograma',
      label: 'Cronograma',
      mobileLabel: 'Cronograma',
      icon: <Calendar className="h-5 w-5" />,
    },
    {
      id: 'competencias',
      label: 'Competencias',
      mobileLabel: 'Competencias',
      icon: <BookOpen className="h-5 w-5" />,
    },
    {
      id: 'recordatorios',
      label: 'Recordatorios',
      mobileLabel: 'Avisos',
      icon: <Bell className="h-5 w-5" />,
    },
    {
      id: 'multimedia',
      label: 'Multimedia',
      mobileLabel: 'Multimedia',
      icon: <Film className="h-5 w-5" />,
    },
  ];

  const getReviewBadgeText = (status?: ReviewStatus) => {
    switch (status) {
      case 'aprobada':
        return { text: 'Aprobada por Admin', cls: 'text-emerald-700' };
      case 'requiere_ajustes':
        return { text: 'Requiere ajustes', cls: 'text-amber-700' };
      default:
        return { text: 'En revisión', cls: 'text-slate-500' };
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20 lg:pb-10">
      {/* Top Bar Contract: Single row, 3 zones */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-[52px] max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:h-16">
          <button
            type="button"
            onClick={() => setActiveTab('cronograma')}
            className="font-display text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Ruta SENA
          </button>

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Navegación principal">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'font-semibold text-emerald-700'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                  {item.id === 'recordatorios' && activeRemindersCount > 0 && (
                    <span className="ml-1.5 font-mono text-xs tabular-nums text-amber-700">
                      ({activeRemindersCount})
                    </span>
                  )}
                  {isActive && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 bg-emerald-700" />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => {
                setEditingActivity(null);
                setDefaultFormCompetency(
                  competencyFilter !== 'todas' ? competencyFilter : undefined
                );
                setIsFormOpen(true);
              }}
              className="inline-flex min-h-[40px] lg:min-h-[44px] items-center gap-2 rounded-xl bg-emerald-700 px-3.5 lg:px-4 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 whitespace-nowrap shrink-0"
            >
              <CalendarPlus className="h-4 w-4" />
              <span className="hidden sm:inline">Programar entrega</span>
              <span className="sm:hidden">Programar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Non-blocking Toast Banner */}
      {toastMsg && (
        <div
          role="status"
          className="fixed right-4 top-16 z-50 flex max-w-sm items-center gap-3 rounded-2xl border border-emerald-200 bg-slate-900 px-4 py-3 text-xs font-medium text-white shadow-lg lg:top-20"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span className="flex-1 leading-snug">{toastMsg}</span>
          <button
            type="button"
            onClick={() => setToastMsg(null)}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Cerrar notificación"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Main Content Container */}
      <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:py-8">
        {/* Apprentice Workspace Account Strip (below top bar) */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-4 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-semibold text-slate-900">{ownerName}</span>
            {apprenticeProfile && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono">Ficha {apprenticeProfile.fichaNumber}</span>
                <span aria-hidden="true">·</span>
                <span>{apprenticeProfile.gaesGroup}</span>
                <span aria-hidden="true">·</span>
                <span>Trimestre {apprenticeProfile.trimester}</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveRole(null)}
              className="min-h-[36px] rounded-lg border border-slate-200 bg-white px-3 font-medium text-slate-700 hover:bg-slate-50"
            >
              Cambiar rol
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 font-medium text-slate-700 hover:bg-slate-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              Salir
            </button>
          </div>
        </div>

        {activeTab === 'cronograma' && (
          <div className="space-y-6">
            {/* Title + Summary Metrics Row */}
            <section className="space-y-5">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-medium text-emerald-700">
                    Tecnólogo en Gestión Empresarial · Rol Aprendiz
                  </p>
                  <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 text-balance sm:text-3xl">
                    Cronograma de entregas finales
                  </h1>
                </div>

                {activities.length === 0 && (
                  <button
                    type="button"
                    onClick={async () => {
                      await seedApprenticeStarterData(currentUser.uid, ownerName);
                      showToast('Entregas base del programa TGO cargadas.');
                    }}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Cargar cronograma base TGO
                  </button>
                )}
              </div>

              {/* 4-column KPI strip */}
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
                <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/90 bg-white p-4">
                  <svg className="h-12 w-12 shrink-0 -rotate-90" viewBox="0 0 48 48">
                    <circle
                      cx="24"
                      cy="24"
                      r={ringRadius}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4.5"
                      className="text-slate-100"
                    />
                    <circle
                      cx="24"
                      cy="24"
                      r={ringRadius}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                      strokeDasharray={ringCirc}
                      strokeDashoffset={ringOffset}
                      className="text-emerald-700 transition-[stroke-dashoffset] duration-300"
                    />
                  </svg>
                  <div className="min-w-0">
                    <p className="font-mono text-xl font-bold tabular-nums text-slate-900">
                      {overallPct}%
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {deliveredCount} de {totalCount} entregadas
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200/90 bg-white p-4">
                  <p className="text-xs text-slate-500">Próximos 7 días</p>
                  <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-amber-700">
                    {upcomingWeekCount}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">Entregas por cerrar</p>
                </div>

                <div className="rounded-2xl border border-slate-200/90 bg-white p-4">
                  <p className="text-xs text-slate-500">Recordatorios activos</p>
                  <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900">
                    {activeRemindersCount}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('recordatorios')}
                    className="mt-0.5 text-xs font-medium text-emerald-700 hover:underline"
                  >
                    Ver alertas
                  </button>
                </div>

                <div className="rounded-2xl border border-slate-200/90 bg-white p-4">
                  <p className="text-xs text-slate-500">Aprobadas por Admin</p>
                  <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-700">
                    {activities.filter((a) => a.reviewStatus === 'aprobada').length}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {pinnedNotes.length} notas fijadas
                  </p>
                </div>
              </div>
            </section>

            {/* Horizontal Date Scroller */}
            <section aria-label="Selector rápido de fechas">
              <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                <button
                  type="button"
                  onClick={() => setSelectedDate('todas')}
                  className={`min-h-[54px] shrink-0 rounded-2xl border px-4 text-xs font-semibold transition-colors whitespace-nowrap ${
                    selectedDate === 'todas'
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  Todas las fechas
                </button>

                {dateWindow.map((iso) => {
                  const chip = formatDayChip(iso);
                  const countOnDay = activities.filter((a) => a.dueDate === iso).length;
                  const isSelected = selectedDate === iso;
                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() => setSelectedDate(isSelected ? 'todas' : iso)}
                      className={`flex min-h-[54px] min-w-[58px] shrink-0 flex-col items-center justify-center rounded-2xl border px-2.5 py-1.5 transition-colors ${
                        isSelected
                          ? 'border-emerald-700 bg-emerald-700 text-white'
                          : countOnDay > 0
                            ? 'border-emerald-200 bg-emerald-50/60 text-slate-900 hover:border-emerald-400'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <span className="text-[10px] font-medium opacity-80">
                        {chip.weekday}
                      </span>
                      <span className="font-mono text-sm font-bold tabular-nums">
                        {chip.day}
                      </span>
                      <span className="text-[10px] font-mono tabular-nums opacity-80">
                        {countOnDay > 0 ? `${countOnDay} ent.` : chip.month}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Main 12-col Grid */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-8">
                {/* Search and filters toolbar */}
                <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-3.5 sm:flex-row sm:items-center">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Buscar por código, competencia o entrega..."
                      className="min-h-[44px] w-full rounded-xl bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/25"
                    />
                  </div>

                  <select
                    value={competencyFilter}
                    onChange={(e) => setCompetencyFilter(e.target.value)}
                    aria-label="Filtrar por competencia"
                    className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-emerald-600 focus:outline-none sm:max-w-[200px]"
                  >
                    <option value="todas">Todas las competencias</option>
                    {SENA_COMPETENCIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} · {c.shortName}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Status Segmented Tabs */}
                <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-slate-200/60 p-1 no-scrollbar">
                  {(
                    [
                      { id: 'todas', label: 'Todas' },
                      { id: 'pendiente', label: 'Pendientes' },
                      { id: 'en_curso', label: 'En curso' },
                      { id: 'entregada', label: 'Entregadas' },
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setStatusFilter(st.id)}
                      className={`min-h-[40px] flex-1 rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                        statusFilter === st.id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>

                {/* Activity List */}
                {filteredActivities.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                    <Calendar className="mx-auto h-8 w-8 text-slate-400" />
                    <h3 className="mt-3 font-display text-base font-bold text-slate-900">
                      No hay entregas que coincidan con este filtro
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Programa una nueva entrega final o carga la ruta base del programa TGO.
                    </p>
                    <div className="mt-5 flex flex-wrap justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDate('todas');
                          setStatusFilter('todas');
                          setCompetencyFilter('todas');
                          setSearchQuery('');
                        }}
                        className="min-h-[44px] rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Mostrar todas
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsFormOpen(true)}
                        className="min-h-[44px] rounded-xl bg-emerald-700 px-4 text-xs font-semibold text-white hover:bg-emerald-800"
                      >
                        Programar entrega
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {filteredActivities.map((act) => {
                      const comp = SENA_COMPETENCIES.find(
                        (c) => c.code === act.competencyCode
                      );
                      const dueInfo = getDueLabel(act.dueDate, act.status);
                      const reviewBadge = getReviewBadgeText(act.reviewStatus);
                      const doneItems = act.checklist.filter((c) => c.done).length;
                      const totalItems = act.checklist.length;
                      const pct =
                        totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0;
                      const linkedMediaCount = mediaResources.filter(
                        (m) => m.activityId === act.id
                      ).length;
                      const activeRemCount = act.reminders.filter(
                        (r) => !r.acknowledged
                      ).length;
                      const topNote = act.notes.find((n) => n.pinned) || act.notes[0];

                      const dueTextClass =
                        dueInfo.tone === 'rose'
                          ? 'text-rose-700'
                          : dueInfo.tone === 'amber'
                            ? 'text-amber-700'
                            : dueInfo.tone === 'emerald'
                              ? 'text-emerald-700'
                              : 'text-slate-600';

                      return (
                        <article
                          key={act.id}
                          className="rounded-2xl border border-slate-200/90 bg-white transition-all hover:border-slate-300"
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedActivityId(act.id)}
                            className="w-full p-4 text-left sm:p-5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <span className="font-mono font-semibold text-slate-800">
                                  {act.competencyCode}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{comp?.shortName || 'Competencia SENA'}</span>
                                <span aria-hidden="true">·</span>
                                <span>{act.platform}</span>
                                <span aria-hidden="true">·</span>
                                <span className={`font-semibold ${reviewBadge.cls}`}>
                                  {reviewBadge.text}
                                </span>
                              </div>

                              <span
                                className={`inline-flex items-center gap-1 font-semibold ${dueTextClass}`}
                              >
                                {dueInfo.tone === 'rose' && (
                                  <AlertCircle className="h-3.5 w-3.5" />
                                )}
                                {dueInfo.tone === 'amber' && (
                                  <Clock className="h-3.5 w-3.5" />
                                )}
                                {dueInfo.tone === 'emerald' && (
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                )}
                                {dueInfo.text}
                              </span>
                            </div>

                            <h3 className="mt-2 font-display text-base font-bold leading-snug text-slate-900 sm:text-lg">
                              {act.title}
                            </h3>

                            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
                              <div className="flex items-center gap-3 font-mono tabular-nums">
                                <span>
                                  {formatShortDateES(act.dueDate)} · {act.dueTime}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{getStatusLabel(act.status)}</span>
                              </div>

                              <span className="font-mono text-xs tabular-nums text-slate-700">
                                {doneItems}/{totalItems} criterios ({pct}%)
                              </span>
                            </div>

                            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                              <div
                                className="h-full rounded-full bg-emerald-700 transition-[width] duration-200"
                                style={{
                                  width: `${act.status === 'entregada' ? 100 : pct}%`,
                                }}
                              />
                            </div>

                            <div className="mt-3.5 flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
                              {act.reviewFeedback ? (
                                <p className="truncate text-xs text-amber-800">
                                  <strong>Obs. Admin:</strong> {act.reviewFeedback}
                                </p>
                              ) : topNote ? (
                                <p className="truncate text-xs text-slate-600">
                                  <span className="font-semibold text-slate-800">
                                    {getNoteCategoryLabel(topNote.category)}:
                                  </span>{' '}
                                  {topNote.content}
                                </p>
                              ) : (
                                <p className="text-xs text-slate-400">
                                  Sin notas claves registradas
                                </p>
                              )}

                              <div className="flex items-center gap-3 font-mono text-[11px] tabular-nums text-slate-500 shrink-0">
                                <span>{act.notes.length} notas</span>
                                <span aria-hidden="true">·</span>
                                <span>{activeRemCount} avisos</span>
                                <span aria-hidden="true">·</span>
                                <span>{linkedMediaCount} media</span>
                              </div>
                            </div>
                          </button>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Right Contextual Column */}
              <aside className="space-y-5 lg:col-span-4">
                <section className="rounded-2xl border border-slate-200/90 bg-white p-5">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-base font-bold text-slate-900">
                      Notas claves fijadas
                    </h2>
                    <NotebookPen className="h-4 w-4 text-emerald-700" />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Recordatorios de rúbrica, normas y fórmulas prioritarias.
                  </p>

                  <div className="mt-4 divide-y divide-slate-100">
                    {pinnedNotes.length === 0 ? (
                      <p className="py-4 text-xs text-slate-500">
                        Fija notas desde cualquier actividad para tenerlas siempre a mano.
                      </p>
                    ) : (
                      pinnedNotes.slice(0, 4).map((note) => (
                        <button
                          key={note.id}
                          type="button"
                          onClick={() => setSelectedActivityId(note.activityId)}
                          className="block w-full py-3.5 text-left transition-colors hover:bg-slate-50/70 first:pt-1 last:pb-1"
                        >
                          <div className="flex items-center justify-between text-[11px] text-slate-500">
                            <span className="font-mono font-semibold text-emerald-700">
                              {note.competencyCode} · {getNoteCategoryLabel(note.category)}
                            </span>
                            <Pin className="h-3 w-3 text-amber-600" />
                          </div>
                          <p className="mt-1 text-xs font-semibold text-slate-900">
                            {note.title}
                          </p>
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                            {note.content}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </section>

                <section className="rounded-2xl border border-slate-200/90 bg-white p-5">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-base font-bold text-slate-900">
                      Repaso multimedia rápido
                    </h2>
                    <Film className="h-4 w-4 text-emerald-700" />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Cápsulas interactivas y audio-notas vinculadas a tus próximas entregas.
                  </p>

                  <div className="mt-4 divide-y divide-slate-100">
                    {mediaResources.slice(0, 3).map((res) => (
                      <button
                        key={res.id}
                        type="button"
                        onClick={() => setActiveTab('multimedia')}
                        className="flex w-full items-center justify-between gap-3 py-3 text-left transition-colors hover:bg-slate-50/70 first:pt-1 last:pb-1"
                      >
                        <div className="min-w-0">
                          <p className="font-mono text-[11px] text-emerald-700">
                            {res.competencyCode} · {res.durationLabel}
                          </p>
                          <p className="mt-0.5 truncate text-xs font-semibold text-slate-900">
                            {res.title}
                          </p>
                        </div>
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                          <Play className="h-3.5 w-3.5" />
                        </span>
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveTab('multimedia')}
                    className="mt-4 min-h-[44px] w-full rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
                  >
                    Abrir estudio multimedia
                  </button>
                </section>
              </aside>
            </div>
          </div>
        )}

        {activeTab === 'competencias' && (
          <CompetenciesView
            competencies={SENA_COMPETENCIES}
            activities={activities}
            onFilterByCompetency={(code) => {
              setCompetencyFilter(code);
              setSelectedDate('todas');
              setStatusFilter('todas');
              setActiveTab('cronograma');
            }}
            onScheduleForCompetency={(code) => {
              setEditingActivity(null);
              setDefaultFormCompetency(code);
              setIsFormOpen(true);
            }}
          />
        )}

        {activeTab === 'recordatorios' && (
          <RemindersView
            activities={activities}
            competencies={SENA_COMPETENCIES}
            onToggleAck={handleToggleReminderAck}
            onSnoozeReminder={handleSnoozeReminder}
            onAddReminder={handleAddReminder}
            onSelectActivity={(id) => setSelectedActivityId(id)}
            onTestAlert={triggerSystemAndInAppAlert}
          />
        )}

        {activeTab === 'multimedia' && (
          <MultimediaStudioView
            resources={mediaResources}
            competencies={SENA_COMPETENCIES}
            activities={activities}
            onAddResource={async (res) => {
              await createMediaResourceDoc(currentUser.uid, {
                activityId: res.activityId,
                competencyCode: res.competencyCode,
                title: res.title,
                description: res.description,
                kind: res.kind,
                durationLabel: res.durationLabel,
                imageUrl: res.imageUrl,
                externalUrl: res.externalUrl,
                localFileName: res.localFileName,
                localFileType: res.localFileType,
                slides: res.slides,
                audioTranscript: res.audioTranscript,
              });
              showToast('Nuevo recurso multimedia sincronizado.');
            }}
          />
        )}
      </main>

      {/* Subtle Academic Footer */}
      <footer className="mx-auto mt-6 flex max-w-7xl flex-col items-start justify-between gap-3 border-t border-slate-200/80 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6">
        <p>Ruta SENA · Planificador TGO en Gestión Empresarial</p>
        <p>Sincronizado en la nube para revisión del Administrador único</p>
      </footer>

      {/* Mobile Fixed Bottom Tab Bar */}
      <nav
        aria-label="Navegación móvil"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md lg:hidden"
      >
        <div className="grid h-[60px] grid-cols-4 items-center">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors ${
                  isActive ? 'text-emerald-700' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {item.icon}
                <span className="text-[11px] font-medium tracking-tight">
                  {item.mobileLabel}
                </span>
                {item.id === 'recordatorios' && activeRemindersCount > 0 && (
                  <span className="absolute right-4 top-2 font-mono text-[10px] font-bold tabular-nums text-amber-700">
                    {activeRemindersCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Activity Detail Sheet / Drawer */}
      {selectedActivity && (
        <ActivityDetailSheet
          activity={selectedActivity}
          competency={SENA_COMPETENCIES.find(
            (c) => c.code === selectedActivity.competencyCode
          )}
          linkedMedia={mediaResources.filter(
            (m) =>
              m.activityId === selectedActivity.id ||
              m.competencyCode === selectedActivity.competencyCode
          )}
          onClose={() => setSelectedActivityId(null)}
          onEdit={(act) => {
            setEditingActivity(act);
            setIsFormOpen(true);
          }}
          onDelete={handleDeleteActivity}
          onStatusChange={handleStatusChange}
          onToggleChecklist={handleToggleChecklist}
          onAddChecklistItem={handleAddChecklistItem}
          onAddNote={handleAddNote}
          onTogglePinNote={handleTogglePinNote}
          onDeleteNote={handleDeleteNote}
          onAddReminder={handleAddReminder}
          onToggleReminderAck={handleToggleReminderAck}
          onAttachLocalMedia={handleAttachLocalMedia}
        />
      )}

      {/* Schedule / Edit Deliverable Modal */}
      {isFormOpen && (
        <ActivityFormModal
          competencies={SENA_COMPETENCIES}
          initialActivity={editingActivity}
          defaultCompetencyCode={defaultFormCompetency}
          onClose={() => {
            setIsFormOpen(false);
            setEditingActivity(null);
            setDefaultFormCompetency(undefined);
          }}
          onSave={handleSaveActivity}
        />
      )}
    </div>
  );
}
