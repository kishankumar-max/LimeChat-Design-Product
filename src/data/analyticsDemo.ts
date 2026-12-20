/** Demo numbers for Helpdesk → Analytics. There is no backend: the filters don't change them. */
import type { IconName } from '../components/iconPaths';
import { DEMO_INBOXES } from './settingsDemo';

export interface ReportFilter {
  label: string;
  icon: IconName;
  options: string[];
}

/** The page's filters and the report's, in this order. The date range comes first: a schedule leaves it out. */
export const REPORT_FILTERS: ReportFilter[] = [
  { label: 'Date Range', icon: 'calendar', options: ['Sept 03 - Sept 11', 'Last 7 days', 'Last 30 days'] },
  { label: 'Inboxes', icon: 'inbox', options: ['All inboxes', ...new Set(DEMO_INBOXES.map((i) => i.name))] },
  { label: 'Tags', icon: 'tag', options: ['All tags', 'Order status', 'Refund', 'Complaint'] },
  { label: 'Working Hours', icon: 'clock', options: ['All time', 'Business hours', 'Outside business hours'] },
];

/** What "+ Scheduled report" offers; each starts the schedule on its report type. */
export const REPORT_CATEGORIES = [
  { label: 'Tickets', type: 'Overall Ticket Report' },
  { label: 'Agent', type: 'Agent Performance Report' },
  { label: 'Bot', type: 'Bot Performance Report' },
  { label: 'CSAT', type: 'CSAT Report' },
  { label: 'Sales', type: 'Sales Report' },
  { label: 'Instagram', type: 'Instagram Report' },
];

export const REPORT_TYPES = [...REPORT_CATEGORIES.map((c) => c.type), 'Agent Handoff Report'];

export const FREQUENCIES = ['Daily', 'Weekly', 'Monthly'] as const;
export type Frequency = (typeof FREQUENCIES)[number];
export const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
/** Up to 28, so every month has the day. */
export const MONTH_DAYS = Array.from({ length: 28 }, (_, i) => String(i + 1));

export interface ScheduledReport {
  id: string;
  name: string;
  /** Optional; '' when none. */
  description: string;
  type: string;
  frequency: Frequency;
  /** A weekday when weekly, a date (1–28) when monthly; unused when daily. */
  day: string;
  /** 24-hour HH:MM. */
  time: string;
  recipients: string[];
  /** Empty means all of them. */
  inboxes: string[];
  tags: string[];
  workingHours: string;
  active: boolean;
}

/** A report not yet created, starting from what was picked before it. */
export const newReport = (picked: Partial<ScheduledReport>): ScheduledReport => ({
  id: 'new',
  name: '',
  description: '',
  type: REPORT_TYPES[0],
  frequency: 'Weekly',
  day: WEEKDAYS[0],
  time: '09:00',
  recipients: [],
  inboxes: [],
  tags: [],
  workingHours: REPORT_FILTERS[3].options[0],
  active: true,
  ...picked,
});

/** Suggested recipients. Made-up addresses: nothing is ever sent. */
export const TEAM_EMAILS = ['aditi@example.com', 'aarav@example.com', 'isha@example.com', 'team@example.com'];

export const DEMO_SCHEDULES: ScheduledReport[] = [
  newReport({ id: 'sr1', name: 'Weekly support summary', description: 'Ticket volume and resolution for the support team', recipients: ['aditi@example.com', 'team@example.com'] }),
  newReport({ id: 'sr2', name: 'Daily handoffs', description: 'Conversations the bot passed on to agents', type: 'Agent Handoff Report', frequency: 'Daily', day: '', time: '18:30', recipients: ['isha@example.com'], active: false }),
];

export const ANALYTICS_TABS = [
  { id: 'tickets', label: 'Ticket' },
  { id: 'agents', label: 'Agent' },
  { id: 'bot', label: 'Bot' },
  { id: 'csat', label: 'CSAT' },
  { id: 'sales', label: 'Sales' },
  { id: 'instagram', label: 'IG' },
  { id: 'scheduled', label: 'Scheduled Reports' },
];

export interface TicketStat {
  label: string;
  /** What the info button explains. */
  info: string;
  value: number;
  /** Shown after the value, e.g. how Open splits into queued and with an agent. */
  breakdown?: string;
  /** Percent change against the previous period; negative is a fall. */
  change: number;
  /** Colours the card's edge to match the chart. */
  tone?: 'red' | 'green' | 'blue';
}

export const TOTAL_TICKETS: TicketStat = { label: 'Total Tickets', info: 'All tickets created in this period.', value: 100, change: -9 };

export const TICKET_STATS: TicketStat[] = [
  { label: 'Open (Queued + Agent)', info: 'Waiting in the queue or being handled by an agent.', value: 20, breakdown: '15+05', change: -9 },
  { label: 'Outbound', info: 'Tickets your team started.', value: 10, change: -9 },
  { label: 'Active with Bot', info: 'Tickets the bot is handling now.', value: 10, change: -9 },
  { label: 'Resolved', info: 'Marked resolved.', value: 10, change: -9, tone: 'red' },
  { label: 'Closed', info: 'Closed, with no further replies expected.', value: 20, change: -9, tone: 'green' },
  { label: 'Waiting', info: 'Waiting for the customer to reply.', value: 15, change: -9, tone: 'blue' },
  { label: 'Follow-up', info: 'Marked to be picked up again later.', value: 15, change: -9, tone: 'blue' },
];

export type Granularity = 'Day' | 'Week' | 'Month';
export const GRANULARITIES: Granularity[] = ['Day', 'Week', 'Month'];

export interface Series {
  name: string;
  tone: 'red' | 'green' | 'blue';
  values: number[];
}

export interface Trend {
  labels: string[];
  series: Series[];
}

const LABELS: Record<Granularity, string[]> = {
  Day: ['01 March', '02 March', '03 March', '04 March', '05 March', '06 March', '07 March'],
  Week: ['Week 5', 'Week 6', 'Week 7', 'Week 8', 'Week 9', 'Week 10', 'Week 11'],
  Month: ['September', 'October', 'November', 'December', 'January', 'February', 'March'],
};

/** Coarser periods hold more tickets. */
const SCALE: Record<Granularity, number> = { Day: 1, Week: 6, Month: 24 };

const trend = (granularity: Granularity, series: Series[]): Trend => ({
  labels: LABELS[granularity],
  series: series.map((s) => ({ ...s, values: s.values.map((v) => v * SCALE[granularity]) })),
});

export const ticketTrend = (granularity: Granularity) =>
  trend(granularity, [
    { name: 'Resolved', tone: 'red', values: [1, 6, 3, 1, 3, 4, 2] },
    { name: 'Closed', tone: 'green', values: [2, 4, 8, 2, 8, 5, 3] },
    { name: 'Waiting', tone: 'blue', values: [1, 3, 5, 3, 5, 2, 2] },
  ]);

export const handoffTrend = (granularity: Granularity) =>
  trend(granularity, [
    { name: 'Bot conversations', tone: 'green', values: [5, 8, 6, 6, 7, 5, 6] },
    { name: 'Agent handoffs', tone: 'red', values: [2, 7, 5, 3, 5, 4, 5] },
  ]);
