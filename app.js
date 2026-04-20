const STORAGE_KEY = "momentum-board-tasks";

const state = {
  tasks: loadTasks(),
  filter: "all",
};

const form = document.querySelector("#task-form");
const taskList = document.querySelector("#task-list");
const emptyState = document.querySelector("#empty-state");
const template = document.querySelector("#task-template");
const totalCount = document.querySelector("#total-count");
const activeCount = document.querySelector("#active-count");
const doneCount = document.querySelector("#done-count");
const focusTask = document.querySelector("#focus-task");
const filterButtons = Array.from(document.querySelectorAll(".filter-button"));

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(form);
  const task = {
    id: crypto.randomUUID(),
    title: formData.get("title").trim(),
    description: formData.get("description").trim(),
    status: formData.get("status"),
    priority: formData.get("priority"),
    createdAt: Date.now(),
  };

  if (!task.title) {
    return;
  }

  state.tasks.unshift(task);
  persistTasks();
  form.reset();
  form.querySelector("#priority").value = "medium";
  form.querySelector("#status").value = "todo";
  render();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    state.filter = button.dataset.filter;
    render();
  });
});

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : seedTasks();
  } catch (error) {
    console.warn("Unable to load tasks from localStorage.", error);
    return seedTasks();
  }
}

function seedTasks() {
  return [
    {
      id: crypto.randomUUID(),
      title: "Sketch homepage ideas",
      description: "Pull together the first visual direction for the app.",
      status: "doing",
      priority: "high",
      createdAt: Date.now() - 1000,
    },
    {
      id: crypto.randomUUID(),
      title: "Write GitHub README",
      description: "Explain how to run the project and what it includes.",
      status: "todo",
      priority: "medium",
      createdAt: Date.now() - 500,
    },
  ];
}

function persistTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
}

function nextStatus(status) {
  if (status === "todo") {
    return "doing";
  }

  if (status === "doing") {
    return "done";
  }

  return "todo";
}

function getVisibleTasks() {
  const tasks = [...state.tasks].sort((left, right) => right.createdAt - left.createdAt);

  if (state.filter === "all") {
    return tasks;
  }

  return tasks.filter((task) => task.status === state.filter);
}

function render() {
  const visibleTasks = getVisibleTasks();
  const activeTasks = state.tasks.filter((task) => task.status === "doing").length;
  const completedTasks = state.tasks.filter((task) => task.status === "done").length;
  const focus = state.tasks.find((task) => task.status !== "done");

  totalCount.textContent = String(state.tasks.length);
  activeCount.textContent = String(activeTasks);
  doneCount.textContent = String(completedTasks);
  focusTask.textContent = focus ? focus.title : "Everything is complete. Nice work.";

  filterButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.filter === state.filter);
  });

  taskList.innerHTML = "";

  visibleTasks.forEach((task) => {
    const node = template.content.firstElementChild.cloneNode(true);
    const statusPill = node.querySelector(".status-pill");
    const priorityPill = node.querySelector(".priority-pill");
    const title = node.querySelector(".task-title");
    const description = node.querySelector(".task-description");
    const cycleButton = node.querySelector(".cycle-button");
    const deleteButton = node.querySelector(".delete-button");

    statusPill.textContent = formatLabel(task.status);
    statusPill.classList.add(`status-${task.status}`);

    priorityPill.textContent = `${formatLabel(task.priority)} priority`;
    priorityPill.classList.add(`priority-${task.priority}`);

    title.textContent = task.title;
    description.textContent = task.description || "No extra notes yet.";

    cycleButton.textContent =
      task.status === "done" ? "Send back to to do" : `Move to ${formatLabel(nextStatus(task.status))}`;

    cycleButton.addEventListener("click", () => {
      task.status = nextStatus(task.status);
      persistTasks();
      render();
    });

    deleteButton.addEventListener("click", () => {
      state.tasks = state.tasks.filter((item) => item.id !== task.id);
      persistTasks();
      render();
    });

    taskList.append(node);
  });

  emptyState.classList.toggle("is-visible", visibleTasks.length === 0);
}

function formatLabel(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

render();
