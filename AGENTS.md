# Repository Guidelines

## Project Goal & Learning Handoff

Build a working online shop quickly for a React finals project using React, TypeScript, and Redux. Deploy it on Vercel. Keep the code easy to explain during an oral review. After completion, teach the student how each major file, component, type, Redux slice, action, selector, and data flow works. Explain specific code on request, including why it exists and how state changes affect the UI. Practice likely review questions using this project.

## Project Structure & Module Organization

Keep application code in `src/`, static assets in `public/`, and tests beside the code they cover or in `tests/`. Group UI, state, and styles by feature (for example, `src/features/cart/`). The `src/` directory contains the React app, Redux state, pages, and styles. The `public/products/` directory contains local demo product images. `.github/workflows/` contains CI checks. `dist/` is generated build output and is ignored by Git.

## Build, Test, and Development Commands

No package manager or build system is configured yet. Add scripts for development, production builds, linting, and tests. Prefer names such as `npm run dev`, `npm run build`, `npm run lint`, and `npm test`; document the actual commands and required runtime version in the README. These examples will work only after setup.

## Coding Style & Naming Conventions

Follow the formatter and linter configured in the repository once they are added. Until then, use two-space indentation for JavaScript, TypeScript, JSON, and CSS; keep components and types in `PascalCase`, variables and functions in `camelCase`, and folders in `kebab-case`. Use descriptive names such as `CartSummary.tsx` and avoid unrelated changes in the same patch.

## Testing Guidelines

There is no test framework or coverage target yet. Add focused tests with each new behavior and name them `*.test.ts` or `*.test.tsx` when using TypeScript. Cover shopping flows such as product selection, cart updates, and checkout calculations. Once a runner is configured, make `npm test` execute the full suite and document any separate browser test command.

## Commit & Pull Request Guidelines

Work on one branch per project stage. Commit and push to that branch normally as often as needed; do not open a pull request for each commit. Open a pull request into `main` only after the whole stage is complete and local lint, tests, and build pass. Wait for the required GitHub Actions `Verify` check, then merge the stage PR. Never push directly to `main` or bypass its required check. Confirm that Vercel's Git integration deploys the merged `main` commit before starting the next stage. Branch pushes before a PR is open do not trigger GitHub Actions, and `vercel.json` disables preview deployments for branches. Pushes to a branch with an open PR update its checks. Use short, imperative commit subjects such as `Add cart quantity controls`. The stage PR should explain the user-facing changes, list verification results, link relevant issues, and include screenshots for visible UI changes.

