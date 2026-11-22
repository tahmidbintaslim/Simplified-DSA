/**
 * Runs a learner's JavaScript against an exercise's tests in a Web Worker,
 * so a loop that never ends cannot freeze the page: the worker is stopped
 * after TIMEOUT_MS. Results are compared as JSON, so tests hold plain data.
 */
const TIMEOUT_MS = 2000;

// Shared with tests/exercises.test.js: what "the answer matches" means.
export const same = (got, expect) => JSON.stringify(got) === JSON.stringify(expect);

const WORKER = `
self.onmessage = (event) => {
  const { code, fn, tests } = event.data;
  let f;
  try {
    f = new Function(code + '\\n;return typeof ' + fn + ' === "function" ? ' + fn + ' : null;')();
  } catch (error) {
    return self.postMessage({ error: String(error) });
  }
  if (!f) return self.postMessage({ missing: true });
  self.postMessage({
    results: tests.map((test) => {
      try {
        const got = f(...structuredClone(test.args));
        return { ok: JSON.stringify(got) === JSON.stringify(test.expect), got: got === undefined ? 'undefined' : JSON.stringify(got) };
      } catch (error) {
        return { ok: false, error: String(error) };
      }
    }),
  });
};`;

/** Resolves to { results } | { error } | { missing } | { timeout }. */
export function runTests(code, fn, tests) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(new Blob([WORKER], { type: 'text/javascript' }));
    const worker = new Worker(url);
    const finish = (value) => {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve(value);
    };
    const timer = setTimeout(() => finish({ timeout: true }), TIMEOUT_MS);
    worker.onmessage = (event) => finish(event.data);
    worker.onerror = (event) => finish({ error: event.message });
    worker.postMessage({ code, fn, tests });
  });
}
