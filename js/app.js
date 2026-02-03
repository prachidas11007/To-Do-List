import { store } from './store.js';
import { renderTasks, renderJournal, renderDashboard, renderCategories, renderSettings } from './render.js';
import { greetingMessage, requestNotificationPermission, sendNotification } from './utils.js';
import { triggerConfetti } from './confetti.js';

const app = document.getElementById('app');
const viewContainer = document.getElementById('view-container');
const themeToggle = document.querySelector('.theme-toggle');
const navLinks = document.querySelectorAll('.nav-links li');
const modal = document.getElementById('task-modal');

// --- Initialization ---
const init = () => {
    // Subscribe to Store FIRST so it catches the seeding notifications
    store.subscribe((state) => {
        const activeLink = document.querySelector('.nav-links li.active');
        const view = activeLink ? activeLink.dataset.view : 'dashboard';
        updateView(view);
    });

    // Seed data if empty (check for true emptiness)
    if (!store.state.tasks || store.state.tasks.length === 0) {
        store.seedDailyRoutine();
    }

    // Determine View
    const currentView = 'dashboard';
    updateView(currentView);

    // Update Greeting & Avatar
    updateProfileUI();

    // Apply Theme
    document.documentElement.setAttribute('data-theme', store.state.settings.theme);
    updateThemeIcon();

    // Render Categories
    renderCategories(store.state.categories, document.querySelector('.category-list'));

    // Request Notification Permissions
    requestNotificationPermission();

    // Start Reminder Loop
    setInterval(checkReminders, 60000); // Check every minute

    setupModal();
};

// --- View Router ---
const updateView = (view) => {
    viewContainer.innerHTML = '';

    // Remove active class
    navLinks.forEach(link => link.classList.remove('active'));
    // Add active class
    const link = document.querySelector(`.nav-links li[data-view="${view}"]`);
    if (link) link.classList.add('active');

    switch (view) {
        case 'dashboard':
            renderDashboard(store.state, viewContainer);
            break;
        case 'tasks':
            // Add Controls
            const controls = document.createElement('div');
            controls.style.marginBottom = '20px';
            controls.style.display = 'flex';
            controls.style.justifyContent = 'space-between';
            controls.innerHTML = `
                <h2 style="font-size: 20px;">My Tasks</h2>
                <button class="btn btn-primary" onclick="window.openModal()"><i class="ph-bold ph-plus"></i> New Task</button>
            `;
            viewContainer.appendChild(controls);

            const taskContainer = document.createElement('div');
            // Check if filtering by category
            const activeCategory = document.querySelector('.category-list li.active');
            let tasksToRender = store.state.tasks;
            if (activeCategory) {
                tasksToRender = store.state.tasks.filter(t => t.category === activeCategory.dataset.category);
            }
            renderTasks(tasksToRender, taskContainer);
            viewContainer.appendChild(taskContainer);
            break;
        case 'journal':
            renderJournal(store.state.journal, viewContainer);
            // Setup Journal Listeners
            setTimeout(() => {
                const saveBtn = document.getElementById('save-journal-btn');
                if (saveBtn) {
                    saveBtn.onclick = () => {
                        const content = document.getElementById('journal-input').value;
                        const mood = document.getElementById('mood-select').value;
                        if (content.trim()) {
                            store.addEntry({ content, mood });
                        }
                    };
                }
            }, 0);
            break;
        case 'settings':
            renderSettings(store.state, viewContainer);
            setTimeout(() => {
                // Save Name
                document.getElementById('save-name-btn').onclick = () => {
                    const name = document.getElementById('settings-name').value;
                    if (name.trim()) {
                        store.updateSettings({ userName: name });
                        updateProfileUI();
                        alert('Name updated! 🌸');
                    }
                };

                // Toggle Theme
                document.getElementById('settings-theme').onchange = () => {
                    store.toggleTheme();
                    document.documentElement.setAttribute('data-theme', store.state.settings.theme);
                    updateThemeIcon();
                };

                // Seed Routine
                const seedBtn = document.getElementById('seed-routine-btn');
                if (seedBtn) {
                    seedBtn.onclick = () => {
                        store.seedDailyRoutine();
                        alert('Daily routine added to your tasks! 🌸');
                    };
                }

                // Clear Data
                document.getElementById('clear-data-btn').onclick = () => {
                    if (confirm('Are you sure you want to delete all data?')) {
                        store.clearData();
                    }
                };
            }, 0);
            break;
    }
};

const updateProfileUI = () => {
    const userName = store.state.settings.userName || 'Friend';
    document.querySelector('.greeting h1').textContent = `${greetingMessage()}, ${userName}! 🌸`;

    // Update Avatar with Initials
    const initials = userName.substring(0, 2).toUpperCase();
    const avatarImg = document.querySelector('.profile-btn img');
    avatarImg.src = `https://ui-avatars.com/api/?name=${initials}&background=ffd1dc&color=fff`;
};

// --- Event Listeners ---
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        updateView(link.dataset.view);
    });
});

document.querySelector('.profile-btn').addEventListener('click', () => {
    updateView('settings');
});

themeToggle.addEventListener('click', () => {
    store.toggleTheme();
    document.documentElement.setAttribute('data-theme', store.state.settings.theme);
    updateThemeIcon();
});

function updateThemeIcon() {
    const icon = themeToggle.querySelector('i');
    if (store.state.settings.theme === 'dark') {
        icon.className = 'ph-duotone ph-sun';
    } else {
        icon.className = 'ph-duotone ph-moon';
    }
}

// Global Click Delegation
viewContainer.addEventListener('click', (e) => {
    // Delete Task
    const deleteBtn = e.target.closest('.delete-btn');
    if (deleteBtn) {
        store.deleteTask(deleteBtn.dataset.id);
    }

    // Toggle Task
    if (e.target.classList.contains('checkbox-input')) {
        const taskId = e.target.dataset.id;
        store.toggleTaskCompletion(taskId);

        // Check if all tasks are now completed
        setTimeout(() => {
            const allCompleted = store.state.tasks.length > 0 && store.state.tasks.every(t => t.completed);
            if (allCompleted) {
                triggerConfetti();
            }
        }, 100);
    }
});

// Drag and Drop Logic
let draggedItemIndex = null;

viewContainer.addEventListener('dragstart', (e) => {
    const card = e.target.closest('.task-card');
    if (card) {
        draggedItemIndex = Number(card.dataset.index);
        card.style.opacity = '0.5';
        e.dataTransfer.effectAllowed = 'move';
    }
});

viewContainer.addEventListener('dragend', (e) => {
    const card = e.target.closest('.task-card');
    if (card) {
        card.style.opacity = '1';
    }
});

viewContainer.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const card = e.target.closest('.task-card');
    if (card) {
        card.style.transform = 'translateY(2px)';
    }
});

viewContainer.addEventListener('drop', (e) => {
    e.preventDefault();
    const targetCard = e.target.closest('.task-card');

    if (targetCard && draggedItemIndex !== null) {
        const targetIndex = Number(targetCard.dataset.index);

        if (draggedItemIndex !== targetIndex) {
            // Check if we are in a filtered view
            const activeCategory = document.querySelector('.category-list li.active');
            if (!activeCategory) {
                // Only reorder in main list to avoid confusion with filtered indices
                store.reorderTasks(draggedItemIndex, targetIndex);
            } else {
                alert("Please switch to 'My Tasks' (All) to reorder tasks.");
            }
        }
    }
    draggedItemIndex = null;
});

// Category Click Listener
document.querySelector('.category-list').addEventListener('click', (e) => {
    const li = e.target.closest('li');
    if (li) {
        // Clear main nav active
        navLinks.forEach(link => link.classList.remove('active'));

        // Handle category active state
        document.querySelectorAll('.category-list li').forEach(l => l.classList.remove('active'));
        li.classList.add('active');

        // Force view to tasks
        updateView('tasks');
    }
});

// --- Modal Setup ---
const setupModal = () => {
    modal.innerHTML = `
        <div style="padding: 24px; min-width: 320px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h2>Add New Task</h2>
                <button class="icon-btn" onclick="document.getElementById('task-modal').close()"><i class="ph-bold ph-x"></i></button>
            </div>
            <form id="add-task-form">
                <div class="form-group">
                    <label class="form-label">Task Title</label>
                    <input type="text" name="title" class="form-input" placeholder="e.g. Buy flowers" required>
                </div>
                <div style="display: flex; gap: 16px;">
                    <div class="form-group" style="flex: 1;">
                        <label class="form-label">Date</label>
                        <input type="date" name="date" class="form-input" required>
                    </div>
                    <div class="form-group" style="flex: 1;">
                        <label class="form-label">Time</label>
                        <input type="time" name="time" class="form-input">
                    </div>
                </div>
                <div class="form-group">
                    <label class="form-label">Priority</label>
                    <select name="priority" class="form-input">
                        <option value="low">Low</option>
                        <option value="medium" selected>Medium</option>
                        <option value="high">High</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Category</label>
                    <select name="category" class="form-input">
                        <option value="Daily Life">Daily Life</option>
                        <option value="Work">Work</option>
                        <option value="Special Events">Special Events</option>
                    </select>
                </div>
                <button type="submit" class="btn btn-primary" style="width: 100%; justify-content: center;">Create Task</button>
            </form>
        </div>
    `;

    // Global helper to open modal
    window.openModal = () => modal.showModal();

    // Handle Form Submit
    const form = modal.querySelector('form');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(form);
        const task = {
            title: formData.get('title'),
            date: formData.get('date'),
            time: formData.get('time'),
            priority: formData.get('priority'),
            category: formData.get('category'),
            completed: false,
            tags: [],
            notes: ''
        };
        store.addTask(task);
        form.reset();
        modal.close();
    });
};

// --- Reminder Logic ---
const checkReminders = () => {
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const todayDateStr = now.toISOString().split('T')[0];

    store.state.tasks.forEach(task => {
        if (!task.completed && task.date === todayDateStr && task.time) {
            const [h, m] = task.time.split(':').map(Number);
            const taskMinutes = h * 60 + m;

            // Check if exact time match (interval is 1 min, so direct match works)
            if (taskMinutes === currentMinutes) {
                sendNotification(`Reminder: ${task.title}`, `It's time for: ${task.title} 🌸`);
            }
        }
    });
};

// Start
init();
