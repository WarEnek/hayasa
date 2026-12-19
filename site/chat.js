import { renderHtml } from '../dist/eight.js';

export function init() {
  const replay = document.querySelector('#replay');
  const answer = document.querySelector('#answer');
  const content = answer.textContent;
  let timer;
  function paint(n) {
    const html = renderHtml({ content: content.slice(0, n), language: 'typescript', theme: 'dark' });
    const template = document.createElement('template');
    template.innerHTML = html;
    answer.replaceChildren(...template.content.querySelector('code').childNodes);
  }
  function finish() {
    clearInterval(timer);
    timer = null;
    paint(content.length);
    replay.textContent = '▶ Replay answer';
  }
  finish();
  replay.onclick = () => {
    if (timer) return finish();
    let n = 0;
    paint(n);
    replay.textContent = '■ Finish';
    timer = setInterval(() => {
      n += 3;
      if (n >= content.length) return finish();
      paint(n);
    }, 85);
  };
}
