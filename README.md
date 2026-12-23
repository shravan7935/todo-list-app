# TaskFlow — Personal To-Do List

A clean, responsive personal to-do list web application built with semantic HTML5, CSS3, and Vanilla JavaScript, using browser Local Storage for persistence.

## Features

- **Add Tasks**: Create tasks via the **Add Task** button or by pressing `Enter`, with validation against empty or whitespace-only input.
- **Complete & Uncomplete**: Toggle task completion with a checkbox; completed tasks show muted text and strikethrough styling.
- **Inline Editing**: Edit any task title in place with **Save** (`Enter`) and **Cancel** (`Escape`) actions, preventing empty titles and duplicate entries.
- **Delete & Clear Completed**: Remove individual tasks or clear all completed tasks at once.
- **Live Summary Dashboard**: Automatically tracks **Total Tasks**, **Completed**, and **Pending** counts.
- **Task Filters**: Switch between **All**, **Pending**, and **Completed** views without mutating stored task data.
- **Persistent Storage**: Saves tasks and completion states automatically to `localStorage` under `taskflow_tasks_v1`.
- **Light & Dark Theme**: Optional theme toggle persisted to `localStorage`.
- **Responsive Layout**: Adapts cleanly across desktop, tablet, and mobile viewports.

## Technologies

- **HTML5** — Semantic structure
- **CSS3** — Minimal, responsive layout with CSS custom properties
- **Vanilla JavaScript** — DOM manipulation, state management, and event handling
- **Local Storage** — Client-side persistence

No external frameworks, libraries, or build tools are required.

## Project Structure

```text
todo-list-app/
├── index.html
├── style.css
├── script.js
├── assets/
│   └── icons/
│       └── favicon.svg
└── README.md
```

## Setup & Usage

1. Clone or download the project directory.
2. Open `index.html` directly in any modern web browser, or serve the folder with a local static server:
   ```bash
   python3 -m http.server 8080
   ```
3. Visit `http://localhost:8080` in your browser.
