export const generateId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

export const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric'
    }).format(date);
};

export const getPriorityColor = (priority) => {
    switch (priority) {
        case 'high': return 'var(--priority-high)';
        case 'medium': return 'var(--priority-medium)';
        case 'low': return 'var(--priority-low)';
        default: return 'var(--border-color)';
    }
};

export const greetingMessage = () => {
    const hours = new Date().getHours();
    if (hours < 12) return 'Good Morning';
    if (hours < 18) return 'Good Afternoon';
    return 'Good Evening';
};

export const requestNotificationPermission = () => {
    if ('Notification' in window && Notification.permission !== 'granted') {
        Notification.requestPermission();
    }
};

export const sendNotification = (title, body) => {
    if (Notification.permission === 'granted') {
        new Notification(title, { body, icon: 'https://cdn-icons-png.flaticon.com/512/2693/2693507.png' });
    }
};
