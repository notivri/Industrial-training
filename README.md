# Список дел

Одностраничное приложение для личных задач. Работает без сервера, данные сохраняются в IndexedDB браузера.

Демо: https://notivri.github.io/Industrial-training/

[![Проверка](https://github.com/notivri/Industrial-training/actions/workflows/ci.yml/badge.svg)](https://github.com/notivri/Industrial-training/actions/workflows/ci.yml)
[![Maintainability](https://qlty.sh/gh/notivri/projects/Industrial-training/maintainability.svg)](https://qlty.sh/gh/notivri/projects/Industrial-training)
[![Code Coverage](https://qlty.sh/gh/notivri/projects/Industrial-training/coverage.svg)](https://qlty.sh/gh/notivri/projects/Industrial-training)

![Главная страница](docs/screenshot-desktop.png)

## Возможности

- добавление задачи с проверкой пустого ввода;
- отметка задачи выполненной и снятие отметки;
- массовая отметка всех задач;
- редактирование названия по двойному щелчку;
- сохранение изменения по Enter и при потере фокуса;
- отмена редактирования по Escape;
- удаление отдельной задачи и очистка выполненных;
- фильтрация по статусу через адресную строку;
- счетчик активных задач с правильным склонением;
- сохранение данных между перезагрузками страницы;
- адаптивная верстка для телефона и компьютера.

## Стек

JavaScript, Vite, CSS, IndexedDB.

## Запуск

```
npm install
npm run dev
```

Приложение откроется по адресу, который выведет Vite.

## Тесты

```
npm test
```

Тесты проверяют функции модели: добавление, изменение, удаление, фильтрацию, подсчет активных задач и склонение слова «дело».

## Покрытие

```
npm run coverage
```

Отчет сохраняется в `coverage/lcov.info` и загружается в Qlty при выполнении CI.

Токен Qlty хранится в `.env` локально и в секрете `QLTY_COVERAGE_TOKEN` репозитория для CI. Шаблон переменной находится в `.env.example`.

## Сборка

```
npm run build
npm run preview
```

Готовая сборка находится в папке `dist`.

## Структура

```
src/main.js      интерфейс, события и синхронизация с хранилищем
src/model.js     чистые функции над списком задач
src/storage.js   работа с IndexedDB
src/style.css    стили и адаптивная верстка
test/model.test.js  модульные тесты
docs/demo.webm   запись работы приложения
```

## Как работает приложение

`main.js` принимает события формы и списка, вызывает функции из `model.js` и перерисовывает интерфейс. `storage.js` открывает базу `todo-list`, создает хранилище `todos` с ключом `id` и выполняет транзакции чтения и записи. При запуске список загружается из базы, при каждом изменении обновляется нужная запись.

Фильтр хранится в адресе страницы: `#/` показывает все задачи, `#/active` активные, `#/completed` выполненные.

## Демонстрация

[Видео работы приложения](docs/demo.webm)

![Мобильная версия](docs/screenshot-mobile.png)
