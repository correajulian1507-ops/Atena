import { ActivityPriority, ActivityStatus, NoteCategory } from '../types/academic';

const MONTHS_ES = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
];

const WEEKDAYS_SHORT_ES = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export function formatShortDateES(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  return `${String(d).padStart(2, '0')} ${MONTHS_ES[m - 1]} ${y}`;
}

export function formatDayChip(isoDate: string): { weekday: string; day: string; month: string } {
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return {
    weekday: WEEKDAYS_SHORT_ES[date.getDay()],
    day: String(d).padStart(2, '0'),
    month: MONTHS_ES[m - 1],
  };
}

export function formatDateTimeES(isoDateTime: string): string {
  const [datePart, timePart] = isoDateTime.split('T');
  if (!datePart) return isoDateTime;
  return `${formatShortDateES(datePart)}${timePart ? ` · ${timePart}` : ''}`;
}

export function getDaysRemaining(dueDate: string): number {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const [y, m, d] = dueDate.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function getDueLabel(dueDate: string, status: ActivityStatus): {
  text: string;
  tone: 'emerald' | 'amber' | 'rose' | 'slate';
} {
  if (status === 'entregada') {
    return { text: 'Entregada', tone: 'emerald' };
  }
  const days = getDaysRemaining(dueDate);
  if (days < 0) {
    return { text: `Vencida (${Math.abs(days)}d)`, tone: 'rose' };
  }
  if (days === 0) {
    return { text: 'Vence hoy', tone: 'rose' };
  }
  if (days === 1) {
    return { text: 'Vence mañana', tone: 'amber' };
  }
  if (days <= 4) {
    return { text: `En ${days} días`, tone: 'amber' };
  }
  return { text: `En ${days} días`, tone: 'slate' };
}

export function getStatusLabel(status: ActivityStatus): string {
  switch (status) {
    case 'pendiente':
      return 'Pendiente';
    case 'en_curso':
      return 'En curso';
    case 'entregada':
      return 'Entregada';
  }
}

export function getPriorityLabel(priority: ActivityPriority): string {
  switch (priority) {
    case 'alta':
      return 'Prioridad alta';
    case 'media':
      return 'Prioridad media';
    case 'baja':
      return 'Prioridad baja';
  }
}

export function getNoteCategoryLabel(category: NoteCategory): string {
  switch (category) {
    case 'rubrica':
      return 'Rúbrica';
    case 'normativa':
      return 'Normativa';
    case 'sustentacion':
      return 'Sustentación';
    case 'tip':
      return 'Nota clave';
  }
}

export function buildDateWindow(startOffsetDays = -3, count = 21): string[] {
  const now = new Date();
  const base = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const result: string[] = [];
  for (let i = 0; i < count; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + startOffsetDays + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    result.push(`${yyyy}-${mm}-${dd}`);
  }
  return result;
}
