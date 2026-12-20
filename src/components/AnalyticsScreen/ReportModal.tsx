import { useState } from 'react';
import { Button } from '../Button';
import { Icon } from '../icons';
import { Modal } from '../Modal';
import { useScrollFade } from '../../hooks/useScrollFade';
import { REPORT_FILTERS, REPORT_TYPES, type ScheduledReport } from '../../data/analyticsDemo';
import { FilterField, MultiFilterField } from './scheduleFields';

const [DATE_RANGE, INBOXES, TAGS, WORKING_HOURS] = REPORT_FILTERS;

export interface ReportModalProps {
  open: boolean;
  onClose: () => void;
  /** What the page is filtered to, in `REPORT_FILTERS` order: the report starts from it. */
  initialValues: string[];
  /** Starts a scheduled report from what is picked here. */
  onSchedule: (picked: Pick<ScheduledReport, 'type' | 'inboxes' | 'tags' | 'workingHours'>) => void;
}

function ReportForm({ onClose, initialValues, onSchedule }: Omit<ReportModalProps, 'open'>) {
  const [range, inbox, tag, hours] = initialValues;
  const [dateRange, setDateRange] = useState(range);
  const [inboxes, setInboxes] = useState(() => (inbox === INBOXES.options[0] ? [] : [inbox]));
  const [tags, setTags] = useState(() => (tag === TAGS.options[0] ? [] : [tag]));
  const [workingHours, setWorkingHours] = useState(hours);
  const [type, setType] = useState(REPORT_TYPES[0]);
  const scrollFade = useScrollFade();

  return (
    // Picking several inboxes makes the form taller: it scrolls on short windows.
    <div className="lc-an__form" {...scrollFade}>
      <FilterField {...DATE_RANGE} value={dateRange} onChange={setDateRange} />
      <MultiFilterField {...INBOXES} withIcon value={inboxes} onChange={setInboxes} />
      <MultiFilterField {...TAGS} withIcon value={tags} onChange={setTags} />
      <FilterField {...WORKING_HOURS} value={workingHours} onChange={setWorkingHours} />
      <FilterField label="Report Type" icon="trending-up" options={REPORT_TYPES} value={type} onChange={setType} />

      <div className="lc-an__actions">
        <Button variant="default" textTransform="none" leftSection={<Icon name="calendar" size={16} />} onClick={() => onSchedule({ type, inboxes, tags, workingHours })}>
          Create Scheduled report
        </Button>
        <Button
          textTransform="none"
          leftSection={<Icon name="cloud-download" size={16} />}
          onClick={() => {
            // ponytail: no backend, so nothing is really sent; call the report API here.
            alert(`${type} will be sent to your email.`);
            onClose();
          }}
        >
          Send to email
        </Button>
      </div>
    </div>
  );
}

/** "Get report": pick what goes in it, then have it emailed now, or set it up as a scheduled report. */
export function ReportModal({ open, ...form }: ReportModalProps) {
  return (
    <Modal open={open} onClose={form.onClose} title="Download Report" width={550} className="lc-an__modal">
      {/* The Modal unmounts its body once closed, so each opening starts afresh. */}
      <ReportForm {...form} />
    </Modal>
  );
}
