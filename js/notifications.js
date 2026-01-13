// notification.js - Updated for enhanced CSS
document.addEventListener('DOMContentLoaded', function() {
    class NotificationSystem {
        constructor() {
            this.notifications = [];
            this.init();
        }

        init() {
            this.loadNotifications();
            this.createNotificationButton();
            this.createNotificationModal();
            this.setupEventListeners();
            this.updateBadge();
        }

        loadNotifications() {
            const saved = localStorage.getItem('pers_notifications');
            if (saved) {
                this.notifications = JSON.parse(saved);
            } else {
                this.loadSampleNotifications();
            }
        }

        loadSampleNotifications() {
            const now = Date.now();
            this.notifications = [
                {
                    id: 1,
                    title: "New Payment Received",
                    message: "John Doe successfully paid $200 for Advanced Driving Course",
                    time: "2h ago",
                    icon: "💰",
                    unread: true,
                    type: "payment",
                    actions: [{ text: "View Payment", type: "view", url: "#" }]
                },
                {
                    id: 2,
                    title: "Vehicle Maintenance Alert",
                    message: "Vehicle ABC-123 requires maintenance. Service due in 3 days",
                    time: "1 day ago",
                    icon: "🚗",
                    unread: true,
                    type: "warning",
                    actions: [
                        { text: "Schedule", type: "view", url: "#" },
                        { text: "Dismiss", type: "dismiss" }
                    ]
                },
                {
                    id: 3,
                    title: "New Student Enrollment",
                    message: "Sarah Johnson enrolled in Beginner Driving Course",
                    time: "3 days ago",
                    icon: "📝",
                    unread: false,
                    type: "info",
                    actions: [{ text: "View Profile", type: "view", url: "#" }]
                },
                {
                    id: 4,
                    title: "Course Completion",
                    message: "Michael Brown completed Advanced Driving Course with 95% score",
                    time: "5 days ago",
                    icon: "🎓",
                    unread: false,
                    type: "success",
                    actions: [{ text: "View Certificate", type: "view", url: "#" }]
                },
                {
                    id: 5,
                    title: "Urgent: Vehicle Breakdown",
                    message: "Vehicle XYZ-789 has broken down and needs immediate attention",
                    time: "10 min ago",
                    icon: "⚠️",
                    unread: true,
                    type: "error",
                    actions: [
                        { text: "Report Issue", type: "view", url: "#" },
                        { text: "Dismiss", type: "dismiss" }
                    ]
                }
            ];
            this.saveNotifications();
        }

        saveNotifications() {
            localStorage.setItem('pers_notifications', JSON.stringify(this.notifications));
        }

        createNotificationButton() {
            // Check if button already exists
            if (document.getElementById('notificationsBtn')) {
                return;
            }

            const topNavRight = document.querySelector('.top-nav-right');
            if (!topNavRight) return;

            const button = document.createElement('button');
            button.id = 'notificationsBtn';
            button.className = 'top-nav-icon';
            button.title = 'Notifications';
            button.innerHTML = `
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path>
                </svg>
                <span id="notificationBadge" class="notification-badge"></span>
            `;

            // Insert before profile button
            const profileBtn = topNavRight.querySelector('[title="Profile"]');
            if (profileBtn) {
                topNavRight.insertBefore(button, profileBtn);
            } else {
                topNavRight.appendChild(button);
            }
        }

        createNotificationModal() {
            if (document.getElementById('notificationModal')) return;

            const modalHTML = `
                <div class="notification-modal-overlay" id="notificationModal">
                    <div class="notification-modal">
                        <div class="notification-modal-header">
                            <h2>Notifications</h2>
                            <button class="modal-close" id="closeNotificationModal">&times;</button>
                        </div>
                        <div class="notification-actions-bar">
                            <span class="notification-count">
                                <span class="count-number" id="unreadCount">0</span> unread notifications
                            </span>
                            <button class="mark-all-read-btn" id="markAllReadBtn">Mark all as read</button>
                        </div>
                        <div class="notification-modal-body">
                            <div id="notificationsList" class="notifications-list"></div>
                            <div id="noNotifications" class="notification-empty" style="display: none;">
                                <div class="notification-empty-icon">🔔</div>
                                <p>No notifications yet</p>
                            </div>
                            <div id="notificationLoading" class="notification-loading" style="display: none;">
                                <div class="notification-loading-spinner"></div>
                                <p>Loading notifications...</p>
                            </div>
                        </div>
                    </div>
                </div>
            `;

            document.body.insertAdjacentHTML('beforeend', modalHTML);
        }

        setupEventListeners() {
            document.addEventListener('click', (e) => {
                // Open modal
                if (e.target.closest('#notificationsBtn')) {
                    e.preventDefault();
                    this.openModal();
                }
                // Close modal
                else if (e.target.closest('#closeNotificationModal')) {
                    e.preventDefault();
                    this.closeModal();
                }
                // Mark all as read
                else if (e.target.closest('#markAllReadBtn')) {
                    e.preventDefault();
                    this.markAllAsRead();
                }
                // Close when clicking outside
                else if (e.target.closest('.notification-modal-overlay')) {
                    this.closeModal();
                }
                // Notification actions
                else if (e.target.closest('.notification-action-btn')) {
                    const btn = e.target.closest('.notification-action-btn');
                    const id = parseInt(btn.dataset.id);
                    const action = btn.dataset.action;
                    const url = btn.dataset.url;

                    if (action === 'dismiss') {
                        this.dismissNotification(id);
                    } else if (action === 'view' && url) {
                        this.markAsRead(id);
                        // Handle view action - navigate to URL
                        if (url && url !== '#') {
                            window.location.href = url;
                        }
                    } else if (action === 'view') {
                        this.markAsRead(id);
                        // Handle view without URL
                        console.log(`View notification ${id}`);
                    }
                }
                // Mark as read when clicking notification
                else if (e.target.closest('.notification-item')) {
                    const item = e.target.closest('.notification-item');
                    if (!e.target.closest('.notification-action-btn')) {
                        const id = parseInt(item.dataset.id);
                        this.markAsRead(id);
                    }
                }
            });

            // Close with Escape key
            document.addEventListener('keydown', (e) => {
                const modal = document.getElementById('notificationModal');
                if (e.key === 'Escape' && modal && modal.classList.contains('active')) {
                    this.closeModal();
                }
            });
        }

        openModal() {
            const modal = document.getElementById('notificationModal');
            if (modal) {
                modal.classList.add('active');
                this.renderNotifications();
            }
        }

        closeModal() {
            const modal = document.getElementById('notificationModal');
            if (modal) {
                modal.classList.remove('active');
            }
        }

        renderNotifications() {
            const container = document.getElementById('notificationsList');
            const empty = document.getElementById('noNotifications');
            const loading = document.getElementById('notificationLoading');

            if (!container || !empty || !loading) return;

            loading.style.display = 'flex';
            container.style.display = 'none';
            empty.style.display = 'none';

            setTimeout(() => {
                if (this.notifications.length === 0) {
                    empty.style.display = 'block';
                    container.style.display = 'none';
                } else {
                    container.style.display = 'flex';
                    empty.style.display = 'none';

                    container.innerHTML = this.notifications.map(notification => `
                        <div class="notification-item ${notification.unread ? 'unread' : ''}"
                             data-id="${notification.id}"
                             data-type="${notification.type}">
                            <div class="notification-icon">${notification.icon}</div>
                            <div class="notification-content">
                                <div class="notification-title">
                                    <span>${notification.title}</span>
                                    <span class="notification-time">${notification.time}</span>
                                </div>
                                <div class="notification-message">${notification.message}</div>
                                ${notification.actions && notification.actions.length > 0 ? `
                                    <div class="notification-actions">
                                        ${notification.actions.map(action => `
                                            <button class="notification-action-btn ${action.type}"
                                                    data-id="${notification.id}"
                                                    data-action="${action.type}"
                                                    ${action.url ? `data-url="${action.url}"` : ''}>
                                                ${action.text}
                                            </button>
                                        `).join('')}
                                    </div>
                                ` : ''}
                            </div>
                        </div>
                    `).join('');
                }
                loading.style.display = 'none';

                // Update unread count in the modal
                this.updateBadge();
            }, 300);
        }

        updateBadge() {
            const badge = document.getElementById('notificationBadge');
            const unreadCount = document.getElementById('unreadCount');
            const markAllBtn = document.getElementById('markAllReadBtn');

            const unread = this.notifications.filter(n => n.unread).length;

            // Update badge on button
            if (badge) {
                if (unread > 0) {
                    badge.textContent = unread > 99 ? '99+' : unread;
                    badge.style.display = 'flex';
                } else {
                    badge.style.display = 'none';
                }
            }

            // Update count in modal
            if (unreadCount) {
                unreadCount.textContent = unread;
            }

            // Update mark all button state
            if (markAllBtn) {
                markAllBtn.disabled = unread === 0;
                if (unread === 0) {
                    markAllBtn.setAttribute('aria-disabled', 'true');
                } else {
                    markAllBtn.removeAttribute('aria-disabled');
                }
            }
        }

        markAsRead(id) {
            const notification = this.notifications.find(n => n.id === id);
            if (notification && notification.unread) {
                notification.unread = false;
                this.saveNotifications();
                this.updateBadge();

                // Update UI if modal is open
                if (document.getElementById('notificationModal')?.classList.contains('active')) {
                    const item = document.querySelector(`.notification-item[data-id="${id}"]`);
                    if (item) {
                        item.classList.remove('unread');
                    }
                }
            }
        }

        markAllAsRead() {
            const modal = document.getElementById('notificationModal');
            const modalOpen = modal?.classList.contains('active');

            let changed = false;
            this.notifications.forEach(n => {
                if (n.unread) {
                    n.unread = false;
                    changed = true;
                }
            });

            if (changed) {
                this.saveNotifications();
                this.updateBadge();

                // Update UI if modal is open
                if (modalOpen) {
                    document.querySelectorAll('.notification-item.unread').forEach(item => {
                        item.classList.remove('unread');
                    });
                }
            }
        }

        dismissNotification(id) {
            this.notifications = this.notifications.filter(n => n.id !== id);
            this.saveNotifications();
            this.updateBadge();

            if (document.getElementById('notificationModal')?.classList.contains('active')) {
                this.renderNotifications();
            }
        }

        addNotification(title, message, type = 'info', actions = [], icon = null) {
            const iconMap = {
                'payment': '💰',
                'warning': '⚠️',
                'info': 'ℹ️',
                'success': '✅',
                'error': '❌',
                'vehicle': '🚗',
                'student': '👨‍🎓',
                'instructor': '👨‍🏫',
                'course': '📚',
                'payment_due': '💳',
                'maintenance': '🔧'
            };

            // Calculate time ago
            const now = new Date();
            const timeString = 'Just now';

            const newNotification = {
                id: Date.now(),
                title,
                message,
                time: timeString,
                icon: icon || iconMap[type] || '🔔',
                unread: true,
                type,
                actions
            };

            this.notifications.unshift(newNotification);

            // Keep only last 50 notifications
            if (this.notifications.length > 50) {
                this.notifications = this.notifications.slice(0, 50);
            }

            this.saveNotifications();
            this.updateBadge();

            // Refresh modal if open
            if (document.getElementById('notificationModal')?.classList.contains('active')) {
                this.renderNotifications();
            }

            // Optional: Show toast notification
            this.showToastNotification(newNotification);

            return newNotification;
        }

        showToastNotification(notification) {
            // Create toast element
            const toast = document.createElement('div');
            toast.className = 'notification-toast';
            toast.innerHTML = `
                <div class="toast-icon">${notification.icon}</div>
                <div class="toast-content">
                    <div class="toast-title">${notification.title}</div>
                    <div class="toast-message">${notification.message}</div>
                </div>
                <button class="toast-close">&times;</button>
            `;

            // Add to body
            document.body.appendChild(toast);

            // Show toast
            setTimeout(() => {
                toast.classList.add('show');
            }, 10);

            // Close toast on click
            toast.querySelector('.toast-close').addEventListener('click', () => {
                toast.classList.remove('show');
                setTimeout(() => {
                    if (toast.parentNode) {
                        toast.parentNode.removeChild(toast);
                    }
                }, 300);
            });

            // Auto remove after 5 seconds
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.classList.remove('show');
                    setTimeout(() => {
                        if (toast.parentNode) {
                            toast.parentNode.removeChild(toast);
                        }
                    }, 300);
                }
            }, 5000);
        }

        clearAllNotifications() {
            this.notifications = [];
            this.saveNotifications();
            this.updateBadge();

            if (document.getElementById('notificationModal')?.classList.contains('active')) {
                this.renderNotifications();
            }
        }

        getUnreadCount() {
            return this.notifications.filter(n => n.unread).length;
        }

        getNotifications(type = null) {
            if (type) {
                return this.notifications.filter(n => n.type === type);
            }
            return [...this.notifications];
        }
    }

    // Initialize
    if (!window.notificationSystem) {
        window.notificationSystem = new NotificationSystem();
    }

    // Global API
    window.addNotification = (title, message, type = 'info', actions = [], icon = null) => {
        return window.notificationSystem.addNotification(title, message, type, actions, icon);
    };

    window.markAllNotificationsAsRead = () => {
        return window.notificationSystem.markAllAsRead();
    };

    window.clearAllNotifications = () => {
        return window.notificationSystem.clearAllNotifications();
    };

    window.getUnreadNotificationCount = () => {
        return window.notificationSystem.getUnreadCount();
    };

    // Add CSS for toast notifications
    const toastStyles = `
        .notification-toast {
            position: fixed;
            top: 20px;
            right: 20px;
            background: white;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            padding: 12px 16px;
            display: flex;
            align-items: center;
            gap: 12px;
            z-index: 9999;
            transform: translateX(150%);
            transition: transform 0.3s ease;
            min-width: 300px;
            max-width: 400px;
            border-left: 4px solid #3182ce;
        }

        .notification-toast.show {
            transform: translateX(0);
        }

        .notification-toast[data-type="warning"] {
            border-left-color: #d69e2e;
        }

        .notification-toast[data-type="success"] {
            border-left-color: #38a169;
        }

        .notification-toast[data-type="error"] {
            border-left-color: #e53e3e;
        }

        .notification-toast[data-type="payment"] {
            border-left-color: #38a169;
        }

        .toast-icon {
            font-size: 20px;
            flex-shrink: 0;
        }

        .toast-content {
            flex: 1;
            min-width: 0;
        }

        .toast-title {
            font-weight: 600;
            font-size: 14px;
            color: #2d3748;
            margin-bottom: 2px;
        }

        .toast-message {
            font-size: 13px;
            color: #4a5568;
            line-height: 1.3;
        }

        .toast-close {
            background: none;
            border: none;
            font-size: 20px;
            color: #718096;
            cursor: pointer;
            padding: 0;
            width: 24px;
            height: 24px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 4px;
            transition: background-color 0.2s;
        }

        .toast-close:hover {
            background-color: rgba(0,0,0,0.05);
        }
    `;

    // Inject toast styles
    const styleSheet = document.createElement("style");
    styleSheet.textContent = toastStyles;
    document.head.appendChild(styleSheet);
});
