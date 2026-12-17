import { createBashScanner } from '../src/bash.js';
import { themes } from '../src/themes.js';
import { describe, expect, it } from 'vitest';
import { highlightSyntax, tokenizeCode, decodeRuns } from '../src/index.js';

describe('shell highlighting', () => {
  it('restores the positional parameter color after a nested default', () => {
    const source = 'out="${2:-${dir}/file}"';
    const { tokens } = highlightSyntax(source, 'bash');
    const closing = tokens[0].find((token) => token.offset === source.lastIndexOf('}'));
    expect(closing?.color).toBe(themes.light.key);
    expect(closing?.htmlStyle['--syntax-dark']).toBe(themes.dark.key);
  });

  it('keeps the heredoc string color on punctuation in a default value', () => {
    const { tokens } = highlightSyntax('cat <<END\n${host:-*.example.org}\nEND', 'bash');
    const dots = tokens[1].filter((token) => token.content === '.');
    expect(dots).toHaveLength(2);
    for (const dot of dots) {
      expect(dot.color).toBe(themes.light.string);
      expect(dot.htmlStyle['--syntax-dark']).toBe(themes.dark.string);
    }
  });

  it.each([
    ['p="${path#"$root/"}"', '/"'],
    ['cmd+=(${args[@]+"${args[@]}"})', ']}"'],
    ['p="${x%"/"}"', '"/"'],
    ['p="${x:-"d"}"', '"d"'],
    ['p="${s/"a"/"b"}"', '"b"'],
    ['p="${x:-"a}b"}"', '"a}b"'],
    ['p="${x:-"${inner:-"ok"}"}"', '"ok"'],
    ['p="${x:-"a\nb"}"', 'b"'],
  ])('scopes quotes to the Bash operand in %s', (input, literal) => {
    const source = input + '\necho "ok"\n# done';
    const { tokens } = highlightSyntax(source, 'bash');
    expect(tokens.map((row) => row.map((token) => token.content).join('')).join('\n')).toBe(source);
    for (const theme of ['light', 'dark'] as const) {
      const colors = themes[theme];
      const actual = tokens.flatMap((row) => [
        ...row.flatMap((token) =>
          Array.from({ length: token.content.length }, () =>
            theme === 'dark' ? token.htmlStyle['--syntax-dark'] : token.color,
          ),
        ),
        undefined,
      ]);
      const start = input.indexOf(literal);
      expect(actual.slice(start, start + literal.length)).toEqual(Array(literal.length).fill(colors.string));
      expect(actual.slice(input.length + 1)).toEqual([
        ...Array(4).fill(colors.key), colors.identifier, ...Array(4).fill(colors.string), undefined,
        ...Array(6).fill(colors.comment), undefined,
      ]);
    }
  });

  it.each([
    ['echo "$((count + 1))"', 'count', 'identifier'],
    ['echo "$((count * 2))"', '*', 'operator'],
    ['[[ $target == *-linux ]]', '-linux', 'identifier'],
    ['[[ $target == --platform=* ]]', '--platform=', 'identifier'],
    ['date +%s', '+%s', 'string'],
    ['run > .', '.', 'string'],
    ['exec 9>&-', '>&-', 'operator'],
    ['[[ $name =~ ^prefix(-[a-z0-9]+)*$ ]]', '+', 'operator'],
    ['n=$((disabled_count + 1))', 'disabled_count', 'identifier'],
    ['[[ $name =~ ^prefix(-[a-z0-9]+)*$ ]]', '-[a-z0-9]', 'identifier'],
    ['echo "${image##*@}"', '@', 'identifier'],
    ['(run) 9>"$dir/file"', '9', 'number'],
    ['[[ $mode == --apply ]]', '--apply', 'identifier'],
    ['case $url in git@host) run ;; esac', '@', 'pattern'],
    ['for i in {1..60}; do echo "$i"; done', '..', 'operator'],
  ] as const)('keeps correct presentation for %s at %s', (source, word, paint) => {
    const rows = highlightSyntax(source, 'bash').tokens;
    const offset = source.indexOf(word);
    const colors = rows.flatMap((row) =>
      row.flatMap((token) => Array.from({ length: token.content.length }, () => token.htmlStyle['--syntax-dark'])),
    );
    expect(colors.slice(offset, offset + word.length)).toEqual(
      Array.from({ length: word.length }, () => themes.dark[paint]),
    );
  });

  it.each([
    'echo "${value:-Î±.ðŸ˜€}"',
    'echo "${value:-a\r.b}"',
    'echo "${value:-a\u2028.b}"',
    'echo "${value:-a\u2029.b}"',
    'echo pre*\\ðŸ˜€tail',
    'echo "${outer:-${inner:-ðŸ˜€}}"',
    'echo "unterminated\\',
    'echo \uD800 x \uDC00',
  ])('preserves all source fragments and offsets for %s', (source) => {
    const scan = createBashScanner();
    const first = scan(source);
    expect(first.map((token) => token.value).join('')).toBe(source);
    scan('next --option');
    expect(first.map((token) => token.value).join('')).toBe(source);
    const { tokens } = highlightSyntax(source, 'bash');
    expect(
      tokens
        .flat()
        .map((token) => token.content)
        .join(''),
    ).toBe(source);
    for (const token of tokens.flat()) {
      expect(source.slice(token.offset, token.offset + token.content.length)).toBe(token.content);
      if (source.isWellFormed()) expect(token.content.isWellFormed()).toBe(true);
    }
  });

  it.each([
    ['id 2>&1', '2', 'operator'],
    ['id 2>&1', '1', 'operator'],
    ['count=42', '42', 'string'],
    ['echo "${items[0]}"', '0', 'string'],
    ['"${tool[@]}" run', '[', 'function'],
    ['result="$("${tool[@]}" run)"', ']', 'function'],
    ['echo "${tool[@]}"', '[', 'string'],
    ['[[ $hash =~ ^[a-f0-9]{64}$ ]]', '64', 'number'],
    ['[[ $name =~ ^[0-9]+(-[a-z]+)*$ ]]', '+', 'operator'],
    ['[[ $name =~ ^[0-9]+(-[a-z]+)*$ ]]', '*', 'operator'],
    ['[[ $name =~ ^[?*{2}]$ ]]', '?*{2}', 'identifier'],
    ['[[ $name =~ ^x\\{42}$ ]]', '42', 'identifier'],
    ['run --filter=path=\'x\'=true', '=true', 'key'],
    ['run feature.enabled=false', 'false', 'key'],
    ['run mode=trueish', 'trueish', 'string'],
    ['args=(-flag="path")', '-flag', 'function'],
    ['run --version 0.80.5', '0.80.5', 'key'],
    ['install tool==6.0.2', '6.0.2', 'number'],
    ['for ((i=0; i<5; i++)); do :; done', '++', 'operator'],
    ['((--count))', '--', 'operator'],
    ['[[ $flag == true ]]', 'true', 'key'],
    ['[[ $flag != false ]]', 'false', 'key'],
    ['echo "${items[index]}"', 'items', 'identifier'],
    ['echo "${items[index]}"', 'index', 'string'],
    ['output=${1:?missing}', '1', 'variable'],
    ['output="${2:-${dir}/file}"', '2', 'key'],
    ['echo "${pair#*=}"', '=', 'string'],
    ['[[ $v =~ ^(ab|cd){3}$ ]]', '|', 'operator'],
    ['[[ $v =~ ^([0-9]{1,3})$ ]]', '3', 'number'],
    ['[[ $v =~ ^([0-9]{1,3})$ ]]', ',', 'operator'],
    ['[[ $v =~ ^[+|?]$ ]]', '+|?', 'identifier'],
    ['for i in {-3..9..2}; do :; done', '-3', 'number'],
    ['echo "${value^^}"', '^^', 'string'],
    ['run && next', '&&', 'sign'],
    ['MODE=fast "$tool" --arg', '"', 'string'],
    ['items+=(--limit=8)', '--limit', 'function'],
    ['items+=(--limit=8)', '8', 'number'],
    ['$tool --quiet /tmp', '--quiet', 'identifier'],
    ['  $tool --quiet /tmp', '--quiet', 'key'],
    ['x="${@: -1}"', ' ', 'string'],
    ['x=$((n + 1))', ' ', 'identifier'],
    ['x="$((n * 20))"', ' ', 'string'],
  ] as const)('uses GitHub presentation for %s at %s', (code, word, paint) => {
    const offset = code.indexOf(word);
    const rows = highlightSyntax(code, 'bash').tokens;
    for (const theme of ['light', 'dark'] as const) {
      const actual = rows.flatMap((row) =>
        row.flatMap((token) =>
          Array(token.content.length).fill(theme === 'dark' ? token.htmlStyle['--syntax-dark'] : token.color),
        ),
      );
      expect(actual.slice(offset, offset + word.length)).toEqual(Array(word.length).fill(themes[theme][paint]));
    }
  });

  it.each(['bash', 'sh', 'shell', 'shellscript', 'zsh'])('recognizes commands and arguments in %s', (language) => {
    const content = 'cd /app && npm install --save-dev vitest\ncurl -s https://example.com/x | jq .name';
    for (const theme of ['light', 'dark'] as const) {
      const tokens = decodeRuns(tokenizeCode({ content, language, theme }), content)!;
      const colors = themes[theme];
      for (const [index, expected] of [
        [
          0,
          [
            ['cd', colors.class],
            ['/app', colors.string],
            ['npm', colors.function],
            ['--save-dev', colors.key],
            ['vitest', colors.string],
          ],
        ],
        [
          1,
          [
            ['curl', colors.function],
            ['-s', colors.key],
            ['https://example.com/x', colors.string],
            ['jq', colors.function],
          ],
        ],
      ] as const) {
        for (const [word, color] of expected) {
          expect(tokens[index].find((token) => token.content === word)?.color, word).toBe(color);
        }
      }
    }
  });

  it.each([
    "<<'EOT'",
    '<<"EOT"',
    '<<\\EOT',
    '<<EOT',
    '<<-EOT',
    '10<<EOT',
  ])('ends %s before the next command', (redirect) => {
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

  it.each([
    'echo "<<EOF"',
    '# <<EOF',
    'cat <<<word',
    'echo $((1 << 2))',
    '((n << 2))',
  ])('does not start a heredoc for %s', (line) => {
    expect(highlightSyntax(line + '\nnpm test', 'bash').tokens[1][0].color).toBe(themes.light.function);
  });

  it('preserves adjacent glob and escape tokens, offsets and surrounding text', () => {
    const source = 'echo pre*\\?mid*end';
    const { tokens } = highlightSyntax(source, 'bash');
    const { key, string } = themes.light;
    expect(tokens[0].slice(2).map((t) => [t.content, t.offset, t.color])).toEqual([
      ['pre', 5, string],
      ['*', 8, key],
      ['\\?', 9, key],
      ['mid', 11, string],
      ['*', 14, key],
      ['end', 15, string],
    ]);
  });

  it('separates an escaped slash from the replacement delimiter', () => {
    const code = 'echo "${input/a\\/b/result}"';
    const { tokens } = highlightSyntax(code, 'bash');
    const separator = tokens[0].find((token) => token.offset === code.lastIndexOf('/'));
    expect(separator).toMatchObject({ content: '/', color: themes.light.operator });
  });

  it.each([
    ['args+=(--one\n--key=value "$(id -u)" tail)', '--one', 'string'],
    ['args+=(--one\n--key=value "$(id -u)" tail)', '--key=value', 'string'],
    ['args+=(--one\n--key=value "$(id -u)" tail)', 'id', 'function'],
    ['args+=(--one\n--key=value "$(id -u)" tail)', 'tail', 'string'],
    ['dir="$(cd "$(dirname "$0")" && pwd)" bash -c true', 'dirname', 'function'],
    ['dir="$(cd "$(dirname "$0")" && pwd)" bash -c true', 'bash', 'function'],
    ['echo `id -u` done', '-u', 'key'],
    ['local first second="$(mktemp -d)" third', 'third', 'identifier'],
    ['echo "${outer:-${inner:-value}}"', 'outer', 'identifier'],
    ['echo "${outer:-${inner:-value}}"', 'inner', 'identifier'],
    ['echo "${!name}" "${foo^^}" "${args[@]}"', '@', 'operator'],
    ['echo "${!name}" "${foo^^}" "${args[@]}"', '^^', 'operator'],
    ['echo "${!name}" "${foo^^}" "${args[@]}"', 'name', 'identifier'],
    ['[[ ( -L "$file" || -S "$file" ) && "$x" != foo ]]', '-L', 'operator'],
    ['[[ ( -L "$file" || -S "$file" ) && "$x" != foo ]]', '!=', 'operator'],
    ['case $x in a?*) for f in a b; do cp -R "$f" out; done ;; esac', 'cp', 'function'],
    ['case $x in a?*) for f in a b; do cp -R "$f" out; done ;; esac', '?*', 'operator'],
    ['read -r value <<< "$line"', '<<<', 'operator'],
    ['while (( SECONDS < deadline )); do sleep 1; done', 'SECONDS', 'identifier'],
    ['echo [\nnpm run', 'npm', 'function'],
    ['cat -', '-', 'string'],
    ['printf -n', '-n', 'key'],
    ['printf 0.', '0.', 'string'],
    ['printf .5', '.5', 'string'],
    ['printf 1a', '1a', 'string'],
    ['printf \u0661', '\u0661', 'string'],
    ['\t  declare value=7', '7', 'number'],
    ['for f in a b; do echo "$f"; done', 'in', 'keyword'],
    ['select f in a b; do echo "$f"; done', 'f', 'identifier'],
    ['sleep 0.025', '0.025', 'key'],
    ['diff <(printf a) >(cat)', '<(', 'string'],
    ['diff <(printf a) >(cat)', '>(', 'string'],
    ['diff <(printf a) >(cat)', 'printf', 'class'],
    ['run <(echo "$(id -u)") --end', '--end', 'key'],
    ['value="${input//[[:space:]]/}"', '[[:space:]]', 'string'],
    ['value="${input//a\\/b/c}"', '\\/', 'key'],
    ['echo "${@: -2:1}"', '@', 'operator'],
    ['echo "${var##*/}"', '*/', 'operator'],
    ['[[ $target == *-linux ]]', '*', 'operator'],
    ['[[ $target == *-linux ]]', '-linux', 'identifier'],
    ['[[ $target =~ ^(foo|bar)\\.txt$ ]] && echo ok', '\\.', 'key'],
    ['[[ $target =~ ^(foo|bar)\\.txt$ ]] && echo ok', 'echo', 'class'],
    ['for ((n=0; n<3; n++)); do :; done', '++', 'operator'],
    ['((--count))', '--', 'operator'],
    ['echo "${items[index]}"', 'index', 'identifier'],
    ['echo *.txt', '*', 'key'],
    ['echo \\*', '\\*', 'key'],
    ["IFS=$'\\n\\t' read -r x", '\\n', 'key'],
    ["echo '$HOME\\n'", '\\n', 'string'],
    ["echo $'x\\'y $HOME' end", '$HOME', 'string'],
    ['echo "${value:$(offset):2}"', 'offset', 'function'],
    ['echo "${value: -2:1}"', '-', 'operator'],
    ['echo "${value:-default}"', ':-', 'operator'],
    ['echo "${value:1:$count}"', '$count', 'identifier'],
    ['exec 3>&-', '3', 'number'],
    ['exec 3>&-', '>&-', 'operator'],
    ['run 12< input', '12', 'number'],
    ['run 2>&1', '>&', 'operator'],
    ['run 2>&1', '1', 'number'],
    ['first && second || last', '&&', 'operator'],
    ['first && second || last', '||', 'operator'],
    ['echo "${@:1:$#-2}"', '$#', 'key'],
    ['echo "${@:1:$#-2}"', '-', 'operator'],
    ['echo "${@:1:$#-2}"', '2', 'number'],
    ['echo "${arr[4]}"', '4', 'number'],
    ['case $x in (abc) echo ok ;; esac', 'echo', 'class'],
    ['> out.txt echo ok', 'echo', 'class'],
    ['$RUN --flag /tmp', '--flag', 'key'],
    ['echo "a\\"$name" next', '$name', 'identifier'],
  ] as const)('preserves the syntax role in %s at %s', (code, word, role) => {
    const { tokens } = highlightSyntax(code, 'bash');
    expect(tokens.map((row) => row.map((token) => token.content).join('')).join('\n')).toBe(code);
    const offset = code.indexOf(word);
    const roles = code
      .split('\n')
      .map(createBashScanner())
      .flatMap((row) => [...row.flatMap((part) => Array.from({ length: part.value.length }, () => part.type)), 'break'])
      .slice(0, -1);
    expect(roles.slice(offset, offset + word.length), word).toEqual(Array(word.length).fill(role));
  });
});
