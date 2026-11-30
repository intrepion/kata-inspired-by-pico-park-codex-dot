# Authored app coverage
Run `npm ci --prefix tools/coverage --ignore-scripts --no-audit --no-fund` and
`npm run coverage` with Node 24. This report-only command runs the original
six test files plus entry and renderer tests. It counts executable lines and
branch alternatives across all six authored runtime TypeScript modules, with
zero maps before execution. It omits tests, declaration files, CSS/assets and
build/hosting tooling. The DOM/canvas doubles exercise app callbacks and
render calls; they do not verify browser layout, pixels, touch hardware,
and audio devices.
