// NotificationsLayer.jsx
import styles from './NotificationsLayer.module.css';

function NotificationsLayer({ onNotificationsClick, unreadCount = 0 }) {
  return (
    <div
      style={{
        position: "absolute",
        top: 10,
        right: 30,
        zIndex: 2,
      }}
    >
      <button
        onClick={onNotificationsClick}
        className={`${styles.bellButton} ${unreadCount > 0 ? styles.pulse : ''}`}
        title="Notifications"
        aria-label={`Notifications ${unreadCount > 0 ? `(${unreadCount} unread)` : ''}`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"   // ← غيّر viewBox ليكون أوضح مع أيقونة بسيطة
          width="28"
          height="28"
          fill="#e3e3e3"
        >
          <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/>
        </svg>

        {unreadCount > 0 && (
          <span className={styles.badge}>
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>
    </div>
  );
}

export default NotificationsLayer;