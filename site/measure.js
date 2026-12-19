import { examples } from './examples.js';

self.onmessage = async ({ data: file }) => {
  const { render } = await import(file);
  const inputs = Object.entries(examples);
  async function pass() {
    let bytes = 0;
    for (const [lang, content] of inputs) {
      const result = await render(lang, content);
      if (!result.includes('<span')) throw Error('Unstyled ' + lang);
      bytes += result.length;
    }
    return bytes;
  }
  await pass();
  const expected = await pass();
  const times = [];
  for (let run = 0; run < 7; run++) {
    const start = performance.now();
    for (let i = 0; i < 5; i++) {
      if ((await pass()) !== expected) throw Error('Unstable output from ' + file);
    }
    times.push((performance.now() - start) / 5);
  }
  postMessage(times.sort((a, b) => a - b)[3]);
};
