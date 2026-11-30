import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { registerHooks, stripTypeScriptTypes } from 'node:module';
import { createInstrumenter } from 'istanbul-lib-instrument';
import libCoverage from 'istanbul-lib-coverage';
import ts from 'typescript';

const root = new URL('../../', import.meta.url);
const files = ['src/clock.ts', 'src/input.ts', 'src/levels.ts', 'src/main.ts', 'src/render.ts', 'src/world.ts'];
const runtime = new Map();
const zero = {};
const out = process.env.LITTLE_LIGHTS_COVERAGE_DIR;
for (const file of files) {
  const url = new URL(file, root);
  const instrumenter = createInstrumenter({
    esModules: true, parserPlugins: ['typescript'], compact: false,
    coverageGlobalScope: 'globalThis', coverageGlobalScopeFunc: false,
  });
  const code = instrumenter.instrumentSync(fs.readFileSync(url, 'utf8'), file);
  zero[file] = instrumenter.lastFileCoverage();
  if (out) {
    let source;
    try { source = stripTypeScriptTypes(code); }
    catch (error) {
      if (error.code !== 'ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX') throw error;
      const result = ts.transpileModule(code, {
        fileName: file, reportDiagnostics: true,
        compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
      });
      if (result.diagnostics?.some(d => d.category === ts.DiagnosticCategory.Error)) throw new Error('Unable to emit ' + file);
      source = result.outputText;
    }
    runtime.set(url.href, source);
  }
}
if (out) {
  registerHooks({
    resolve(specifier, context, next) {
      if (specifier === './style.css' && context.parentURL === new URL('src/main.ts', root).href) {
        return { url: 'data:text/javascript,', shortCircuit: true };
      }
      if (context.parentURL?.startsWith('file:') && specifier.startsWith('.') && (!path.extname(specifier) || specifier.endsWith('.js'))) {
        const candidate = specifier.replace(/\.js$/, '') + '.ts';
        const exact = new URL(candidate, context.parentURL);
        if (runtime.has(exact.href)) return next(candidate, context);
      }
      return next(specifier, context);
    },
    load(url, context, next) {
      if (runtime.has(url)) return { format: 'module', source: runtime.get(url), shortCircuit: true };
      return next(url, context);
    },
  });
  process.on('exit', () => fs.writeFileSync(
    path.join(out, process.pid + '.json'), JSON.stringify(globalThis.__coverage__ ?? {}),
  ));
} else {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'little-lights-coverage-'));
  try {
    const tests = ['src/campaign.test.ts', 'src/clock.test.ts', 'src/input.test.ts', 'src/planter.test.ts', 'src/stacking.test.ts', 'src/world.test.ts', 'tests/coverage/render.test.mjs', 'tests/coverage/entry.test.mjs'];
    for (const test of tests) fs.accessSync(new URL(test, root), fs.constants.R_OK);
    const run = spawnSync(process.execPath, ['--import', fileURLToPath(import.meta.url), '--test', ...tests],
      { cwd: root, stdio: 'inherit', env: { ...process.env, LITTLE_LIGHTS_COVERAGE_DIR: dir } });
    if (run.error) throw run.error;
    if (run.status !== 0) throw new Error('Together, Little Lights tests failed.');
    const map = libCoverage.createCoverageMap(zero);
    const observed = new Set();
    for (const file of fs.readdirSync(dir)) {
      const raw = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
      for (const name of Object.keys(raw)) {
        if (!Object.hasOwn(zero, name)) throw new Error('Unexpected source: ' + name);
        observed.add(name);
      }
      map.merge(raw);
    }
    if (observed.size !== files.length) throw new Error('Missing authored runtime observations.');
    for (const kind of ['lines', 'branches']) {
      const { covered, total } = map.getCoverageSummary()[kind];
      console.log(`First-party app ${kind}: ${covered}/${total} (${(100 * covered / total).toFixed(2)}%)`);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
