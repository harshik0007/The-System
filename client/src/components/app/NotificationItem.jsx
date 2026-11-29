import { useState } from 'react';
import { Link } from 'react-router-dom';
import AppIcon from './AppIcon.jsx';
import { useFlashMessages } from '../../context/FlashMessageContext.jsx';
import { formatNotificationDateTime, resolveNotificationDestination } from '../../utils/notificationCenter.js';
import '../../styles/notification-feedback.css';

const categoryIcons = {
  tasks: 'tasks',
  'recovery-quests': 'recovery',
  discipline: 'activity',
  'rank-xp': 'spark',
  'emergency-pause': 'shield',
  'monthly-retention': 'analysis',
};

const notificationIconFor = (notification) => {
  if (notification.category === 'emergency-pause' && notification.eventType?.includes('resumed')) return 'play';
  if (notification.category === 'emergency-pause' && notification.eventType?.includes('activated')) return 'pause';
  return categoryIcons[notification.category] || 'bell';
};

const displayNotificationText = (value) => typeof value === 'string'
  ? value.replace(/\bRecovery Quests\b/g, 'Missed Task Penalties').replace(/\bRecovery Quest\b/g, 'Missed Task Penalty').replace(/\bRecovery Windows\b/g, '72-hour deadlines').replace(/\bRecovery Window\b/g, '72-hour deadline')
  : value;

export default function NotificationItem({ notification, compact = false, onMarkRead, onDelete, onNavigate }) {
  const { notifySuccess, notifyError } = useFlashMessages();
  const [markingRead, setMarkingRead] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const tone = notification.eventType?.includes('deduction') || notification.eventType?.includes('expired')
    ? 'warning'
    : notification.eventType?.includes('reward') || notification.eventType?.includes('qualified') || notification.eventType?.includes('rank-up')
      ? 'success'
      : 'standard';
  const destination = resolveNotificationDestination(notification) || '/app/notifications';
  const displayedAt = notification.occurredAt || notification.createdAt;
  const isEarlierPenaltyLimitNotice = notification.eventType === 'recovery-quest-threshold-cleared';
  const title = isEarlierPenaltyLimitNotice ? 'Earlier Grace Point deduction' : displayNotificationText(notification.title);
  const description = isEarlierPenaltyLimitNotice ? 'This was saved under an earlier rule and remains in your notification history.' : displayNotificationText(notification.description);
  const markReadSafely = async (quiet = false) => {
    if (notification.isRead || !onMarkRead || markingRead || deleting) return;
    setMarkingRead(true);
    try {
      await onMarkRead(notification.id);
      if (!quiet) notifySuccess('Notification marked as read.');
    } catch (requestError) {
      notifyError(requestError?.message || 'This notification could not be updated. Please try again.');
    } finally {
      setMarkingRead(false);
    }
  };
  const deleteSafely = async () => {
    if (!onDelete || deleting || markingRead) return;
    setDeleting(true);
    try {
      await onDelete(notification.id);
      notifySuccess('Notification deleted.');
    } catch (requestError) {
      notifyError(requestError?.message || 'This notification could not be deleted. Refresh your inbox and try again.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <article className={`notification-item notification-item--${tone} notification-item--category-${notification.category || 'other'}${notification.isRead ? ' is-read' : ' is-unread'}${compact ? ' notification-item--compact' : ''}`}>
      <Link
        className="notification-item__main"
        to={destination}
        onClick={() => { void markReadSafely(true); onNavigate?.(); }}
      >
        <span className="notification-item__icon"><AppIcon name={notificationIconFor(notification)} /></span>
        <span className="notification-item__copy">
          <span className="notification-item__title-row">
            <strong>{title}</strong>
            {!notification.isRead && <span className="notification-item__new"><i aria-hidden="true" />Unread</span>}
          </span>
          <span className="notification-item__description">{description}</span>
          <time className="notification-item__time" dateTime={displayedAt}>{formatNotificationDateTime(displayedAt)}</time>
        </span>
      </Link>
      {((!compact && !notification.isRead) || onDelete) && <div className="notification-item__actions">
        {!compact && !notification.isRead && <button className="notification-item__mark-read" type="button" disabled={markingRead || deleting} onClick={() => void markReadSafely()}>
          {markingRead ? 'Updating…' : 'Mark as read'}
        </button>}
        {onDelete && <button className="notification-item__delete" type="button" aria-label={`Delete notification: ${title}`} title="Delete notification" disabled={deleting || markingRead} onClick={() => void deleteSafely()}>
          <AppIcon name="trash" />{compact ? null : deleting ? 'Deleting…' : 'Delete'}
        </button>}
      </div>}
    </article>
  );
}
