import { generateId } from './utils.js';

class Store {
    constructor() {
        this.state = {
            tasks: JSON.parse(localStorage.getItem('tasks')) || [],
            journal: JSON.parse(localStorage.getItem('journal')) || [],
            categories: JSON.parse(localStorage.getItem('categories')) || [
                { id: 'daily', name: 'Daily Life', color: '#FFD1DC' },
                { id: 'work', name: 'Work', color: '#AEC6CF' },
                { id: 'events', name: 'Special Events', color: '#C1E1C1' },
            ],
            settings: JSON.parse(localStorage.getItem('settings')) || { theme: 'light', userName: 'Friend' }
        };

        // Listeners for state changes
        this.listeners = [];
    }

    subscribe(listener) {
        this.listeners.push(listener);
    }

    notify() {
        this.listeners.forEach(listener => listener(this.state));
        this.save();
    }

    save() {
        localStorage.setItem('tasks', JSON.stringify(this.state.tasks));
        localStorage.setItem('journal', JSON.stringify(this.state.journal));
        localStorage.setItem('categories', JSON.stringify(this.state.categories));
        localStorage.setItem('settings', JSON.stringify(this.state.settings));
    }

    // --- Task Actions ---
    addTask(task) {
        this.state.tasks.push({ ...task, id: generateId(), createdAt: new Date() });
        this.notify();
    }

    reorderTasks(fromIndex, toIndex) {
        const tasks = [...this.state.tasks];
        const [movedTask] = tasks.splice(fromIndex, 1);
        tasks.splice(toIndex, 0, movedTask);
        this.state.tasks = tasks;
        this.notify();
    }

    updateTask(id, updates) {
        const index = this.state.tasks.findIndex(t => t.id === id);
        if (index !== -1) {
            this.state.tasks[index] = { ...this.state.tasks[index], ...updates };
            this.notify();
        }
    }

    deleteTask(id) {
        this.state.tasks = this.state.tasks.filter(t => t.id !== id);
        this.notify();
    }

    toggleTaskCompletion(id) {
        const task = this.state.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.notify();
        }
    }

    // --- Journal Actions ---
    addEntry(entry) {
        this.state.journal.unshift({ ...entry, id: generateId(), date: new Date().toISOString() });
        this.notify();
    }

    // --- Category Actions ---
    addCategory(name, color) {
        this.state.categories.push({ id: generateId(), name, color });
        this.notify();
    }

    // --- Settings ---
    toggleTheme() {
        this.state.settings.theme = this.state.settings.theme === 'light' ? 'dark' : 'light';
        this.notify();
    }

    updateSettings(newSettings) {
        this.state.settings = { ...this.state.settings, ...newSettings };
        this.notify();
    }

    clearData() {
        localStorage.clear();
        location.reload();
    }

    seedDailyRoutine() {
        const today = new Date().toISOString().split('T')[0];
        const routineTasks = [
            { title: '☕ Morning Coffee / Tea', date: today, time: '08:00', priority: 'low', category: 'Daily Life', completed: false },
            { title: '🧘 Morning Yoga / Stretching', date: today, time: '08:30', priority: 'medium', category: 'Daily Life', completed: false },
            { title: '📧 Check Emails', date: today, time: '09:30', priority: 'medium', category: 'Work', completed: false },
            { title: '🍎 Healthy Lunch', date: today, time: '13:00', priority: 'low', category: 'Daily Life', completed: false },
            { title: '🚶 Evening Walk', date: today, time: '18:00', priority: 'medium', category: 'Daily Life', completed: false },
            { title: '📖 Reading Time', date: today, time: '21:00', priority: 'low', category: 'Daily Life', completed: false },
        ];

        routineTasks.forEach(task => this.addTask(task));
    }
}

export const store = new Store();
