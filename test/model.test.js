import test from "node:test";
import assert from "node:assert/strict";
import {
  activeCount,
  addTodo,
  clearCompleted,
  pluralizeTasks,
  removeTodo,
  renameTodo,
  setAllDone,
  toggleTodo,
  visibleTodos,
} from "../src/model.js";

const todos = [
  { id: 1, title: "Первая", done: false },
  { id: 2, title: "Вторая", done: true },
  { id: 3, title: "Третья", done: false },
];

test("addTodo добавляет задачу", () => {
  const result = addTodo([], { id: 1, title: "Новая", done: false });
  assert.deepEqual(result, [{ id: 1, title: "Новая", done: false }]);
});

test("toggleTodo меняет статус", () => {
  const result = toggleTodo(todos, 1);
  assert.equal(result[0].done, true);
  assert.equal(result[1].done, true);
});

test("renameTodo меняет название", () => {
  const result = renameTodo(todos, 1, "Обновленная");
  assert.equal(result[0].title, "Обновленная");
});

test("removeTodo удаляет задачу", () => {
  const result = removeTodo(todos, 2);
  assert.deepEqual(
    result.map((todo) => todo.id),
    [1, 3],
  );
});

test("setAllDone отмечает все задачи", () => {
  const result = setAllDone(todos, true);
  assert.equal(
    result.every((todo) => todo.done),
    true,
  );
});

test("clearCompleted удаляет выполненные", () => {
  const result = clearCompleted(todos);
  assert.deepEqual(
    result.map((todo) => todo.id),
    [1, 3],
  );
});

test("visibleTodos фильтрует список", () => {
  assert.equal(visibleTodos(todos, "all").length, 3);
  assert.equal(visibleTodos(todos, "active").length, 2);
  assert.equal(visibleTodos(todos, "completed").length, 1);
});

test("activeCount считает активные задачи", () => {
  assert.equal(activeCount(todos), 2);
});

test("pluralizeTasks выбирает форму", () => {
  assert.equal(pluralizeTasks(1), "дело");
  assert.equal(pluralizeTasks(2), "дела");
  assert.equal(pluralizeTasks(5), "дел");
  assert.equal(pluralizeTasks(11), "дел");
  assert.equal(pluralizeTasks(21), "дело");
});
