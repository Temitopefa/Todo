// ── Icons ────────────────────────────────────────────
const editIcon = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
</svg>`

const deleteIcon = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
  <polyline points="3 6 5 6 21 6"/>
  <path d="M19 6l-1 14H6L5 6"/>
  <path d="M10 11v6m4-6v6"/>
  <path d="M9 6V4h6v2"/>
</svg>`

// ── DOM References ────────────────────────────────────
const taskInput      = document.getElementById('newTitle')
const descInput      = document.getElementById('newDesc')
const dateInput      = document.getElementById('newDate')
const categorySelect = document.getElementById('newCategory')
const submitBtn      = document.getElementById('submitBtn')
const todoList       = document.getElementById('todoList')
const emptyState     = document.getElementById('emptyState')
const clearBtn       = document.getElementById('clearBtn')
const addBtn         = document.getElementById('addBtn')
const createCard     = document.getElementById('createCard')
const cancelCardBtn  = document.getElementById('cancelCardBtn')
const themeToggle    = document.getElementById('themeToggle')
const moonIcon       = document.getElementById('moonIcon')
const sunIcon        = document.getElementById('sunIcon')

// Edit modal
const editModal      = document.getElementById('editModal')
const editTitle      = document.getElementById('editTitle')
const editDesc       = document.getElementById('editDesc')
const editDate       = document.getElementById('editDate')
const editCategory   = document.getElementById('editCategory')
const saveEdit       = document.getElementById('saveEdit')
const cancelEdit     = document.getElementById('cancelEdit')
const modalClose     = document.getElementById('modalClose')

// ── State 
let tasks       = []
let activeTab   = 'all'
let editingId   = null

// ── LocalStorage 
function saveTasks() {
  localStorage.setItem('tasky-tasks', JSON.stringify(tasks))
}

function loadTasks() {
  const saved = localStorage.getItem('tasky-tasks')
  if (saved) tasks = JSON.parse(saved)
}

// ── Date Helpers 
function isOverdue(dateStr) {
  if (!dateStr) return false
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return new Date(dateStr) < today
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

// ── Stats 
function updateStats() {
  const total   = tasks.length
  const done    = tasks.filter(t => t.completed).length
  const active  = tasks.filter(t => !t.completed).length
  const overdue = tasks.filter(t => !t.completed && isOverdue(t.date)).length

  document.getElementById('countTotal').textContent   = total
  document.getElementById('countActive').textContent  = active
  document.getElementById('countDone').textContent    = done
  document.getElementById('countOverdue').textContent = overdue
}

// ── Render 
function getFilteredTasks() {
  switch (activeTab) {
    case 'active':    return tasks.filter(t => !t.completed)
    case 'completed': return tasks.filter(t => t.completed)
    case 'overdue':   return tasks.filter(t => !t.completed && isOverdue(t.date))
    default:          return tasks
  }
}

function renderTasks() {
  // Remove only task cards, keep emptyState
  const cards = todoList.querySelectorAll('.todo-card')
  cards.forEach(card => card.remove())

  const filtered = getFilteredTasks()

  emptyState.style.display = filtered.length === 0 ? 'block' : 'none'

  filtered.forEach(task => {
    const overdue = !task.completed && isOverdue(task.date)

    const item = document.createElement('div')
    item.className = `todo-card${task.completed ? ' done-card' : ''}`
    item.dataset.id = task.id

    item.innerHTML = `
      <input type="checkbox" class="todo-radio" id="todo-${task.id}" ${task.completed ? 'checked' : ''}>
      <label class="radio-label" for="todo-${task.id}"></label>
      <div class="todo-body">
        <div class="todo-title">${task.category}</div>
        <div class="todo-desc">${task.title}</div>
        <div class="todo-meta">
          <span class="badge ${task.category}">${task.category}</span>
          ${task.date ? `<span class="todo-date ${overdue ? 'overdue' : ''}">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
            ${overdue ? 'Overdue · ' : ''}${formatDate(task.date)}
          </span>` : ''}
          ${task.description ? `<span class="todo-date">${task.description}</span>` : ''}
        </div>
      </div>
      <div class="todo-actions">
        <button class="action-btn edit" data-id="${task.id}">${editIcon}</button>
        <button class="action-btn delete" data-id="${task.id}">${deleteIcon}</button>
      </div>
    `

    // Toggle complete
    item.querySelector('.todo-radio').addEventListener('change', () => toggleComplete(task.id))

    // Edit
    item.querySelector('.action-btn.edit').addEventListener('click', () => openEditModal(task.id))

    // Delete
    item.querySelector('.action-btn.delete').addEventListener('click', () => deleteTask(task.id))

    todoList.appendChild(item)
  })

  updateStats()
}

// ── Add Task 
function addTask() {
  const title = taskInput.value.trim()
  if (!title) return alert('Please enter a task title!')

  tasks.push({
    id:          Date.now(),
    title,
    description: descInput.value.trim(),
    date:        dateInput.value,
    category:    categorySelect.value,
    completed:   false
  })

  // Clear inputs
  taskInput.value      = ''
  descInput.value      = ''
  dateInput.value      = ''
  categorySelect.value = 'work'

  saveTasks()
  renderTasks()
}

// ── Toggle Complete 
function toggleComplete(id) {
  const task = tasks.find(t => t.id === id)
  if (task) task.completed = !task.completed
  saveTasks()
  renderTasks()
}

// ── Delete Task 
function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id)
  saveTasks()
  renderTasks()
}

// ── Clear Completed 
function clearCompleted() {
  tasks = tasks.filter(t => !t.completed)
  saveTasks()
  renderTasks()
}

// ── Edit Modal 
function openEditModal(id) {
  const task = tasks.find(t => t.id === id)
  if (!task) return

  editingId            = id
  editTitle.value      = task.title
  editDesc.value       = task.description
  editDate.value       = task.date
  editCategory.value   = task.category

  editModal.classList.add('open')
}

function closeEditModal() {
  editModal.classList.remove('open')
  editingId = null
}

function saveEditedTask() {
  const task = tasks.find(t => t.id === editingId)
  if (!task) return

  task.title       = editTitle.value.trim()
  task.description = editDesc.value.trim()
  task.date        = editDate.value
  task.category    = editCategory.value

  saveTasks()
  renderTasks()
  closeEditModal()
}

// ── Tabs ───────────
function setActiveTab(tab) {
  activeTab = tab
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tab)
  })
  renderTasks()
}

// ── Toggle Create Card 
function toggleCreateCard() {
  const isVisible = createCard.classList.contains('visible')
  createCard.classList.toggle('visible', !isVisible)
}

// ── Dark Mode 
function toggleTheme() {
  const html      = document.documentElement
  const isDark    = html.getAttribute('data-theme') === 'dark'
  const nextTheme = isDark ? 'light' : 'dark'

  html.setAttribute('data-theme', nextTheme)
  moonIcon.style.display = isDark ? 'block' : 'none'
  sunIcon.style.display  = isDark ? 'none'  : 'block'

  localStorage.setItem('tasky-theme', nextTheme)
}

function loadTheme() {
  const saved = localStorage.getItem('tasky-theme')
  if (saved === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark')
    moonIcon.style.display = 'none'
    sunIcon.style.display  = 'block'
  }
}

// ── Today's Date 
function setTodayDate() {
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }
  document.getElementById('todayDate').textContent = new Date().toLocaleDateString('en-US', options)
}

// ── Event Listeners 
submitBtn.addEventListener('click', addTask)

// Allow Enter key to add task
taskInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') addTask()
})

clearBtn.addEventListener('click', clearCompleted)

addBtn.addEventListener('click', toggleCreateCard)
cancelCardBtn.addEventListener('click', toggleCreateCard)

themeToggle.addEventListener('click', toggleTheme)

// Tabs
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => setActiveTab(btn.dataset.tab))
})

// Edit modal
saveEdit.addEventListener('click', saveEditedTask)
cancelEdit.addEventListener('click', closeEditModal)
modalClose.addEventListener('click', closeEditModal)

// Close modal when clicking outside
editModal.addEventListener('click', e => {
  if (e.target === editModal) closeEditModal()
})

// ── Init 
loadTheme()
loadTasks()
setTodayDate()
renderTasks()