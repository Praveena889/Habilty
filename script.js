
// ========================================
// HABITLY - WEEK 2 COMPLETE JAVASCRIPT
// ========================================

// HTML Elements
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

const STORAGE_KEY = "habitlyHabits";

let habits = [];
let editingHabitId = null;
let selectedEmoji = "🌱";
let toastTimer;


// ========================================
// EMOJI SELECTION
// ========================================

const emojiButtons = document.querySelectorAll(".emoji-btn");

emojiButtons.forEach(button => {
  button.addEventListener("click", () => {

    selectedEmoji =
      button.dataset.emoji || button.textContent.trim();

    emojiButtons.forEach(btn => {
      btn.classList.remove("selected");
    });

    button.classList.add("selected");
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

function displayDate() {
  todayDate.textContent = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long"
  });
}


// ========================================
// LOAD HABITS FROM LOCAL STORAGE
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
// SAVE HABITS TO LOCAL STORAGE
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
// EMOJI AUTOMATIC SELECTION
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
// RENDER ALL HABITS
// ========================================

function renderHabits() {

  habitList.innerHTML = "";

  if (habits.length === 0) {

    habitList.innerHTML = `
      <p class="empty-message">
        🌱 No habits yet. Add your first habit!
      </p>
    `;

    updateStats();
    renderWeeklyActivity();

    return;
  }

  habits.forEach(habit => {

    const streak = calculateStreak(habit);

    const completed = habit.completedDates.includes(
      getLocalDate()
    );

    const card = document.createElement("article");
    card.className = "habit-card";

    // Habit Top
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

    // Buttons
    const actions = document.createElement("div");
    actions.className = "habit-actions";

    // Complete Button
    const completeBtn = document.createElement("button");

    completeBtn.className = completed
      ? "complete-btn completed"
      : "complete-btn";

    completeBtn.textContent = completed
      ? "✓ Completed"
      : "Complete";

    completeBtn.addEventListener("click", () => {
      toggleComplete(habit.id);
    });

    // Edit Button
    const editBtn = document.createElement("button");
    editBtn.className = "edit-btn";
    editBtn.textContent = "Edit";

    editBtn.addEventListener("click", () => {
      openEditModal(habit.id);
    });

    // Delete Button
    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Delete";

    deleteBtn.addEventListener("click", () => {
      deleteHabit(habit.id);
    });

    actions.append(completeBtn, editBtn, deleteBtn);

    card.append(top, streakElement, actions);

    habitList.appendChild(card);
  });

  updateStats();
  renderWeeklyActivity();
}


// ========================================
// ADD NEW HABIT
// ========================================

habitForm.addEventListener("submit", function(event) {

  event.preventDefault();

  const name = habitInput.value.trim();

  // Empty Validation
  if (!name) {
    showToast("Please enter a habit name.");
    return;
  }

  // Duplicate Validation
  const duplicate = habits.some(habit =>
    habit.name.toLowerCase() === name.toLowerCase()
  );

  if (duplicate) {
    showToast("This habit already exists!");
    return;
  }

  // Create Habit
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

});


// ========================================
// CALCULATE CURRENT STREAK
// ========================================

function calculateStreak(habit) {

  const completedDates = new Set(habit.completedDates);

  const today = getLocalDate();

  const date = new Date();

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
// CALCULATE BEST STREAK
// ========================================

function calculateBestStreak(habit) {

  const dates = [...new Set(habit.completedDates)].sort();

  let best = 0;
  let current = 0;
  let previousDate = null;

  dates.forEach(dateString => {

    const [year, month, day] = dateString.split("-").map(Number);

    const currentDate = new Date(year, month - 1, day);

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


// ========================================
// UPDATE DASHBOARD STATS
// ========================================

function updateStats() {

  const today = getLocalDate();

  const completedToday = habits.filter(habit =>
    habit.completedDates.includes(today)
  ).length;

  doneCount.textContent =
    `${completedToday}/${habits.length}`;

  // Best Streak
  const bestStreak = habits.reduce((maximum, habit) => {

    return Math.max(
      maximum,
      calculateBestStreak(habit)
    );

  }, 0);

  bestStreakElement.textContent = `${bestStreak} Days`;

  // Weekly Progress
  const weekDates = getCurrentWeekDates();

  const totalPossible = habits.length * 7;

  const completedThisWeek = habits.reduce((total, habit) => {

    return total + habit.completedDates.filter(date =>
      weekDates.includes(date)
    ).length;

  }, 0);

  const percentage = totalPossible
    ? Math.round((completedThisWeek / totalPossible) * 100)
    : 0;

  weeklyProgress.textContent = `${percentage}%`;

  progressBar.style.width = `${percentage}%`;

  progressLabel.textContent = "Weekly progress";

}


// ========================================
// RENDER WEEKLY ACTIVITY
// ========================================

function renderWeeklyActivity() {

  weeklyDays.innerHTML = "";

  const dates = getCurrentWeekDates();

  const names = [
    "Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"
  ];

  dates.forEach((date, index) => {

    const count = habits.filter(habit =>
      habit.completedDates.includes(date)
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

    if (date === getLocalDate()) {
      circle.classList.add("today");
    }

    circle.textContent = count;

    day.append(name, circle);

    weeklyDays.appendChild(day);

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

loadDailyQuote();