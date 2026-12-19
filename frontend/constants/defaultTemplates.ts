import type { CreateTemplateInput } from '@/types/crm/template.types';

export const DEFAULT_WHATSAPP_TEMPLATES: CreateTemplateInput[] = [
  {
    bodyContent: 'Hi {{1}}, welcome to TalkTime. We are here to help you with the best phone deals.',
    category: 'MARKETING',
    displayName: 'Welcome New Customer',
    name: 'welcome_new_customer',
    type: 'WHATSAPP',
  },
  {
    bodyContent: 'Hi {{1}}, great news! Price dropped for {{2}}. Visit store today for best value.',
    category: 'MARKETING',
    displayName: 'Offer Price Drop Alert',
    name: 'offer_price_drop_alert',
    type: 'WHATSAPP',
  },
  {
    bodyContent: 'Hi {{1}}, this is a quick follow-up for your interest in {{2}}. Reply to continue.',
    category: 'UTILITY',
    displayName: 'Lead Follow-up Reminder',
    name: 'lead_followup_reminder',
    type: 'WHATSAPP',
  },
  {
    bodyContent: 'Hi {{1}}, your order for {{2}} is ready for pickup at {{3}}. See you soon.',
    category: 'UTILITY',
    displayName: 'Order Ready for Pickup',
    name: 'order_ready_for_pickup',
    type: 'WHATSAPP',
  },
  {
    bodyContent: 'Hi {{1}}, upgrade now with special exchange bonus on selected phones this week.',
    category: 'MARKETING',
    displayName: 'Exchange Bonus Invite',
    name: 'exchange_bonus_invite',
    type: 'WHATSAPP',
  },
];
