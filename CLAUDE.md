# Wanderbook

Small 3D dioramas of real places, with sights and hidden secrets. TypeScript and three.js, no framework.

Read before you build:
- [CONTRIBUTING.md](CONTRIBUTING.md): how a place, a county and a country are made. Read all of it.
- [docs/taste.md](docs/taste.md): what the owner likes and has sent back.
- [docs/polish.md](docs/polish.md): the usual mistakes, traps in the code, and the tools for looking at your work.

For quality and density, `src/locations/norway/more-romsdal` (a county with towns) and `src/locations/norway/oslo` (a city) are good examples.

## Working here
- Look at what you made: `npm run look`. Passing tests say nothing about whether a boat sails through a house.
- `npm run test:place <place>` and `npm run types` while you work. `npm run check` (everything) once, before a commit.
- Stay in the folder of your place. Shared code (`src/engine`, `src/core`, `src/ui`) changes every place, so change it only when that is the task, and test more widely then.
- Check every fact against a source you have opened, and link it.
- Finales are chosen by the owner. Suggest ideas; do not replace one that is there.
- Every push to `main` is published at once. Work on a branch unless told otherwise.
- Never put personal details about the owner or their friends in code, texts or requests to other servers.
- The code is dense on purpose, with a comment only where it explains why. Match the file you are in.
