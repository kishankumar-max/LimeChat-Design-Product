/**
 * Analytics → Scheduled Reports → New or Edit: a page like the Settings edit pages, with the report's
 * name as its title. A new one asks for its name and description first. Nothing changes until
 * Create or Update; Back drops the edits.
 */
import { useState } from 'react';
import { Button } from '../Button';
import { Modal, ModalTextField } from '../Modal';
import { NativeSelect } from '../Select';
import { TagsInput } from '../TagsInput';
import { SettingsPage } from '../SettingsPage';
import { Card } from '../SettingsScreen/RuleEdit';
import { ANALYTICS_TABS, REPORT_FILTERS, REPORT_TYPES, TEAM_EMAILS, type ScheduledReport } from '../../data/analyticsDemo';
import { MultiFilterField, WhenFields, scheduleError } from './scheduleFields';

export interface ScheduleEditPageProps {
  report: ScheduledReport;
  isNew?: boolean;
  onSave: (report: ScheduledReport) => void;
  onBack: () => void;
  onTabChange: (id: string) => void;
}

export function ScheduleEditPage({ report, isNew = false, onSave, onBack, onTabChange }: ScheduleEditPageProps) {
  const [draft, setDraft] = useState(report);
  const patch = (next: Partial<ScheduledReport>) => setDraft((prev) => ({ ...prev, ...next }));
  const unchanged = !isNew && JSON.stringify(draft) === JSON.stringify(report);
  /** The first step of a new report. */
  const [naming, setNaming] = useState(isNew);
  const [tried, setTried] = useState(false);
  const nameError = draft.name.trim() ? '' : 'Enter a name for this report.';
  const error = scheduleError(draft);
  // The date range is left out: the frequency sets the period.
  const [, inboxFilter, tagFilter, hoursFilter] = REPORT_FILTERS;

  return (
    <SettingsPage
      tabs={ANALYTICS_TABS}
      tabsLabel="Analytics reports"
      activeTab="scheduled"
      onTabChange={onTabChange}
      title={draft.name}
      onTitleChange={(name) => patch({ name })}
      description={draft.description}
      onDescriptionChange={(description) => patch({ description })}
      onBack={onBack}
      headerActions={
        <Button disabled={unchanged || !!nameError || !!error} onClick={() => onSave({ ...draft, name: draft.name.trim(), description: draft.description.trim() })}>
          {isNew ? 'Create' : 'Update'}
        </Button>
      }
    >
      <div className="lc-re lc-an__edit">
        {!naming && nameError && (
          <p className="lc-an__error" role="alert">
            {nameError}
          </p>
        )}

        <Card title="Report" description="What is in the email.">
          <div className="lc-an__when">
            <NativeSelect label="Report Type" fullWidth data={REPORT_TYPES} value={draft.type} onChange={(e) => patch({ type: e.currentTarget.value })} />
            <NativeSelect label={hoursFilter.label} fullWidth data={hoursFilter.options} value={draft.workingHours} onChange={(e) => patch({ workingHours: e.currentTarget.value })} />
          </div>
          <MultiFilterField {...inboxFilter} value={draft.inboxes} onChange={(inboxes) => patch({ inboxes })} />
          <MultiFilterField {...tagFilter} value={draft.tags} onChange={(tags) => patch({ tags })} />
        </Card>

        <Card title="Schedule" description="When it is sent.">
          <WhenFields value={draft} onChange={patch} />
        </Card>

        <Card title="Recipients" description="Who gets the email.">
          <TagsInput label="Recipients" creatable data={TEAM_EMAILS} value={draft.recipients} onChange={(recipients) => patch({ recipients })} placeholder="Type an email and press Enter" />
          {/* A new report starts with nobody on it: say what's needed without calling it an error. */}
          {error && (
            <p className={isNew && !draft.recipients.length ? 'lc-an__hint' : 'lc-an__error'} role="status">
              {error}
            </p>
          )}
        </Card>
      </div>
      <Modal
        open={naming}
        onClose={onBack}
        title="New scheduled report"
        className="lc-an__modal"
        footer={
          <Button textTransform="none" onClick={() => (nameError ? setTried(true) : setNaming(false))}>
            Continue
          </Button>
        }
      >
        <div className="lc-an__form">
          <ModalTextField label="Report name" required value={draft.name} onChange={(name) => patch({ name })} error={tried ? nameError : ''} />
          <ModalTextField label="Description" value={draft.description} onChange={(description) => patch({ description })} />
        </div>
      </Modal>
    </SettingsPage>
  );
}
