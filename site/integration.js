export function integration(id, content, theme) {
  const literal = JSON.stringify(content).replaceAll('<', '\\u003c');
  return (
    "import { renderHtml } from '@warenek/hayasa/languages/" +
    id +
    "'\n\nconst html = renderHtml({\n  content: " +
    literal +
    ",\n  theme: '" +
    theme +
    "'\n})"
  );
}

export function paint(element, html, expected) {
  const template = document.createElement('template');
  template.innerHTML = html;
  if (template.content.textContent !== expected || template.content.querySelector(':not(pre,code,span)'))
    return false;
  const code = template.content.querySelector('code');
  if (!code) return false;
  element.replaceChildren(...Array.from(code.childNodes));
  return true;
}
