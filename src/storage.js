const DATABASE_NAME = "todo-list";
const DATABASE_VERSION = 1;
const STORE_NAME = "todos";

let databasePromise;

function openDatabase() {
  if (!databasePromise) {
    databasePromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(STORE_NAME)) {
          database.createObjectStore(STORE_NAME, { keyPath: "id", autoIncrement: true });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  return databasePromise;
}

function runTransaction(mode, action) {
  return openDatabase().then(
    (database) =>
      new Promise((resolve, reject) => {
        const transaction = database.transaction(STORE_NAME, mode);
        const request = action(transaction.objectStore(STORE_NAME));
        transaction.oncomplete = () => resolve(request ? request.result : undefined);
        transaction.onerror = () => reject(transaction.error || request?.error);
        transaction.onabort = () => reject(transaction.error || request?.error);
      }),
  );
}

export function loadTodos() {
  return runTransaction("readonly", (store) => store.getAll());
}

export function createTodo(title) {
  return runTransaction("readwrite", (store) => store.add({ title, done: false }));
}

export function updateTodo(todo) {
  if (!todo.id) {
    return Promise.reject(new Error("Todo must have an id"));
  }
  return runTransaction("readwrite", (store) => store.put(todo));
}

export function deleteTodo(id) {
  return runTransaction("readwrite", (store) => store.delete(id));
}

export function saveTodos(todos) {
  return runTransaction("readwrite", (store) => {
    todos.forEach((todo) => store.put(todo));
    return null;
  });
}

export function deleteTodos(ids) {
  return runTransaction("readwrite", (store) => {
    ids.forEach((id) => store.delete(id));
    return null;
  });
}
