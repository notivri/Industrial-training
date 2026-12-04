export function addTodo(todos, todo) {
  return [...todos, todo];
}

export function toggleTodo(todos, id) {
  return todos.map((todo) => (todo.id === id ? { ...todo, done: !todo.done } : todo));
}

export function renameTodo(todos, id, title) {
  return todos.map((todo) => (todo.id === id ? { ...todo, title } : todo));
}

export function removeTodo(todos, id) {
  return todos.filter((todo) => todo.id !== id);
}

export function setAllDone(todos, done) {
  return todos.map((todo) => ({ ...todo, done }));
}

export function clearCompleted(todos) {
  return todos.filter((todo) => !todo.done);
}

export function visibleTodos(todos, filter) {
  if (filter === "active") {
    return todos.filter((todo) => !todo.done);
  }
  if (filter === "completed") {
    return todos.filter((todo) => todo.done);
  }
  return todos;
}

export function activeCount(todos) {
  return todos.filter((todo) => !todo.done).length;
}

export function pluralizeTasks(count) {
  const lastTwo = count % 100;
  const last = count % 10;
  if (last === 1 && lastTwo !== 11) {
    return "дело";
  }
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) {
    return "дела";
  }
  return "дел";
}
