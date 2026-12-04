// Default habits
const defaultHabits = [
    { id: 1, name: "Drink water", emoji: "💧", completedDates: [] },
    { id: 2, name: "Read a book", emoji: "📚", completedDates: [] },
    { id: 3, name: "Exercise", emoji: "🏃", completedDates: [] },
    { id: 4, name: "Learn coding", emoji: "💻", completedDates: [] },
    { id: 5, name: "Meditate", emoji: "🧘", completedDates: [] },
    { id: 6, name: "Sleep on time", emoji: "🌙", completedDates: [] }
];

// HTML elements
const habitGrid = document.getElementById("habitGrid");
const habitForm = document.getElementById("habitForm");
const habitInput = document.getElementById("habitInput");
const formMessage = document.getElementById("formMessage");
const weeklyChart = document.getElementById("weeklyChart");

// Selected values
let selectedEmoji = "🌱";
let selectedFilter = "all";

// Get date in YYYY-MM-DD format
function getDateString(daysAgo) {
    const date = new Date();

    date.setDate(date.getDate() - daysAgo);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Today's date
function getToday() {
    return getDateString(0);
}

// Load habits
function loadHabits() {
    try {
        const savedHabits = localStorage.getItem("habitlyHabits");

        if (savedHabits === null) {
            return defaultHabits;
        }

        const parsedHabits = JSON.parse(savedHabits);

        if (
            !Array.isArray(parsedHabits) ||
            !parsedHabits.every(habit =>
                habit &&
                typeof habit.id === "number" &&
                typeof habit.name === "string" &&
                typeof habit.emoji === "string" &&
                Array.isArray(habit.completedDates) &&
                habit.completedDates.every(date => typeof date === "string")
            )
        ) {
            return defaultHabits;
        }

        return parsedHabits;

    } catch (error) {
        console.log("Error loading habits:", error);
        return defaultHabits;
    }
}

// Habit array
let habits = loadHabits();

// Save habits
function saveHabits() {
    try {
        localStorage.setItem("habitlyHabits", JSON.stringify(habits));
    } catch (error) {
        console.log("Error saving habits:", error);
        showMessage("Unable to save data. Check browser storage.", "error");
    }
}

// Show messages
function showMessage(message, type) {
    formMessage.textContent = message;
    formMessage.className = "form-message " + type;
}

// Escape HTML
function escapeHTML(value) {
    return value.replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}

// =================================
// WEEK 3 - STREAK CALCULATION
// =================================

function calculateStreak(completedDates) {

    const completed = new Set(completedDates);

    let currentStreak = 0;
    let daysAgo = 0;

    // If today is not completed, start checking from yesterday
    if (!completed.has(getDateString(0))) {
        daysAgo = 1;
    }

    // Count consecutive completed days
    while (completed.has(getDateString(daysAgo))) {
        currentStreak++;
        daysAgo++;
    }

    return currentStreak;
}

// =================================
// CREATE HABIT CARD
// =================================

function createHabitCard(habit) {

    const isCompleted = habit.completedDates.includes(getToday());

    const streak = calculateStreak(habit.completedDates);

    return `
        <article class="habit-card">

            <div class="habit-emoji">
                ${escapeHTML(habit.emoji)}
            </div>

            <div class="habit-info">
                <h3>${escapeHTML(habit.name)}</h3>
                <p>Keep building your daily routine.</p>
            </div>

            <div class="habit-streak">
                🔥 ${streak} ${streak === 1 ? "day" : "days"} streak
            </div>

            <div class="habit-actions">

                <button
                    class="complete-btn ${isCompleted ? "completed" : ""}"
                    data-action="complete"
                    data-id="${habit.id}"
                >
                    ${isCompleted ? "✓ Completed" : "✓ Complete"}
                </button>

                <button
                    class="delete-btn"
                    data-action="delete"
                    data-id="${habit.id}"
                    aria-label="Delete ${escapeHTML(habit.name)}"
                    title="Delete habit"
                >
                    🗑
                </button>

            </div>

        </article>
    `;
}

// =================================
// FILTER HABITS
// =================================

function getFilteredHabits() {

    if (selectedFilter === "done") {
        return habits.filter(habit =>
            habit.completedDates.includes(getToday())
        );
    }

    if (selectedFilter === "pending") {
        return habits.filter(habit =>
            !habit.completedDates.includes(getToday())
        );
    }

    return habits;
}

// =================================
// RENDER HABITS
// =================================

function renderHabits() {

    const filteredHabits = getFilteredHabits();

    if (filteredHabits.length === 0) {

        let message = "Add your first habit and start building a better routine.";

        if (habits.length > 0) {
            message = "No habits found in this filter.";
        }

        habitGrid.innerHTML = `
            <div class="empty-state">
                <div class="empty-emoji">🌱</div>
                <h3>No habits to show!</h3>
                <p>${message}</p>
            </div>
        `;

    } else {

        habitGrid.innerHTML = filteredHabits
            .map(createHabitCard)
            .join("");
    }

    updateStats();
    updateWeeklySummary();
    renderWeeklyChart();
}

// =================================
// ADD HABIT
// =================================

function addHabit(event) {

    event.preventDefault();

    const name = habitInput.value.trim();

    if (name === "") {
        showMessage("Please enter a habit name!", "error");
        return;
    }

    const duplicate = habits.some(habit =>
        habit.name.toLowerCase() === name.toLowerCase()
    );

    if (duplicate) {
        showMessage("This habit already exists!", "error");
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
    renderHabits();

    habitInput.value = "";

    showMessage("Your new habit has been added successfully! 🎉", "success");
}

// =================================
// COMPLETE OR UNDO HABIT
// =================================

function toggleHabit(id) {

    const habit = habits.find(habit => habit.id === id);

    if (!habit) return;

    const today = getToday();

    if (habit.completedDates.includes(today)) {

        habit.completedDates = habit.completedDates.filter(
            date => date !== today
        );

    } else {

        habit.completedDates.push(today);
    }

    saveHabits();
    renderHabits();
}

// =================================
// DELETE HABIT
// =================================

function deleteHabit(id) {

    const habit = habits.find(habit => habit.id === id);

    if (!habit) return;

    const confirmDelete = confirm(
        `Are you sure you want to delete "${habit.name}"?`
    );

    if (confirmDelete) {

        habits = habits.filter(habit => habit.id !== id);

        saveHabits();
        renderHabits();
    }
}

// Handle habit buttons
habitGrid.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = Number(button.dataset.id);

    if (button.dataset.action === "complete") {
        toggleHabit(id);
    }

    if (button.dataset.action === "delete") {
        deleteHabit(id);
    }
});

// =================================
// UPDATE DAILY STATISTICS
// =================================

function updateStats() {

    const total = habits.length;

    const completed = habits.filter(habit =>
        habit.completedDates.includes(getToday())
    ).length;

    const remaining = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("doneCount").innerHTML =
        `${completed} <span>/ ${total}</span>`;

    document.getElementById("totalCount").textContent = total;

    document.getElementById("remainingCount").textContent = remaining;

    document.getElementById("habitCount").textContent =
        `${total} HABITS`;

    document.getElementById("progressFill").style.width =
        percentage + "%";

    document.getElementById("remainingFill").style.width =
        (100 - percentage) + "%";
}

// =================================
// WEEK 3 - LIVE SUMMARY
// =================================

function updateWeeklySummary() {

    // Find highest current streak
    const streaks = habits.map(habit =>
        calculateStreak(habit.completedDates)
    );

    const bestStreak = streaks.length === 0
        ? 0
        : Math.max(...streaks);

    document.getElementById("bestStreak").textContent =
        `${bestStreak} ${bestStreak === 1 ? "day" : "days"}`;

    // Calculate weekly completion percentage
    if (habits.length === 0) {
        document.getElementById("weeklyRate").textContent = "0%";
        return;
    }

    let completedCount = 0;

    for (let i = 0; i < 7; i++) {

        const date = getDateString(i);

        const completed = habits.filter(habit =>
            habit.completedDates.includes(date)
        ).length;

        completedCount += completed;
    }

    const totalPossible = habits.length * 7;

    const weeklyPercentage = Math.round(
        (completedCount / totalPossible) * 100
    );

    document.getElementById("weeklyRate").textContent =
        weeklyPercentage + "%";
}

// =================================
// WEEK 3 - WEEKLY CHART
// =================================

function renderWeeklyChart() {

    weeklyChart.innerHTML = "";

    for (let i = 6; i >= 0; i--) {

        const dateString = getDateString(i);

        const date = new Date(dateString + "T12:00:00");

        const dayName = date.toLocaleDateString("en-US", {
            weekday: "short"
        });

        let percentage = 0;

        if (habits.length > 0) {

            const completed = habits.filter(habit =>
                habit.completedDates.includes(dateString)
            ).length;

            percentage = Math.round(
                (completed / habits.length) * 100
            );
        }

        const isToday = i === 0;

        const chartDay = document.createElement("div");

        chartDay.className = isToday
            ? "chart-day today"
            : "chart-day";

        chartDay.innerHTML = `
            <span class="chart-percentage">${percentage}%</span>

            <div
                class="chart-bar-track"
                title="${dayName}: ${percentage}% completed"
            >
                <div
                    class="chart-bar-fill"
                    style="height: ${percentage}%"
                ></div>
            </div>

            <span class="chart-day-label">${dayName}</span>
        `;

        weeklyChart.appendChild(chartDay);
    }
}

// =================================
// WEEK 3 - FILTER BUTTONS
// =================================

document.querySelectorAll(".filter-btn").forEach(button => {

    button.addEventListener("click", function() {

        document.querySelectorAll(".filter-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        this.classList.add("active");

        selectedFilter = this.dataset.filter;

        renderHabits();
    });
});

// =================================
// EMOJI SELECTION
// =================================

document.querySelectorAll(".emoji-btn").forEach(button => {

    button.addEventListener("click", function() {

        document.querySelectorAll(".emoji-btn").forEach(btn => {
            btn.classList.remove("selected");
        });

        this.classList.add("selected");

        selectedEmoji = this.dataset.emoji;
    });
});

// Form submission
habitForm.addEventListener("submit", addHabit);

// =================================
// CURRENT DATE
// =================================

document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long"
    });

// =================================
// DAILY QUOTE
// =================================

const fallbackQuotes = [
    {
        quote: "Consistency beats perfection.",
        author: "Habitly"
    },
    {
        quote: "Small steps every day lead to big results.",
        author: "Habitly"
    },
    {
        quote: "Believe you can and you're halfway there.",
        author: "Theodore Roosevelt"
    },
    {
        quote: "Great things are done by a series of small things brought together.",
        author: "Vincent van Gogh"
    }
];

async function getDailyQuote() {

    const quoteText = document.getElementById("quoteText");
    const quoteAuthor = document.getElementById("quoteAuthor");

    quoteText.textContent = "Loading...";
    quoteAuthor.textContent = "Getting your daily motivation...";

    try {

        const response = await fetch(
            "https://dummyjson.com/quotes/random"
        );

        if (!response.ok) {
            throw new Error("Unable to fetch quote");
        }

        const data = await response.json();

        if (!data.quote || !data.author) {
            throw new Error("Invalid quote data");
        }

        quoteText.textContent = data.quote;
        quoteAuthor.textContent = "— " + data.author;

    } catch (error) {

        console.log("Quote API error:", error);

        const randomQuote = fallbackQuotes[
            Math.floor(Math.random() * fallbackQuotes.length)
        ];

        quoteText.textContent = randomQuote.quote;
        quoteAuthor.textContent = "— " + randomQuote.author;
    }
}

// =================================
// START APPLICATION
// =================================

renderHabits();
getDailyQuote();
