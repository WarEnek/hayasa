## Alternating Hayasa and Prism on the same 135 inputs

No render cache. Both engines process identical batches back to back in one process, switching order on every pass. The final row sums the per-file medians across processes. Times are in milliseconds.

| Run | Hayasa dev.14 | Prism | Hayasa wins |
| --- | ---: | ---: | ---: |
| 1 | 29.92 | 32.68 | 71 |
| 2 | 43.88 | 47.16 | 74 |
| 3 | 36.91 | 42.43 | 76 |
| Combined | 36.90 | 38.48 | 74 |

## Isolated, both warmed on the same 135 inputs

| Run | Hayasa dev.14 (ms) | Prism (ms) | Hayasa wins |
| --- | ---: | ---: | ---: |
| 1 | 34.41 | 31.63 | 50 |
| 2 | 31.83 | 30.18 | 55 |
| 3 | 32.92 | 30.79 | 55 |
| Combined | 32.86 | 30.30 | 50 |

## Alternating on 96 additional files

| Run | Hayasa dev.14 (ms) | Prism (ms) | Hayasa wins |
| --- | ---: | ---: | ---: |
| 1 | 30.85 | 28.96 | 44 |
| 2 | 29.95 | 27.92 | 42 |
| 3 | 42.15 | 36.55 | 30 |
| Combined | 31.13 | 29.25 | 44 |

## Isolated processes by library

Totals sum the per-language medians in milliseconds over each matched set. The last two columns exclude differences within 5% of the other renderer. This band is descriptive, not a confidence interval.

| Comparison | Inputs | Hayasa dev.14 | Other | Hayasa wins | >5% faster | >5% slower |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Hayasa dev.13 | 235 | 65.38 | 80.87 | 231 | 226 | 2 |
| Prism | 135 | 34.85 | 32.47 | 51 | 43 | 78 |
| Highlight.js | 106 | 24.81 | 138.93 | 93 | 91 | 9 |
| Shiki JS | 235 | 65.38 | 378.94 | 223 | 222 | 12 |
| Shiki WASM | 235 | 65.38 | 650.65 | 229 | 229 | 4 |

## All engines on the same 100 inputs

| Comparison | Inputs | Hayasa dev.14 | Other | Hayasa wins | >5% faster | >5% slower |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Hayasa dev.13 | 100 | 23.51 | 28.50 | 99 | 95 | 1 |
| Prism | 100 | 23.51 | 23.53 | 39 | 35 | 56 |
| Highlight.js | 100 | 23.51 | 136.77 | 87 | 85 | 9 |
| Shiki JS | 100 | 23.51 | 182.33 | 95 | 94 | 5 |
| Shiki WASM | 100 | 23.51 | 302.44 | 96 | 96 | 2 |

Hayasa had the lowest median on 144 of 235 inputs among available engines, including 37 of 100 with every engine available. The previous version is a control.

## Run-to-run variation

Each cell gives Hayasa dev.14 / other in milliseconds. Each run sums the nine-batch median for each language in that run. The main tables take the median across runs for each language before summing.

| Comparison | Inputs | Run 1 | Run 2 | Run 3 |
| --- | ---: | ---: | ---: | ---: |
| Hayasa dev.13 | 235 | 62.52 / 65.60 | 70.94 / 84.93 | 64.28 / 85.33 |
| Prism | 135 | 33.19 / 31.00 | 37.59 / 35.29 | 34.32 / 32.50 |
| Highlight.js | 106 | 23.39 / 98.48 | 27.02 / 141.05 | 24.57 / 145.26 |
| Shiki JS | 235 | 62.52 / 268.67 | 70.94 / 452.31 | 64.28 / 394.20 |
| Shiki WASM | 235 | 62.52 / 623.27 | 70.94 / 720.29 | 64.28 / 643.88 |
| Prism | 100 | 22.20 / 22.34 | 25.61 / 25.32 | 23.30 / 23.45 |

## Persistent slowdowns

These inputs took over 5% longer with Hayasa dev.14 in each of the three runs. This is a stricter filter than comparing the overall medians.

| Comparison | Count | Languages |
| --- | ---: | --- |
| Hayasa dev.13 | 0 |  |
| Prism | 65 | abap, apache, apl, applescript, asciidoc, bsl, clojure, cmake, common-lisp, coq, css, cue, cypher, d, dax, diff, docker, elixir, fortran-fixed-form, fortran-free-form, fsharp, gdscript, gherkin, go, haml, haxe, http, ini, julia, kotlin, latex, liquid, lua, make, mermaid, nginx, nix, objective-c, ocaml, odin, perl, plsql, powershell, prolog, r, racket, razor, scala, shellsession, smalltalk, solidity, sparql, sql, stata, tcl, tex, twig, vala, verilog, vhdl, wikitext, wolfram, xml, xsl, yaml |
| Highlight.js | 7 | asciidoc, fortran-free-form, markdown, shellscript, shellsession, stata, vhdl |
| Shiki JS | 9 | bibtex, docker, hurl, jinja, mermaid, sas, shellsession, tex, wikitext |
| Shiki WASM | 3 | jinja, sas, shellsession |

## Largest differences in favor of Prism

| Input | Hayasa dev.14 (µs) | Prism (µs) | Difference (µs) |
| --- | ---: | ---: | ---: |
| odin | 1515.361 | 996.645 | 518.716 |
| wikitext | 525.485 | 175.382 | 350.103 |
| abap | 625.748 | 325.486 | 300.262 |
| liquid | 1186.742 | 891.542 | 295.200 |
| bsl | 434.416 | 161.792 | 272.624 |
| ini | 368.954 | 120.074 | 248.880 |
| log | 1299.771 | 1070.253 | 229.518 |
| ocaml | 268.129 | 62.03 | 206.099 |
| nginx | 307.402 | 124.639 | 182.763 |
| gdscript | 707.744 | 527.732 | 180.012 |

## Per-language HTML rendering in microseconds

| Language | Bytes | Hayasa dev.14 | Hayasa dev.13 | Prism | Highlight.js | Shiki JS | Shiki WASM | Fastest |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| [abap](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/ABAP/cl_csv_parser.abap) | 8239 | 625.748 | 886.335 | 325.486 | — | 10540.724 | 13017.848 | Prism |
| [actionscript-3](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/ActionScript/TextFieldUtil.as) | 4222 | 217.699 | 286.213 | 272.644 | 385.657 | 759.761 | 1323.132 | Hayasa dev.14 |
| [ada](https://github.com/pygments/pygments/blob/156d85fdd18d34427fe893527e71da91dcfb0eb5/tests/examplefiles/ada/test.adb) | 5145 | 347.203 | 447.944 | 454.742 | 888.391 | 2211.054 | 3712.556 | Hayasa dev.14 |
| [angular-html](https://github.com/angular/components/blob/97340d67a23d4e069926b8e88cbbb22734997e53/src/components-examples/aria/toolbar/toolbar-select-and-combobox/toolbar-select-and-combobox-example.html) | 3403 | 577.631 | 684.674 | — | — | 5083.893 | 5415.361 | Hayasa dev.14 |
| [angular-ts](https://github.com/angular/components/blob/97340d67a23d4e069926b8e88cbbb22734997e53/src/components-examples/cdk-experimental/popover-edit/cdk-popover-edit-cdk-table-flex/cdk-popover-edit-cdk-table-flex-example.ts) | 3456 | 524.449 | 812.986 | — | — | 8628.000 | 16718.137 | Hayasa dev.14 |
| [apache](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/ApacheConf/filenames/.htaccess) | 1244 | 166.309 | 201.015 | 68.382 | 295.321 | 344.643 | 509.716 | Prism |
| [apex](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Apex/EmailUtils.cls) | 4145 | 248.059 | 299.132 | 321.070 | — | 3201.745 | 3217.625 | Hayasa dev.14 |
| [apl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/APL/DeepakChopra.apl) | 623 | 58.632 | 70.145 | 30.433 | — | 283.111 | 819.943 | Prism |
| [applescript](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/AppleScript/Crazy%20Message%20Text.applescript) | 3691 | 280.687 | 323.147 | 169.950 | 416.884 | 2439.365 | 5906.339 | Prism |
| [ara](https://github.com/ara-lang/parser/blob/d33c78c1b11aa85e098259896870d82caa9ec738/examples/project/Sequence.ara) | 2896 | 265.558 | 311.138 | — | — | 858.216 | 1266.212 | Hayasa dev.14 |
| [asciidoc](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/AsciiDoc/encoding.asciidoc) | 423 | 36.036 | 41.617 | 32.182 | 16.782 | 600.473 | 537.179 | Highlight.js |
| [asm](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Assembly/lib.inc) | 3113 | 409.125 | 475.653 | — | — | 10234.010 | 10235.016 | Hayasa dev.14 |
| [astro](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Astro/index.astro) | 1784 | 302.359 | 441.979 | — | — | 1543.830 | 2875.236 | Hayasa dev.14 |
| [awk](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Awk/test.awk) | 4528 | 197.298 | 231.249 | 201.066 | 509.372 | 808.979 | 1348.800 | Hayasa dev.14 |
| [ballerina](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Ballerina/var.bal) | 905 | 67.068 | 91.855 | — | — | 812.969 | 962.894 | Hayasa dev.14 |
| [bat](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Batchfile/filenames/gradlew.bat) | 2803 | 214.485 | 281.975 | 254.875 | 331.412 | 1483.968 | 1630.840 | Hayasa dev.14 |
| [beancount](https://github.com/beancount/beancount/blob/a8dfa67d85d93412a5873844789f7b619f9132e1/examples/vesting/vesting.beancount) | 3839 | 319.644 | 364.660 | — | — | 751.520 | 882.482 | Hayasa dev.14 |
| [berry](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Berry/berry_schema_validator.be) | 7933 | 765.623 | 857.028 | — | — | 2773.616 | 2778.287 | Hayasa dev.14 |
| [bibtex](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/BibTeX/citations.bib) | 869 | 92.087 | 114.302 | — | — | 68.736 | 120.196 | Shiki JS |
| [bicep](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Bicep/201-1vm-2nics-2subnets-1vnet.bicep) | 3543 | 183.750 | 223.152 | 236.519 | — | 605.786 | 1002.608 | Hayasa dev.14 |
| [bird2](https://github.com/CZ-NIC/bird/blob/6fe4519730c1d8613e2ee4d605e036c1eeb34ba7/bird.conf) | 1040 | 168.247 | 206.404 | — | — | 1525.735 | 1458.954 | Hayasa dev.14 |
| [blade](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Blade/hello.blade) | 334 | 127.277 | 170.609 | — | — | 448.027 | 553.334 | Hayasa dev.14 |
| [bsl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/1C%20Enterprise/Catalog.%D0%A2%D0%BE%D0%B2%D0%B0%D1%80%D1%8B.Command.%D0%9F%D0%B5%D1%87%D0%B0%D1%82%D1%8C%D0%9F%D1%80%D0%B0%D0%B9%D1%81%D0%9B%D0%B8%D1%81%D1%82%D0%B0.CommandModule.bsl) | 4623 | 434.416 | 583.045 | 161.792 | 473.221 | 26620.657 | 6280.021 | Prism |
| [c](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/C/rdiscount.c) | 3277 | 287.716 | 362.951 | 270.276 | 820.363 | 1992.786 | 4860.381 | Prism |
| [c3](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/C3/example.c3) | 4484 | 354.954 | 458.495 | — | — | 1353.246 | 2802.453 | Hayasa dev.14 |
| [cadence](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Cadence/setup_account.cdc) | 1145 | 55.114 | 70.454 | — | — | 354.822 | 691.214 | Hayasa dev.14 |
| [cairo](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Cairo/pizza_factory.cairo) | 3002 | 208.484 | 248.228 | — | — | 303.201 | 544.388 | Hayasa dev.14 |
| [clarity](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Clarity/cost-voting.clar) | 11521 | 956.116 | 1368.053 | — | — | 2128.891 | 3186.379 | Hayasa dev.14 |
| [clojure](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Clojure/validate-and-format.bb) | 1282 | 189.546 | 174.529 | 100.370 | 517.816 | 572.917 | 890.547 | Prism |
| [cmake](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/CMake/sample5.cmake) | 4624 | 357.591 | 411.720 | 233.030 | 350.177 | 1658.214 | 1676.164 | Prism |
| [cobol](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/COBOL/simple.cpy) | 231 | 26.722 | 29.189 | 27.328 | — | 1522.164 | 1262.836 | Hayasa dev.14 |
| [codeowners](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/CODEOWNERS/filenames/CODEOWNERS) | 962 | 26.475 | 38.788 | — | — | 63.405 | 76.704 | Hayasa dev.14 |
| [codeql](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/CodeQL/qll-sample2.qll) | 3946 | 396.910 | 451.468 | — | — | 1282.619 | 3985.379 | Hayasa dev.14 |
| [coffee](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/CoffeeScript/xipd.coffee) | 2901 | 416.941 | 489.962 | 605.892 | 749.599 | 2556.957 | 4549.630 | Hayasa dev.14 |
| [common-lisp](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Common%20Lisp/macros-advanced.cl) | 3266 | 409.097 | 586.208 | 284.458 | 1040.581 | 4353.287 | 7173.619 | Prism |
| [coq](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Rocq%20Prover/JsNumber.v) | 3217 | 285.944 | 356.286 | 117.223 | 294.712 | 972.128 | 1237.265 | Prism |
| [cpp](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/C%2B%2B/utils.h) | 3412 | 128.153 | 158.029 | 191.365 | 555.400 | 2638.352 | 5173.598 | Hayasa dev.14 |
| [crystal](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Crystal/const_spec.cr) | 2546 | 208.080 | 243.776 | 284.452 | 339.907 | 988.473 | 2193.015 | Hayasa dev.14 |
| [csharp](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/C%23/_CodeSugarIO.DriveInfo.cs.pp) | 3070 | 232.531 | 279.079 | 381.859 | 600.016 | 11131.142 | 3192.598 | Hayasa dev.14 |
| [css](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/CSS/bootstrap.min.css) | 15630 | 1206.676 | 1274.182 | 1056.930 | 4495.385 | 9415.570 | 34605.300 | Prism |
| [csv](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/CSV/cars.csv) | 68 | 1.996 | 2.090 | 9.046 | — | 27.124 | 17.663 | Hayasa dev.14 |
| [cue](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/CUE/kube.cue) | 2156 | 283.655 | 307.308 | 174.185 | — | 879.123 | 2235.946 | Prism |
| [cypher](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Cypher/db_export_res.cypher) | 2131 | 283.449 | 313.565 | 230.557 | — | 892.411 | 2544.931 | Prism |
| [d](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/D/arrayops.d) | 4599 | 622.291 | 778.286 | 496.515 | 611.053 | 2679.464 | 12077.410 | Prism |
| [dart](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Dart/equals.freezed.dart) | 3584 | 313.615 | 356.109 | 300.707 | 710.327 | 1086.826 | 1847.670 | Prism |
| [dax](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/DAX/query-define-measures.dax) | 3194 | 176.051 | 224.152 | 148.659 | — | 1031.205 | 740.627 | Prism |
| [desktop](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/desktop/example.desktop) | 433 | 56.290 | 70.566 | — | 75.586 | 206.729 | 154.491 | Hayasa dev.14 |
| [diff](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Diff/dude-thing-okay--001.patch) | 121 | 10.221 | 11.352 | 3.584 | 11.303 | 12.187 | 16.086 | Prism |
| [docker](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Dockerfile/filenames/Dockerfile) | 1503 | 138.318 | 166.288 | 54.770 | 407.589 | 77.094 | 165.187 | Prism |
| [dotenv](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Dotenv/filenames/.env.testing) | 2243 | 49.980 | 83.277 | — | — | 199.669 | 257.656 | Hayasa dev.14 |
| [dream-maker](https://github.com/Baystation12/Baystation12/blob/0c2ac8c2823646981e0749d3eecd02a8a1337cd2/code/game/objects/items/weapons/circuitboards/machinery/household.dm) | 3501 | 307.272 | 365.304 | — | — | 1136.922 | 2405.621 | Hayasa dev.14 |
| [edge](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Edge/pricing.edge) | 5788 | 996.626 | 1286.411 | — | — | 2243.430 | 4336.098 | Hayasa dev.14 |
| [elixir](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Elixir/function.ex) | 1163 | 132.526 | 160.155 | 105.580 | 225.876 | 414.949 | 1078.148 | Prism |
| [elm](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Elm/Basic.elm) | 4031 | 469.989 | 545.807 | 412.790 | 469.550 | 1151.602 | 2817.618 | Prism |
| [emacs-lisp](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Emacs%20Lisp/filenames/_emacs) | 2416 | 285.014 | 331.488 | — | — | 2324.661 | 4445.721 | Hayasa dev.14 |
| [erb](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/HTML%2BERB/index.html.erb) | 1009 | 128.582 | 195.636 | 268.253 | 699.223 | 791.545 | 1338.559 | Hayasa dev.14 |
| [erlang](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Erlang/record_utils.erl) | 3679 | 331.896 | 367.211 | 408.259 | 1045.199 | 1427.194 | 3840.591 | Hayasa dev.14 |
| [fennel](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Fennel/repl.fnl) | 11056 | 1088.478 | 1291.839 | — | — | 4546.546 | 6108.104 | Hayasa dev.14 |
| [fish](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/fish/funced.fish) | 2868 | 162.392 | 183.162 | — | — | 957.896 | 1327.540 | Hayasa dev.14 |
| [fluent](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Fluent/call_expressions.ftl) | 2012 | 263.613 | 319.444 | — | — | 422.260 | 380.642 | Hayasa dev.14 |
| [fortran-fixed-form](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Fortran/sample1.f) | 340 | 36.851 | 38.306 | 25.048 | 42.848 | 508.073 | 930.915 | Prism |
| [fortran-free-form](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Fortran/m_finite_differences.fpp) | 2938 | 283.222 | 341.274 | 183.250 | 237.796 | 2229.727 | 7088.177 | Prism |
| [fsharp](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/F%23/JsonSerializer.fs) | 3521 | 303.356 | 330.213 | 272.899 | 512.276 | 2752.162 | 2608.163 | Prism |
| [gdresource](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Godot%20Resource/default.tres) | 3436 | 265.280 | 263.440 | — | — | 1064.400 | 1055.458 | Hayasa dev.14 |
| [gdscript](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/GDScript/grid.gd) | 4256 | 707.744 | 841.060 | 527.732 | — | 2660.742 | 5553.423 | Prism |
| [gdshader](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/GDShader/stylized_grass.gdshader) | 3453 | 321.152 | 375.692 | — | — | 938.414 | 1494.690 | Hayasa dev.14 |
| [genie](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Genie/web.gs) | 2238 | 204.477 | 243.919 | — | — | 621.243 | 670.994 | Hayasa dev.14 |
| [gherkin](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Gherkin/resources.story) | 645 | 50.131 | 58.856 | 43.890 | 96.454 | 169.259 | 250.080 | Prism |
| [git-commit](https://github.com/shikijs/textmate-grammars-themes/commit/8f1828ebccc57930cf0adde9b35ae929584fe191) | 45 | 2.419 | 2.956 | — | — | 5.355 | 5.056 | Hayasa dev.14 |
| [git-rebase](https://github.com/shikijs/textmate-grammars-themes/commit/8f1828ebccc57930cf0adde9b35ae929584fe191) | 58 | 3.405 | 3.830 | — | — | 6.106 | 5.602 | Hayasa dev.14 |
| [gleam](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Gleam/contributor.gleam) | 1937 | 137.548 | 161.922 | — | — | 360.895 | 729.712 | Hayasa dev.14 |
| [glimmer-js](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Glimmer%20JS/template-only.gjs) | 3031 | 434.303 | 671.577 | — | — | 899.323 | 2062.358 | Hayasa dev.14 |
| [glimmer-ts](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Glimmer%20TS/class.gts) | 2031 | 409.355 | 603.832 | — | — | 1389.776 | 2695.047 | Hayasa dev.14 |
| [glsl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/GLSL/pntriangles.tesc) | 3608 | 253.517 | 278.703 | 265.122 | 320.921 | 2167.703 | 5697.810 | Hayasa dev.14 |
| [gn](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/GN/isolate.gni) | 4946 | 323.524 | 375.305 | 332.468 | — | 1228.144 | 938.619 | Hayasa dev.14 |
| [gnuplot](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Gnuplot/surface1.16.gnu) | 2205 | 155.422 | 184.098 | — | — | 924.298 | 2072.926 | Hayasa dev.14 |
| [go](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Go/oapi-codegen.go) | 1158 | 70.309 | 71.403 | 46.993 | 130.235 | 464.145 | 909.941 | Prism |
| [graphql](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/GraphQL/schema-kitchen-sink.graphqls) | 1909 | 244.358 | 292.421 | 315.956 | 556.262 | 690.373 | 758.678 | Hayasa dev.14 |
| [groovy](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Groovy/filenames/Jenkinsfile) | 939 | 78.783 | 85.559 | 95.350 | 119.425 | 550.292 | 749.963 | Hayasa dev.14 |
| [hack](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Hack/Recipe.hh) | 2855 | 353.548 | 396.417 | — | — | 1532.856 | 14187.788 | Hayasa dev.14 |
| [haml](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Haml/buttons.html.haml.deface) | 1189 | 293.691 | 394.876 | 165.140 | 305.406 | 384.306 | 1310.468 | Prism |
| [handlebars](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Handlebars/each.hbs) | 219 | 85.413 | 116.165 | 76.939 | 239.846 | 119.281 | 219.902 | Prism |
| [haskell](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Haskell/maze-solving.hs) | 2626 | 195.096 | 227.633 | 303.251 | 510.392 | 818.317 | 2350.430 | Hayasa dev.14 |
| [haxe](https://github.com/HaxeFoundation/haxe/blob/12831532bb78e38acebbb9d11c595e5c18afaf9b/std/hl/Type.hx) | 3500 | 296.104 | 351.545 | 256.642 | 547.422 | 1388.814 | 2689.248 | Prism |
| [hcl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/HCL/example.hcl) | 74 | 10.082 | 13.075 | 8.925 | — | 31.317 | 50.661 | Prism |
| [hjson](https://github.com/hjson/hjson/blob/414a9871b82ce80d8b140e30ff3458706904c160/testCases/pass1_result.hjson) | 1204 | 110.429 | 126.246 | — | — | 454.626 | 522.069 | Hayasa dev.14 |
| [hlsl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/HLSL/bloom.cginc) | 2640 | 383.448 | 429.496 | 299.312 | — | 745.631 | 1878.878 | Prism |
| [html](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/HTML/Crear_logo.hta) | 4985 | 417.843 | 499.201 | 831.724 | 1449.148 | 3560.785 | 7939.883 | Hayasa dev.14 |
| [html-derivative](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/HTML/pages.html) | 1551 | 111.054 | 171.169 | — | — | 1803.534 | 2214.294 | Hayasa dev.14 |
| [http](https://github.com/pygments/pygments/blob/156d85fdd18d34427fe893527e71da91dcfb0eb5/tests/examplefiles/http/http_response_example) | 3589 | 131.734 | 136.737 | 62.905 | 85591.222 | 570.506 | 663.128 | Prism |
| [hurl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Hurl/body.hurl) | 1159 | 215.282 | 265.119 | — | — | 160.839 | 190.997 | Shiki JS |
| [hxml](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/HXML/vshaxe.hxml) | 581 | 56.660 | 65.759 | — | — | 67.934 | 68.513 | Hayasa dev.14 |
| [hy](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Hy/fizzbuzz) | 394 | 47.570 | 57.955 | — | 231.768 | 130.941 | 152.631 | Hayasa dev.14 |
| [imba](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Imba/main.imba) | 2020 | 522.148 | 668.423 | — | — | 1445.406 | 3503.892 | Hayasa dev.14 |
| [ini](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/INI/my.cnf) | 3534 | 368.954 | 454.629 | 120.074 | 559.936 | 305.148 | 355.099 | Prism |
| [java](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Java/generated-jooq-table.java) | 3577 | 315.072 | 348.357 | 479.777 | 684.665 | 1508.360 | 3144.373 | Hayasa dev.14 |
| [javascript](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/JavaScript/run) | 2690 | 232.694 | 260.749 | 333.705 | 886.615 | 7013.600 | 18789.246 | Hayasa dev.14 |
| [jinja](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Jinja/home.j2) | 2451 | 610.912 | 873.816 | — | 937.551 | 356.743 | 540.011 | Shiki JS |
| [jison](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Jison/lex.jison) | 2889 | 467.222 | 596.493 | — | — | 1384.926 | 4134.720 | Hayasa dev.14 |
| [json](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/JSON/small.tfstate) | 3854 | 103.460 | 124.725 | 199.254 | 692.837 | 588.915 | 742.406 | Hayasa dev.14 |
| [json5](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/JSON5/package.json5) | 779 | 29.984 | 39.839 | 59.866 | 213.242 | 182.919 | 255.569 | Hayasa dev.14 |
| [jsonc](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/JSON%20with%20Comments/coc.jsonc) | 2954 | 309.447 | 352.397 | — | 477.820 | 354.754 | 459.227 | Hayasa dev.14 |
| [jsonl](https://github.com/openai/human-eval/blob/b9453e8f1865df0a0057a1383767caa400acfbcf/data/example_samples.jsonl) | 419 | 12.049 | 15.114 | — | — | 85.464 | 108.192 | Hayasa dev.14 |
| [jsonnet](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Jsonnet/intersection.jsonnet) | 1808 | 106.179 | 132.066 | — | — | 219.502 | 356.664 | Hayasa dev.14 |
| [jssm](https://github.com/StoneCypher/jssm/blob/5c4ab75931b1d1155162e41f5e62b7f9adf3bf72/src/machines/rapunzel.fsl) | 3517 | 75.178 | 102.392 | — | — | 203.240 | 460.877 | Hayasa dev.14 |
| [jsx](https://github.com/pygments/pygments/blob/156d85fdd18d34427fe893527e71da91dcfb0eb5/tests/examplefiles/jsx/general.jsx) | 1376 | 269.143 | 346.456 | 327.782 | 715.608 | 4922.547 | 11216.686 | Hayasa dev.14 |
| [julia](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Julia/stockcorr.jl) | 1444 | 124.657 | 165.254 | 110.055 | 173.916 | 584.480 | 1876.281 | Prism |
| [just](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Just/kitchen-sink.just) | 4466 | 1214.957 | 1472.817 | — | — | 2029.895 | 2624.497 | Hayasa dev.14 |
| [kdl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/KDL/system76-scheduler.kdl) | 2777 | 212.006 | 301.630 | — | — | 464.461 | 617.412 | Hayasa dev.14 |
| [kotlin](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Kotlin/Foo.kt) | 971 | 158.973 | 194.864 | 95.827 | 181.706 | 385.121 | 571.181 | Prism |
| [kusto](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Kusto/example-create-sflogs-table.csl) | 361 | 17.763 | 20.956 | 19.337 | — | 117.351 | 170.215 | Hayasa dev.14 |
| [latex](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/TeX/authortitle.cbx) | 2921 | 338.565 | 426.171 | 192.807 | 487.638 | 935.620 | 1913.401 | Prism |
| [lean](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Lean%204/BirthdayProblem.lean) | 3895 | 656.322 | 832.357 | — | — | 451.352 | 909.298 | Shiki JS |
| [less](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Less/screen.less) | 194 | 24.072 | 27.615 | 29.791 | 113.322 | 188.666 | 354.567 | Hayasa dev.14 |
| [liquid](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Liquid/layout.liquid) | 3902 | 1186.742 | 1525.668 | 891.542 | — | 2298.107 | 3427.449 | Prism |
| [llvm](https://github.com/llvm-mirror/llvm/blob/2c4ca6832fa6b306ee6a7010bfb80a3f2596f824/test/CodeGen/X86/vec_split.ll) | 3500 | 182.446 | 222.312 | 170.628 | 558.253 | 1222.444 | 811.546 | Prism |
| [log](https://github.com/logpai/loghub/blob/dd61d0952749ee7963bde24220d1be5ede023033/HPC/HPC_2k.log) | 15926 | 1299.771 | 1221.041 | 1070.253 | — | 2422.892 | 9811.622 | Prism |
| [logo](https://github.com/inexorabletash/jslogo/blob/26dfcac41daa4477182ce7c1a00acbd913ab5fd5/examples.txt) | 1413 | 73.764 | 83.415 | — | — | 278.682 | 425.494 | Hayasa dev.14 |
| [lua](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Lua/vidya-file-modder.pd_lua) | 3211 | 277.424 | 301.750 | 244.501 | 404.265 | 1010.278 | 1741.602 | Prism |
| [luau](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Luau/ser.luau) | 3940 | 219.351 | 263.972 | — | — | 1102.046 | 1938.947 | Hayasa dev.14 |
| [make](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Makefile/file-icons.make) | 3374 | 222.163 | 256.593 | 166.291 | 355.378 | 638.714 | 745.275 | Prism |
| [markdown](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Markdown/csharp6.workbook) | 4626 | 443.325 | 540.847 | 1036.597 | 174.865 | 6688.373 | 7593.027 | Highlight.js |
| [marko](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Marko/rgb-sliders.marko) | 893 | 222.538 | 304.347 | — | — | 1142.155 | 2789.025 | Hayasa dev.14 |
| [matlab](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/MATLAB/fit_adapt_linear.m) | 3448 | 253.522 | 291.569 | 431.863 | 1008.186 | 939.141 | 2319.350 | Hayasa dev.14 |
| [mdc](https://github.com/nuxt/content/blob/807b28c71d79ad926b9b95e2f10f04abb8ed4cab/docs/content/docs/4.utils/4.query-collection-search-sections.md) | 3685 | 600.542 | 698.643 | — | — | 2541.461 | 27213.755 | Hayasa dev.14 |
| [mdx](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/MDX/sample.mdx) | 3077 | 630.886 | 799.948 | — | — | 9569.327 | 6006.858 | Hayasa dev.14 |
| [mermaid](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Mermaid/c4c-diagram.mermaid) | 2068 | 112.072 | 121.761 | 43.123 | — | 68.573 | 187.600 | Prism |
| [mipsasm](https://github.com/pygments/pygments/blob/156d85fdd18d34427fe893527e71da91dcfb0eb5/tests/examplefiles/mips/function_with_stack.mips) | 2225 | 226.110 | 272.671 | — | 357.634 | 631.286 | 496.749 | Hayasa dev.14 |
| [mojo](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Mojo/Matmul.mojo) | 4691 | 550.607 | 694.594 | — | — | 2668.340 | 6155.430 | Hayasa dev.14 |
| [moonbit](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/MoonBit/rbtree.mbt) | 3248 | 410.290 | 524.776 | — | — | 1074.452 | 2351.551 | Hayasa dev.14 |
| [move](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Move/Main.move) | 656 | 93.989 | 117.781 | — | — | 236.838 | 350.522 | Hayasa dev.14 |
| [narrat](https://github.com/liana-p/narrat-engine/blob/5ab42d5fcd798011770093e5148baffde2cbef6f/demo-template/public/data/quest.narrat) | 2664 | 286.076 | 336.406 | — | — | 597.274 | 1019.686 | Hayasa dev.14 |
| [nextflow](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Nextflow/rnaseq.nf) | 3707 | 206.084 | 301.444 | — | — | 705.964 | 1227.146 | Hayasa dev.14 |
| [nextflow-groovy](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Nextflow/blast.nf) | 1928 | 52.088 | 85.996 | — | — | 140.427 | 259.492 | Hayasa dev.14 |
| [nginx](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Nginx/filenames/nginx.conf) | 1781 | 307.402 | 336.121 | 124.639 | 394.869 | 549.104 | 912.601 | Prism |
| [nim](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Nim/main.nim) | 1616 | 140.427 | 168.202 | 188.239 | 322.196 | 1311.471 | 2100.881 | Hayasa dev.14 |
| [nix](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Nix/nginx.nix) | 2448 | 185.916 | 206.807 | 164.858 | 566.148 | 1123.496 | 1381.841 | Prism |
| [nushell](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Nushell/this_week_in_nu.nu) | 2489 | 229.105 | 225.379 | — | — | 1174.081 | 1796.561 | Hayasa dev.14 |
| [objective-c](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Objective-C/SBJsonParser.h) | 3530 | 81.189 | 141.886 | 39.796 | 220.818 | 411.613 | 587.917 | Prism |
| [objective-cpp](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Objective-C%2B%2B/EventHandlerMac.mm) | 15989 | 1153.707 | 1370.071 | — | — | 11916.642 | 26539.555 | Hayasa dev.14 |
| [ocaml](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/OCaml/sigset.ml) | 2175 | 268.129 | 342.234 | 62.030 | 229.376 | 1025.255 | 1440.543 | Prism |
| [odin](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Odin/sample.odin) | 15974 | 1515.361 | 1826.296 | 996.645 | — | 13303.308 | 11054.647 | Prism |
| [openscad](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/OpenSCAD/not_simple.scad) | 396 | 47.994 | 56.901 | — | 75.184 | 194.440 | 241.272 | Hayasa dev.14 |
| [pascal](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Pascal/bulls-and-cows.pascal) | 3503 | 332.368 | 368.178 | 282.620 | 452.806 | 1604.895 | 2112.371 | Prism |
| [perl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Perl/exception_handler.pl) | 3018 | 433.091 | 519.991 | 341.943 | 1116.459 | 1410.743 | 2696.653 | Prism |
| [php](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/PHP/ThriftGenerated.php) | 2051 | 220.574 | 248.431 | 459.669 | 626.790 | 2295.578 | 4281.613 | Hayasa dev.14 |
| [pkl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Pkl/SchemaGenerator.pkl) | 2594 | 108.034 | 140.765 | — | — | 619.994 | 1139.324 | Hayasa dev.14 |
| [plsql](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/PLSQL/plsqlguide.pck) | 2329 | 181.443 | 229.190 | 70.971 | — | 606.273 | 831.834 | Prism |
| [po](https://github.com/pygments/pygments/blob/156d85fdd18d34427fe893527e71da91dcfb0eb5/tests/examplefiles/pot/de.MoinMoin.po) | 16054 | 370.112 | 454.465 | 476.531 | — | 1981.955 | 1936.376 | Hayasa dev.14 |
| [polar](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Polar/gitcloud.polar) | 3224 | 213.477 | 252.774 | — | — | 674.352 | 904.404 | Hayasa dev.14 |
| [postcss](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/PostCSS/sample.postcss) | 2165 | 395.691 | 449.949 | — | — | 760.394 | 1264.929 | Hayasa dev.14 |
| [powerquery](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Power%20Query/fnMxToolboxLookup.pq) | 4452 | 313.013 | 372.867 | 319.277 | — | 2116.979 | 2191.475 | Hayasa dev.14 |
| [powershell](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/PowerShell/ZLocation.psd1) | 3168 | 129.157 | 140.020 | 73.305 | 196.612 | 1252.333 | 1111.228 | Prism |
| [prisma](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Prisma/now-example-schema.prisma) | 2624 | 171.615 | 190.378 | — | — | 441.599 | 516.212 | Hayasa dev.14 |
| [prolog](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Prolog/logic-problem.pro) | 1771 | 242.998 | 299.631 | 128.633 | 456.809 | 683.499 | 890.294 | Prism |
| [proto](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Protocol%20Buffer/addressbook.proto) | 487 | 57.390 | 67.742 | 56.418 | 70.281 | 105.961 | 98.264 | Prism |
| [pug](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Pug/hello.pug) | 168 | 48.590 | 61.925 | 43.757 | — | 204.444 | 326.735 | Prism |
| [puppet](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Puppet/expiringhost.pp) | 843 | 60.919 | 74.726 | 63.131 | 155.164 | 193.998 | 262.594 | Hayasa dev.14 |
| [purescript](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/PureScript/ReactiveJQueryTest.purs) | 3500 | 335.636 | 404.827 | 366.249 | — | 844.310 | 1741.560 | Hayasa dev.14 |
| [python](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Python/backstage.fcgi) | 3555 | 306.136 | 318.798 | 303.311 | 661.175 | 2208.692 | 8987.350 | Prism |
| [qml](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/QML/common.qbs) | 7327 | 495.698 | 578.627 | 559.225 | 1279.438 | 4302.295 | 9451.242 | Hayasa dev.14 |
| [qmldir](https://github.com/qt/qtdeclarative/blob/131e9a6b10cfbadf4b6e9f661b568fe91954a1ea/tests/auto/quickcontrols/customization/data/styles/identified/qmldir) | 1673 | 145.355 | 165.566 | — | — | 281.750 | 290.040 | Hayasa dev.14 |
| [qss](https://github.com/ColinDuquesnoy/QDarkStyleSheet/blob/6f3962e63749893f951be73ebfec93e83fffebf2/qdarkstyle/dark/darkstyle.qss) | 15974 | 935.956 | 1052.072 | — | — | 1998.037 | 2503.003 | Hayasa dev.14 |
| [r](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/R/filenames/expr-dist) | 4129 | 364.806 | 411.786 | 256.371 | 1345.441 | 997.145 | 1920.935 | Prism |
| [racket](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Racket/scribble.scrbl) | 1095 | 142.137 | 173.594 | 36.217 | — | 893.987 | 941.232 | Prism |
| [raku](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Raku/ANSIColor.pm) | 3683 | 447.048 | 550.458 | — | — | 618.266 | 851.349 | Hayasa dev.14 |
| [razor](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/HTML%2BRazor/Index.cshtml) | 1908 | 357.510 | 498.877 | 243.673 | — | 941.164 | 1263.069 | Prism |
| [reg](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Windows%20Registry%20Entries/sample.reg) | 1913 | 129.512 | 144.907 | — | — | 327.076 | 365.879 | Hayasa dev.14 |
| [regexp](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Regular%20Expression/modeline-vim.regexp) | 241 | 71.392 | 82.182 | 55.518 | — | 193.748 | 192.838 | Prism |
| [rel](https://github.com/relationalai-oss/relationalai-sdk-python/blob/fdea5fdec84231ae0bb3f2bfd32ed84e962052ae/integration_tests/test_query.py) | 32 | 10.148 | 11.871 | — | — | 8.983 | 13.306 | Shiki JS |
| [riscv](https://github.com/riscv-software-src/riscv-tests/blob/61d7d4863db26c864aeeb84c8381b614b762085e/isa/rv64uzbb/orn.S) | 3490 | 308.427 | 388.833 | — | — | 447.328 | 859.551 | Hayasa dev.14 |
| [ron](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/RON/config.ron) | 248 | 29.025 | 31.475 | — | — | 60.955 | 72.575 | Hayasa dev.14 |
| [rosmsg](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/ROS%20Interface/Marker.msg) | 2860 | 98.507 | 113.196 | — | — | 288.041 | 329.320 | Hayasa dev.14 |
| [rst](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/reStructuredText/HACKING.rst.txt) | 15880 | 646.855 | 766.547 | — | — | 746.499 | 3151.553 | Hayasa dev.14 |
| [ruby](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Ruby/filenames/Dangerfile) | 3376 | 169.537 | 218.157 | 259.004 | 799.223 | 1152.585 | 4381.679 | Hayasa dev.14 |
| [rust](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Rust/base64url) | 942 | 85.205 | 96.710 | 144.086 | 240.892 | 515.779 | 1470.247 | Hayasa dev.14 |
| [sas](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/SAS/proc.sas) | 405 | 41.686 | 53.961 | 55.624 | 45.597 | 32.661 | 38.264 | Shiki JS |
| [sass](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Sass/screen.sass) | 175 | 19.233 | 23.147 | 24.044 | — | 72.899 | 123.429 | Hayasa dev.14 |
| [scala](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Scala/node11.sc) | 3292 | 202.329 | 284.075 | 177.730 | 322.050 | 798.823 | 1975.245 | Prism |
| [scheme](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Scheme/fft.ss) | 2550 | 175.135 | 199.995 | 185.844 | 810.213 | 575.517 | 912.703 | Hayasa dev.14 |
| [scss](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/SCSS/screen.scss) | 194 | 19.635 | 25.272 | 40.208 | 70.790 | 234.075 | 1018.024 | Hayasa dev.14 |
| [sdbl](https://github.com/1c-syntax/bsl-parser/blob/fc29781bec7f2e77f2c0d7bf3b25a8a21fdf7cdc/src/test/resources/sdbl/select08.sdbl) | 3231 | 298.078 | 428.288 | — | — | 1540.620 | 2071.588 | Hayasa dev.14 |
| [shaderlab](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/ShaderLab/Fog.shader) | 2693 | 229.836 | 295.350 | — | — | 811.295 | 1903.172 | Hayasa dev.14 |
| [shellscript](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Shell/filenames/.tmux.conf) | 3162 | 369.291 | 426.655 | 358.180 | 291.091 | 941.187 | 1750.918 | Highlight.js |
| [shellsession](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/ShellSession/gem-install.sh-session) | 1750 | 200.036 | 256.665 | 31.456 | 65.820 | 136.912 | 177.077 | Prism |
| [smalltalk](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Smalltalk/Dinner.st) | 2997 | 202.066 | 264.932 | 115.761 | 300.608 | 773.175 | 1923.435 | Prism |
| [solidity](https://github.com/pygments/pygments/blob/156d85fdd18d34427fe893527e71da91dcfb0eb5/tests/examplefiles/solidity/test.sol) | 2692 | 276.114 | 354.452 | 212.240 | — | 910.817 | 2217.193 | Prism |
| [soy](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Closure%20Templates/example.soy) | 374 | 134.795 | 231.026 | 133.640 | — | 221.281 | 314.647 | Prism |
| [sparql](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/SPARQL/string-matching.sparql) | 1434 | 190.241 | 232.998 | 155.760 | — | 345.592 | 588.340 | Prism |
| [splunk](https://github.com/splunk/security_content/blob/d4fb497d5314c085b8e3d1d304ae44ecba380756/detections/endpoint/7zip_commandline_to_smb_share_path.yml) | 1122 | 78.725 | 100.616 | — | — | 289.506 | 817.952 | Hayasa dev.14 |
| [sql](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/SQL/videodb.ddl) | 2015 | 149.749 | 174.486 | 111.106 | 254.593 | 2809.616 | 4631.223 | Prism |
| [ssh-config](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/SSH%20Config/filenames/ssh_config) | 396 | 12.091 | 19.148 | — | — | 53.579 | 59.192 | Hayasa dev.14 |
| [stata](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Stata/regress_example.do) | 385 | 31.943 | 41.427 | 16.423 | 28.612 | 150.383 | 496.323 | Prism |
| [stylus](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Stylus/demo.styl) | 431 | 72.783 | 95.642 | 96.530 | 139.368 | 300.525 | 528.525 | Hayasa dev.14 |
| [surrealql](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/SurrealQL/expressions.surql) | 887 | 72.168 | 82.516 | — | — | 343.793 | 1266.456 | Hayasa dev.14 |
| [svelte](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Svelte/TodoMVC.svelte) | 4496 | 748.732 | 1153.180 | — | — | 10219.691 | 13437.515 | Hayasa dev.14 |
| [swift](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Swift/section-59.swift) | 700 | 59.042 | 76.309 | 58.788 | 190.047 | 663.380 | 1322.094 | Prism |
| [system-verilog](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/SystemVerilog/endpoint_phy_wrapper.svh) | 6115 | 552.604 | 757.297 | — | — | 4159.391 | 7581.381 | Hayasa dev.14 |
| [systemd](https://github.com/systemd/systemd/blob/2a0edfffabc925670f878c9b0066fe7c3afe843d/units/systemd-journald.service.in) | 2881 | 87.123 | 121.757 | 90.755 | 212.646 | 308.653 | 410.808 | Hayasa dev.14 |
| [talonscript](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Talon/find_and_replace.talon) | 2612 | 188.551 | 228.286 | — | — | 551.822 | 769.474 | Hayasa dev.14 |
| [tasl](https://github.com/underlay/tasl/blob/e0350ff0317f3030dc260e8efbccd5824ea20308/test/mapping-schema.tasl) | 936 | 140.099 | 201.003 | — | — | 230.208 | 249.787 | Hayasa dev.14 |
| [tcl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Tcl/stream-0.1.tm) | 4700 | 516.304 | 643.000 | 397.427 | 663.484 | 693.975 | 1255.616 | Prism |
| [templ](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/templ/posts.templ) | 1126 | 288.311 | 472.896 | — | — | 763.731 | 1354.741 | Hayasa dev.14 |
| [terraform](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/HCL/main.tf) | 3164 | 162.125 | 212.623 | — | — | 1106.273 | 1692.061 | Hayasa dev.14 |
| [tex](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/TeX/perl.toc) | 1124 | 126.160 | 159.365 | 79.222 | 123.991 | 73.768 | 124.520 | Shiki JS |
| [toml](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/TOML/filenames/uv.lock) | 1548 | 61.473 | 80.810 | 85.828 | 145.862 | 223.886 | 353.638 | Hayasa dev.14 |
| [ts-tags](https://github.com/lit/lit/blob/b17fb14470c69a68205c10b69451883da07f4dde/examples/nextjs-v13/src/simple-greeter.ts) | 1396 | 352.931 | 460.418 | — | — | 3175.882 | 7333.321 | Hayasa dev.14 |
| [tsv](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/TSV/z.vcf) | 1032 | 12.892 | 14.685 | — | — | 81.502 | 46.698 | Hayasa dev.14 |
| [tsx](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/TSX/require.tsx) | 10885 | 1200.644 | 1603.259 | 1820.594 | 3273.701 | 13704.819 | 8633.925 | Hayasa dev.14 |
| [turtle](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Turtle/rdf-syntax-grammar.ttl) | 350 | 35.121 | 44.499 | 32.384 | — | 61.861 | 60.696 | Prism |
| [twig](https://github.com/twigphp/Twig/blob/c7a9e141452aac46d7dabc7afabc5e2c00f63ad0/tests/Loader/Fixtures/inheritance/array_inheritance_valid_parent.html.twig) | 112 | 38.859 | 58.548 | 23.428 | 71.921 | 57.353 | 104.594 | Prism |
| [typescript](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/TypeScript/cache.ts) | 2868 | 292.568 | 345.752 | 507.165 | 1028.896 | 5818.213 | 11599.953 | Hayasa dev.14 |
| [typespec](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/TypeSpec/petstore.tsp) | 1459 | 169.331 | 204.613 | — | — | 603.931 | 805.778 | Hayasa dev.14 |
| [typst](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Typst/fiction.typ) | 5459 | 719.807 | 902.891 | — | — | 2202.920 | 9336.474 | Hayasa dev.14 |
| [v](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/V/nbody.v) | 3766 | 456.535 | 539.312 | 412.396 | — | 1718.245 | 4737.546 | Prism |
| [vala](https://github.com/GNOME/vala/blob/f9cc077c678b583c002b4c9ef191764c84b5631c/vala/valaswitchlabel.vala) | 3496 | 252.236 | 325.421 | 199.375 | 237.167 | 664.696 | 659.370 | Prism |
| [vb](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Visual%20Basic%20.NET/Module1.vb) | 261 | 18.106 | 19.296 | 13.238 | 20.170 | 289.472 | 183.289 | Prism |
| [verilog](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Verilog/button_debounce.v) | 3334 | 156.493 | 215.388 | 109.354 | 345.508 | 626.788 | 724.362 | Prism |
| [vhdl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/VHDL/foo.vhd) | 217 | 39.798 | 56.324 | 24.060 | 27.186 | 193.527 | 294.349 | Prism |
| [viml](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Vim%20script/settings.vimrc) | 2540 | 169.133 | 195.672 | 219.507 | 319.416 | 1698.133 | 3497.985 | Hayasa dev.14 |
| [vue](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Vue/pre-processors.vue) | 467 | 134.646 | 199.048 | — | — | 579.902 | 962.139 | Hayasa dev.14 |
| [vue-html](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Vue/basic.vue) | 47 | 17.068 | 24.867 | — | — | 40.598 | 50.227 | Hayasa dev.14 |
| [vue-vine](https://github.com/vue-vine/vue-vine/blob/4619dec971d8c2458ecdfa94c7d3764e23f54db3/packages/e2e-vite/src/fixtures/vine-model-modifiers.vine.ts) | 3655 | 699.379 | 932.238 | — | — | 1882.029 | 3426.593 | Hayasa dev.14 |
| [vyper](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Vyper/crowdfund.vy) | 1595 | 151.091 | 181.264 | — | — | 1296.290 | 2774.542 | Hayasa dev.14 |
| [wasm](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/WebAssembly/local-cse.wast) | 2922 | 196.749 | 219.842 | 268.707 | 971.589 | 847.264 | 1906.072 | Hayasa dev.14 |
| [wenyan](https://github.com/wenyan-lang/wenyan/blob/97f0a4b8c5a815467c5c2cac08215d722efde208/examples/quine.wy) | 3725 | 203.633 | 255.360 | — | — | 351.249 | 615.741 | Hayasa dev.14 |
| [wgsl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/WGSL/animate_shader.wgsl) | 1632 | 196.768 | 236.252 | 196.885 | — | 731.045 | 1344.799 | Hayasa dev.14 |
| [wikitext](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Wikitext/mediawiki.mediawiki) | 5349 | 525.485 | 769.562 | 175.382 | — | 410.595 | 3717.154 | Prism |
| [wit](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/WebAssembly%20Interface%20Type/wasi-io.wit) | 10599 | 410.661 | 626.388 | — | — | 1587.053 | 1832.596 | Hayasa dev.14 |
| [wolfram](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Wolfram%20Language/WSTP.wlt) | 3636 | 305.838 | 396.173 | 226.881 | 1154.869 | 1941.100 | 14970.734 | Prism |
| [xml](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/XML/namespace-strict.sch) | 3522 | 342.626 | 536.319 | 229.513 | 477.540 | 361.964 | 469.646 | Prism |
| [xsl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/XSLT/test.xslt) | 547 | 128.609 | 178.629 | 89.548 | 159.631 | 130.455 | 140.535 | Prism |
| [yaml](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/YAML/filenames/CITATION.cff) | 3742 | 324.277 | 372.658 | 259.302 | 754.665 | 3455.293 | 1668.102 | Prism |
| [zenscript](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/ZenScript/sample.zs) | 3948 | 398.208 | 465.468 | — | — | 984.125 | 956.178 | Hayasa dev.14 |
| [zig](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Zig/cat.zig) | 1906 | 245.279 | 276.331 | 283.246 | — | 781.822 | 1517.559 | Hayasa dev.14 |

## Alternating runs by language in microseconds

| Input | Hayasa dev.14 | Prism | Hayasa wins out of 3 |
| --- | ---: | ---: | ---: |
| abap | 689.897 | 371.225 | 0 |
| actionscript-3 | 248.163 | 307.305 | 3 |
| ada | 385.947 | 457.261 | 3 |
| apache | 155.707 | 67.627 | 0 |
| apex | 284.546 | 329.801 | 3 |
| apl | 60.352 | 31.880 | 0 |
| applescript | 311.037 | 174.205 | 1 |
| asciidoc | 35.706 | 36.239 | 3 |
| awk | 207.856 | 217.645 | 3 |
| bat | 248.459 | 272.285 | 3 |
| bicep | 201.713 | 262.678 | 3 |
| bsl | 460.204 | 167.022 | 0 |
| c | 310.445 | 283.608 | 1 |
| clojure | 152.697 | 99.453 | 0 |
| cmake | 350.113 | 258.627 | 1 |
| cobol | 20.891 | 28.371 | 3 |
| coffee | 409.974 | 676.850 | 3 |
| common-lisp | 472.792 | 314.202 | 0 |
| coq | 311.118 | 140.427 | 0 |
| cpp | 141.896 | 192.478 | 3 |
| crystal | 225.160 | 272.869 | 3 |
| csharp | 263.303 | 408.757 | 3 |
| css | 1186.954 | 1042.148 | 0 |
| csv | 1.829 | 8.131 | 3 |
| cue | 294.385 | 192.670 | 1 |
| cypher | 308.240 | 244.509 | 1 |
| d | 658.212 | 502.769 | 1 |
| dart | 333.340 | 320.605 | 2 |
| dax | 192.936 | 161.155 | 1 |
| diff | 7.621 | 3.200 | 0 |
| docker | 138.454 | 58.998 | 0 |
| elixir | 131.724 | 106.507 | 1 |
| elm | 489.720 | 401.447 | 1 |
| erb | 138.963 | 254.206 | 3 |
| erlang | 344.945 | 435.632 | 3 |
| fortran-fixed-form | 33.836 | 23.684 | 1 |
| fortran-free-form | 284.033 | 192.145 | 1 |
| fsharp | 291.088 | 315.025 | 3 |
| gdscript | 713.464 | 571.781 | 0 |
| gherkin | 58.998 | 60.488 | 2 |
| glsl | 268.649 | 283.966 | 3 |
| gn | 329.810 | 334.837 | 2 |
| go | 67.407 | 69.942 | 1 |
| graphql | 244.915 | 449.763 | 3 |
| groovy | 87.780 | 191.640 | 3 |
| haml | 279.496 | 222.262 | 1 |
| handlebars | 85.288 | 75.906 | 0 |
| haskell | 229.346 | 371.567 | 3 |
| haxe | 324.854 | 356.014 | 1 |
| hcl | 10.543 | 11.310 | 1 |
| hlsl | 398.858 | 399.692 | 1 |
| html | 442.038 | 906.759 | 3 |
| http | 132.324 | 85.779 | 0 |
| ini | 346.581 | 144.428 | 0 |
| java | 350.983 | 554.920 | 3 |
| javascript | 234.214 | 364.984 | 3 |
| json | 117.260 | 247.500 | 3 |
| json5 | 37.118 | 70.309 | 3 |
| jsx | 255.496 | 385.065 | 3 |
| julia | 147.067 | 133.611 | 1 |
| kotlin | 133.846 | 135.706 | 2 |
| kusto | 13.781 | 23.143 | 3 |
| latex | 367.639 | 200.613 | 0 |
| less | 24.125 | 38.034 | 3 |
| liquid | 1138.206 | 1221.175 | 1 |
| llvm | 184.582 | 212.448 | 3 |
| log | 1305.146 | 1518.726 | 3 |
| lua | 308.560 | 329.815 | 1 |
| make | 232.793 | 224.975 | 1 |
| markdown | 543.882 | 1392.667 | 3 |
| matlab | 273.453 | 445.894 | 3 |
| mermaid | 131.302 | 69.250 | 1 |
| nginx | 307.856 | 171.149 | 0 |
| nim | 166.772 | 240.596 | 3 |
| nix | 211.581 | 215.163 | 2 |
| objective-c | 88.367 | 56.117 | 0 |
| ocaml | 287.051 | 84.719 | 0 |
| odin | 1629.577 | 1252.070 | 1 |
| pascal | 359.820 | 409.067 | 2 |
| perl | 511.875 | 487.310 | 1 |
| php | 240.753 | 534.971 | 3 |
| plsql | 222.110 | 92.650 | 0 |
| po | 397.885 | 498.971 | 3 |
| powerquery | 383.538 | 382.489 | 1 |
| powershell | 123.495 | 91.826 | 1 |
| prolog | 276.632 | 162.473 | 0 |
| proto | 51.877 | 63.172 | 3 |
| pug | 45.261 | 61.358 | 3 |
| puppet | 68.261 | 94.850 | 3 |
| purescript | 352.043 | 392.771 | 3 |
| python | 316.478 | 318.852 | 2 |
| qml | 501.967 | 580.311 | 3 |
| r | 363.658 | 260.180 | 0 |
| racket | 155.600 | 49.432 | 0 |
| razor | 389.499 | 316.521 | 0 |
| regexp | 76.053 | 62.215 | 0 |
| ruby | 188.214 | 282.793 | 3 |
| rust | 94.422 | 151.759 | 3 |
| sas | 48.272 | 57.034 | 3 |
| sass | 19.840 | 25.598 | 3 |
| scala | 254.024 | 206.736 | 0 |
| scheme | 173.070 | 204.804 | 3 |
| scss | 21.913 | 51.197 | 3 |
| shellscript | 372.623 | 464.534 | 3 |
| shellsession | 206.174 | 56.219 | 0 |
| smalltalk | 228.985 | 151.093 | 0 |
| solidity | 311.491 | 295.592 | 1 |
| soy | 137.657 | 146.569 | 3 |
| sparql | 203.918 | 215.841 | 1 |
| sql | 155.709 | 124.938 | 0 |
| stata | 27.083 | 21.229 | 1 |
| stylus | 79.072 | 125.537 | 3 |
| swift | 50.079 | 79.001 | 3 |
| systemd | 103.089 | 104.350 | 2 |
| tcl | 581.648 | 531.418 | 1 |
| tex | 143.189 | 82.044 | 0 |
| toml | 62.927 | 103.312 | 3 |
| tsx | 1296.308 | 2402.374 | 3 |
| turtle | 40.852 | 36.438 | 1 |
| twig | 38.941 | 29.276 | 0 |
| typescript | 327.017 | 550.059 | 3 |
| v | 463.505 | 525.895 | 1 |
| vala | 288.177 | 289.404 | 1 |
| vb | 12.736 | 16.968 | 3 |
| verilog | 170.992 | 148.530 | 1 |
| vhdl | 38.602 | 27.988 | 0 |
| viml | 185.237 | 273.474 | 3 |
| wasm | 202.463 | 305.588 | 3 |
| wgsl | 214.678 | 249.165 | 1 |
| wikitext | 587.055 | 238.649 | 0 |
| wolfram | 361.864 | 268.255 | 0 |
| xml | 361.517 | 252.172 | 0 |
| xsl | 136.883 | 95.908 | 0 |
| yaml | 315.625 | 275.774 | 0 |
| zig | 264.871 | 389.695 | 3 |

## Additional files in microseconds

| Input | Hayasa dev.14 | Prism |
| --- | ---: | ---: |
| [actionscript-3](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/ActionScript/FooBar.as) | 49.383 | 68.069 |
| [apache](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/ApacheConf/filenames/apache2.conf) | 717.537 | 528.916 |
| [apex](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Apex/AccountTrigger.trigger) | 37.168 | 36.680 |
| [apl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/APL/hashbang) | 17.065 | 8.585 |
| [applescript](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/AppleScript/center.applescript) | 156.269 | 104.881 |
| [asciidoc](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/AsciiDoc/list.asc) | 15.277 | 14.205 |
| [bat](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Batchfile/filenames/mvnw.cmd) | 614.688 | 564.635 |
| [bicep](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Bicep/101-container-registry.bicep) | 43.035 | 61.559 |
| [bsl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/1C%20Enterprise/Catalog.%D0%98%D1%81%D1%85%D0%BE%D0%B4%D1%8F%D1%89%D0%B8%D0%B5%D0%9F%D0%B8%D1%81%D1%8C%D0%BC%D0%B0.Form.%D0%A4%D0%BE%D1%80%D0%BC%D0%B0%D0%AD%D0%BB%D0%B5%D0%BC%D0%B5%D0%BD%D1%82%D0%B0.Form.Module.bsl) | 1491.242 | 687.873 |
| [c](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/C/2D.C) | 304.944 | 282.874 |
| [clojure](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Clojure/build.boot) | 32.808 | 24.352 |
| [cmake](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/CMake/sample1.cmake) | 35.074 | 25.556 |
| [cobol](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/COBOL/hello_world.cbl) | 6.495 | 8.594 |
| [coffee](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/CoffeeScript/browser.coffee) | 195.500 | 279.047 |
| [common-lisp](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Common%20Lisp/array.l) | 869.995 | 612.894 |
| [coq](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Rocq%20Prover/Computation.v) | 283.541 | 166.340 |
| [cpp](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/C%2B%2B/16F88.h) | 100.862 | 110.528 |
| [crystal](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Crystal/declare_var_spec.cr) | 166.843 | 194.846 |
| [csharp](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/C%23/AssemblyInfo.cs) | 43.184 | 180.764 |
| [cypher](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Cypher/graphgems.cyp) | 667.282 | 540.875 |
| [d](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/D/aa.d) | 1175.244 | 1148.617 |
| [dart](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Dart/addressbook.pb.dart) | 800.793 | 886.757 |
| [dax](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/DAX/function-definitions.dax) | 155.302 | 128.987 |
| [elixir](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Elixir/atom.ex) | 65.147 | 52.812 |
| [elm](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Elm/QuickSort.elm) | 85.082 | 32.013 |
| [erb](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/HTML%2BERB/fishbowl.html.erb.deface) | 207.710 | 328.192 |
| [erlang](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Erlang/170-os-daemons.es) | 42.588 | 47.108 |
| [fortran-fixed-form](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Fortran/bug-185631.f) | 11.685 | 10.491 |
| [fortran-free-form](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Fortran/m_fftw.fpp) | 1351.245 | 772.127 |
| [fsharp](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/F%23/Combinators.fs) | 146.308 | 128.692 |
| [gdscript](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/GDScript/example.gd) | 123.526 | 86.722 |
| [gherkin](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Gherkin/tables.feature) | 31.432 | 30.069 |
| [glsl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/GLSL/blend_120.glslf) | 116.047 | 155.555 |
| [gn](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/GN/BUILD.2.gn) | 64.111 | 66.137 |
| [go](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Go/gen-go-linguist-thrift.go) | 23.268 | 19.971 |
| [graphql](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/GraphQL/kitchen-sink.graphql) | 104.863 | 149.388 |
| [handlebars](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Handlebars/basic.handlebars) | 49.486 | 38.641 |
| [haskell](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Haskell/Hello.hs) | 10.260 | 13.976 |
| [hcl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/HCL/example.nomad) | 377.287 | 266.287 |
| [hlsl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/HLSL/accelerated_surface_win.hlsl) | 40.782 | 32.684 |
| [html](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/HTML/example.xht) | 44.959 | 56.522 |
| [ini](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/INI/defaults.properties) | 298.790 | 105.512 |
| [java](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Java/clojure-type.java) | 1383.981 | 1439.733 |
| [javascript](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/JavaScript/axios.es) | 38.016 | 58.817 |
| [json](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/JSON/2ea73365-b6f1-4bd1-a454-d57a67e50684.yy) | 11.199 | 27.732 |
| [json5](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/JSON5/example.json5) | 23.011 | 34.808 |
| [julia](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Julia/julia) | 101.221 | 77.399 |
| [kusto](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Kusto/application_consent_or_assignment.kql) | 568.454 | 683.010 |
| [latex](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/TeX/beispiel.toc) | 59.271 | 39.008 |
| [liquid](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Liquid/template.liquid) | 761.359 | 678.668 |
| [lua](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Lua/h-counter.pd_lua) | 40.303 | 36.178 |
| [markdown](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Markdown/bunyan.1.ronn) | 251.813 | 412.897 |
| [matlab](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/MATLAB/adapting_structural_model.m) | 96.738 | 118.607 |
| [mermaid](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Mermaid/class-diagram.mermaid) | 54.046 | 23.247 |
| [nim](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Nim/config.nims) | 935.264 | 975.857 |
| [objective-c](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Objective-C/cocoa_monitor.m) | 1084.120 | 744.056 |
| [ocaml](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/OCaml/common.ml) | 46.538 | 15.418 |
| [pascal](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Pascal/custforms.pp) | 360.963 | 392.148 |
| [perl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Perl/Any.pm) | 153.128 | 131.703 |
| [php](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/PHP/Client.php) | 842.870 | 1765.755 |
| [plsql](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/PLSQL/myobject.sql) | 27.040 | 24.398 |
| [powerquery](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Power%20Query/q_MxToolboxScore_SOAR3.pq) | 98.355 | 84.325 |
| [powershell](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/PowerShell/history.ps1) | 96.369 | 102.273 |
| [prolog](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Prolog/dleak-report) | 27.855 | 16.455 |
| [puppet](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Puppet/apacheinit.pp) | 905.239 | 943.788 |
| [purescript](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/PureScript/Control.Arrow.purs) | 146.637 | 184.861 |
| [python](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Python/action.cgi) | 120.192 | 111.067 |
| [racket](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Racket/99-bottles-of-beer.scrbl) | 60.537 | 44.576 |
| [razor](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/HTML%2BRazor/Index.razor) | 588.614 | 820.346 |
| [regexp](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Regular%20Expression/modeline-emacs.regexp) | 38.825 | 34.466 |
| [ruby](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Ruby/filenames/Appraisals) | 8.950 | 13.880 |
| [rust](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Rust/main.rs) | 14.207 | 27.665 |
| [sas](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/SAS/data.sas) | 30.860 | 39.837 |
| [scala](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Scala/99-bottles-of-beer) | 117.578 | 100.495 |
| [scheme](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Scheme/asteroids.sps) | 930.726 | 860.802 |
| [shellscript](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Shell/filenames/9fs) | 219.697 | 169.822 |
| [smalltalk](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Smalltalk/baselineDependency.st) | 16.654 | 9.594 |
| [sparql](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/SPARQL/foaf.sparql) | 19.133 | 21.529 |
| [sql](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/SQL/AvailableInSearchSel.prc) | 25.820 | 37.431 |
| [stata](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Stata/common.doh) | 6.637 | 5.921 |
| [swift](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Swift/section-11.swift) | 7.427 | 21.020 |
| [tcl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Tcl/constraints.sdc) | 99.850 | 65.194 |
| [tex](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/TeX/problemset.cls) | 1379.836 | 957.911 |
| [toml](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/TOML/filenames/Cargo.lock) | 382.242 | 646.598 |
| [tsx](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/TSX/import.tsx) | 1745.742 | 2464.800 |
| [turtle](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Turtle/gnd-record.ttl) | 748.551 | 844.814 |
| [typescript](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/TypeScript/bin.ts) | 415.619 | 677.131 |
| [v](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/V/json.v) | 82.563 | 120.389 |
| [verilog](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Verilog/control.v) | 370.555 | 333.970 |
| [viml](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Vim%20script/textobj-rubyblock.vba) | 469.757 | 551.189 |
| [wasm](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/WebAssembly/add.wat) | 21.793 | 35.290 |
| [wikitext](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Wikitext/README.wiki) | 2804.850 | 1242.303 |
| [wolfram](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Wolfram%20Language/configure-jupyter.wls) | 993.341 | 796.801 |
| [xml](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/XML/01_top.ncl) | 80.380 | 87.505 |
| [yaml](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/YAML/filenames/glide.lock) | 24.098 | 18.709 |
| [zig](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Zig/build.zig.zon) | 15.235 | 15.311 |
