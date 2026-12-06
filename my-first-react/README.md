# GLOBO — My first React components

## Step 13 — Where does the state live?

When the counter moved into `Item`, the app had **five independent counters**, because React calls the `Item` function once for each of the five rows, and every call gets its own `useState`, so each row remembers its own count.

## Hooks lab, Step 13 — What does the cleanup prevent?

The cleanup function prevents an old, slower request from overwriting the screen with an answer the user no longer wants (a race), and it matters whenever the effect runs again before the previous answer has arrived, for example when the user clicks 3 and then 5 quickly.

---

# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
