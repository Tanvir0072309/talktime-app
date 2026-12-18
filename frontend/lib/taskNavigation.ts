import type { AdminTask } from '@/types/task.types';

export function getTaskTargetRoute(task: AdminTask): string | null {
  if (!task.relatedEntity) return null;

  const entity = task.relatedEntity.trim().toUpperCase().replace(/_/g, '');

  switch (entity) {
    case 'DISCOUNTREQUEST':
      return task.relatedId
        ? `/(tabs)/sales/discountRequest/DiscountRequestProfile?id=${task.relatedId}`
        : '/(tabs)/sales/discountRequest';
    case 'OLDPHONE':
      return task.relatedId
        ? `/(tabs)/oldPhone/OldPhoneProfile?id=${task.relatedId}`
        : '/(tabs)/oldPhone';
    case 'NEWPHONE':
      return task.relatedId
        ? `/(tabs)/newPhone/NewPhoneProfile?id=${task.relatedId}`
        : '/(tabs)/newPhone';
    case 'FOLLOWUP':
      return '/(tabs)/crm/followups';
    case 'LEAD':
      return task.relatedId
        ? `/(tabs)/crm/leads/LeadProfile?id=${task.relatedId}`
        : '/(tabs)/crm/leads';
    default:
      return null;
  }
}
