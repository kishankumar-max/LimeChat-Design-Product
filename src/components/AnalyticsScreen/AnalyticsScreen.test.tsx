import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { AnalyticsScreen } from './AnalyticsScreen';

const open = (hash: string) => {
  window.history.replaceState(null, '', hash);
  return render(<AnalyticsScreen />);
};

describe('AnalyticsScreen', () => {
  beforeEach(() => window.history.replaceState(null, '', '#/helpdesk/analytics'));

  it('shows the ticket report, with the chart values readable as a table', async () => {
    open('#/helpdesk/analytics');
    expect(screen.getByRole('heading', { name: /Ticket Overview/ })).toBeInTheDocument();
    expect(screen.getByRole('table', { name: 'Ticket trend' })).toHaveTextContent('01 March');

    const [granularity] = screen.getAllByRole('combobox', { name: 'Granularity' });
    await userEvent.selectOptions(granularity, 'Month');
    expect(screen.getByRole('table', { name: 'Ticket trend' })).toHaveTextContent('September');
  });

  it('keeps the open report in the URL', async () => {
    open('#/helpdesk/analytics');
    await act(() => userEvent.click(screen.getByRole('button', { name: 'Bot' })));
    expect(window.location.hash).toBe('#/helpdesk/analytics?tab=bot');
    expect(screen.getByText('This report isn’t designed yet.')).toBeInTheDocument();
  });

  it('opens Download Report from Get report, starting from the page filters', async () => {
    open('#/helpdesk/analytics');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Date Range' }), 'Last 7 days');
    await userEvent.click(screen.getByRole('button', { name: 'Get report' }));
    const dialog = screen.getByRole('dialog', { name: 'Download Report' });
    expect(within(dialog).getByRole('combobox', { name: 'Date Range' })).toHaveValue('Last 7 days');
    expect(within(dialog).getByRole('combobox', { name: 'Report Type' })).toHaveValue('Overall Ticket Report');
    expect(within(dialog).getByRole('button', { name: 'Send to email' })).toBeEnabled();
  });

  it('creates a report from Get report: name it, fill the page, Create', async () => {
    open('#/helpdesk/analytics');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Tags' }), 'Refund');
    await userEvent.click(screen.getByRole('button', { name: 'Get report' }));
    await act(() => userEvent.click(screen.getByRole('button', { name: 'Create Scheduled report' })));
    expect(window.location.hash).toBe('#/helpdesk/analytics?tab=scheduled&report=new');

    const intro = within(screen.getByRole('dialog', { name: 'New scheduled report' }));
    await userEvent.click(intro.getByRole('button', { name: 'Continue' }));
    expect(intro.getByText('Enter a name for this report.')).toBeInTheDocument();
    await userEvent.type(intro.getByRole('textbox', { name: /Report name/ }), 'Monday numbers');
    await userEvent.type(intro.getByRole('textbox', { name: 'Description' }), 'For the weekly review');
    await userEvent.click(intro.getByRole('button', { name: 'Continue' }));

    expect(screen.getByRole('textbox', { name: 'Title' })).toHaveValue('Monday numbers');
    expect(screen.getByRole('button', { name: 'Remove Refund' })).toBeInTheDocument();
    const create = screen.getByRole('button', { name: 'Create' });
    expect(create).toBeDisabled();
    await userEvent.type(screen.getByRole('combobox', { name: 'Recipients' }), 'boss@limechat.ai{Enter}');
    await act(() => userEvent.click(create));

    expect(window.location.hash).toBe('#/helpdesk/analytics?tab=scheduled');
    const row = screen.getByRole('row', { name: /Monday numbers/ });
    expect(row).toHaveTextContent('Weekly, Mon 09:00');
    expect(row).toHaveTextContent('boss@limechat.ai');
    expect(row).toHaveTextContent('For the weekly review');
  });

  it('edits, switches off and deletes a schedule', async () => {
    open('#/helpdesk/analytics?tab=scheduled');
    expect(screen.getByRole('row', { name: /Weekly support summary/ })).toHaveTextContent('aditi@example.com+1 more email');
    const toggle = screen.getByRole('switch', { name: 'Weekly support summary active' });
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-checked', 'false');

    await act(() => userEvent.click(screen.getByRole('button', { name: 'Edit Weekly support summary' })));
    expect(window.location.hash).toBe('#/helpdesk/analytics?tab=scheduled&report=sr1');
    expect(screen.getByRole('button', { name: 'Update' })).toBeDisabled();
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Frequency' }), 'Daily');
    await userEvent.click(screen.getByRole('button', { name: 'Update' }));
    await act(() => userEvent.click(screen.getByRole('button', { name: 'Back' })));
    const row = screen.getByRole('row', { name: /Weekly support summary/ });
    expect(row).toHaveTextContent('Daily, 09:00');
    expect(within(row).getByRole('switch')).toHaveAttribute('aria-checked', 'false');

    await userEvent.click(screen.getByRole('button', { name: 'Delete Weekly support summary' }));
    const confirm = within(screen.getByRole('dialog', { name: 'Delete scheduled report?' }));
    await userEvent.click(confirm.getByRole('button', { name: 'Delete' }));
    expect(screen.queryByRole('row', { name: /Weekly support summary/ })).not.toBeInTheDocument();
  });

  it('shows a picked report in a side panel, which leads to its edit page', async () => {
    open('#/helpdesk/analytics?tab=scheduled');
    await userEvent.click(screen.getByText('Daily handoffs'));
    const panel = within(screen.getByRole('complementary', { name: 'Daily handoffs' }));
    expect(panel.getByText('Daily, 18:30')).toBeInTheDocument();
    expect(panel.getByText('isha@example.com')).toBeInTheDocument();

    await act(() => userEvent.click(panel.getByRole('button', { name: 'Edit' })));
    expect(screen.getByRole('textbox', { name: 'Title' })).toHaveValue('Daily handoffs');
  });

  it('searches for and picks several inboxes and tags', async () => {
    open('#/helpdesk/analytics?tab=scheduled&report=sr1');
    const inboxes = screen.getByRole('combobox', { name: 'Inboxes' });
    await userEvent.type(inboxes, 'nonu{Enter}');
    await userEvent.type(inboxes, 'lantern{Enter}');
    await userEvent.type(screen.getByRole('combobox', { name: 'Tags' }), 'ref{Enter}');
    await userEvent.click(screen.getByRole('button', { name: 'Update' }));
    await act(() => userEvent.click(screen.getByRole('button', { name: 'Back' })));

    await userEvent.click(screen.getByText('Weekly support summary'));
    const panel = within(screen.getByRole('complementary', { name: 'Weekly support summary' }));
    expect(panel.getByText('Nonucare Support, Lantern Books')).toBeInTheDocument();
    expect(panel.getByText('Refund')).toBeInTheDocument();
  });

  it('has an empty Scheduled section to start from', () => {
    open('#/helpdesk/analytics?tab=scheduled&state=zero');
    expect(screen.getByText(/No scheduled reports yet/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Scheduled report' })).toBeEnabled();
  });

  it('offers a report to schedule and starts the new page on it', async () => {
    open('#/helpdesk/analytics?tab=scheduled');
    await userEvent.click(screen.getByRole('button', { name: 'Scheduled report' }));
    expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['Tickets', 'Agent', 'Bot', 'CSAT', 'Sales', 'Instagram']);

    await act(() => userEvent.click(screen.getByRole('menuitem', { name: 'CSAT' })));
    expect(screen.getByRole('dialog', { name: 'New scheduled report' })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Report Type' })).toHaveValue('CSAT Report');

    // Closing the first step abandons the report.
    await act(() => userEvent.keyboard('{Escape}'));
    expect(window.location.hash).toBe('#/helpdesk/analytics?tab=scheduled');
  });

  it('has a zero state with nothing to download', () => {
    open('#/helpdesk/analytics?state=zero');
    expect(screen.getByText('No tickets in this period. Try a wider date range.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Get report' })).toBeDisabled();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });
});
