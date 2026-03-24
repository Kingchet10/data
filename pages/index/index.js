const STORAGE_KEY = "light-todo-list";

function formatTodayLabel() {
  const now = new Date();
  const weekMap = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return (
    now.getFullYear() +
    "-" +
    String(now.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(now.getDate()).padStart(2, "0") +
    " " +
    weekMap[now.getDay()]
  );
}

function formatClock(timestamp) {
  const date = new Date(timestamp);
  return (
    String(date.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(date.getDate()).padStart(2, "0") +
    " " +
    String(date.getHours()).padStart(2, "0") +
    ":" +
    String(date.getMinutes()).padStart(2, "0")
  );
}

function createGreeting() {
  const hour = new Date().getHours();
  if (hour < 11) {
    return "Good morning, start one small win";
  }
  if (hour < 18) {
    return "Good afternoon, finish the key task";
  }
  return "Good evening, wrap up your progress";
}

function normalizeTodos(todos) {
  return todos.map((todo) => {
    const createdAt = Number(todo.createdAt) || Date.now();
    return {
      id: String(todo.id),
      title: String(todo.title || ""),
      completed: Boolean(todo.completed),
      createdAt,
      createdAtLabel: formatClock(createdAt)
    };
  });
}

function filterTodos(todos, filter) {
  if (filter === "active") {
    return todos.filter((todo) => !todo.completed);
  }
  if (filter === "done") {
    return todos.filter((todo) => todo.completed);
  }
  return todos;
}

Page({
  data: {
    draft: "",
    editDraft: "",
    editingId: "",
    filter: "all",
    todayLabel: "",
    greeting: "",
    todos: [],
    visibleTodos: [],
    totalCount: 0,
    remainingCount: 0,
    completedCount: 0
  },

  onLoad() {
    this.refreshPageMeta();
    this.loadTodos();
  },

  onShow() {
    this.refreshPageMeta();
    this.loadTodos();
  },

  onPullDownRefresh() {
    this.refreshPageMeta();
    this.loadTodos();
    wx.stopPullDownRefresh();
  },

  refreshPageMeta() {
    this.setData({
      todayLabel: formatTodayLabel(),
      greeting: createGreeting()
    });
  },

  loadTodos() {
    const rawTodos = wx.getStorageSync(STORAGE_KEY);
    const todos = Array.isArray(rawTodos) ? normalizeTodos(rawTodos) : [];
    this.syncTodos(todos, this.data.filter);
  },

  syncTodos(todos, filter) {
    const visibleTodos = filterTodos(todos, filter);
    const completedCount = todos.filter((todo) => todo.completed).length;

    this.setData({
      todos,
      visibleTodos,
      filter,
      totalCount: todos.length,
      remainingCount: todos.length - completedCount,
      completedCount
    });
  },

  persistTodos(todos, filter) {
    wx.setStorageSync(STORAGE_KEY, todos);
    this.syncTodos(normalizeTodos(todos), filter || this.data.filter);
  },

  onDraftInput(event) {
    this.setData({
      draft: event.detail.value
    });
  },

  addTodo() {
    const title = this.data.draft.trim();

    if (!title) {
      wx.showToast({
        title: "Enter something first",
        icon: "none"
      });
      return;
    }

    const nextTodos = [
      {
        id: Date.now(),
        title,
        completed: false,
        createdAt: Date.now()
      },
      ...this.data.todos.map((todo) => ({
        id: todo.id,
        title: todo.title,
        completed: todo.completed,
        createdAt: todo.createdAt
      }))
    ];

    this.setData({
      draft: ""
    });
    this.persistTodos(nextTodos, this.data.filter);
  },

  changeFilter(event) {
    const nextFilter = event.currentTarget.dataset.filter;
    this.syncTodos(this.data.todos, nextFilter);
  },

  toggleTodo(event) {
    const targetId = String(event.currentTarget.dataset.id);
    const nextTodos = this.data.todos.map((todo) => {
      if (todo.id === targetId) {
        return {
          id: todo.id,
          title: todo.title,
          completed: !todo.completed,
          createdAt: todo.createdAt
        };
      }

      return {
        id: todo.id,
        title: todo.title,
        completed: todo.completed,
        createdAt: todo.createdAt
      };
    });

    this.persistTodos(nextTodos, this.data.filter);
  },

  startEdit(event) {
    const targetId = String(event.currentTarget.dataset.id);
    const targetTodo = this.data.todos.find((todo) => todo.id === targetId);

    if (!targetTodo) {
      return;
    }

    this.setData({
      editingId: targetId,
      editDraft: targetTodo.title
    });
  },

  onEditInput(event) {
    this.setData({
      editDraft: event.detail.value
    });
  },

  cancelEdit() {
    this.setData({
      editingId: "",
      editDraft: ""
    });
  },

  submitEdit() {
    const title = this.data.editDraft.trim();

    if (!title) {
      wx.showToast({
        title: "Title cannot be empty",
        icon: "none"
      });
      return;
    }

    const nextTodos = this.data.todos.map((todo) => {
      if (todo.id === this.data.editingId) {
        return {
          id: todo.id,
          title,
          completed: todo.completed,
          createdAt: todo.createdAt
        };
      }

      return {
        id: todo.id,
        title: todo.title,
        completed: todo.completed,
        createdAt: todo.createdAt
      };
    });

    this.setData({
      editingId: "",
      editDraft: ""
    });
    this.persistTodos(nextTodos, this.data.filter);
  },

  deleteTodo(event) {
    const targetId = String(event.currentTarget.dataset.id);
    const nextTodos = this.data.todos.filter((todo) => todo.id !== targetId);
    this.persistTodos(nextTodos, this.data.filter);
  },

  clearCompleted() {
    const nextTodos = this.data.todos.filter((todo) => !todo.completed);
    this.persistTodos(nextTodos, this.data.filter === "done" ? "all" : this.data.filter);
  },

  noop() {}
});
