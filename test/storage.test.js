import test from "node:test";
import assert from "node:assert/strict";
import "fake-indexeddb/auto";
import {
  createTodo,
  deleteTodo,
  deleteTodos,
  loadTodos,
  saveTodos,
  updateTodo,
} from "../src/storage.js";

test("storage выполняет основные операции", async () => {
  assert.deepEqual(await loadTodos(), []);

  const firstId = await createTodo("Первая");
  const secondId = await createTodo("Вторая");

  assert.equal(typeof firstId, "number");
  assert.equal(typeof secondId, "number");

  let todos = await loadTodos();
  assert.deepEqual(
    todos.map((todo) => todo.title),
    ["Первая", "Вторая"],
  );
  assert.equal(todos[0].done, false);

  await updateTodo({ id: firstId, title: "Первая обновленная", done: true });
  todos = await loadTodos();
  assert.equal(todos[0].title, "Первая обновленная");
  assert.equal(todos[0].done, true);

  await saveTodos([
    { id: firstId, title: "Первая новая", done: false },
    { id: secondId, title: "Вторая новая", done: true },
  ]);
  todos = await loadTodos();
  assert.deepEqual(
    todos.map((todo) => todo.title),
    ["Первая новая", "Вторая новая"],
  );

  await deleteTodo(firstId);
  assert.deepEqual(
    (await loadTodos()).map((todo) => todo.id),
    [secondId],
  );

  await deleteTodos([secondId]);
  assert.deepEqual(await loadTodos(), []);

  await deleteTodos([]);
  await saveTodos([]);
});

test("storage отклоняет запись без ключа", async () => {
  await assert.rejects(() => updateTodo({ title: "Без ключа" }));
  assert.deepEqual(await loadTodos(), []);
});