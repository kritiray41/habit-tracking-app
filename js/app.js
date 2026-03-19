import { login, logout, observeAuth } from "./auth.js";
import { addHabit, listenToHabits, markHabitDone } from "./habits.js";

/* DOM */
const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");
const habitSection = document.getElementById("habit-section");
const habitInput = document.getElementById("habitInput");
const addHabitBtn = document.getElementById("addHabitBtn");
const habitList = document.getElementById("habitList");

/* DOM Safety Check */
if (!loginBtn || !logoutBtn || !habitSection || !habitInput || !addHabitBtn || !habitList) {
  throw new Error("Missing required DOM elements");
}

let unsubscribeHabits = null;
let currentUserId = null;

/* AUTH */
loginBtn.addEventListener("click", login);
logoutBtn.addEventListener("click", logout);

observeAuth(user => {
  if (user) {
    currentUserId = user.uid;
    loginBtn.hidden = true;
    logoutBtn.hidden = false;
    habitSection.hidden = false;
    startHabitListener();
  } else {
    currentUserId = null;
    loginBtn.hidden = false;
    logoutBtn.hidden = true;
    habitSection.hidden = true;
    habitList.innerHTML = "";

    if (unsubscribeHabits) {
      unsubscribeHabits();
      unsubscribeHabits = null;
    }
  }
});

/* HABITS */
addHabitBtn.addEventListener("click", async () => {
  const name = habitInput.value.trim();

  if (!name) return;

  if (!currentUserId) {
    alert("User not authenticated");
    return;
  }

  try {
    await addHabit(currentUserId, name);
    habitInput.value = "";
  } catch (e) {
    alert(e.message);
  }
});

function startHabitListener() {
  if (!currentUserId) return;

  if (unsubscribeHabits) {
    unsubscribeHabits();
    unsubscribeHabits = null;
  }

  unsubscribeHabits = listenToHabits(currentUserId, habits => {
    habitList.innerHTML = "";

    habits.forEach(habit => {
      const li = document.createElement("li");

      const nameEl = document.createElement("strong");
      nameEl.textContent = habit.name;

      const text = document.createTextNode(` | 🔥 ${habit.streak} | ${habit.badge} `);

      const btn = document.createElement("button");
      btn.textContent = "Done";

      btn.addEventListener("click", async () => {
        if (!currentUserId) return;

        try {
          const badge = await markHabitDone(currentUserId, habit.id);
          if (badge) alert(`New badge earned: ${badge}`);
        } catch (e) {
          alert(e.message);
        }
      });

      li.appendChild(nameEl);
      li.appendChild(text);
      li.appendChild(btn);

      habitList.appendChild(li);
    });
  });
}
