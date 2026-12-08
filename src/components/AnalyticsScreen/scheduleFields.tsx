/** The report fields shared by Download Report and the New/Edit report page. */
import { useId } from 'react';
import { Icon } from '../icons';
import { NativeSelect } from '../Select';
import { TagsInput } from '../TagsInput';
import {
  FREQUENCIES,
  MONTH_DAYS,
  WEEKDAYS,
  type Frequency,
  type ReportFilter,
  type ScheduledReport,
} from '../../data/analyticsDemo';

type Schedule = Pick<ScheduledReport, 'frequency' | 'day' | 'time' | 'recipients'>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PERIOD: Record<Frequency, string> = { Daily: 'the previous day', Weekly: 'the previous 7 days', Monthly: 'the previous month' };
const FIRST_DAY: Record<Frequency, string> = { Daily: '', Weekly: WEEKDAYS[0], Monthly: MONTH_DAYS[0] };

/** What stops the schedule being saved, or ''. */
export const scheduleError = ({ time, recipients }: Schedule) =>
  !time
    ? 'Pick a time.'
    : !recipients.length
      ? 'Add at least one email: type it and press Enter.'
      : recipients.every((r) => EMAIL.test(r))
        ? ''
        : 'Remove the addresses that aren’t valid emails.';

export function FilterField({ label, icon, options, value, onChange }: ReportFilter & { value: string; onChange: (value: string) => void }) {
  return (
    <div className="lc-an__field">
      <Icon name={icon} size={16} />
      <NativeSelect label={label} fullWidth data={options} value={value} onChange={(e) => onChange(e.currentTarget.value)} />
    </div>
  );
}

interface MultiFilterFieldProps extends ReportFilter {
  value: string[];
  onChange: (next: string[]) => void;
  withIcon?: boolean;
}

/** Several of a filter's options, found by typing. The first option ("All …") is what picking none means. */
export function MultiFilterField({ label, icon, options: [all, ...data], value, onChange, withIcon }: MultiFilterFieldProps) {
  const input = <TagsInput label={label} placeholder={all} searchPlaceholder="Search" data={data} value={value} onChange={onChange} />;
  if (!withIcon) return input;
  return (
    <div className="lc-an__field">
      <Icon name={icon} size={16} />
      {input}
    </div>
  );
}

export function WhenFields({ value, onChange }: { value: Schedule; onChange: (patch: Partial<Schedule>) => void }) {
  const { frequency, day, time } = value;
  const timeId = useId();
  return (
    <>
      <div className="lc-an__when">
        <NativeSelect
          label="Frequency"
          fullWidth
          data={[...FREQUENCIES]}
          value={frequency}
          onChange={(e) => {
            const next = e.currentTarget.value as Frequency;
            onChange({ frequency: next, day: FIRST_DAY[next] });
          }}
        />
        {frequency !== 'Daily' && (
          <NativeSelect
            label={frequency === 'Weekly' ? 'Day' : 'Date'}
            fullWidth
            data={frequency === 'Weekly' ? WEEKDAYS : MONTH_DAYS}
            value={day}
            onChange={(e) => onChange({ day: e.currentTarget.value })}
          />
        )}
        <div className="lc-an__time">
          <label htmlFor={timeId}>Time</label>
          <input id={timeId} type="time" value={time} onChange={(e) => onChange({ time: e.currentTarget.value })} />
        </div>
      </div>
      <p className="lc-an__hint">Each report covers {PERIOD[frequency]}.</p>
    </>
  );
}
