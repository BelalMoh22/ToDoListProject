// ELEMENTS
const addBtn = document.querySelector("#add-btn");
const toDoInput = document.querySelector("#wrapper input");
const tasksContainer = document.querySelector("#tasks");
const error = document.querySelector("#error");
const count = document.querySelector(".count-value");

// STATE
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
/*
Retrieves tasks from localStorage.
JSON.parse() converts stored text back into an array.
If no tasks exist, it initializes an empty array [].
This tasks array is the main data source for the app.
*/

// UTILITIES
const saveTasks = () => {
  localStorage.setItem("tasks", JSON.stringify(tasks));
};
/*
Purpose:
Saves the tasks array to localStorage.

How it works:
JSON.stringify() converts the array into text.
Data persists even after refreshing the page.
*/

const displayCount = () => {
  const pendingTasks = tasks.filter((task) => !task.completed).length;
  count.textContent = pendingTasks;
};
/*
Displays the number of unfinished tasks.

Explanation:
Filters tasks where completed === false.
.length counts them.
Updates the UI text.
*/

// RENDER
const renderTasks = () => {
  tasksContainer.innerHTML = "";
  tasks.forEach((task) => {
    tasksContainer.insertAdjacentHTML(
      // Adds HTML dynamically without overwriting existing elements.
      "beforeend",
      `
      <div class="task" data-id="${task.id}">
        <input type="checkbox" class="task-check" ${task.completed ? "checked" : ""}/>
        <span class="task-name ${task.completed ? "completed" : ""}">
          ${task.name}
        </span>
        <button class="task-edit">
          <i class="fa-regular fa-pen-to-square"></i>
        </button>
        <button class="task-delete">
          <i class="fa-regular fa-trash-can"></i>
        </button>
      </div>
      `,
      /*
      <div class="task" data-id="${task.id}">:
        Each task gets a unique data-id.
        Used to identify tasks for delete/edit.
      */
    );
  });
  displayCount();
};

// ADD TASK
const addTask = () => {
  const taskName = toDoInput.value.trim();

  if (!taskName) {
    error.style.display = "block";
    return;
  }

  error.style.display = "none";

  tasks.push({
    id: Date.now(),
    name: taskName,
    completed: false,
  });

  saveTasks();
  renderTasks();
  toDoInput.value = "";
};

// EVENTS
addBtn.addEventListener("click", addTask);

// CLICK EVENTS (DELETE & EDIT)
tasksContainer.addEventListener("click", (e) => {
  const taskEl = e.target.closest(".task");
  /*
  e.target = the element you clicked (icon, button, span, etc.)
  
  closest() : What it does:
    closest() finds the nearest parent (or the element itself) that matches a given CSS selector.
  
  How it works:
    Starts from the element you call it on
    Checks that element
    If it doesn’t match, it moves up the DOM tree (parent → grandparent → …)
    Stops at the first match or returns null if none is found

    Use closest() to figure out which task was clicked
      ➡️ This is called event delegation
  */
  if (!taskEl) return;

  // Ignore direct clicks on the checkbox; the "change" handler below
  // is responsible for toggling completion state.
  if (e.target.classList.contains("task-check")) return; // Prevents checkbox clicks from triggering edit/delete logic.

  const taskId = Number(taskEl.dataset.id);
  /*
  <div class="task" data-id="1705500000000"></div> === taskEl.dataset.id
  */

  // DELETE
  if (e.target.closest(".task-delete")) {
    tasks = tasks.filter((task) => task.id !== taskId);
  }

  // EDIT
  if (e.target.closest(".task-edit")) {
    const task = tasks.find((task) => task.id === taskId);
    toDoInput.value = task.name;
    tasks = tasks.filter((task) => task.id !== taskId);
    /*
    Removes the original task from the array
    Prevents duplicate tasks
    The edited version will be added later when the user clicks Add
    */
  }
  /*
    Loads task text into input.
    Deletes the old task.
    User edits and re-adds it.
   */

  saveTasks();
  renderTasks();
});

// CHECK / UNCHECK
tasksContainer.addEventListener("change", (e) => {
  if (!e.target.classList.contains("task-check")) return;

  const taskEl = e.target.closest(".task");
  // closest() is the modern, safe replacement for manually walking up parents using parentElement.
  const taskId = Number(taskEl.dataset.id);

  const task = tasks.find((task) => task.id === taskId);
  task.completed = e.target.checked;

  saveTasks();
  renderTasks();
});

// INITIAL LOAD
renderTasks();