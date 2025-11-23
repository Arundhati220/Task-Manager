// ---------- Constants & DOM Elements ----------
const TASKS_KEY = 'tasks_v1'; // key used in localStorage

const form = document.getElementById('task-form');
const titleInput = document.getElementById('task-title');
const dueInput = document.getElementById('task-due');
const prioritySelect = document.getElementById('task-priority');

const titleError = document.getElementById('title-error');
const tasksList = document.getElementById('tasks-list');
const emptyState = document.getElementById('empty-state');

// In-memory array of tasks
// Each task = { id: number, title: string, due: string|null, priority: 'low'|'medium'|'high', done: boolean, createdAt: number }
let tasks = [];

// ---------- Utility helpers ----------
/**
 * Save tasks array to localStorage as JSON
 */
function saveTasks() {
  localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
}

/**
 * Load tasks from localStorage. If nothing found, return empty array.
 */
function loadTasks() {
  const raw = localStorage.getItem(TASKS_KEY);
  try {
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Could not parse tasks from localStorage', e);
    return [];
  }
}

/**
 * Create a DOM node for a single task and return it.
 * Uses event delegation-friendly attributes.
 */
function createTaskNode(task) {
  const li = document.createElement('li');
  li.className = 'task-item' + (task.done ? ' completed' : '');
  li.dataset.id = task.id;

  // Left: checkbox + title + meta
  const left = document.createElement('div');
  left.className = 'left';

  const checkbox = document.createElement('button');
  checkbox.className = 'checkbox' + (task.done ? ' checked' : '');
  checkbox.setAttribute('aria-pressed', task.done ? 'true' : 'false');
  checkbox.title = task.done ? 'Mark as not done' : 'Mark as done';
  checkbox.innerHTML = task.done ? '✔' : ''; // simple visual tick

  const text = document.createElement('div');
  text.className = 'text';

  const title = document.createElement('div');
  title.className = 'task-title';
  title.textContent = task.title;

  const meta = document.createElement('div');
  meta.className = 'task-meta';
  const dueText = task.due ? `Due: ${task.due}` : 'No due date';
  meta.textContent = `${dueText} • Priority: ${task.priority}`;

  text.appendChild(title);
  text.appendChild(meta);

  left.appendChild(checkbox);
  left.appendChild(text);

  // Right: action buttons
  const actions = document.createElement('div');
  actions.className = 'task-actions';

  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'icon-btn delete';
  deleteBtn.title = 'Delete task';
  deleteBtn.textContent = '🗑';

  actions.appendChild(deleteBtn);

  li.appendChild(left);
  li.appendChild(actions);

  return li;
}

/**
 * Render the tasks array into the DOM
 */
function renderTasks() {
  // Clear current list
  tasksList.innerHTML = '';

  if (tasks.length === 0) {
    emptyState.style.display = 'block';
    return;
  } else {
    emptyState.style.display = 'none';
  }

  // Sort tasks by createdAt (newest first) or you can change sorting
  const sorted = tasks.slice().sort((a, b) => b.createdAt - a.createdAt);

  for (const t of sorted) {
    const node = createTaskNode(t);
    tasksList.appendChild(node);
  }
}

/**
 * Validate the form. Returns true if valid; otherwise false and sets friendly error messages.
 */
function validateForm() {
  const title = titleInput.value.trim();
  if (title.length === 0) {
    titleError.textContent = 'Please enter a task title (what do you want to do?).';
    titleInput.focus();
    return false;
  }

  // Clear validation message if valid
  titleError.textContent = '';
  return true;
}

/**
 * Add a new task object to tasks array, save, and re-render.
 */
function addTaskFromForm() {
  if (!validateForm()) return;

  const newTask = {
    id: Date.now(),
    title: titleInput.value.trim(),
    due: dueInput.value || null,
    priority: prioritySelect.value,
    done: false,
    createdAt: Date.now()
  };

  tasks.push(newTask);
  saveTasks();
  renderTasks();

  // Clear only the title & due; keep priority as chosen
  titleInput.value = '';
  dueInput.value = '';
  titleInput.focus();
}

// ---------- Event Handling (form submission, task actions) ----------
form.addEventListener('submit', (e) => {
  e.preventDefault();
  addTaskFromForm();
});

form.addEventListener('reset', () => {
  // Clear validation messages on reset
  titleError.textContent = '';
});

/**
 * Use event delegation for task list clicks.
 * - Clicking the checkbox toggles done state
 * - Clicking delete button removes the task
 */
tasksList.addEventListener('click', (e) => {
  const target = e.target;
  const li = target.closest('li.task-item');
  if (!li) return; // click outside a task
  const id = Number(li.dataset.id);

  // Check for checkbox toggle (button.checkbox)
  if (target.closest('.checkbox')) {
    toggleTaskDone(id);
    return;
  }

  // Check for delete
  if (target.closest('.delete')) {
    removeTask(id);
    return;
  }
});

// ---------- Task operations ----------
function toggleTaskDone(id) {
  const idx = tasks.findIndex(t => t.id === id);
  if (idx === -1) return;
  tasks[idx].done = !tasks[idx].done;
  saveTasks();
  renderTasks();
}

function removeTask(id) {
  const idx = tasks.findIndex(t => t.id === id);
  if (idx === -1) return;
  // small confirmation to avoid accidental deletes
  const confirmed = confirm('Delete this task? This action cannot be undone.');
  if (!confirmed) return;
  tasks.splice(idx, 1);
  saveTasks();
  renderTasks();
}

// ---------- Initialization on page load ----------
function init() {
  tasks = loadTasks();
  renderTasks();

  // Optional: keyboard shortcut to focus the title field (press "n" for new)
  window.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'n' && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      titleInput.focus();
    }
  });
}

// Run initialization after DOM is ready
document.addEventListener('DOMContentLoaded', init);
