/** The closable details panel at the right of a list: SettingsPage's, also used by Analytics. */
import { useEffect, useState } from 'react';
import { useScrollFade } from '../../hooks/useScrollFade';
import { Tooltip } from '../Tooltip';
import { Icon } from '../icons';
import type { DetailPanel } from './SettingsPage';
import './SettingsPage.css';

export function DetailAside({ panel: detailPanel }: { panel?: DetailPanel }) {
  const detailScroll = useScrollFade();
  // Keep the last panel mounted so it can animate out; `open` flips a frame after mount so it animates in.
  const [heldPanel, setHeldPanel] = useState(detailPanel);
  if (detailPanel && detailPanel !== heldPanel) setHeldPanel(detailPanel);
  const [open, setOpen] = useState(false);
  const wantsOpen = !!detailPanel;
  useEffect(() => {
    const id = requestAnimationFrame(() => setOpen(wantsOpen));
    return () => cancelAnimationFrame(id);
  }, [wantsOpen]);
  const panel = detailPanel ?? heldPanel;
  if (!panel) return null;

  return (
    <div className="lc-sp__detail-wrap" data-open={open && wantsOpen}>
      <aside
        className="lc-sp__detail"
        aria-label={panel.title}
        aria-hidden={!wantsOpen || undefined}
        onKeyDown={(e) => e.key === 'Escape' && panel.onClose()}
      >
        <div className="lc-sp__detail-header">
          <div className="lc-sp__detail-heading">
            {panel.icon}
            <div className="lc-sp__detail-heading-text">
              <h2 className="lc-sp__detail-title">{panel.title}</h2>
              {panel.subtitle && (
                <span className="lc-sp__detail-subtitle" title={panel.subtitle}>
                  {panel.subtitle}
                </span>
              )}
            </div>
          </div>
          <div className="lc-sp__detail-actions">
            {panel.actions?.map((action) => (
              <Tooltip key={action.label} label={action.label}>
                <button type="button" className="lc-sp__detail-btn" aria-label={action.label} onClick={action.onClick}>
                  <Icon name={action.icon} width={16} height={16} />
                </button>
              </Tooltip>
            ))}
            <button type="button" className="lc-sp__detail-btn" aria-label="Close details" onClick={panel.onClose}>
              <Icon name="close" width={16} height={16} />
            </button>
          </div>
        </div>
        <div className="lc-sp__detail-body" {...detailScroll}>
          {panel.children}
        </div>
      </aside>
    </div>
  );
}
