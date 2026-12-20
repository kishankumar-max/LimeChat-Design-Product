/** Analytics → Scheduled. Same table anatomy as WebhooksTable, and reuses its "lc-ev" styles. */
import { useState } from 'react';
import { Button } from '../Button';
import {
  DataTable,
  DataTableEmpty,
  DataTableHead,
  DataTableRow,
  DataTableSkeleton,
  DataTableSortHeader,
  Skeleton,
  selectRow,
  useTableSort,
} from '../DataTable';
import { Icon } from '../icons';
import { Menu } from '../Menu';
import { Modal } from '../Modal';
import { RowActions } from '../RowActions';
import { DetailAside } from '../SettingsPage';
import { SettingsDetails } from '../SettingsScreen/SettingsDetails';
import { useDemoLoading } from '../../hooks/useDemoLoading';
import { matchesSearch } from '../../hooks/useListScreen';
import { REPORT_CATEGORIES, type ScheduledReport } from '../../data/analyticsDemo';
import '../EventsTable/EventsTable.css';

const cadence = ({ frequency, day, time }: ScheduledReport) =>
  frequency === 'Daily' ? `Daily, ${time}` : frequency === 'Weekly' ? `Weekly, ${day.slice(0, 3)} ${time}` : `Monthly, day ${day} ${time}`;

const COLUMNS = [
  { key: 'name', label: 'Name', className: 'lc-ev__cell lc-ev__cell--name', value: (r: ScheduledReport) => r.name },
  { key: 'type', label: 'Report type', className: 'lc-ev__cell lc-an__cell--type', value: (r: ScheduledReport) => r.type },
  { key: 'frequency', label: 'Frequency', className: 'lc-ev__cell lc-an__cell--frequency', value: cadence },
  { key: 'recipients', label: 'Recipients', className: 'lc-ev__cell lc-an__cell--recipients', value: (r: ScheduledReport) => r.recipients.join(', ') },
  { key: 'active', label: 'Active', className: 'lc-ev__cell lc-an__cell--active', value: (r: ScheduledReport) => Number(r.active) },
] as const;

type ColumnKey = (typeof COLUMNS)[number]['key'];

/** The first address and a count of the rest; the cell's tooltip lists them all. A long address is cut, the count never. */
function Recipients({ emails: [first, ...rest] }: { emails: string[] }) {
  return (
    <span className="lc-an__recipients">
      <span>{first}</span>
      {rest.length > 0 && (
        <span className="lc-an__more">
          +{rest.length} more {rest.length === 1 ? 'email' : 'emails'}
        </span>
      )}
    </span>
  );
}

interface ScheduledReportsProps {
  reports: ScheduledReport[];
  onChange: (next: ScheduledReport[]) => void;
  /** Opens the new-report page, on this report type. */
  onCreate: (type: string) => void;
  /** Opens a report's edit page. */
  onEdit: (id: string) => void;
}

export function ScheduledReports({ reports, onChange, onCreate, onEdit }: ScheduledReportsProps) {
  const loading = useDemoLoading('analytics:scheduled');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [deleting, setDeleting] = useState<ScheduledReport | null>(null);

  const shown = reports.filter((r) => matchesSearch(search, r.name, r.description, r.type, ...r.recipients));
  const { sorted, sort, toggle } = useTableSort(shown, (row, key: ColumnKey) => COLUMNS.find((c) => c.key === key)!.value(row));

  const selected = reports.find((r) => r.id === selectedId);

  return (
    <div className="lc-an__split">
      <div className="lc-ev" data-anchor="analytics-scheduled-reports">
        <div className="lc-ev__toolbar">
          <label className="lc-ev__search">
            <Icon name="search" className="lc-ev__search-icon" />
            <input
              type="search"
              className="lc-ev__search-input"
              placeholder="Search scheduled reports"
              aria-label="Search scheduled reports"
              value={search}
              onChange={(e) => setSearch(e.currentTarget.value)}
            />
          </label>
          <Menu
            ariaLabel="Report to schedule"
            items={REPORT_CATEGORIES.map(({ label, type }) => ({ key: label, label, onClick: () => onCreate(type) }))}
            trigger={({ ref, onClick, open }) => (
              <Button
                ref={ref}
                textTransform="none"
                leftSection={<Icon name="plus" size={16} />}
                disabled={loading}
                aria-haspopup="menu"
                aria-expanded={open}
                onClick={onClick}
              >
                Scheduled report
              </Button>
            )}
          />
        </div>

        <DataTable aria-label="Scheduled reports" aria-busy={loading || undefined}>
          <DataTableHead>
            {COLUMNS.map((column) => (
              <DataTableSortHeader key={column.key} className={column.className} label={column.label} sortKey={column.key} sort={sort} onSort={toggle} />
            ))}
            <div role="columnheader" className="lc-ev__cell lc-ev__cell--actions" aria-label="Actions" />
          </DataTableHead>
          {loading ? (
            <DataTableSkeleton>
              {COLUMNS.map((column) => (
                <div key={column.key} className={column.className}>
                  <Skeleton />
                </div>
              ))}
              <div className="lc-ev__cell lc-ev__cell--actions" />
            </DataTableSkeleton>
          ) : sorted.length === 0 ? (
            <DataTableEmpty>
              {reports.length === 0 ? 'No scheduled reports yet. Use + Scheduled report to have one emailed regularly.' : 'No scheduled reports match your search'}
            </DataTableEmpty>
          ) : (
            sorted.map((report) => (
              <DataTableRow
                key={report.id}
                data-selected={report.id === selectedId || undefined}
                onClick={(e) => selectRow(e, () => setSelectedId(report.id))}
              >
                {COLUMNS.map((column) =>
                  column.key === 'active' ? (
                    <div key={column.key} role="cell" className={column.className}>
                      <button
                        type="button"
                        role="switch"
                        className="lc-an__switch"
                        aria-checked={report.active}
                        aria-label={`${report.name} active`}
                        onClick={() => onChange(reports.map((r) => (r.id === report.id ? { ...r, active: !r.active } : r)))}
                      />
                    </div>
                  ) : (
                    <div
                      key={column.key}
                      role="cell"
                      className={column.key === 'name' ? `${column.className} lc-ev__name` : column.className}
                      title={String(column.value(report))}
                    >
                      {column.key === 'recipients' ? (
                        <Recipients emails={report.recipients} />
                      ) : column.key === 'name' ? (
                        <div className="lc-an__name-block">
                          <span>{report.name}</span>
                          {report.description && <span className="lc-an__desc">{report.description}</span>}
                        </div>
                      ) : (
                        column.value(report)
                      )}
                    </div>
                  ),
                )}
                <div role="cell" className="lc-ev__cell lc-ev__cell--actions">
                  <RowActions name={report.name} onEdit={() => onEdit(report.id)} onDelete={() => setDeleting(report)} />
                </div>
              </DataTableRow>
            ))
          )}
        </DataTable>

        <Modal
          open={deleting !== null}
          onClose={() => setDeleting(null)}
          title="Delete scheduled report?"
          footer={
            <Button
              color="red"
              textTransform="none"
              onClick={() => {
                onChange(reports.filter((r) => r.id !== deleting?.id));
                setDeleting(null);
              }}
            >
              Delete
            </Button>
          }
        >
          <p className="lc-an__hint">“{deleting?.name}” will stop being emailed.</p>
        </Modal>
      </div>
      <DetailAside
        panel={
          selected && {
            title: selected.name,
            subtitle: selected.type,
            actions: [{ icon: 'pencil', label: 'Edit', onClick: () => onEdit(selected.id) }],
            onClose: () => setSelectedId(''),
            children: (
              <SettingsDetails
                fields={[
                  ['Description', selected.description || undefined],
                  ['Status', selected.active ? 'Active' : 'Off'],
                  ['Frequency', cadence(selected)],
                  ['Recipients', selected.recipients.join(', ')],
                  ['Inboxes', selected.inboxes.join(', ') || 'All inboxes'],
                  ['Tags', selected.tags.join(', ') || 'All tags'],
                  ['Working Hours', selected.workingHours],
                ]}
              />
            ),
          }
        }
      />
    </div>
  );
}
