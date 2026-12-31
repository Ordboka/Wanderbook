// npm run test:place norway/oslo/sagene [more places]   checks only those. The whole suite is for when you are done.
import { placeFiles, toPlace, vitest } from './run-tests.mjs'

const list = process.argv.slice(2).map(toPlace)
if (!list.length) { console.error('Which place? For example: npm run test:place norway/oslo/sagene'); process.exit(1) }
const files = placeFiles(list)
process.exit(vitest(files, { PLACE: list.join(' '), PLACE_FILES: files.length }) ? 0 : 1)
