import { themes } from '../src/themes.js';
import { describe, expect, it } from 'vitest';
import { highlightSyntax, tokenizeCode, decodeRuns } from '../src/index.js';

describe('shell highlighting', () => {
  it.each(['bash', 'sh', 'shell', 'shellscript', 'zsh'])('recognizes commands and arguments in %s', language => {
    const content = 'cd /app && npm install --save-dev vitest\ncurl -s https://example.com/x | jq .name';
    for (const theme of ['light', 'dark'] as const) {
      const tokens = decodeRuns(tokenizeCode({ content, language, theme }), content)!;
      const colors = themes[theme];
      for (const [index, expected] of [
        [0, [['cd', colors.class], ['/app', colors.string], ['npm', colors.function], ['--save-dev', colors.key], ['vitest', colors.string]]],
        [1, [['curl', colors.function], ['-s', colors.key], ['https://example.com/x', colors.string], ['jq', colors.function]]],
      ] as const) {
        for (const [word, color] of expected) {
          expect(tokens[index].find(token => token.content === word)?.color, word).toBe(color);
        }
      }
    }
  });

  it.each(["<<'EOT'", '<<"EOT"', '<<\\EOT', '<<EOT', '<<-EOT'])('ends %s before the next command', redirect => {
    const end = redirect.includes('-') ? '\tEOT' : 'EOT';
    const code = ['cat ' + redirect, "it's", 'EOT more', end, 'npm test'].join('\r\n');
    const { tokens } = highlightSyntax(code, 'bash');
    expect(tokens[1][0].color).toBe(themes.light.string);
    expect(tokens[2][0].color).toBe(themes.light.string);
    expect(tokens[4][0]).toMatchObject({ content: 'npm', color: themes.light.function, offset: code.indexOf('npm') });
  });

  it('handles multiple heredocs, literal dollars and real expansions', () => {
    const rows = highlightSyntax("cat <<'ONE' <<TWO\n$var\nONE\n$var\nTWO\necho ok", 'bash').tokens;
    expect(rows[1][0].color).toBe(themes.light.string);
    expect(rows[3][0].color).toBe(themes.light.identifier);
    expect(rows[5][0].color).toBe(themes.light.class);
  });

  it.each(['echo "<<EOF"', '# <<EOF', 'cat <<<word', 'echo $((1 << 2))', '((n << 2))'])('does not start a heredoc for %s', line => {
    expect(highlightSyntax(line + '\nnpm test', 'bash').tokens[1][0].color).toBe(themes.light.function);
  });
});
