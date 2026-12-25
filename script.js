
// ========================================
// HABITLY - WEEK 4 JAVASCRIPT
// ========================================


// ========================================
// HTML ELEMENTS
// ========================================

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

const quoteElement = document.getElementById("dailyQuote");
const quoteAuthor = document.getElementById("quoteAuthor");

const themeToggle = document.getElementById("themeToggle");


// ========================================
// STORAGE KEYS
// ========================================

const STORAGE_KEY = "habitlyHabits";
const THEME_KEY = "habitlyTheme";


// ========================================
// APP VARIABLES
// ========================================

let habits = [];
let editingHabitId = null;
let selectedEmoji = "🌱";
let currentFilter = "all";
let toastTimer;


// ========================================
// DARK MODE
// ========================================

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;

  const isDark = theme === "dark";

  if (themeToggle) {
    themeToggle.textContent = isDark ? "☀️" : "🌙";

    themeToggle.setAttribute(
      "aria-label",
      isDark ? "Switch to light mode" : "Switch to dark mode"
    );

    themeToggle.setAttribute("aria-pressed", String(isDark));

    themeToggle.title = isDark
      ? "Switch to light mode"
      : "Switch to dark mode";
  }

  const themeColor = document.querySelector(
    'meta[name="theme-color"]'
  );

  if (themeColor) {
    themeColor.content = isDark ? "#0B1220" : "#F8FAFC";
  }
}


function initializeTheme() {
  let savedTheme = null;

  try {
    savedTheme = localStorage.getItem(THEME_KEY);
  } catch (error) {
    console.error("Unable to read theme preference:", error);
  }

  if (savedTheme === "light" || savedTheme === "dark") {
    applyTheme(savedTheme);
  } else {
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;

    applyTheme(prefersDark ? "dark" : "light");
  }
}


if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const currentTheme =
      document.documentElement.dataset.theme || "light";

    const newTheme =
      currentTheme === "dark" ? "light" : "dark";

    applyTheme(newTheme);

    try {
      localStorage.setItem(THEME_KEY, newTheme);
    } catch (error) {
      console.error("Unable to save theme preference:", error);
    }

    showToast(
      newTheme === "dark"
        ? "Dark mode enabled 🌙"
        : "Light mode enabled ☀️"
    );
  });
}


// Follow system preference until the visitor chooses a theme.

const colorScheme = window.matchMedia(
  "(prefers-color-scheme: dark)"
);

colorScheme.addEventListener("change", event => {
  let savedTheme = null;

  try {
    savedTheme = localStorage.getItem(THEME_KEY);
  } catch (error) {
    console.error(error);
  }

  if (!savedTheme) {
    applyTheme(event.matches ? "dark" : "light");
  }
});


// ========================================
// FILTER BUTTONS
// ========================================

const filterButtons = document.querySelectorAll(".filter-btn");

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;

    updateFilterButtons();
    renderHabits();
  });
});


function updateFilterButtons() {
  filterButtons.forEach(button => {
    const isActive = button.dataset.filter === currentFilter;

    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}


// ========================================
// EMOJI SELECTION
// ========================================

const emojiButtons = document.querySelectorAll(".emoji-btn");

emojiButtons.forEach(button => {
  const emoji = button.dataset.emoji || button.textContent.trim();

  button.setAttribute("aria-label", `Select ${emoji} emoji`);

  button.setAttribute(
    "aria-pressed",
    String(emoji === selectedEmoji)
  );

  button.addEventListener("click", () => {
    selectedEmoji = emoji;

    emojiButtons.forEach(btn => {
      btn.classList.remove("selected");
      btn.setAttribute("aria-pressed", "false");
    });

    button.classList.add("selected");
    button.setAttribute("aria-pressed", "true");
  });
});


// ========================================
// DATE FUNCTIONS
// ========================================

function getLocalDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}


function getLastSevenDays() {
  const dates = [];
  const today = new Date();

  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    dates.push(date);
  }

  return dates;
}


function displayDate() {
  if (!todayDate) return;

  todayDate.textContent = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long"
  });
}


// ========================================
// LOAD HABITS
// ========================================

function loadHabits() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved !== null) {
      const parsed = JSON.parse(saved);

      if (!Array.isArray(parsed)) {
        throw new Error("Invalid habit data");
      }

      habits = parsed.map(habit => ({
        id: habit.id,
        name: habit.name,
        emoji: habit.emoji || getHabitEmoji(habit.name),
        completedDates: Array.isArray(habit.completedDates)
          ? habit.completedDates
          : Array.isArray(habit.history)
            ? habit.history
            : []
      }));

    } else {
      habits = [
        {
          id: 1,
          name: "Drink Water",
          emoji: "💧",
          completedDates: []
        },
        {
          id: 2,
          name: "Daily Reading",
          emoji: "📚",
          completedDates: []
        },
        {
          id: 3,
          name: "Exercise",
          emoji: "🏃",
          completedDates: []
        },
        {
          id: 4,
          name: "Meditation",
          emoji: "🧘",
          completedDates: []
        },
        {
          id: 5,
          name: "Learn Coding",
          emoji: "💻",
          completedDates: []
        }
      ];

      saveHabits();
    }

  } catch (error) {
    console.error("Unable to load habits:", error);
    habits = [];
  }
}


// ========================================
// SAVE HABITS
// ========================================

function saveHabits() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(habits)
    );

    return true;

  } catch (error) {
    console.error("Unable to save habits:", error);
    showToast("Unable to save your habits!");
    return false;
  }
}


// ========================================
// AUTOMATIC EMOJI
// ========================================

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


// ========================================
// RENDER HABITS
// ========================================

function renderHabits() {
  habitList.innerHTML = "";

  const today = getLocalDate();

  let filteredHabits = habits;

  if (currentFilter === "done") {
    filteredHabits = habits.filter(habit =>
      habit.completedDates.includes(today)
    );
  }

  if (currentFilter === "pending") {
    filteredHabits = habits.filter(habit =>
      !habit.completedDates.includes(today)
    );
  }

  if (filteredHabits.length === 0) {
    const message = document.createElement("p");
    message.className = "empty-message";

    if (habits.length === 0) {
      message.textContent = "🌱 No habits yet. Add your first habit!";
    } else if (currentFilter === "done") {
      message.textContent = "No habits completed today yet.";
    } else if (currentFilter === "pending") {
      message.textContent = "Great! All habits are completed today. 🎉";
    } else {
      message.textContent = "No habits found.";
    }

    habitList.appendChild(message);

    updateStats();
    renderWeeklyActivity();
    updateFilterButtons();

    return;
  }

  filteredHabits.forEach((habit, index) => {
    const streak = calculateStreak(habit);
    const completed = habit.completedDates.includes(today);

    const card = document.createElement("article");
    card.className = "habit-card";
    card.style.animationDelay = `${index * 0.08}s`;

    // Habit top

    const top = document.createElement("div");
    top.className = "habit-top";

    const emoji = document.createElement("span");
    emoji.className = "habit-emoji";
    emoji.textContent = habit.emoji || getHabitEmoji(habit.name);

    const name = document.createElement("h3");
    name.className = "habit-name";
    name.textContent = habit.name;

    top.append(emoji, name);

    // Streak

    const streakElement = document.createElement("div");
    streakElement.className = "habit-streak";
    streakElement.textContent =
      `🔥 ${streak} Day${streak === 1 ? "" : "s"} Streak`;

    streakElement.setAttribute(
      "aria-label",
      `${streak} day streak`
    );

    // Actions

    const actions = document.createElement("div");
    actions.className = "habit-actions";

    // Complete button

    const completeBtn = document.createElement("button");

    completeBtn.type = "button";

    completeBtn.className = completed
      ? "complete-btn completed"
      : "complete-btn";

    completeBtn.textContent = completed
      ? "✓ Completed"
      : "Complete";

    completeBtn.setAttribute(
      "aria-label",
      `${completed ? "Undo completion of" : "Complete"} ${habit.name}`
    );

    completeBtn.addEventListener("click", () => {
      toggleComplete(habit.id);
    });

    // Edit button

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "edit-btn";
    editBtn.textContent = "Edit";
    editBtn.setAttribute("aria-label", `Edit ${habit.name}`);

    editBtn.addEventListener("click", () => {
      openEditModal(habit.id);
    });

    // Delete button

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Delete";
    deleteBtn.setAttribute("aria-label", `Delete ${habit.name}`);

    deleteBtn.addEventListener("click", () => {
      deleteHabit(habit.id);
    });

    actions.append(completeBtn, editBtn, deleteBtn);

    card.append(top, streakElement, actions);

    habitList.appendChild(card);

    // Streak animation

    streakElement.animate(
      [
        { transform: "scale(0.9)" },
        { transform: "scale(1.08)" },
        { transform: "scale(1)" }
      ],
      {
        duration: 350,
        easing: "ease-out"
      }
    );
  });

  updateStats();
  renderWeeklyActivity();
  updateFilterButtons();
}


// ========================================
// ADD HABIT
// ========================================

habitForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const name = habitInput.value.trim();

  if (!name) {
    showToast("Please enter a habit name.");
    return;
  }

  const duplicate = habits.some(habit =>
    habit.name.toLowerCase() === name.toLowerCase()
  );

  if (duplicate) {
    showToast("This habit already exists!");
    return;
  }

  const newHabit = {
    id: Date.now(),
    name: name,
    emoji: selectedEmoji,
    completedDates: []
  };

  habits.push(newHabit);

  saveHabits();

  habitInput.value = "";

  renderHabits();

  showToast("Habit added successfully!");
});


// ========================================
// COMPLETE / UNDO HABIT
// ========================================

function toggleComplete(id) {
  const habit = habits.find(item => item.id === id);

  if (!habit) return;

  const today = getLocalDate();

  if (habit.completedDates.includes(today)) {
    habit.completedDates =
      habit.completedDates.filter(date => date !== today);

    showToast("Habit marked as incomplete.");

  } else {
    habit.completedDates.push(today);

    showToast("Great job! Habit completed! 🎉");
  }

  saveHabits();
  renderHabits();
}


// ========================================
// DELETE HABIT
// ========================================

function deleteHabit(id) {
  const confirmed = confirm(
    "Are you sure you want to delete this habit?"
  );

  if (!confirmed) return;

  habits = habits.filter(habit => habit.id !== id);

  saveHabits();
  renderHabits();

  showToast("Habit deleted successfully.");
}


// ========================================
// EDIT HABIT
// ========================================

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

  const duplicate = habits.some(habit =>
    habit.id !== editingHabitId &&
    habit.name.toLowerCase() === newName.toLowerCase()
  );

  if (duplicate) {
    showToast("This habit already exists!");
    return;
  }

  const habit = habits.find(
    item => item.id === editingHabitId
  );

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


editHabitInput.addEventListener("keydown", function(event) {
  if (event.key === "Enter") {
    saveEditBtn.click();
  }

  if (event.key === "Escape") {
    closeEditModal();
  }
});


// ========================================
// CALCULATE CURRENT STREAK
// ========================================

function calculateStreak(habit) {
  const completedDates = new Set(habit.completedDates);

  const date = new Date();
  const today = getLocalDate(date);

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


// ========================================
// UPDATE DASHBOARD STATS
// ========================================

function updateStats() {
  const today = getLocalDate();

  // Done Today

  const completedToday = habits.filter(habit =>
    habit.completedDates.includes(today)
  ).length;

  doneCount.textContent =
    `${completedToday}/${habits.length}`;

  // Best Current Streak

  const bestStreak = habits.reduce((maximum, habit) => {
    return Math.max(maximum, calculateStreak(habit));
  }, 0);

  bestStreakElement.textContent = `${bestStreak} Days`;

  // Last 7 Days Progress

  const lastSevenDays = getLastSevenDays();

  const totalPossible = habits.length * 7;

  let completedCount = 0;

  habits.forEach(habit => {
    lastSevenDays.forEach(date => {
      if (habit.completedDates.includes(getLocalDate(date))) {
        completedCount++;
      }
    });
  });

  const percentage = totalPossible > 0
    ? Math.round((completedCount / totalPossible) * 100)
    : 0;

  weeklyProgress.textContent = `${percentage}%`;

  progressBar.style.width = `${percentage}%`;

  progressLabel.textContent = "Last 7 days completion rate";
}


// ========================================
// RENDER WEEKLY BAR CHART
// ========================================

function renderWeeklyActivity() {
  weeklyDays.innerHTML = "";

  const dates = getLastSevenDays();

  const today = getLocalDate();

  dates.forEach(dateObject => {
    const dateString = getLocalDate(dateObject);

    const dayName = dateObject.toLocaleDateString("en-US", {
      weekday: "short"
    });

    const count = habits.filter(habit =>
      habit.completedDates.includes(dateString)
    ).length;

    const percentage = habits.length > 0
      ? Math.round((count / habits.length) * 100)
      : 0;

    const day = document.createElement("div");

    day.className = "day";

    if (dateString === today) {
      day.classList.add("today");
    }

    const name = document.createElement("span");
    name.className = "day-name";
    name.textContent = dayName;

    const barContainer = document.createElement("div");
    barContainer.className = "bar-container";

    const bar = document.createElement("div");
    bar.className = "day-bar";

    bar.style.height = "0%";

    barContainer.appendChild(bar);

    const percentLabel = document.createElement("span");
    percentLabel.className = "day-percentage";
    percentLabel.textContent = `${percentage}%`;

    day.append(name, barContainer, percentLabel);

    weeklyDays.appendChild(day);

    // Animate chart bars from zero

    requestAnimationFrame(() => {
      bar.style.height = `${percentage}%`;
    });
  });
}


// ========================================
// DAILY QUOTE API
// ========================================

async function loadDailyQuote() {
  if (!quoteElement || !quoteAuthor) return;

  const fallbackQuotes = [
    {
      quote: "Small steps every day lead to big changes.",
      author: "Habitly"
    },
    {
      quote: "Success is the sum of small efforts.",
      author: "Robert Collier"
    },
    {
      quote: "Great things are done by a series of small things.",
      author: "Vincent van Gogh"
    },
    {
      quote: "Believe you can and you're halfway there.",
      author: "Theodore Roosevelt"
    },
    {
      quote: "It always seems impossible until it's done.",
      author: "Nelson Mandela"
    }
  ];

  quoteElement.textContent = "Loading...";
  quoteAuthor.textContent = "";

  try {
    const response = await fetch(
      "https://dummyjson.com/quotes/random"
    );

    if (!response.ok) {
      throw new Error("Quote API request failed");
    }

    const data = await response.json();

    quoteElement.textContent = `"${data.quote}"`;
    quoteAuthor.textContent = `— ${data.author}`;

  } catch (error) {
    console.error("Quote API Error:", error);

    const randomQuote =
      fallbackQuotes[
        Math.floor(Math.random() * fallbackQuotes.length)
      ];

    quoteElement.textContent = `"${randomQuote.quote}"`;
    quoteAuthor.textContent = `— ${randomQuote.author}`;
  }
}


// ========================================
// TOAST MESSAGE
// ========================================

function showToast(message) {
  if (!toast) return;

  toast.textContent = message;

  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}


// ========================================
// INITIALIZE APP
// ========================================

initializeTheme();

loadHabits();

displayDate();

updateFilterButtons();

renderHabits();

loadDailyQuote();
