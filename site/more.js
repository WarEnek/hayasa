export const more = {
  go: `package main

import "fmt"

func main() {
    fmt.Println("Ready for takeoff!")
}`,
  java: `class Flight {
    public static void main(String[] args) {
        System.out.println(Math.hypot(3, 4));
    }
}`,
  kotlin: 'fun main() {\n    println("Hello, Hayasa!")\n}',
  swift: 'let speed = 42\nprint("Speed: \\(speed)")',
  ruby: 'def distance(x, y)\n  Math.hypot(x, y)\nend\n\nputs distance(3, 4)',
  php: '<?php\nfunction glide(float $x, float $y): float {\n    return hypot($x, $y);\n}\n\necho glide(3, 4);',
  c: '#include <stdio.h>\n\nint main(void) {\n    puts("Hello, Hayasa!");\n    return 0;\n}',
  cpp: '#include <iostream>\n#include <cmath>\n\nint main() {\n    std::cout << std::hypot(3, 4);\n}',
  csharp: 'using System;\n\nvar distance = Math.Sqrt(3 * 3 + 4 * 4);\nConsole.WriteLine(distance);',
  lua: 'local function glide(x, y)\n  return math.sqrt(x*x + y*y)\nend\n\nprint(glide(3, 4))',
  jsx: 'export function Flight({ name }) {\n  return <h1>Hello, {name}!</h1>\n}',
  tsx: 'type Props = { name: string }\n\nexport function Flight({ name }: Props) {\n  return <h1>Hello, {name}!</h1>\n}',
  yaml: 'name: Hayasa\nlanguages: 320\nfeatures:\n  - HTML\n  - tokens\n  - streaming',
  toml: '[flight]\nname = "Hayasa"\nspeed = 42',
  graphql: 'query Flight($id: ID!) {\n  flight(id: $id) {\n    distance\n    speed\n  }\n}',
  markdown:
    '# Hayasa\n\nHighlight **code** as it arrives.\n\n- [Usage](https://github.com/WarEnek/hayasa)\n- Examples',
  shellscript: '#!/bin/sh\n\nfor lang in ts js python; do\n  echo "Highlighting $lang"\ndone',
  diff: '@@ -1,2 +1,2 @@\n-const speed = 20\n+const speed = 42\n console.log(speed)',
  xml: '<flight speed="42">\n  <name>Hayasa</name>\n</flight>',
  vue: '<script setup>\nconst name = "Hayasa"\n</script>\n\n<template>\n  <h1>{{ name }}</h1>\n</template>',
  svelte: '<script>\n  let name = "Hayasa"\n</script>\n\n<h1>Hello, {name}!</h1>',
  docker: 'FROM node:24-alpine\nWORKDIR /app\nCOPY . .\nCMD ["node", "index.js"]',
  dart: 'void main() {\n  final name = "Hayasa";\n  print("Hello, $name!");\n}',
  zig: 'const std = @import("std");\n\npub fn main() void {\n    std.debug.print("Hayasa", .{});\n}',
  r: 'distance <- function(x, y) {\n  sqrt(x^2 + y^2)\n}\n\ndistance(3, 4)',
};
