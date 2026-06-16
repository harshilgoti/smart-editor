# Smart Editor

A simple text editor with WhatsApp-style AI autocomplete. As you type, it suggests the next few words as grey ghost text. Press **Tab** to accept.

## Stack

- **Frontend** — React 19, Vite, TipTap
- **Backend** — Node.js, Express, OpenAI (`gpt-4o-mini`)

## Setup

### 1. Get your OpenAI API key

Create an account at [platform.openai.com](https://platform.openai.com) and generate an API key.

### 2. Configure the server

```bash
cd server
cp .env.example .env
# Open .env and paste your key:
# OPENAI_API_KEY=sk-...
```

### 3. Install dependencies

From the project root:

```bash
npm install          # installs concurrently
npm run install:all  # installs server + client deps
```

### 4. Run

```bash
npm run dev
```

This starts both servers at once:

| Service  | URL                    |
|----------|------------------------|
| Editor   | http://localhost:5173  |
| API      | http://localhost:3001  |

## How it works

| Action       | Result                        |
|--------------|-------------------------------|
| Type text    | AI suggests next words (grey) |
| `Tab`        | Accept the suggestion          |
| `Esc`        | Dismiss the suggestion         |
| Keep typing  | Suggestion auto-clears         |

The client debounces your keystrokes by 450 ms before calling the API, so it won't fire on every keystroke.

## Project layout

```
smart-editor/
├── client/               # React + Vite frontend
│   └── src/
│       ├── App.jsx                    # main component
│       ├── AutocompleteExtension.js   # TipTap plugin (ghost text + Tab handler)
│       └── index.css
├── server/               # Express backend
│   ├── server.js
│   └── routes/
│       └── autocomplete.js            # OpenAI call
└── package.json          # root: run both with `npm run dev`
```
