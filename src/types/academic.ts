export type ActivityStatus = 'pendiente' | 'en_curso' | 'entregada';
export type ActivityPriority = 'alta' | 'media' | 'baja';
export type DeliverableType =
  | 'Evidencia de Producto'
  | 'Evidencia de Desempeño'
  | 'Sustentación Final'
  | 'Portafolio Digital';

export type DeliveryPlatform = 'Zajuna' | 'Territorium' | 'Ambiente SENA';

export type NoteCategory = 'rubrica' | 'normativa' | 'sustentacion' | 'tip';

export type MediaKind =
  | 'video_capsula'
  | 'audio_nota'
  | 'guia_visual'
  | 'archivo_adjunto';

export type UserRole = 'aprendiz' | 'administrador';
export type ReviewStatus = 'sin_revisar' | 'aprobada' | 'requiere_ajustes';

export interface ApprenticeProfile {
  uid: string;
  displayName: string;
  fichaNumber: string;
  gaesGroup: string;
  trimester: number;
}

export interface Competency {
  code: string;
  shortName: string;
  fullName: string;
  instructor: string;
  trimester: number;
  totalHours: number;
  coverImage?: string;
  rapSummary: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface KeyNote {
  id: string;
  title: string;
  content: string;
  category: NoteCategory;
  updatedAt: string;
  pinned: boolean;
}

export interface ReminderConfig {
  id: string;
  activityId: string;
  label: string;
  triggerDate: string; // YYYY-MM-DDTHH:mm
  leadDays: number;
  acknowledged: boolean;
}

export interface DynamicSlide {
  heading: string;
  summary: string;
  keyFormula?: string;
  durationSec: number;
}

export interface MultimediaResource {
  id: string;
  ownerId?: string;
  activityId?: string;
  competencyCode: string;
  title: string;
  description: string;
  kind: MediaKind;
  durationLabel: string;
  imageUrl?: string;
  externalUrl?: string;
  localFileName?: string;
  localFileType?: string;
  slides?: DynamicSlide[];
  audioTranscript?: string;
  createdAt: string;
}

export interface AcademicActivity {
  id: string;
  ownerId?: string;
  ownerName?: string;
  competencyCode: string;
  title: string;
  deliverableType: DeliverableType;
  platform: DeliveryPlatform;
  dueDate: string; // YYYY-MM-DD
  dueTime: string; // HH:mm
  estimatedHours: number;
  status: ActivityStatus;
  priority: ActivityPriority;
  trimester: number;
  checklist: ChecklistItem[];
  notes: KeyNote[];
  reminders: ReminderConfig[];
  reviewStatus?: ReviewStatus;
  reviewFeedback?: string;
  reviewedAt?: string;
}

export type AppTab = 'cronograma' | 'competencias' | 'recordatorios' | 'multimedia';
