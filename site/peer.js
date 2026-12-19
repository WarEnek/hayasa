let peer, deadline, pending;
export function release() {
  clearTimeout(deadline);
  clearTimeout(pending);
  peer?.terminate();
  peer = null;
}

export function compare(result, job, themeChange) {
  clearTimeout(pending);
  if (!themeChange) result.textContent = job.content ? 'Loading Shiki…' : '';
  if (!job.content) return release();
  if (peer) peer.onmessage = null;
  function send() {
    const failed = () => {
      release();
      result.textContent = 'Shiki could not render this input. Try a shorter example.';
    };
    try {
      peer ??= new Worker('/compare/worker.js', { type: 'module' });
      peer.onerror = failed;
      peer.onmessage = ({ data }) => {
        if (job.seq !== data.seq) return;
        clearTimeout(deadline);
        if (data.error) return failed();
        const fragment = document.createDocumentFragment();
        data.rows.forEach((line, i) => {
          if (i) fragment.append('\n');
          for (const [text, color, style] of line) {
            const span = document.createElement('span');
            span.textContent = text;
            span.style.color = color;
            if (style > 0 && style & 1) span.style.fontStyle = 'italic';
            if (style > 0 && style & 2) span.style.fontWeight = 'bold';
            if (style > 0 && style & 4) span.style.textDecoration = 'underline';
            fragment.append(span);
          }
        });
        if (fragment.textContent !== job.content) return failed();
        result.replaceChildren(fragment);
      };
      peer.postMessage(job);
      if (themeChange) {
        themeChange.push(new Promise(resolve => peer.addEventListener('message', resolve, { once: true })));
      }
      clearTimeout(deadline);
      deadline = setTimeout(failed, 12000);
    } catch {
      failed();
    }
  }
  if (themeChange) send();
  else pending = setTimeout(send, 150);
}
