/**
 * Helpdesk → Analytics: a list of reports on the left (`?tab=<id>`), the open one on the right.
 * Only Ticket Analytics is designed so far.
 */
import { Fragment, useState } from 'react';
import { Button } from '../Button';
import { Icon } from '../icons';
import { NativeSelect } from '../Select';
import { SegmentedTabs } from '../SegmentedTabs';
import { StateSwitcher } from '../StateSwitcher';
import { Tooltip } from '../Tooltip';
import { useAppNavigation } from '../../hooks/useAppNavigation';
import { useDemoLoading } from '../../hooks/useDemoLoading';
import { useScrollFade } from '../../hooks/useScrollFade';
import { ZERO_STATE } from '../../hooks/screenStates';
import {
  ANALYTICS_TABS,
  DEMO_SCHEDULES,
  REPORT_FILTERS,
  TICKET_STATS,
  TOTAL_TICKETS,
  handoffTrend,
  newReport,
  ticketTrend,
  type ScheduledReport,
  type TicketStat,
} from '../../data/analyticsDemo';
import { ReportModal, type ReportModalProps } from './ReportModal';
import { ScheduleEditPage } from './ScheduleEditPage';
import { ScheduledReports } from './ScheduledReports';
import { TrendChart } from './TrendChart';
import './AnalyticsScreen.css';

const DIRECTIONS = [
  { id: 'all', label: 'All tickets' },
  { id: 'inbound', label: 'Inbound' },
  { id: 'outbound', label: 'Outbound' },
] as const;

function InfoButton({ stat }: { stat: Pick<TicketStat, 'label' | 'info'> }) {
  return (
    <Tooltip label={stat.info}>
      <button type="button" className="lc-an__info" aria-label={`About ${stat.label}`}>
        <Icon name="info-circle" size={14} />
      </button>
    </Tooltip>
  );
}

function StatCard({ stat, empty, total }: { stat: TicketStat; empty: boolean; total?: boolean }) {
  const down = stat.change < 0;
  return (
    <div className={total ? 'lc-an__stat lc-an__stat--total' : 'lc-an__stat'} data-tone={stat.tone}>
      <strong>
        {empty ? 0 : stat.value}
        {!empty && stat.breakdown && ` (${stat.breakdown})`}
      </strong>
      <span className="lc-an__stat-label">
        {stat.label}
        <InfoButton stat={stat} />
      </span>
      {!empty && (
        <span className="lc-an__change" data-down={down}>
          <span aria-hidden="true">{down ? '↘' : '↗'}</span>
          <span className="lc-an__sr-only">{down ? 'Down' : 'Up'}</span> {Math.abs(stat.change)}%
        </span>
      )}
    </div>
  );
}

interface TicketReportProps {
  empty: boolean;
  onSchedule: ReportModalProps['onSchedule'];
}

function TicketReport({ empty, onSchedule }: TicketReportProps) {
  const [filters, setFilters] = useState(() => REPORT_FILTERS.map((f) => f.options[0]));
  const [groupBy, setGroupBy] = useState('State');
  const [direction, setDirection] = useState<(typeof DIRECTIONS)[number]['id']>('all');
  // Only on opening: the filters change nothing yet, and reloading would reset each chart's own controls.
  const loading = useDemoLoading('analytics');
  const [reportOpen, setReportOpen] = useState(false);

  return (
    <>
      <div className="lc-an__filters" data-anchor="analytics-filters">
        {REPORT_FILTERS.map((filter, i) => (
          <NativeSelect
            key={filter.label}
            aria-label={filter.label}
            data={filter.options}
            value={filters[i]}
            onChange={(e) => {
              const { value } = e.currentTarget;
              setFilters((prev) => prev.map((v, j) => (j === i ? value : v)));
            }}
          />
        ))}
        <Button className="lc-an__report" disabled={empty || loading} onClick={() => setReportOpen(true)}>
          Get report
        </Button>
      </div>
      <ReportModal open={reportOpen} onClose={() => setReportOpen(false)} initialValues={filters} onSchedule={onSchedule} />

      <section className="lc-an__card" aria-labelledby="lc-an-overview" aria-busy={loading} data-anchor="analytics-ticket-overview">
        <div className="lc-an__card-header">
          <h2 id="lc-an-overview">
            Ticket Overview
            <InfoButton stat={{ label: 'Ticket Overview', info: 'How tickets moved in this period.' }} />
          </h2>
          <label className="lc-an__control">
            Filter by
            <NativeSelect data={['State', 'Priority', 'Channel']} value={groupBy} onChange={(e) => setGroupBy(e.currentTarget.value)} />
          </label>
          <SegmentedTabs ariaLabel="Ticket direction" tabs={DIRECTIONS} value={direction} onChange={setDirection} />
        </div>

        {loading ? (
          <p className="lc-an__message" role="status">
            Loading tickets…
          </p>
        ) : (
          <>
            <div className="lc-an__stats">
              <StatCard stat={TOTAL_TICKETS} empty={empty} total />
              {TICKET_STATS.map((stat) => (
                <StatCard key={stat.label} stat={stat} empty={empty} />
              ))}
            </div>
            {empty ? (
              <p className="lc-an__message">No tickets in this period. Try a wider date range.</p>
            ) : (
              <TrendChart title="Ticket trend" data={ticketTrend} defaultType="Line graph" />
            )}
          </>
        )}
      </section>

      <section className="lc-an__card" aria-labelledby="lc-an-handoff" aria-busy={loading} data-anchor="analytics-handoff-trend">
        <div className="lc-an__card-header">
          <h2 id="lc-an-handoff">
            Agent Handoff Trend
            <InfoButton stat={{ label: 'Agent Handoff Trend', info: 'Conversations the bot passed on to an agent.' }} />
          </h2>
        </div>
        {loading ? (
          <p className="lc-an__message" role="status">
            Loading handoffs…
          </p>
        ) : empty ? (
          <p className="lc-an__message">No handoffs in this period.</p>
        ) : (
          <TrendChart title="Agent handoff trend" data={handoffTrend} defaultType="Area" />
        )}
      </section>
    </>
  );
}

export function AnalyticsScreen() {
  const { tab, setTab, reportId, setReport, screenStates, screenState, setScreenState } = useAppNavigation();
  const navScroll = useScrollFade();
  const mainScroll = useScrollFade();
  // Held here so Get report and the Scheduled section share them. The zero state keeps its own list.
  const [schedules, setSchedules] = useState({ data: DEMO_SCHEDULES, zero: [] as ScheduledReport[] });
  const list = tab === 'scheduled' && screenState === ZERO_STATE.id ? 'zero' : 'data';
  const setList = (next: ScheduledReport[]) => setSchedules((prev) => ({ ...prev, [list]: next }));
  /** What a new report starts from; nothing after a refresh. */
  const [picked, setPicked] = useState<Partial<ScheduledReport>>({});
  const startReport = (next: Partial<ScheduledReport>) => {
    setPicked(next);
    setReport('new');
  };
  const isNew = reportId === 'new';
  // An id the list doesn't have (a refresh drops reports made here) shows the list.
  const edited = isNew ? newReport(picked) : schedules[list].find((r) => r.id === reportId);

  if (edited)
    return (
      <ScheduleEditPage
        key={`${list}:${edited.id}`}
        report={edited}
        isNew={isNew}
        onSave={(report) => {
          if (!isNew) return setList(schedules[list].map((r) => (r.id === report.id ? report : r)));
          setList([...schedules[list], { ...report, id: crypto.randomUUID() }]);
          setReport('');
        }}
        onBack={() => setReport('')}
        onTabChange={setTab}
      />
    );

  return (
    <div className="lc-an">
      <nav className="lc-an__nav" aria-label="Analytics reports" {...navScroll}>
        {ANALYTICS_TABS.map((t) => (
          <Fragment key={t.id}>
            {/* Scheduled manages reports rather than being one. */}
            {t.id === 'scheduled' && <hr />}
            <button type="button" aria-current={t.id === tab ? 'page' : undefined} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          </Fragment>
        ))}
        {screenStates.length > 1 && (
          <StateSwitcher className="lc-an__state-switcher" states={screenStates} value={screenState} onChange={setScreenState} />
        )}
      </nav>
      <div className="lc-an__main" {...mainScroll}>
        {tab === 'tickets' ? (
          <TicketReport key={screenState} empty={screenState === ZERO_STATE.id} onSchedule={startReport} />
        ) : tab === 'scheduled' ? (
          <ScheduledReports reports={schedules[list]} onChange={setList} onCreate={(type) => startReport({ type })} onEdit={setReport} />
        ) : (
          <section className="lc-an__card">
            <h2>{ANALYTICS_TABS.find((t) => t.id === tab)?.label}</h2>
            <p className="lc-an__message">This report isn’t designed yet.</p>
          </section>
        )}
      </div>
    </div>
  );
}
