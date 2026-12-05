const habitForm = document.getElementById("habitForm");
const habitInput = document.getElementById("habitInput");
const habitList = document.getElementById("habitList");
const doneCount = document.getElementById("doneCount");
const todayDate = document.getElementById("todayDate");
const bestStreakElement = document.getElementById("bestStreak");
const weeklyProgress = document.getElementById("weeklyProgress");
const progressBar = document.getElementById("progressBar");
const progressLabel = document.getElementById("progressLabel");
const weeklyDays = document.getElementById("weeklyDays");
const editModal = document.getElementById("editModal");
const editHabitInput = document.getElementById("editHabitInput");
const saveEditBtn = document.getElementById("saveEditBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const toast = document.getElementById("toast");
const STORAGE_KEY = "habitlyHabits";
let habits = [];
let editingHabitId = null;
function getLocalDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}
function getDateOffset(offset) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return getLocalDate(date);
}
const today = getLocalDate();
function loadHabits() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved)) {
      habits = saved.map(habit => ({
        ...habit,
        history: Array.isArray(habit.history) ? habit.history : []
      }));
    } else {
      habits = [
        { id: 1, name: "Drink Water", history: [] },
        { id: 2, name: "Read Books", history: [] },
        { id: 3, name: "Exercise", history: [] },
        { id: 4, name: "Meditation", history: [] },
        { id: 5, name: "Learn Coding", history: [] }
      ];
      saveHabits();
    }
  } catch (error) {
    console.error("Unable to load habits:", error);
    habits = [];
  }
}
function saveHabits() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
}
function displayDate() {
  todayDate.textContent = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long"
  });
}
function calculateStreak(habit) {
  const completedDates = new Set(habit.history);
  let date = new Date();
  if (!completedDates.has(today)) {
    date.setDate(date.getDate() - 1);
  }
  let streak = 0;
  while (true) {
    const dateString = getLocalDate(date);

    if (!completedDates.has(dateString)) {
      break;
    }
    streak++;
    date.setDate(date.getDate() - 1);
  }
  return streak;
}
function calculateBestStreak(habit) {
  const dates = [...new Set(habit.history)].sort();
  let best = 0;
  let current = 0;
  let previousDate = null;
  dates.forEach(dateString => {
    const currentDate = new Date(dateString + "T00:00:00");
    if (previousDate) {
      const difference =
        (currentDate - previousDate) / (1000 * 60 * 60 * 24);

      if (difference === 1) {
        current++;
      } else {
        current = 1;
      }
    } else {
      current = 1;
    }
    best = Math.max(best, current);
    previousDate = currentDate;
  });
  return best;
}
function getHabitEmoji(name) {
  const value = name.toLowerCase();
  if (value.includes("water")) return "💧";
  if (value.includes("read") || value.includes("book")) return "📚";
  if (value.includes("exercise") || value.includes("workout")) return "🏃";
  if (value.includes("meditat")) return "🧘";
  if (value.includes("code") || value.includes("learn")) return "💻";
  if (value.includes("sleep")) return "😴";
  if (value.includes("walk")) return "🚶";
  if (value.includes("yoga")) return "🧘";
  return "🌱";
}
function renderHabits() {
  habitList.innerHTML = "";
  if (habits.length === 0) {
    habitList.innerHTML =
      '<p class="empty-message">No habits yet. Add your first habit!</p>';
    updateStats();
    renderWeeklyActivity();
    return;
  }
  habits.forEach(habit => {
    const streak = calculateStreak(habit);
    const completed = habit.history.includes(today);
    const card = document.createElement("article");
    card.className = "habit-card";
    const top = document.createElement("div");
    top.className = "habit-top";
    const emoji = document.createElement("span");
    emoji.className = "habit-emoji";
    emoji.textContent = getHabitEmoji(habit.name);
    const name = document.createElement("h3");
    name.className = "habit-name";
    name.textContent = habit.name;
    top.append(emoji, name);
    const streakElement = document.createElement("div");
    streakElement.className = "habit-streak";
    streakElement.textContent = `🔥 ${streak} Day${streak === 1 ? "" : "s"} Streak`;
    const actions = document.createElement("div");
    actions.className = "habit-actions";
    const completeBtn = document.createElement("button");
    completeBtn.className = completed
      ? "complete-btn completed"
      : "complete-btn";
    completeBtn.textContent = completed ? "↩ Undo" : "Complete";
    completeBtn.addEventListener("click", () => toggleComplete(habit.id));
    const editBtn = document.createElement("button");
    editBtn.className = "edit-btn";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => openEditModal(habit.id));
    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteHabit(habit.id));
    actions.append(completeBtn, editBtn, deleteBtn);
    card.append(top, streakElement, actions);
    habitList.appendChild(card);
  });
  updateStats();
  renderWeeklyActivity();
}
habitForm.addEventListener("submit", function(event) {
  event.preventDefault();
  const name = habitInput.value.trim();
  if (!name) {
    showToast("Please enter a habit name.");
    return;
  }
  habits.push({
    id: Date.now(),
    name: name,
    history: []
  });
  saveHabits();
  habitInput.value = "";
  renderHabits();
  showToast("Habit added successfully!");
});
function toggleComplete(id) {
  const habit = habits.find(item => item.id === id);
  if (!habit) return;
  if (habit.history.includes(today)) {
    habit.history = habit.history.filter(date => date !== today);
    showToast("Habit marked as incomplete.");
  } else {
    habit.history.push(today);
    showToast("Great job! Habit completed.");
  }
  saveHabits();
  renderHabits();
}
function deleteHabit(id) {
  const confirmed = confirm("Are you sure you want to delete this habit?");
  if (!confirmed) return;
  habits = habits.filter(habit => habit.id !== id);
  saveHabits();
  renderHabits();
  showToast("Habit deleted.");
}
function openEditModal(id) {
  const habit = habits.find(item => item.id === id);
  if (!habit) return;
  editingHabitId = id;
  editHabitInput.value = habit.name;
  editModal.classList.add("show");
  editHabitInput.focus();
}
saveEditBtn.addEventListener("click", function() {
  const newName = editHabitInput.value.trim();
  if (!newName) {
    showToast("Please enter a habit name.");
    return;
  }

  const habit = habits.find(item => item.id === editingHabitId);
  if (habit) {
    habit.name = newName;
    saveHabits();
    renderHabits();
    showToast("Habit updated successfully!");
  }

  closeEditModal();
});
function closeEditModal() {
  editModal.classList.remove("show");
  editingHabitId = null;
}
cancelEditBtn.addEventListener("click", closeEditModal);
editModal.addEventListener("click", function(event) {
  if (event.target === editModal) {
    closeEditModal();
  }
});
function updateStats() {
  const completedToday = habits.filter(habit =>
    habit.history.includes(today)
  ).length;
  doneCount.textContent = `${completedToday}/${habits.length}`;
  const bestStreak = habits.reduce((maximum, habit) => {
    return Math.max(maximum, calculateBestStreak(habit));
  }, 0);
  bestStreakElement.textContent = `${bestStreak} Days`;
  const totalPossible = habits.length * 7;
  const completedThisWeek = habits.reduce((total, habit) => {
    return total + habit.history.filter(date => {
      return getCurrentWeekDates().includes(date);
    }).length;
  }, 0);
  const percentage = totalPossible
    ? Math.round((completedThisWeek / totalPossible) * 100)
    : 0;
  weeklyProgress.textContent = `${percentage}%`;
  progressBar.style.width = `${percentage}%`;
  progressLabel.textContent = "Weekly progress";
}
function getCurrentWeekDates() {
  const date = new Date();
  const day = date.getDay();
  const sunday = new Date(date);
  sunday.setDate(date.getDate() - day);
  const dates = [];
  for (let i = 0; i < 7; i++) {
    const current = new Date(sunday);
    current.setDate(sunday.getDate() + i);
    dates.push(getLocalDate(current));
  }
  return dates;
}
function renderWeeklyActivity() {
  weeklyDays.innerHTML = "";
  const dates = getCurrentWeekDates();
  const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  dates.forEach((date, index) => {
    const count = habits.filter(habit =>
      habit.history.includes(date)
    ).length;
    const day = document.createElement("div");
    day.className = "day";
    const name = document.createElement("span");
    name.className = "day-name";
    name.textContent = names[index];
    const circle = document.createElement("div");
    circle.className = "day-circle";
    if (count > 0) {
      circle.classList.add("active");
    }

    if (date === today) {
      circle.classList.add("today");
    }
    circle.textContent = count;
    day.append(name, circle);
    weeklyDays.appendChild(day);
  });
}
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}
loadHabits();
displayDate();
renderHabits();
