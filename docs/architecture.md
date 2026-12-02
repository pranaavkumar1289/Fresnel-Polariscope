# Architecture

## Files
- index.html: interface and accessible controls
- style.css: responsive HUD and visual theme
- game.js: state, input, puzzle rules, canvas rendering
- .github/workflows/pages.yml: deployment workflow

## State
The game keeps the active level, selected node, filter angles, target angles, elapsed time, remaining time, clarity, spotlight phase, and win/loss flags in one state object.