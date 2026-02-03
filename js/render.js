import { formatDate, getPriorityColor } from './utils.js';

export const renderTasks = (tasks, container) => {
    container.innerHTML = '';

    if (tasks.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="ph-duotone ph-check-circle" style="font-size: 48px; color: var(--pastel-blue); margin-bottom: 16px;"></i>
                <h3>All caught up!</h3>
                <p style="color: var(--text-secondary);">No tasks found. Enjoy your day! 🌸</p>
            </div>
        `;
        return;
    }

    const list = document.createElement('div');
    list.className = 'task-list';

    tasks.forEach((task, index) => {
        const item = document.createElement('div');
        item.className = `card task-card ${task.completed ? 'completed' : ''}`;
        item.draggable = true;
        item.dataset.index = index;
        item.dataset.id = task.id;
        item.style.borderLeft = `4px solid ${getPriorityColor(task.priority)}`;
        item.style.marginBottom = '16px';
        item.style.display = 'flex';
        item.style.alignItems = 'center';
        item.style.justifyContent = 'space-between';

        item.innerHTML = `
            <div class="task-info" style="display: flex; align-items: center; gap: 16px;">
                <label class="checkbox-wrapper">
                    <input type="checkbox" class="checkbox-input" data-id="${task.id}" ${task.completed ? 'checked' : ''}>
                    <div class="checkbox-visual"><i class="ph-bold ph-check"></i></div>
                </label>
                <div>
                    <h3 style="font-size: 16px; text-decoration: ${task.completed ? 'line-through' : 'none'}; color: ${task.completed ? 'var(--text-secondary)' : 'var(--text-primary)'}">${task.title}</h3>
                    <div style="display: flex; gap: 8px; margin-top: 4px; font-size: 12px; color: var(--text-secondary);">
                        <span><i class="ph-duotone ph-calendar-blank"></i> ${formatDate(task.date)}</span>
                        ${task.time ? `<span><i class="ph-duotone ph-clock"></i> ${task.time}</span>` : ''}
                        <span class="tag" style="background: var(--bg-main);">${task.category}</span>
                    </div>
                </div>
            </div>
            <button class="icon-btn delete-btn" data-id="${task.id}" title="Delete">
                <i class="ph-duotone ph-trash"></i>
            </button>
        `;
        list.appendChild(item);
    });

    container.appendChild(list);
};

export const renderJournal = (entries, container) => {
    container.innerHTML = `
        <div style="margin-bottom: 24px;">
            <div class="card">
                <h3 style="margin-bottom: 16px;">Dear Diary...</h3>
                <textarea id="journal-input" class="form-textarea" rows="3" placeholder="How are you feeling today?"></textarea>
                <div style="display: flex; justify-content: space-between; margin-top: 12px; align-items: center;">
                    <select id="mood-select" class="form-input" style="width: auto;">
                        <option value="😊">😊 Happy</option>
                        <option value="😐">😐 Neutral</option>
                        <option value="😔">😔 Sad</option>
                        <option value="😤">😤 Frustrated</option>
                        <option value="✨">✨ Inspired</option>
                    </select>
                    <button id="save-journal-btn" class="btn btn-primary">Write Entry</button>
                </div>
            </div>
        </div>
    `;

    const feed = document.createElement('div');
    if (entries.length === 0) {
        feed.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">Your journal is empty. Start writing today!</p>';
    } else {
        entries.forEach(entry => {
            const card = document.createElement('div');
            card.className = 'card';
            card.style.marginBottom = '16px';
            card.innerHTML = `
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                    <span style="font-size: 24px;">${entry.mood}</span>
                    <span style="font-size: 12px; color: var(--text-secondary);">${formatDate(entry.date)}</span>
                </div>
                <p style="white-space: pre-wrap; line-height: 1.5;">${entry.content}</p>
            `;
            feed.appendChild(card);
        });
    }
    container.appendChild(feed);
};

export const renderDashboard = (state, container) => {
    const total = state.tasks.length;
    const completed = state.tasks.filter(t => t.completed).length;
    const pending = total - completed;
    const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

    // Determine which character to show
    const hasPendingTasks = pending > 0;
    const characterEmoji = hasPendingTasks ? '😰' : '🎉';
    const characterClass = hasPendingTasks ? 'shake' : 'bounce';
    const characterMsg = hasPendingTasks ? 'You have tasks to complete! 📝' : 'All done! Great job! 🎉';

    container.innerHTML = `
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 24px; margin-bottom: 32px;">
            <div class="card animate-slide-up stagger-1">
                <h3 style="color: var(--text-secondary); font-size: 14px; margin-bottom: 8px;">Pending Tasks</h3>
                <p style="font-size: 32px; font-weight: 700; color: var(--pastel-blue);">${pending}</p>
            </div>
            <div class="card animate-slide-up stagger-2" style="position: relative; overflow: visible;">
                <h3 style="color: var(--text-secondary); font-size: 14px; margin-bottom: 8px;">Completed</h3>
                <p style="font-size: 32px; font-weight: 700; color: var(--pastel-mint);">${completed}</p>
                <!-- Emotional Character (Emoji - No Background) -->
                <div class="emotion-character ${characterClass}" style="position: absolute; bottom: -30px; right: -20px; font-size: 80px; line-height: 1;">${characterEmoji}</div>
            </div>
            <div class="card animate-slide-up stagger-3">
                <h3 style="color: var(--text-secondary); font-size: 14px; margin-bottom: 8px;">Productivity</h3>
                <p style="font-size: 32px; font-weight: 700; color: var(--pastel-yellow);">${progress}%</p>
            </div>
        </div>

        <div style="text-align: center; margin-bottom: 24px; color: var(--text-secondary); font-style: italic;">
            ${characterMsg}
        </div>

        <h2 style="margin-bottom: 16px;">Today's Focus</h2>
        <div id="dashboard-tasks"></div>
    `;

    // Render a mini list of today's tasks
    const listContainer = container.querySelector('#dashboard-tasks');
    const todaysTasks = state.tasks.slice(0, 3); // Just show top 3 for now
    renderTasks(todaysTasks, listContainer);

    // Add "Add Task" button if on dashboard
    const addBtn = document.createElement('button');
    addBtn.className = 'btn btn-primary';
    addBtn.style.marginTop = '24px';
    addBtn.innerHTML = '<i class="ph-bold ph-plus"></i> Add New Task';
    addBtn.onclick = () => document.getElementById('task-modal').showModal();
    container.appendChild(addBtn);
};

export const renderCategories = (categories, container) => {
    container.innerHTML = '';
    categories.forEach(cat => {
        const li = document.createElement('li');
        li.dataset.category = cat.name;
        li.innerHTML = `<span class="dot" style="background: ${cat.color};"></span>${cat.name}`;
        container.appendChild(li);
    });
};

export const renderSettings = (state, container) => {
    const { settings } = state;

    container.innerHTML = `
        <div style="max-width: 600px; margin: 0 auto;">
            <h2 style="margin-bottom: 32px;">App Settings</h2>

            <!-- Profile Section -->
            <div class="card" style="margin-bottom: 24px;">
                <h3 style="margin-bottom: 16px;">Profile</h3>
                <div class="form-group">
                    <label class="form-label">Display Name</label>
                    <div style="display: flex; gap: 12px;">
                        <input type="text" id="settings-name" class="form-input" value="${settings.userName}" placeholder="Enter your name">
                        <button id="save-name-btn" class="btn btn-primary">Save</button>
                    </div>
                    <p style="font-size: 12px; color: var(--text-secondary); margin-top: 8px;">This name will be displayed in the greeting.</p>
                </div>
            </div>

            <!-- Appearance Section -->
            <div class="card" style="margin-bottom: 24px;">
                <h3 style="margin-bottom: 16px;">Appearance & Data</h3>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                    <span>Dark Mode</span>
                    <label class="checkbox-wrapper">
                        <input type="checkbox" class="checkbox-input" id="settings-theme" ${settings.theme === 'dark' ? 'checked' : ''}>
                        <div class="checkbox-visual" style="margin: 0;"><i class="ph-bold ph-check"></i></div>
                    </label>
                </div>
                <div style="border-top: 1px solid var(--border-color); padding-top: 16px;">
                    <button id="seed-routine-btn" class="btn btn-outline" style="width: 100%; border-color: var(--pastel-blue); color: var(--pastel-blue);">
                        <i class="ph-bold ph-magic-wand"></i> Add Daily Routine Tasks
                    </button>
                    <p style="font-size: 12px; color: var(--text-secondary); margin-top: 8px;">Adds a set of healthy habits to your task list.</p>
                </div>
            </div>

            <!-- Data Section -->
            <div class="card" style="border-color: var(--priority-high);">
                <h3 style="margin-bottom: 16px; color: #D32F2F;">Danger Zone</h3>
                <p style="margin-bottom: 16px; color: var(--text-secondary);">Clear all tasks, journals, and settings. This cannot be undone.</p>
                <button id="clear-data-btn" class="btn btn-outline" style="border-color: #D32F2F; color: #D32F2F;">
                    <i class="ph-bold ph-trash"></i> Clear All Data
                </button>
            </div>
        </div>
    `;
};
