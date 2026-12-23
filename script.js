(function () {
  'use strict';

  const STORAGE_KEY = 'taskflow_tasks_v1';
  const THEME_STORAGE_KEY = 'taskflow_theme_v1';

  const state = {
    tasks: [],
    filter: 'all',
    editingId: null
  };

  // DOM references
  const currentDateEl = document.getElementById('current-date');
  const themeToggleBtn = document.getElementById('theme-toggle');
  const themeIconEl = document.getElementById('theme-icon');
  const totalCountEl = document.getElementById('total-count');
  const completedCountEl = document.getElementById('completed-count');
  const pendingCountEl = document.getElementById('pending-count');
  const taskForm = document.getElementById('task-form');
  const taskInput = document.getElementById('task-input');
  const formErrorEl = document.getElementById('form-error');
  const filterButtons = document.querySelectorAll('.filter-btn');
  const clearCompletedBtn = document.getElementById('clear-completed-btn');
  const taskListEl = document.getElementById('task-list');
  const emptyStateEl = document.getElementById('empty-state');

  /**
   * Initialize the application.
   */
  function init() {
    renderCurrentDate();
    initTheme();
    state.tasks = loadTasks();
    bindEvents();
    render();
  }

  /**
   * Format and display the current date in the header.
   */
  function renderCurrentDate() {
    const now = new Date();
    const formatted = now.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
    currentDateEl.textContent = formatted;
    currentDateEl.setAttribute('datetime', now.toISOString().split('T')[0]);
  }

  /**
   * Load and apply saved theme preference.
   */
  function initTheme() {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (savedTheme === 'dark') {
      applyTheme('dark');
    } else {
      applyTheme('light');
    }
  }

  function applyTheme(theme) {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
      themeIconEl.textContent = 'Light';
      themeToggleBtn.setAttribute('aria-label', 'Switch to light mode');
    } else {
      document.documentElement.removeAttribute('data-theme');
      themeIconEl.textContent = 'Dark';
      themeToggleBtn.setAttribute('aria-label', 'Switch to dark mode');
    }
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }

  function toggleTheme() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    applyTheme(isDark ? 'light' : 'dark');
  }

  /**
   * Load tasks safely from Local Storage.
   */
  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  /**
   * Persist tasks to Local Storage.
   */
  function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
  }

  /**
   * Generate a unique identifier for a task.
   */
  function generateId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return `task_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }

  /**
   * Bind all application event listeners.
   */
  function bindEvents() {
    themeToggleBtn.addEventListener('click', toggleTheme);

    taskForm.addEventListener('submit', function (event) {
      event.preventDefault();
      handleAddTask();
    });

    taskInput.addEventListener('input', function () {
      if (formErrorEl.textContent) {
        formErrorEl.textContent = '';
      }
    });

    filterButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        const selectedFilter = button.dataset.filter;
        if (selectedFilter && selectedFilter !== state.filter) {
          state.filter = selectedFilter;
          state.editingId = null;
          render();
        }
      });
    });

    clearCompletedBtn.addEventListener('click', handleClearCompleted);
  }

  /**
   * Add a new task after validating input.
   */
  function handleAddTask() {
    const title = taskInput.value.trim();

    if (!title) {
      formErrorEl.textContent = 'Please enter a task before adding.';
      taskInput.focus();
      return;
    }

    const newTask = {
      id: generateId(),
      title: title,
      completed: false,
      createdAt: Date.now()
    };

    state.tasks.unshift(newTask);
    saveTasks();

    taskInput.value = '';
    formErrorEl.textContent = '';
    taskInput.focus();
    render();
  }

  /**
   * Toggle completion status of a task by ID.
   */
  function toggleTaskCompletion(id) {
    const task = state.tasks.find(function (item) {
      return item.id === id;
    });
    if (!task) return;

    task.completed = !task.completed;
    saveTasks();
    render();
  }

  /**
   * Enter edit mode for a specific task.
   */
  function startEditingTask(id) {
    state.editingId = id;
    render();

    const editInput = taskListEl.querySelector('.task-edit-input');
    if (editInput) {
      editInput.focus();
      editInput.setSelectionRange(editInput.value.length, editInput.value.length);
    }
  }

  /**
   * Save edited task title.
   */
  function saveEditedTask(id, newTitle) {
    const trimmed = newTitle.trim();
    if (!trimmed) {
      const editInput = taskListEl.querySelector('.task-edit-input');
      if (editInput) {
        editInput.focus();
      }
      return;
    }

    const task = state.tasks.find(function (item) {
      return item.id === id;
    });
    if (task) {
      task.title = trimmed;
      saveTasks();
    }

    state.editingId = null;
    render();
  }

  /**
   * Cancel editing without saving changes.
   */
  function cancelEditingTask() {
    state.editingId = null;
    render();
  }

  /**
   * Delete a task by ID.
   */
  function deleteTask(id) {
    state.tasks = state.tasks.filter(function (item) {
      return item.id !== id;
    });
    if (state.editingId === id) {
      state.editingId = null;
    }
    saveTasks();
    render();
  }

  /**
   * Remove all completed tasks.
   */
  function handleClearCompleted() {
    state.tasks = state.tasks.filter(function (item) {
      return !item.completed;
    });
    saveTasks();
    render();
  }

  /**
   * Return tasks matching the active filter.
   */
  function getFilteredTasks() {
    if (state.filter === 'pending') {
      return state.tasks.filter(function (task) {
        return !task.completed;
      });
    }
    if (state.filter === 'completed') {
      return state.tasks.filter(function (task) {
        return task.completed;
      });
    }
    return state.tasks;
  }

  /**
   * Update dashboard summary counters.
   */
  function renderSummary() {
    const total = state.tasks.length;
    const completed = state.tasks.filter(function (task) {
      return task.completed;
    }).length;
    const pending = total - completed;

    totalCountEl.textContent = String(total);
    completedCountEl.textContent = String(completed);
    pendingCountEl.textContent = String(pending);

    clearCompletedBtn.hidden = completed === 0;
  }

  /**
   * Update active filter button states.
   */
  function renderFilters() {
    filterButtons.forEach(function (button) {
      const isActive = button.dataset.filter === state.filter;
      button.classList.toggle('active', isActive);
      button.setAttribute('aria-selected', String(isActive));
    });
  }

  /**
   * Create a DOM element for a single task item.
   */
  function createTaskElement(task) {
    const li = document.createElement('li');
    li.className = 'task-item' + (task.completed ? ' completed' : '');
    li.dataset.id = task.id;

    if (state.editingId === task.id) {
      const editInput = document.createElement('input');
      editInput.type = 'text';
      editInput.className = 'task-edit-input';
      editInput.value = task.title;
      editInput.maxLength = 200;
      editInput.setAttribute('aria-label', 'Edit task title');

      editInput.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') {
          event.preventDefault();
          saveEditedTask(task.id, editInput.value);
        } else if (event.key === 'Escape') {
          cancelEditingTask();
        }
      });

      const actionsDiv = document.createElement('div');
      actionsDiv.className = 'task-actions';

      const saveBtn = document.createElement('button');
      saveBtn.type = 'button';
      saveBtn.className = 'task-action-btn save';
      saveBtn.textContent = 'Save';
      saveBtn.addEventListener('click', function () {
        saveEditedTask(task.id, editInput.value);
      });

      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'task-action-btn';
      cancelBtn.textContent = 'Cancel';
      cancelBtn.addEventListener('click', cancelEditingTask);

      actionsDiv.appendChild(saveBtn);
      actionsDiv.appendChild(cancelBtn);

      li.appendChild(editInput);
      li.appendChild(actionsDiv);
      return li;
    }

    const mainDiv = document.createElement('div');
    mainDiv.className = 'task-main';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-checkbox';
    checkbox.checked = task.completed;
    checkbox.setAttribute('aria-label', 'Mark "' + task.title + '" as completed');
    checkbox.addEventListener('change', function () {
      toggleTaskCompletion(task.id);
    });

    const titleSpan = document.createElement('span');
    titleSpan.className = 'task-title';
    titleSpan.textContent = task.title;

    mainDiv.appendChild(checkbox);
    mainDiv.appendChild(titleSpan);

    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'task-actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'task-action-btn';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', function () {
      startEditingTask(task.id);
    });

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'task-action-btn delete';
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', function () {
      deleteTask(task.id);
    });

    actionsDiv.appendChild(editBtn);
    actionsDiv.appendChild(deleteBtn);

    li.appendChild(mainDiv);
    li.appendChild(actionsDiv);

    return li;
  }

  /**
   * Render the full UI state.
   */
  function render() {
    renderSummary();
    renderFilters();

    const filteredTasks = getFilteredTasks();
    taskListEl.textContent = '';

    if (filteredTasks.length === 0) {
      emptyStateEl.hidden = false;
      if (state.tasks.length === 0) {
        emptyStateEl.textContent = 'No tasks yet. Add your first task to get started.';
      } else if (state.filter === 'pending') {
        emptyStateEl.textContent = 'No pending tasks.';
      } else {
        emptyStateEl.textContent = 'No completed tasks.';
      }
      return;
    }

    emptyStateEl.hidden = true;
    const fragment = document.createDocumentFragment();
    filteredTasks.forEach(function (task) {
      fragment.appendChild(createTaskElement(task));
    });
    taskListEl.appendChild(fragment);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
