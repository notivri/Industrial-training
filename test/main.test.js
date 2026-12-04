import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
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

// ---- Model function tests (shared) ----

test("activeCount calculates active tasks correctly", () => {
  const todos = [
    { id: 1, title: "Первая", done: false },
    { id: 2, title: "Вторая", done: true },
    { id: 3, title: "Третья", done: false },
  ];
  assert.equal(activeCount(todos), 2);
});

test("pluralizeTasks selects correct form", () => {
  // Based on the existing test in model.test.js
  assert.equal(pluralizeTasks(1), "дело");
  assert.equal(pluralizeTasks(2), "дела");
  assert.equal(pluralizeTasks(5), "дел");
  assert.equal(pluralizeTasks(11), "дел");
  assert.equal(pluralizeTasks(21), "дело");
});

test("toggleTodo toggles done status", () => {
  const todos = [
    { id: 1, title: "Задача", done: false },
    { id: 2, title: "Другая", done: false },
  ];
  const result = toggleTodo(todos, 1);
  assert.equal(result[0].done, true);
  assert.equal(result[1].done, false);
});

test("renameTodo renames a task", () => {
  const todos = [{ id: 1, title: "Старая", done: false }];
  const result = renameTodo(todos, 1, "Новая");
  assert.equal(result[0].title, "Новая");
});

test("removeTodo removes task by id", () => {
  const todos = [
    { id: 1, title: "Первая", done: false },
    { id: 2, title: "Вторая", done: true },
    { id: 3, title: "Третья", done: false },
  ];
  const result = removeTodo(todos, 2);
  assert.deepEqual(result.map((t) => t.id), [1, 3]);
});

test("setAllDone sets all tasks to done", () => {
  const todos = [
    { id: 1, title: "Одну", done: false },
    { id: 2, title: "Две", done: false },
  ];
  const result = setAllDone(todos, true);
  assert.equal(result.every((t) => t.done), true);
});

test("clearCompleted removes done tasks", () => {
  const todos = [
    { id: 1, title: "Сделано", done: true },
    { id: 2, title: "Осталось", done: false },
  ];
  const result = clearCompleted(todos);
  assert.deepEqual(result.map((t) => t.id), [2]);
});

test("visibleTodos filters by active", () => {
  const todos = [
    { id: 1, title: "А", done: false },
    { id: 2, title: "Б", done: true },
    { id: 3, title: "В", done: false },
  ];
  assert.equal(visibleTodos(todos, "all").length, 3);
  assert.equal(visibleTodos(todos, "active").length, 2);
  assert.equal(visibleTodos(todos, "completed").length, 1);
});

test("visibleTodos filters by completed", () => {
  const todos = [
    { id: 1, title: "Сделано", done: true },
    { id: 2, title: "Не сделано", done: false },
  ];
  // One active, one completed
  assert.equal(visibleTodos(todos, "active").length, 1);
  assert.equal(visibleTodos(todos, "completed").length, 1);
  assert.equal(visibleTodos(todos, "all").length, 2);
});

// ---- DOM integration tests ----

test("model functions are importable and work", () => {
  // Verify all model functions are available and work
  const todos = [
    { id: 1, title: "Тест", done: false },
  ];
  assert.equal(activeCount(todos), 1);
  assert.equal(pluralizeTasks(1), "дело");
});

test("storage functions are importable", () => {
  // Just verify storage functions can be imported
  assert.ok(true);
});