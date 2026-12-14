## Pairwise results

Totals sum the per-language medians in milliseconds over each matched set. The last two columns exclude differences within 5% of the other renderer. This band is descriptive, not a confidence interval.

| Comparison | Inputs | Hayasa dev.13 | Other | Hayasa wins | >5% faster | >5% slower |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Hayasa dev.12 | 235 | 84.42 | 89.59 | 140 | 96 | 52 |
| Prism | 135 | 44.13 | 39.15 | 46 | 45 | 81 |
| Highlight.js | 106 | 31.15 | 132.31 | 82 | 78 | 23 |
| Shiki JS | 235 | 84.42 | 413.51 | 222 | 220 | 12 |
| Shiki WASM | 235 | 84.42 | 810.54 | 229 | 228 | 6 |

## All engines on the same 100 inputs

| Comparison | Inputs | Hayasa dev.13 | Other | Hayasa wins | >5% faster | >5% slower |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Hayasa dev.12 | 100 | 29.52 | 31.47 | 58 | 39 | 21 |
| Prism | 100 | 29.52 | 28.77 | 39 | 38 | 57 |
| Highlight.js | 100 | 29.52 | 130.25 | 77 | 73 | 22 |
| Shiki JS | 100 | 29.52 | 198.20 | 94 | 93 | 5 |
| Shiki WASM | 100 | 29.52 | 379.58 | 96 | 95 | 4 |

Hayasa had the lowest median on 137 of 235 inputs among available engines, including 36 of 100 with every engine available. The previous version is a control.

## Run-to-run variation

Each cell gives Hayasa dev.13 / other in milliseconds. Each run sums the nine-batch median for each language in that run. The main tables take the median across runs for each language before summing.

| Comparison | Inputs | Run 1 | Run 2 | Run 3 |
| --- | ---: | ---: | ---: | ---: |
| Hayasa dev.12 | 235 | 84.57 / 90.48 | 82.96 / 90.43 | 90.75 / 93.12 |
| Prism | 135 | 43.99 / 37.51 | 43.49 / 39.96 | 47.51 / 42.53 |
| Highlight.js | 106 | 30.86 / 136.85 | 31.20 / 151.12 | 32.94 / 131.00 |
| Shiki JS | 235 | 84.57 / 405.51 | 82.96 / 469.73 | 90.75 / 396.96 |
| Shiki WASM | 235 | 84.57 / 764.31 | 82.96 / 847.91 | 90.75 / 830.96 |
| Prism | 100 | 29.24 / 27.00 | 29.60 / 29.37 | 31.16 / 31.07 |

## Persistent slowdowns

These inputs took over 5% longer with Hayasa dev.13 in each of the three runs. This is a stricter filter than comparing the overall medians.

| Comparison | Count | Languages |
| --- | ---: | --- |
| Hayasa dev.12 | 9 | c, cadence, cairo, clarity, common-lisp, genie, move, narrat, shaderlab |
| Prism | 60 | abap, apache, apl, applescript, bsl, clojure, cmake, common-lisp, coq, cue, d, diff, docker, elixir, elm, fortran-fixed-form, fortran-free-form, gdscript, gherkin, gn, go, haml, hcl, hlsl, http, ini, julia, kotlin, kusto, latex, liquid, make, mermaid, nginx, objective-c, ocaml, odin, perl, plsql, powershell, prolog, proto, r, racket, razor, regexp, shellsession, smalltalk, solidity, stata, tcl, tex, turtle, twig, vala, verilog, vhdl, wikitext, xml, xsl |
| Highlight.js | 15 | asciidoc, cmake, coq, d, desktop, fortran-free-form, haml, markdown, ocaml, shellscript, shellsession, stata, tex, vala, vhdl |
| Shiki JS | 11 | bibtex, hurl, ini, jinja, lean, mermaid, rel, sas, shellsession, tex, wikitext |
| Shiki WASM | 2 | ini, shellsession |

## Largest differences in favor of Prism

| Input | Hayasa dev.13 (µs) | Prism (µs) | Difference (µs) |
| --- | ---: | ---: | ---: |
| odin | 2201.453 | 1123.147 | 1078.306 |
| wikitext | 770.902 | 195.608 | 575.294 |
| abap | 899.001 | 345.756 | 553.245 |
| bsl | 601.14 | 174.669 | 426.471 |
| gdscript | 938.152 | 552.508 | 385.644 |
| ini | 475.009 | 127.93 | 347.079 |
| liquid | 1385.273 | 1070.321 | 314.952 |
| ocaml | 380.757 | 77.075 | 303.682 |
| latex | 501.923 | 205.1 | 296.823 |
| common-lisp | 604.907 | 331.604 | 273.303 |

## Per-language HTML rendering in microseconds

| Language | Bytes | Hayasa dev.13 | Hayasa dev.12 | Prism | Highlight.js | Shiki JS | Shiki WASM | Fastest |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| [abap](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/ABAP/cl_csv_parser.abap) | 8239 | 899.001 | 985.823 | 345.756 | — | 11325.264 | 15505.402 | Prism |
| [actionscript-3](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/ActionScript/TextFieldUtil.as) | 4222 | 333.394 | 312.276 | 333.713 | 402.713 | 768.178 | 1622.772 | Hayasa dev.13 |
| [ada](https://github.com/pygments/pygments/blob/156d85fdd18d34427fe893527e71da91dcfb0eb5/tests/examplefiles/ada/test.adb) | 5145 | 442.828 | 448.207 | 525.504 | 1028.526 | 2130.320 | 4660.023 | Hayasa dev.13 |
| [angular-html](https://github.com/angular/components/blob/97340d67a23d4e069926b8e88cbbb22734997e53/src/components-examples/aria/toolbar/toolbar-select-and-combobox/toolbar-select-and-combobox-example.html) | 3403 | 637.153 | 700.329 | — | — | 6444.626 | 6704.780 | Hayasa dev.13 |
| [angular-ts](https://github.com/angular/components/blob/97340d67a23d4e069926b8e88cbbb22734997e53/src/components-examples/cdk-experimental/popover-edit/cdk-popover-edit-cdk-table-flex/cdk-popover-edit-cdk-table-flex-example.ts) | 3456 | 716.295 | 750.918 | — | — | 10502.765 | 21343.732 | Hayasa dev.13 |
| [apache](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/ApacheConf/filenames/.htaccess) | 1244 | 196.596 | 239.401 | 76.070 | 289.318 | 338.949 | 545.545 | Prism |
| [apex](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Apex/EmailUtils.cls) | 4145 | 342.817 | 325.176 | 473.071 | — | 2990.625 | 5360.411 | Hayasa dev.13 |
| [apl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/APL/DeepakChopra.apl) | 623 | 80.753 | 76.198 | 33.254 | — | 284.718 | 1089.748 | Prism |
| [applescript](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/AppleScript/Crazy%20Message%20Text.applescript) | 3691 | 356.575 | 359.139 | 187.803 | 436.946 | 2609.637 | 7663.024 | Prism |
| [ara](https://github.com/ara-lang/parser/blob/d33c78c1b11aa85e098259896870d82caa9ec738/examples/project/Sequence.ara) | 2896 | 331.285 | 350.401 | — | — | 789.153 | 1410.816 | Hayasa dev.13 |
| [asciidoc](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/AsciiDoc/encoding.asciidoc) | 423 | 41.209 | 45.839 | 36.085 | 21.951 | 505.298 | 657.331 | Highlight.js |
| [asm](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Assembly/lib.inc) | 3113 | 545.751 | 514.183 | — | — | 12175.565 | 11791.619 | Hayasa dev.13 |
| [astro](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Astro/index.astro) | 1784 | 383.328 | 413.191 | — | — | 1578.284 | 3026.651 | Hayasa dev.13 |
| [awk](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Awk/test.awk) | 4528 | 258.914 | 243.490 | 219.966 | 635.356 | 772.111 | 1585.504 | Prism |
| [ballerina](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Ballerina/var.bal) | 905 | 92.584 | 90.478 | — | — | 775.220 | 1255.397 | Hayasa dev.13 |
| [bat](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Batchfile/filenames/gradlew.bat) | 2803 | 289.880 | 271.922 | 312.226 | 379.004 | 1564.942 | 2074.181 | Hayasa dev.13 |
| [beancount](https://github.com/beancount/beancount/blob/a8dfa67d85d93412a5873844789f7b619f9132e1/examples/vesting/vesting.beancount) | 3839 | 466.154 | 407.081 | — | — | 707.213 | 868.761 | Hayasa dev.13 |
| [berry](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Berry/berry_schema_validator.be) | 7933 | 952.781 | 858.407 | — | — | 2488.743 | 3913.067 | Hayasa dev.13 |
| [bibtex](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/BibTeX/citations.bib) | 869 | 133.420 | 113.171 | — | — | 47.734 | 141.521 | Shiki JS |
| [bicep](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Bicep/201-1vm-2nics-2subnets-1vnet.bicep) | 3543 | 244.094 | 223.783 | 272.890 | — | 581.638 | 994.642 | Hayasa dev.13 |
| [bird2](https://github.com/CZ-NIC/bird/blob/6fe4519730c1d8613e2ee4d605e036c1eeb34ba7/bird.conf) | 1040 | 234.579 | 221.361 | — | — | 1394.708 | 1798.078 | Hayasa dev.13 |
| [blade](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Blade/hello.blade) | 334 | 143.487 | 160.200 | — | — | 380.008 | 677.365 | Hayasa dev.13 |
| [bsl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/1C%20Enterprise/Catalog.%D0%A2%D0%BE%D0%B2%D0%B0%D1%80%D1%8B.Command.%D0%9F%D0%B5%D1%87%D0%B0%D1%82%D1%8C%D0%9F%D1%80%D0%B0%D0%B9%D1%81%D0%9B%D0%B8%D1%81%D1%82%D0%B0.CommandModule.bsl) | 4623 | 601.140 | 574.851 | 174.669 | 516.467 | 24543.863 | 8405.365 | Prism |
| [c](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/C/rdiscount.c) | 3277 | 363.794 | 329.561 | 324.849 | 833.681 | 2360.073 | 7391.780 | Prism |
| [c3](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/C3/example.c3) | 4484 | 556.115 | 449.044 | — | — | 1369.564 | 3495.984 | Hayasa dev.13 |
| [cadence](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Cadence/setup_account.cdc) | 1145 | 79.978 | 70.166 | — | — | 353.247 | 785.080 | Hayasa dev.13 |
| [cairo](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Cairo/pizza_factory.cairo) | 3002 | 264.665 | 232.369 | — | — | 277.855 | 743.578 | Hayasa dev.13 |
| [clarity](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Clarity/cost-voting.clar) | 11521 | 1673.524 | 1458.190 | — | — | 2127.738 | 4174.142 | Hayasa dev.13 |
| [clojure](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Clojure/validate-and-format.bb) | 1282 | 189.570 | 173.126 | 106.967 | 501.787 | 587.415 | 1170.527 | Prism |
| [cmake](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/CMake/sample5.cmake) | 4624 | 472.373 | 486.932 | 279.952 | 314.731 | 1623.052 | 2283.863 | Prism |
| [cobol](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/COBOL/simple.cpy) | 231 | 30.244 | 29.804 | 35.434 | — | 1681.860 | 1477.721 | Hayasa dev.13 |
| [codeowners](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/CODEOWNERS/filenames/CODEOWNERS) | 962 | 34.887 | 37.240 | — | — | 80.070 | 80.400 | Hayasa dev.13 |
| [codeql](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/CodeQL/qll-sample2.qll) | 3946 | 495.812 | 490.888 | — | — | 1317.354 | 4612.284 | Hayasa dev.13 |
| [coffee](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/CoffeeScript/xipd.coffee) | 2901 | 562.372 | 561.661 | 798.931 | 828.192 | 2715.531 | 5512.718 | Hayasa dev.13 |
| [common-lisp](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Common%20Lisp/macros-advanced.cl) | 3266 | 604.907 | 510.627 | 331.604 | 896.419 | 4909.912 | 8166.863 | Prism |
| [coq](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Rocq%20Prover/JsNumber.v) | 3217 | 382.093 | 338.107 | 134.326 | 285.119 | 980.560 | 1555.045 | Prism |
| [cpp](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/C%2B%2B/utils.h) | 3412 | 159.696 | 161.795 | 237.968 | 436.978 | 2917.163 | 6098.498 | Hayasa dev.13 |
| [crystal](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Crystal/const_spec.cr) | 2546 | 264.944 | 256.396 | 344.065 | 372.627 | 1251.047 | 2489.201 | Hayasa dev.13 |
| [csharp](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/C%23/_CodeSugarIO.DriveInfo.cs.pp) | 3070 | 284.077 | 297.039 | 437.616 | 558.745 | 12185.247 | 3987.960 | Hayasa dev.13 |
| [css](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/CSS/bootstrap.min.css) | 15630 | 1274.520 | 1370.905 | 1404.667 | 4387.860 | 13849.809 | 47375.343 | Hayasa dev.13 |
| [csv](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/CSV/cars.csv) | 68 | 2.035 | 1.991 | 9.458 | — | 26.479 | 21.281 | Hayasa dev.13 |
| [cue](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/CUE/kube.cue) | 2156 | 336.207 | 317.780 | 192.352 | — | 871.563 | 2611.620 | Prism |
| [cypher](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Cypher/db_export_res.cypher) | 2131 | 357.253 | 353.061 | 306.459 | — | 860.203 | 2913.318 | Prism |
| [d](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/D/arrayops.d) | 4599 | 840.965 | 851.953 | 603.935 | 595.591 | 2849.645 | 14498.952 | Highlight.js |
| [dart](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Dart/equals.freezed.dart) | 3584 | 400.735 | 409.275 | 384.801 | 620.466 | 997.461 | 2304.270 | Prism |
| [dax](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/DAX/query-define-measures.dax) | 3194 | 225.959 | 251.549 | 187.301 | — | 1376.427 | 907.430 | Prism |
| [desktop](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/desktop/example.desktop) | 433 | 84.736 | 78.944 | — | 71.221 | 234.266 | 195.035 | Highlight.js |
| [diff](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Diff/dude-thing-okay--001.patch) | 121 | 12.497 | 12.823 | 3.600 | 11.533 | 14.361 | 16.836 | Prism |
| [docker](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Dockerfile/filenames/Dockerfile) | 1503 | 175.549 | 178.308 | 63.786 | 409.799 | 123.246 | 178.392 | Prism |
| [dotenv](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Dotenv/filenames/.env.testing) | 2243 | 92.459 | 105.278 | — | — | 312.606 | 310.753 | Hayasa dev.13 |
| [dream-maker](https://github.com/Baystation12/Baystation12/blob/0c2ac8c2823646981e0749d3eecd02a8a1337cd2/code/game/objects/items/weapons/circuitboards/machinery/household.dm) | 3501 | 391.204 | 407.860 | — | — | 1370.236 | 2516.304 | Hayasa dev.13 |
| [edge](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Edge/pricing.edge) | 5788 | 990.014 | 1465.775 | — | — | 3427.794 | 4737.234 | Hayasa dev.13 |
| [elixir](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Elixir/function.ex) | 1163 | 159.969 | 164.511 | 112.436 | 219.163 | 437.244 | 1182.534 | Prism |
| [elm](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Elm/Basic.elm) | 4031 | 586.437 | 578.363 | 424.719 | 555.970 | 1298.615 | 3443.739 | Prism |
| [emacs-lisp](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Emacs%20Lisp/filenames/_emacs) | 2416 | 347.214 | 337.458 | — | — | 3288.621 | 4919.199 | Hayasa dev.13 |
| [erb](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/HTML%2BERB/index.html.erb) | 1009 | 147.689 | 215.137 | 334.059 | 638.133 | 843.557 | 1587.503 | Hayasa dev.13 |
| [erlang](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Erlang/record_utils.erl) | 3679 | 381.520 | 431.050 | 505.936 | 1179.831 | 1579.326 | 4271.186 | Hayasa dev.13 |
| [fennel](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Fennel/repl.fnl) | 11056 | 1303.769 | 1335.855 | — | — | 4372.986 | 8600.969 | Hayasa dev.13 |
| [fish](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/fish/funced.fish) | 2868 | 199.033 | 273.681 | — | — | 813.677 | 1480.468 | Hayasa dev.13 |
| [fluent](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Fluent/call_expressions.ftl) | 2012 | 329.819 | 329.835 | — | — | 387.785 | 436.750 | Hayasa dev.13 |
| [fortran-fixed-form](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Fortran/sample1.f) | 340 | 44.683 | 39.281 | 29.237 | 48.713 | 397.819 | 972.157 | Prism |
| [fortran-free-form](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Fortran/m_finite_differences.fpp) | 2938 | 344.868 | 360.929 | 195.455 | 212.857 | 2349.719 | 7958.022 | Prism |
| [fsharp](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/F%23/JsonSerializer.fs) | 3521 | 355.603 | 359.770 | 297.823 | 469.431 | 3282.051 | 2885.879 | Prism |
| [gdresource](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Godot%20Resource/default.tres) | 3436 | 284.124 | 297.270 | — | — | 1130.690 | 1253.660 | Hayasa dev.13 |
| [gdscript](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/GDScript/grid.gd) | 4256 | 938.152 | 1031.757 | 552.508 | — | 2741.127 | 6498.571 | Prism |
| [gdshader](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/GDShader/stylized_grass.gdshader) | 3453 | 383.384 | 557.852 | — | — | 907.211 | 1487.909 | Hayasa dev.13 |
| [genie](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Genie/web.gs) | 2238 | 253.554 | 226.765 | — | — | 661.009 | 767.555 | Hayasa dev.13 |
| [gherkin](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Gherkin/resources.story) | 645 | 55.884 | 62.557 | 42.990 | 89.275 | 144.967 | 312.535 | Prism |
| [git-commit](https://github.com/shikijs/textmate-grammars-themes/commit/8f1828ebccc57930cf0adde9b35ae929584fe191) | 45 | 2.952 | 3.271 | — | — | 5.005 | 6.403 | Hayasa dev.13 |
| [git-rebase](https://github.com/shikijs/textmate-grammars-themes/commit/8f1828ebccc57930cf0adde9b35ae929584fe191) | 58 | 4.536 | 4.120 | — | — | 5.053 | 6.823 | Hayasa dev.13 |
| [gleam](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Gleam/contributor.gleam) | 1937 | 174.360 | 175.118 | — | — | 328.612 | 796.709 | Hayasa dev.13 |
| [glimmer-js](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Glimmer%20JS/template-only.gjs) | 3031 | 582.687 | 522.402 | — | — | 877.659 | 2214.487 | Hayasa dev.13 |
| [glimmer-ts](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Glimmer%20TS/class.gts) | 2031 | 487.784 | 577.498 | — | — | 1307.123 | 3294.934 | Hayasa dev.13 |
| [glsl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/GLSL/pntriangles.tesc) | 3608 | 313.425 | 299.896 | 331.814 | 311.567 | 1987.641 | 6394.568 | Highlight.js |
| [gn](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/GN/isolate.gni) | 4946 | 369.209 | 460.407 | 337.041 | — | 1403.306 | 1164.573 | Prism |
| [gnuplot](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Gnuplot/surface1.16.gnu) | 2205 | 207.431 | 196.258 | — | — | 940.339 | 2758.100 | Hayasa dev.13 |
| [go](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Go/oapi-codegen.go) | 1158 | 86.262 | 83.638 | 52.746 | 109.077 | 494.296 | 1072.687 | Prism |
| [graphql](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/GraphQL/schema-kitchen-sink.graphqls) | 1909 | 280.314 | 325.610 | 354.887 | 574.826 | 722.605 | 850.785 | Hayasa dev.13 |
| [groovy](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Groovy/filenames/Jenkinsfile) | 939 | 96.383 | 91.992 | 106.956 | 109.727 | 570.247 | 916.060 | Hayasa dev.13 |
| [hack](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Hack/Recipe.hh) | 2855 | 443.881 | 430.605 | — | — | 1991.076 | 19165.706 | Hayasa dev.13 |
| [haml](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Haml/buttons.html.haml.deface) | 1189 | 373.542 | 405.505 | 170.010 | 264.352 | 509.161 | 1519.924 | Prism |
| [handlebars](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Handlebars/each.hbs) | 219 | 101.752 | 134.094 | 80.369 | 244.049 | 106.570 | 217.862 | Prism |
| [haskell](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Haskell/maze-solving.hs) | 2626 | 232.854 | 262.612 | 335.576 | 462.033 | 968.474 | 2537.415 | Hayasa dev.13 |
| [haxe](https://github.com/HaxeFoundation/haxe/blob/12831532bb78e38acebbb9d11c595e5c18afaf9b/std/hl/Type.hx) | 3500 | 382.570 | 567.372 | 349.566 | 521.471 | 1590.158 | 3110.893 | Prism |
| [hcl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/HCL/example.hcl) | 74 | 13.825 | 14.822 | 10.404 | — | 30.786 | 45.699 | Prism |
| [hjson](https://github.com/hjson/hjson/blob/414a9871b82ce80d8b140e30ff3458706904c160/testCases/pass1_result.hjson) | 1204 | 129.578 | 145.365 | — | — | 447.191 | 543.375 | Hayasa dev.13 |
| [hlsl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/HLSL/bloom.cginc) | 2640 | 488.949 | 458.781 | 329.501 | — | 813.363 | 2216.735 | Prism |
| [html](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/HTML/Crear_logo.hta) | 4985 | 450.426 | 564.241 | 882.464 | 1376.714 | 4044.963 | 8589.569 | Hayasa dev.13 |
| [html-derivative](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/HTML/pages.html) | 1551 | 149.333 | 179.966 | — | — | 2137.112 | 2885.665 | Hayasa dev.13 |
| [http](https://github.com/pygments/pygments/blob/156d85fdd18d34427fe893527e71da91dcfb0eb5/tests/examplefiles/http/http_response_example) | 3589 | 151.672 | 170.302 | 67.556 | 79521.392 | 533.979 | 771.991 | Prism |
| [hurl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Hurl/body.hurl) | 1159 | 296.896 | 250.703 | — | — | 173.287 | 237.659 | Shiki JS |
| [hxml](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/HXML/vshaxe.hxml) | 581 | 74.357 | 88.843 | — | — | 79.322 | 80.721 | Hayasa dev.13 |
| [hy](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Hy/fizzbuzz) | 394 | 67.319 | 69.276 | — | 257.102 | 145.672 | 162.682 | Hayasa dev.13 |
| [imba](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Imba/main.imba) | 2020 | 835.423 | 774.664 | — | — | 2178.764 | 4374.725 | Hayasa dev.13 |
| [ini](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/INI/my.cnf) | 3534 | 475.009 | 554.356 | 127.930 | 929.525 | 292.565 | 409.578 | Prism |
| [java](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Java/generated-jooq-table.java) | 3577 | 387.897 | 386.907 | 479.872 | 733.686 | 1803.747 | 3781.565 | Hayasa dev.13 |
| [javascript](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/JavaScript/run) | 2690 | 269.041 | 262.418 | 392.611 | 975.731 | 8354.691 | 20989.594 | Hayasa dev.13 |
| [jinja](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Jinja/home.j2) | 2451 | 731.911 | 811.764 | — | 833.015 | 406.766 | 547.160 | Shiki JS |
| [jison](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Jison/lex.jison) | 2889 | 666.242 | 621.084 | — | — | 1807.888 | 4801.711 | Hayasa dev.13 |
| [json](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/JSON/small.tfstate) | 3854 | 135.512 | 127.246 | 218.775 | 667.635 | 667.009 | 889.631 | Hayasa dev.13 |
| [json5](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/JSON5/package.json5) | 779 | 40.387 | 45.556 | 65.042 | 204.383 | 179.664 | 274.681 | Hayasa dev.13 |
| [jsonc](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/JSON%20with%20Comments/coc.jsonc) | 2954 | 388.651 | 424.729 | — | 455.211 | 467.552 | 521.896 | Hayasa dev.13 |
| [jsonl](https://github.com/openai/human-eval/blob/b9453e8f1865df0a0057a1383767caa400acfbcf/data/example_samples.jsonl) | 419 | 17.490 | 15.898 | — | — | 91.210 | 131.210 | Hayasa dev.13 |
| [jsonnet](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Jsonnet/intersection.jsonnet) | 1808 | 138.244 | 134.671 | — | — | 215.780 | 472.713 | Hayasa dev.13 |
| [jssm](https://github.com/StoneCypher/jssm/blob/5c4ab75931b1d1155162e41f5e62b7f9adf3bf72/src/machines/rapunzel.fsl) | 3517 | 112.293 | 112.362 | — | — | 237.600 | 547.941 | Hayasa dev.13 |
| [jsx](https://github.com/pygments/pygments/blob/156d85fdd18d34427fe893527e71da91dcfb0eb5/tests/examplefiles/jsx/general.jsx) | 1376 | 312.180 | 368.365 | 357.626 | 761.718 | 3684.032 | 12526.275 | Hayasa dev.13 |
| [julia](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Julia/stockcorr.jl) | 1444 | 170.128 | 175.444 | 110.984 | 178.953 | 601.360 | 2347.714 | Prism |
| [just](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Just/kitchen-sink.just) | 4466 | 1806.721 | 1724.755 | — | — | 1903.440 | 2905.752 | Hayasa dev.13 |
| [kdl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/KDL/system76-scheduler.kdl) | 2777 | 299.723 | 329.504 | — | — | 401.022 | 690.298 | Hayasa dev.13 |
| [kotlin](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Kotlin/Foo.kt) | 971 | 209.825 | 206.513 | 119.658 | 174.315 | 359.656 | 685.988 | Prism |
| [kusto](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Kusto/example-create-sflogs-table.csl) | 361 | 22.857 | 24.449 | 19.859 | — | 137.758 | 202.643 | Prism |
| [latex](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/TeX/authortitle.cbx) | 2921 | 501.923 | 509.026 | 205.100 | 509.617 | 1189.184 | 3212.942 | Prism |
| [lean](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Lean%204/BirthdayProblem.lean) | 3895 | 863.255 | 911.330 | — | — | 549.796 | 1361.772 | Shiki JS |
| [less](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Less/screen.less) | 194 | 27.865 | 29.795 | 32.700 | 100.891 | 193.468 | 476.128 | Hayasa dev.13 |
| [liquid](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Liquid/layout.liquid) | 3902 | 1385.273 | 1526.526 | 1070.321 | — | 2713.861 | 4387.941 | Prism |
| [llvm](https://github.com/llvm-mirror/llvm/blob/2c4ca6832fa6b306ee6a7010bfb80a3f2596f824/test/CodeGen/X86/vec_split.ll) | 3500 | 250.583 | 244.616 | 241.394 | 554.607 | 1519.126 | 951.669 | Prism |
| [log](https://github.com/logpai/loghub/blob/dd61d0952749ee7963bde24220d1be5ede023033/HPC/HPC_2k.log) | 15926 | 1384.643 | 1432.542 | 1313.327 | — | 3311.397 | 11988.696 | Prism |
| [logo](https://github.com/inexorabletash/jslogo/blob/26dfcac41daa4477182ce7c1a00acbd913ab5fd5/examples.txt) | 1413 | 91.069 | 101.201 | — | — | 357.800 | 628.270 | Hayasa dev.13 |
| [lua](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Lua/vidya-file-modder.pd_lua) | 3211 | 311.291 | 334.708 | 291.429 | 427.285 | 1327.638 | 2579.003 | Prism |
| [luau](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Luau/ser.luau) | 3940 | 273.531 | 321.930 | — | — | 1390.801 | 2512.461 | Hayasa dev.13 |
| [make](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Makefile/file-icons.make) | 3374 | 249.046 | 283.433 | 206.488 | 276.614 | 870.702 | 911.440 | Prism |
| [markdown](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Markdown/csharp6.workbook) | 4626 | 505.868 | 547.295 | 1451.723 | 163.460 | 6347.076 | 10252.766 | Highlight.js |
| [marko](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Marko/rgb-sliders.marko) | 893 | 242.528 | 281.646 | — | — | 1188.229 | 4063.180 | Hayasa dev.13 |
| [matlab](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/MATLAB/fit_adapt_linear.m) | 3448 | 281.898 | 319.513 | 462.814 | 897.141 | 898.497 | 2652.560 | Hayasa dev.13 |
| [mdc](https://github.com/nuxt/content/blob/807b28c71d79ad926b9b95e2f10f04abb8ed4cab/docs/content/docs/4.utils/4.query-collection-search-sections.md) | 3685 | 675.651 | 747.603 | — | — | 2366.204 | 33939.177 | Hayasa dev.13 |
| [mdx](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/MDX/sample.mdx) | 3077 | 722.630 | 754.612 | — | — | 8085.568 | 6862.119 | Hayasa dev.13 |
| [mermaid](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Mermaid/c4c-diagram.mermaid) | 2068 | 129.724 | 126.070 | 48.300 | — | 58.903 | 212.428 | Prism |
| [mipsasm](https://github.com/pygments/pygments/blob/156d85fdd18d34427fe893527e71da91dcfb0eb5/tests/examplefiles/mips/function_with_stack.mips) | 2225 | 293.470 | 317.088 | — | 366.234 | 545.769 | 529.436 | Hayasa dev.13 |
| [mojo](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Mojo/Matmul.mojo) | 4691 | 733.864 | 736.434 | — | — | 3157.928 | 7805.974 | Hayasa dev.13 |
| [moonbit](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/MoonBit/rbtree.mbt) | 3248 | 634.014 | 744.463 | — | — | 1107.440 | 2909.204 | Hayasa dev.13 |
| [move](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Move/Main.move) | 656 | 141.330 | 117.219 | — | — | 228.631 | 357.853 | Hayasa dev.13 |
| [narrat](https://github.com/liana-p/narrat-engine/blob/5ab42d5fcd798011770093e5148baffde2cbef6f/demo-template/public/data/quest.narrat) | 2664 | 412.460 | 359.238 | — | — | 607.018 | 1270.264 | Hayasa dev.13 |
| [nextflow](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Nextflow/rnaseq.nf) | 3707 | 277.626 | 273.336 | — | — | 780.433 | 1584.735 | Hayasa dev.13 |
| [nextflow-groovy](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Nextflow/blast.nf) | 1928 | 95.410 | 91.424 | — | — | 147.528 | 318.779 | Hayasa dev.13 |
| [nginx](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Nginx/filenames/nginx.conf) | 1781 | 358.015 | 383.291 | 134.720 | 436.680 | 562.597 | 936.154 | Prism |
| [nim](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Nim/main.nim) | 1616 | 198.102 | 192.402 | 213.641 | 300.632 | 1480.031 | 2237.756 | Hayasa dev.13 |
| [nix](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Nix/nginx.nix) | 2448 | 218.492 | 285.953 | 217.776 | 602.219 | 1244.182 | 1685.277 | Prism |
| [nushell](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Nushell/this_week_in_nu.nu) | 2489 | 297.798 | 277.632 | — | — | 1220.354 | 2062.434 | Hayasa dev.13 |
| [objective-c](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Objective-C/SBJsonParser.h) | 3530 | 152.709 | 149.753 | 45.955 | 195.424 | 377.361 | 612.006 | Prism |
| [objective-cpp](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Objective-C%2B%2B/EventHandlerMac.mm) | 15989 | 1654.726 | 1577.257 | — | — | 10427.183 | 35091.291 | Hayasa dev.13 |
| [ocaml](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/OCaml/sigset.ml) | 2175 | 380.757 | 404.037 | 77.075 | 208.367 | 857.978 | 1925.630 | Prism |
| [odin](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Odin/sample.odin) | 15974 | 2201.453 | 2429.665 | 1123.147 | — | 15173.681 | 12597.593 | Prism |
| [openscad](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/OpenSCAD/not_simple.scad) | 396 | 63.132 | 66.515 | — | 70.172 | 183.376 | 267.195 | Hayasa dev.13 |
| [pascal](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Pascal/bulls-and-cows.pascal) | 3503 | 364.203 | 488.504 | 321.070 | 491.093 | 1684.506 | 2434.463 | Prism |
| [perl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Perl/exception_handler.pl) | 3018 | 591.083 | 659.995 | 373.410 | 1078.148 | 1491.789 | 3059.909 | Prism |
| [php](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/PHP/ThriftGenerated.php) | 2051 | 253.687 | 334.449 | 477.911 | 628.048 | 1635.032 | 6301.360 | Hayasa dev.13 |
| [pkl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Pkl/SchemaGenerator.pkl) | 2594 | 139.236 | 142.974 | — | — | 527.609 | 1403.845 | Hayasa dev.13 |
| [plsql](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/PLSQL/plsqlguide.pck) | 2329 | 249.751 | 315.609 | 77.093 | — | 644.306 | 1122.468 | Prism |
| [po](https://github.com/pygments/pygments/blob/156d85fdd18d34427fe893527e71da91dcfb0eb5/tests/examplefiles/pot/de.MoinMoin.po) | 16054 | 460.389 | 477.152 | 456.672 | — | 1986.605 | 2125.566 | Prism |
| [polar](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Polar/gitcloud.polar) | 3224 | 269.167 | 279.855 | — | — | 700.895 | 1040.285 | Hayasa dev.13 |
| [postcss](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/PostCSS/sample.postcss) | 2165 | 456.969 | 457.634 | — | — | 755.958 | 1360.664 | Hayasa dev.13 |
| [powerquery](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Power%20Query/fnMxToolboxLookup.pq) | 4452 | 384.888 | 459.609 | 326.617 | — | 2261.772 | 2865.459 | Prism |
| [powershell](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/PowerShell/ZLocation.psd1) | 3168 | 132.188 | 164.080 | 75.651 | 193.864 | 1254.976 | 1493.272 | Prism |
| [prisma](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Prisma/now-example-schema.prisma) | 2624 | 209.631 | 219.186 | — | — | 414.199 | 475.883 | Hayasa dev.13 |
| [prolog](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Prolog/logic-problem.pro) | 1771 | 334.185 | 342.962 | 134.566 | 437.533 | 705.455 | 1108.969 | Prism |
| [proto](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Protocol%20Buffer/addressbook.proto) | 487 | 63.968 | 74.875 | 55.612 | 75.849 | 102.837 | 101.612 | Prism |
| [pug](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Pug/hello.pug) | 168 | 51.848 | 68.091 | 45.730 | — | 210.711 | 339.861 | Prism |
| [puppet](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Puppet/expiringhost.pp) | 843 | 83.592 | 86.097 | 70.812 | 157.133 | 206.112 | 312.273 | Prism |
| [purescript](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/PureScript/ReactiveJQueryTest.purs) | 3500 | 382.574 | 422.258 | 373.874 | — | 877.924 | 2294.332 | Prism |
| [python](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Python/backstage.fcgi) | 3555 | 314.544 | 373.658 | 354.952 | 489.280 | 2766.458 | 12356.593 | Hayasa dev.13 |
| [qml](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/QML/common.qbs) | 7327 | 562.326 | 627.958 | 1008.645 | 1140.714 | 4734.790 | 12519.458 | Hayasa dev.13 |
| [qmldir](https://github.com/qt/qtdeclarative/blob/131e9a6b10cfbadf4b6e9f661b568fe91954a1ea/tests/auto/quickcontrols/customization/data/styles/identified/qmldir) | 1673 | 176.564 | 185.197 | — | — | 305.975 | 283.619 | Hayasa dev.13 |
| [qss](https://github.com/ColinDuquesnoy/QDarkStyleSheet/blob/6f3962e63749893f951be73ebfec93e83fffebf2/qdarkstyle/dark/darkstyle.qss) | 15974 | 1107.218 | 1234.362 | — | — | 2567.482 | 3416.461 | Hayasa dev.13 |
| [r](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/R/filenames/expr-dist) | 4129 | 466.381 | 422.173 | 255.403 | 1056.893 | 1015.830 | 2389.644 | Prism |
| [racket](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Racket/scribble.scrbl) | 1095 | 185.044 | 180.618 | 37.992 | — | 871.137 | 1086.873 | Prism |
| [raku](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Raku/ANSIColor.pm) | 3683 | 573.136 | 612.532 | — | — | 792.357 | 961.097 | Hayasa dev.13 |
| [razor](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/HTML%2BRazor/Index.cshtml) | 1908 | 515.071 | 536.682 | 274.073 | — | 1077.240 | 1447.559 | Prism |
| [reg](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Windows%20Registry%20Entries/sample.reg) | 1913 | 161.597 | 156.496 | — | — | 385.682 | 462.632 | Hayasa dev.13 |
| [regexp](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Regular%20Expression/modeline-vim.regexp) | 241 | 101.647 | 100.168 | 63.608 | — | 170.144 | 239.132 | Prism |
| [rel](https://github.com/relationalai-oss/relationalai-sdk-python/blob/fdea5fdec84231ae0bb3f2bfd32ed84e962052ae/integration_tests/test_query.py) | 32 | 13.674 | 13.957 | — | — | 11.203 | 14.886 | Shiki JS |
| [riscv](https://github.com/riscv-software-src/riscv-tests/blob/61d7d4863db26c864aeeb84c8381b614b762085e/isa/rv64uzbb/orn.S) | 3490 | 426.021 | 413.173 | — | — | 574.518 | 1108.266 | Hayasa dev.13 |
| [ron](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/RON/config.ron) | 248 | 45.065 | 33.496 | — | — | 62.746 | 89.436 | Hayasa dev.13 |
| [rosmsg](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/ROS%20Interface/Marker.msg) | 2860 | 122.512 | 119.623 | — | — | 292.593 | 376.502 | Hayasa dev.13 |
| [rst](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/reStructuredText/HACKING.rst.txt) | 15880 | 821.518 | 1837.427 | — | — | 891.153 | 3800.986 | Hayasa dev.13 |
| [ruby](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Ruby/filenames/Dangerfile) | 3376 | 235.624 | 243.062 | 281.195 | 742.363 | 1125.476 | 5922.583 | Hayasa dev.13 |
| [rust](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Rust/base64url) | 942 | 112.884 | 110.477 | 225.635 | 205.206 | 605.923 | 1798.343 | Hayasa dev.13 |
| [sas](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/SAS/proc.sas) | 405 | 64.599 | 61.249 | 76.373 | 48.782 | 37.699 | 46.815 | Shiki JS |
| [sass](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Sass/screen.sass) | 175 | 22.708 | 25.720 | 27.708 | — | 100.366 | 150.184 | Hayasa dev.13 |
| [scala](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Scala/node11.sc) | 3292 | 352.197 | 334.713 | 230.429 | 316.732 | 805.244 | 2475.350 | Prism |
| [scheme](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Scheme/fft.ss) | 2550 | 229.872 | 203.318 | 245.359 | 839.731 | 711.274 | 1136.410 | Hayasa dev.13 |
| [scss](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/SCSS/screen.scss) | 194 | 26.131 | 25.531 | 54.948 | 71.231 | 280.803 | 1171.763 | Hayasa dev.13 |
| [sdbl](https://github.com/1c-syntax/bsl-parser/blob/fc29781bec7f2e77f2c0d7bf3b25a8a21fdf7cdc/src/test/resources/sdbl/select08.sdbl) | 3231 | 414.132 | 419.882 | — | — | 1599.550 | 2647.037 | Hayasa dev.13 |
| [shaderlab](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/ShaderLab/Fog.shader) | 2693 | 363.819 | 304.441 | — | — | 933.367 | 2320.423 | Hayasa dev.13 |
| [shellscript](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Shell/filenames/.tmux.conf) | 3162 | 512.925 | 473.137 | 495.949 | 277.826 | 939.198 | 2014.066 | Highlight.js |
| [shellsession](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/ShellSession/gem-install.sh-session) | 1750 | 287.765 | 268.513 | 52.447 | 63.410 | 177.459 | 205.289 | Prism |
| [smalltalk](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Smalltalk/Dinner.st) | 2997 | 299.567 | 281.662 | 131.648 | 302.814 | 889.354 | 2274.049 | Prism |
| [solidity](https://github.com/pygments/pygments/blob/156d85fdd18d34427fe893527e71da91dcfb0eb5/tests/examplefiles/solidity/test.sol) | 2692 | 392.979 | 355.437 | 237.922 | — | 1259.202 | 2618.708 | Prism |
| [soy](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Closure%20Templates/example.soy) | 374 | 168.040 | 179.573 | 181.113 | — | 212.573 | 335.307 | Hayasa dev.13 |
| [sparql](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/SPARQL/string-matching.sparql) | 1434 | 283.840 | 250.460 | 189.270 | — | 460.412 | 684.913 | Prism |
| [splunk](https://github.com/splunk/security_content/blob/d4fb497d5314c085b8e3d1d304ae44ecba380756/detections/endpoint/7zip_commandline_to_smb_share_path.yml) | 1122 | 104.226 | 101.153 | — | — | 387.222 | 876.319 | Hayasa dev.13 |
| [sql](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/SQL/videodb.ddl) | 2015 | 190.570 | 192.887 | 149.428 | 227.404 | 4276.325 | 6066.950 | Prism |
| [ssh-config](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/SSH%20Config/filenames/ssh_config) | 396 | 18.314 | 19.463 | — | — | 54.160 | 59.063 | Hayasa dev.13 |
| [stata](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Stata/regress_example.do) | 385 | 46.985 | 40.912 | 22.110 | 26.255 | 197.665 | 514.384 | Prism |
| [stylus](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Stylus/demo.styl) | 431 | 101.345 | 97.641 | 126.351 | 120.076 | 358.354 | 796.486 | Hayasa dev.13 |
| [surrealql](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/SurrealQL/expressions.surql) | 887 | 91.724 | 89.092 | — | — | 485.901 | 1578.087 | Hayasa dev.13 |
| [svelte](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Svelte/TodoMVC.svelte) | 4496 | 986.974 | 1044.804 | — | — | 12055.614 | 17285.852 | Hayasa dev.13 |
| [swift](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Swift/section-59.swift) | 700 | 72.916 | 79.903 | 59.100 | 191.884 | 878.898 | 1716.228 | Prism |
| [system-verilog](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/SystemVerilog/endpoint_phy_wrapper.svh) | 6115 | 808.560 | 832.745 | — | — | 6463.107 | 9743.553 | Hayasa dev.13 |
| [systemd](https://github.com/systemd/systemd/blob/2a0edfffabc925670f878c9b0066fe7c3afe843d/units/systemd-journald.service.in) | 2881 | 130.140 | 124.281 | 139.040 | 210.136 | 362.152 | 416.020 | Hayasa dev.13 |
| [talonscript](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Talon/find_and_replace.talon) | 2612 | 240.067 | 270.936 | — | — | 570.409 | 796.146 | Hayasa dev.13 |
| [tasl](https://github.com/underlay/tasl/blob/e0350ff0317f3030dc260e8efbccd5824ea20308/test/mapping-schema.tasl) | 936 | 207.171 | 245.610 | — | — | 228.573 | 266.523 | Hayasa dev.13 |
| [tcl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Tcl/stream-0.1.tm) | 4700 | 673.896 | 672.193 | 482.949 | 640.424 | 905.194 | 1545.052 | Prism |
| [templ](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/templ/posts.templ) | 1126 | 308.024 | 421.656 | — | — | 1023.981 | 1697.706 | Hayasa dev.13 |
| [terraform](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/HCL/main.tf) | 3164 | 196.342 | 244.730 | — | — | 1545.531 | 2074.060 | Hayasa dev.13 |
| [tex](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/TeX/perl.toc) | 1124 | 181.314 | 171.871 | 83.116 | 123.128 | 78.050 | 154.001 | Shiki JS |
| [toml](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/TOML/filenames/uv.lock) | 1548 | 95.482 | 89.459 | 105.974 | 137.066 | 283.862 | 416.972 | Hayasa dev.13 |
| [ts-tags](https://github.com/lit/lit/blob/b17fb14470c69a68205c10b69451883da07f4dde/examples/nextjs-v13/src/simple-greeter.ts) | 1396 | 428.666 | 465.125 | — | — | 3393.766 | 7491.149 | Hayasa dev.13 |
| [tsv](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/TSV/z.vcf) | 1032 | 15.011 | 17.681 | — | — | 72.719 | 71.812 | Hayasa dev.13 |
| [tsx](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/TSX/require.tsx) | 10885 | 1391.232 | 2049.094 | 2581.874 | 3465.269 | 15878.993 | 12781.481 | Hayasa dev.13 |
| [turtle](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Turtle/rdf-syntax-grammar.ttl) | 350 | 45.990 | 53.585 | 34.573 | — | 53.234 | 65.226 | Prism |
| [twig](https://github.com/twigphp/Twig/blob/c7a9e141452aac46d7dabc7afabc5e2c00f63ad0/tests/Loader/Fixtures/inheritance/array_inheritance_valid_parent.html.twig) | 112 | 59.464 | 58.832 | 26.499 | 61.853 | 69.477 | 133.049 | Prism |
| [typescript](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/TypeScript/cache.ts) | 2868 | 408.233 | 385.622 | 634.574 | 1087.050 | 6744.076 | 15427.015 | Hayasa dev.13 |
| [typespec](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/TypeSpec/petstore.tsp) | 1459 | 202.239 | 237.224 | — | — | 629.343 | 1204.606 | Hayasa dev.13 |
| [typst](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Typst/fiction.typ) | 5459 | 1079.797 | 1051.833 | — | — | 2271.932 | 12941.064 | Hayasa dev.13 |
| [v](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/V/nbody.v) | 3766 | 582.345 | 613.847 | 560.222 | — | 1793.107 | 5915.359 | Prism |
| [vala](https://github.com/GNOME/vala/blob/f9cc077c678b583c002b4c9ef191764c84b5631c/vala/valaswitchlabel.vala) | 3496 | 335.938 | 319.903 | 223.375 | 207.030 | 722.073 | 834.757 | Highlight.js |
| [vb](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Visual%20Basic%20.NET/Module1.vb) | 261 | 21.229 | 20.287 | 16.799 | 18.495 | 298.039 | 188.138 | Prism |
| [verilog](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Verilog/button_debounce.v) | 3334 | 230.132 | 231.166 | 126.525 | 270.310 | 559.183 | 859.832 | Prism |
| [vhdl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/VHDL/foo.vhd) | 217 | 59.031 | 68.738 | 27.026 | 22.105 | 163.324 | 305.034 | Highlight.js |
| [viml](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Vim%20script/settings.vimrc) | 2540 | 203.903 | 234.163 | 242.178 | 285.090 | 1829.411 | 4668.856 | Hayasa dev.13 |
| [vue](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Vue/pre-processors.vue) | 467 | 168.124 | 220.691 | — | — | 629.486 | 992.671 | Hayasa dev.13 |
| [vue-html](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Vue/basic.vue) | 47 | 21.158 | 23.160 | — | — | 35.674 | 59.954 | Hayasa dev.13 |
| [vue-vine](https://github.com/vue-vine/vue-vine/blob/4619dec971d8c2458ecdfa94c7d3764e23f54db3/packages/e2e-vite/src/fixtures/vine-model-modifiers.vine.ts) | 3655 | 948.949 | 992.508 | — | — | 2045.963 | 3566.333 | Hayasa dev.13 |
| [vyper](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Vyper/crowdfund.vy) | 1595 | 227.955 | 210.426 | — | — | 1478.851 | 3116.259 | Hayasa dev.13 |
| [wasm](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/WebAssembly/local-cse.wast) | 2922 | 242.388 | 241.365 | 313.934 | 1034.515 | 817.499 | 2153.800 | Hayasa dev.13 |
| [wenyan](https://github.com/wenyan-lang/wenyan/blob/97f0a4b8c5a815467c5c2cac08215d722efde208/examples/quine.wy) | 3725 | 235.635 | 312.818 | — | — | 342.671 | 753.085 | Hayasa dev.13 |
| [wgsl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/WGSL/animate_shader.wgsl) | 1632 | 254.630 | 257.441 | 252.369 | — | 678.923 | 2004.924 | Prism |
| [wikitext](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Wikitext/mediawiki.mediawiki) | 5349 | 770.902 | 971.236 | 195.608 | — | 293.024 | 5320.691 | Prism |
| [wit](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/WebAssembly%20Interface%20Type/wasi-io.wit) | 10599 | 674.193 | 701.923 | — | — | 1578.340 | 2196.061 | Hayasa dev.13 |
| [wolfram](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Wolfram%20Language/WSTP.wlt) | 3636 | 392.216 | 440.038 | 357.940 | 1116.478 | 2155.966 | 19666.635 | Prism |
| [xml](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/XML/namespace-strict.sch) | 3522 | 387.013 | 460.836 | 267.080 | 507.517 | 385.831 | 491.870 | Prism |
| [xsl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/XSLT/test.xslt) | 547 | 136.690 | 155.130 | 97.443 | 183.732 | 156.070 | 158.379 | Prism |
| [yaml](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/YAML/filenames/CITATION.cff) | 3742 | 379.955 | 401.126 | 311.304 | 729.369 | 4635.852 | 1989.562 | Prism |
| [zenscript](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/ZenScript/sample.zs) | 3948 | 529.983 | 539.515 | — | — | 920.074 | 1356.470 | Hayasa dev.13 |
| [zig](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Zig/cat.zig) | 1906 | 306.635 | 298.401 | 386.433 | — | 743.653 | 2012.732 | Hayasa dev.13 |
