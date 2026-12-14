## Pairwise results

Totals sum the per-language medians in milliseconds over each matched set. The last two columns exclude differences within 5% of the other renderer. This band is descriptive, not a confidence interval.

| Comparison | Inputs | Hayasa dev.12 | Other | Hayasa wins | >5% faster | >5% slower |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Hayasa dev.11 | 235 | 96.10 | 119.39 | 209 | 185 | 9 |
| Prism | 135 | 49.30 | 41.04 | 43 | 34 | 87 |
| Highlight.js | 106 | 35.08 | 158.86 | 82 | 79 | 22 |
| Shiki JS | 235 | 96.10 | 429.18 | 215 | 212 | 18 |
| Shiki WASM | 235 | 96.10 | 838.48 | 228 | 227 | 5 |

## All engines on the same 100 inputs

| Comparison | Inputs | Hayasa dev.12 | Other | Hayasa wins | >5% faster | >5% slower |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Hayasa dev.11 | 100 | 33.18 | 41.75 | 87 | 73 | 5 |
| Prism | 100 | 33.18 | 29.61 | 36 | 29 | 62 |
| Highlight.js | 100 | 33.18 | 156.56 | 76 | 74 | 22 |
| Shiki JS | 100 | 33.18 | 207.76 | 93 | 92 | 6 |
| Shiki WASM | 100 | 33.18 | 392.23 | 96 | 96 | 3 |

Hayasa had the lowest median on 131 of 235 inputs among available engines, including 34 of 100 with every engine available. The previous version is a control.

## Per-language HTML rendering in microseconds

| Language | Bytes | Hayasa dev.12 | Hayasa dev.11 | Prism | Highlight.js | Shiki JS | Shiki WASM | Fastest |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| [abap](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/ABAP/cl_csv_parser.abap) | 8239 | 1032.806 | 1160.511 | 424.912 | â€” | 9820.562 | 16343.802 | Prism |
| [actionscript-3](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/ActionScript/TextFieldUtil.as) | 4222 | 358.042 | 649.637 | 363.022 | 493.538 | 684.237 | 1454.248 | Hayasa dev.12 |
| [ada](https://github.com/pygments/pygments/blob/156d85fdd18d34427fe893527e71da91dcfb0eb5/tests/examplefiles/ada/test.adb) | 5145 | 508.532 | 593.684 | 550.808 | 942.543 | 2436.190 | 5974.000 | Hayasa dev.12 |
| [angular-html](https://github.com/angular/components/blob/97340d67a23d4e069926b8e88cbbb22734997e53/src/components-examples/aria/toolbar/toolbar-select-and-combobox/toolbar-select-and-combobox-example.html) | 3403 | 671.049 | 961.833 | â€” | â€” | 7048.986 | 7296.942 | Hayasa dev.12 |
| [angular-ts](https://github.com/angular/components/blob/97340d67a23d4e069926b8e88cbbb22734997e53/src/components-examples/cdk-experimental/popover-edit/cdk-popover-edit-cdk-table-flex/cdk-popover-edit-cdk-table-flex-example.ts) | 3456 | 876.211 | 1150.444 | â€” | â€” | 10304.905 | 19186.216 | Hayasa dev.12 |
| [apache](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/ApacheConf/filenames/.htaccess) | 1244 | 227.242 | 435.590 | 89.588 | 323.425 | 368.841 | 729.964 | Prism |
| [apex](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Apex/EmailUtils.cls) | 4145 | 399.636 | 438.251 | 392.214 | â€” | 3864.026 | 3729.151 | Prism |
| [apl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/APL/DeepakChopra.apl) | 623 | 89.993 | 137.541 | 40.777 | â€” | 283.155 | 1052.860 | Prism |
| [applescript](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/AppleScript/Crazy%20Message%20Text.applescript) | 3691 | 379.216 | 626.517 | 227.995 | 487.956 | 2691.196 | 6960.765 | Prism |
| [ara](https://github.com/ara-lang/parser/blob/d33c78c1b11aa85e098259896870d82caa9ec738/examples/project/Sequence.ara) | 2896 | 448.798 | 588.326 | â€” | â€” | 777.574 | 1738.013 | Hayasa dev.12 |
| [asciidoc](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/AsciiDoc/encoding.asciidoc) | 423 | 59.174 | 52.968 | 41.445 | 22.762 | 556.816 | 619.716 | Highlight.js |
| [asm](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Assembly/lib.inc) | 3113 | 769.503 | 748.421 | â€” | â€” | 11917.290 | 13875.026 | Hayasa dev.12 |
| [astro](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Astro/index.astro) | 1784 | 406.803 | 659.965 | â€” | â€” | 1822.732 | 3860.481 | Hayasa dev.12 |
| [awk](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Awk/test.awk) | 4528 | 281.470 | 291.705 | 240.352 | 592.829 | 743.449 | 1745.532 | Prism |
| [ballerina](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Ballerina/var.bal) | 905 | 107.413 | 174.033 | â€” | â€” | 754.112 | 1289.151 | Hayasa dev.12 |
| [bat](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Batchfile/filenames/gradlew.bat) | 2803 | 331.901 | 465.302 | 332.963 | 410.577 | 1500.287 | 2135.586 | Hayasa dev.12 |
| [beancount](https://github.com/beancount/beancount/blob/a8dfa67d85d93412a5873844789f7b619f9132e1/examples/vesting/vesting.beancount) | 3839 | 427.447 | 685.274 | â€” | â€” | 760.416 | 987.622 | Hayasa dev.12 |
| [berry](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Berry/berry_schema_validator.be) | 7933 | 993.635 | 1535.258 | â€” | â€” | 2600.141 | 3354.716 | Hayasa dev.12 |
| [bibtex](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/BibTeX/citations.bib) | 869 | 129.195 | 213.535 | â€” | â€” | 56.358 | 160.498 | Shiki JS |
| [bicep](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Bicep/201-1vm-2nics-2subnets-1vnet.bicep) | 3543 | 255.457 | 276.490 | 318.255 | â€” | 549.001 | 1200.972 | Hayasa dev.12 |
| [bird2](https://github.com/CZ-NIC/bird/blob/6fe4519730c1d8613e2ee4d605e036c1eeb34ba7/bird.conf) | 1040 | 245.974 | 299.487 | â€” | â€” | 1515.948 | 1750.146 | Hayasa dev.12 |
| [blade](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Blade/hello.blade) | 334 | 163.153 | 194.549 | â€” | â€” | 279.843 | 701.537 | Hayasa dev.12 |
| [bsl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/1C%20Enterprise/Catalog.%D0%A2%D0%BE%D0%B2%D0%B0%D1%80%D1%8B.Command.%D0%9F%D0%B5%D1%87%D0%B0%D1%82%D1%8C%D0%9F%D1%80%D0%B0%D0%B9%D1%81%D0%9B%D0%B8%D1%81%D1%82%D0%B0.CommandModule.bsl) | 4623 | 677.561 | 838.833 | 195.143 | 543.777 | 26709.515 | 8025.314 | Prism |
| [c](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/C/rdiscount.c) | 3277 | 411.282 | 438.139 | 332.419 | 911.842 | 2203.788 | 6556.175 | Prism |
| [c3](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/C3/example.c3) | 4484 | 570.407 | 858.209 | â€” | â€” | 1250.451 | 3625.890 | Hayasa dev.12 |
| [cadence](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Cadence/setup_account.cdc) | 1145 | 86.522 | 148.135 | â€” | â€” | 393.562 | 778.052 | Hayasa dev.12 |
| [cairo](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Cairo/pizza_factory.cairo) | 3002 | 261.331 | 291.980 | â€” | â€” | 276.422 | 647.128 | Hayasa dev.12 |
| [clarity](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Clarity/cost-voting.clar) | 11521 | 1765.158 | 2170.212 | â€” | â€” | 2463.216 | 3778.763 | Hayasa dev.12 |
| [clojure](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Clojure/validate-and-format.bb) | 1282 | 203.661 | 298.709 | 124.634 | 546.925 | 700.875 | 1143.405 | Prism |
| [cmake](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/CMake/sample5.cmake) | 4624 | 507.057 | 582.924 | 322.812 | 389.653 | 1967.799 | 2095.927 | Prism |
| [cobol](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/COBOL/simple.cpy) | 231 | 33.573 | 38.330 | 34.674 | â€” | 1761.240 | 1363.735 | Hayasa dev.12 |
| [codeowners](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/CODEOWNERS/filenames/CODEOWNERS) | 962 | 41.532 | 40.236 | â€” | â€” | 67.582 | 79.057 | Hayasa dev.12 |
| [codeql](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/CodeQL/qll-sample2.qll) | 3946 | 582.061 | 714.036 | â€” | â€” | 1261.489 | 4868.938 | Hayasa dev.12 |
| [coffee](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/CoffeeScript/xipd.coffee) | 2901 | 627.217 | 765.579 | 801.217 | 856.905 | 3015.458 | 5493.972 | Hayasa dev.12 |
| [common-lisp](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Common%20Lisp/macros-advanced.cl) | 3266 | 680.868 | 756.310 | 367.517 | 1084.769 | 4531.285 | 9401.721 | Prism |
| [coq](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Rocq%20Prover/JsNumber.v) | 3217 | 416.817 | 662.103 | 145.814 | 332.138 | 851.213 | 1709.647 | Prism |
| [cpp](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/C%2B%2B/utils.h) | 3412 | 194.220 | 207.389 | 237.569 | 582.680 | 3095.334 | 6530.859 | Hayasa dev.12 |
| [crystal](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Crystal/const_spec.cr) | 2546 | 311.589 | 405.875 | 328.508 | 381.337 | 1009.650 | 2423.150 | Hayasa dev.12 |
| [csharp](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/C%23/_CodeSugarIO.DriveInfo.cs.pp) | 3070 | 323.228 | 349.047 | 516.110 | 674.803 | 13145.762 | 4030.218 | Hayasa dev.12 |
| [css](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/CSS/bootstrap.min.css) | 15630 | 1430.094 | 1615.439 | 1203.733 | 5470.684 | 12157.475 | 46340.676 | Prism |
| [csv](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/CSV/cars.csv) | 68 | 2.214 | 2.762 | 10.670 | â€” | 28.588 | 25.285 | Hayasa dev.12 |
| [cue](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/CUE/kube.cue) | 2156 | 353.903 | 558.017 | 221.375 | â€” | 1011.020 | 2782.229 | Prism |
| [cypher](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Cypher/db_export_res.cypher) | 2131 | 391.161 | 519.794 | 282.017 | â€” | 918.185 | 3169.593 | Prism |
| [d](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/D/arrayops.d) | 4599 | 885.855 | 1105.830 | 590.682 | 635.574 | 2782.379 | 14648.784 | Prism |
| [dart](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Dart/equals.freezed.dart) | 3584 | 435.260 | 673.366 | 396.979 | 781.280 | 1145.093 | 2515.104 | Prism |
| [dax](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/DAX/query-define-measures.dax) | 3194 | 263.523 | 429.621 | 190.045 | â€” | 1341.863 | 885.301 | Prism |
| [desktop](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/desktop/example.desktop) | 433 | 79.944 | 92.472 | â€” | 128.070 | 234.182 | 179.156 | Hayasa dev.12 |
| [diff](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Diff/dude-thing-okay--001.patch) | 121 | 12.725 | 13.520 | 4.248 | 13.004 | 15.903 | 20.481 | Prism |
| [docker](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Dockerfile/filenames/Dockerfile) | 1503 | 186.969 | 300.007 | 71.865 | 436.176 | 101.279 | 214.890 | Prism |
| [dotenv](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Dotenv/filenames/.env.testing) | 2243 | 85.515 | 104.771 | â€” | â€” | 205.678 | 341.070 | Hayasa dev.12 |
| [dream-maker](https://github.com/Baystation12/Baystation12/blob/0c2ac8c2823646981e0749d3eecd02a8a1337cd2/code/game/objects/items/weapons/circuitboards/machinery/household.dm) | 3501 | 412.466 | 623.070 | â€” | â€” | 1393.861 | 2830.911 | Hayasa dev.12 |
| [edge](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Edge/pricing.edge) | 5788 | 1143.072 | 1551.730 | â€” | â€” | 2722.169 | 4943.894 | Hayasa dev.12 |
| [elixir](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Elixir/function.ex) | 1163 | 171.075 | 282.074 | 130.296 | 237.734 | 491.163 | 1322.878 | Prism |
| [elm](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Elm/Basic.elm) | 4031 | 672.417 | 841.429 | 458.459 | 631.358 | 1295.914 | 3547.289 | Prism |
| [emacs-lisp](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Emacs%20Lisp/filenames/_emacs) | 2416 | 444.010 | 477.049 | â€” | â€” | 2804.262 | 5222.144 | Hayasa dev.12 |
| [erb](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/HTML%2BERB/index.html.erb) | 1009 | 165.190 | 238.235 | 313.312 | 707.453 | 887.990 | 1641.933 | Hayasa dev.12 |
| [erlang](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Erlang/record_utils.erl) | 3679 | 502.863 | 487.755 | 538.534 | 1181.548 | 1632.005 | 4908.906 | Hayasa dev.12 |
| [fennel](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Fennel/repl.fnl) | 11056 | 1584.490 | 2013.340 | â€” | â€” | 4864.903 | 7980.822 | Hayasa dev.12 |
| [fish](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/fish/funced.fish) | 2868 | 240.480 | 237.189 | â€” | â€” | 872.342 | 1637.576 | Hayasa dev.12 |
| [fluent](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Fluent/call_expressions.ftl) | 2012 | 407.429 | 559.933 | â€” | â€” | 421.771 | 480.487 | Hayasa dev.12 |
| [fortran-fixed-form](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Fortran/sample1.f) | 340 | 44.862 | 65.860 | 30.634 | 66.632 | 533.584 | 973.012 | Prism |
| [fortran-free-form](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Fortran/m_finite_differences.fpp) | 2938 | 427.317 | 556.289 | 223.521 | 245.741 | 2729.461 | 7892.381 | Prism |
| [fsharp](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/F%23/JsonSerializer.fs) | 3521 | 388.905 | 695.396 | 339.395 | 592.740 | 4043.647 | 3386.160 | Prism |
| [gdresource](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Godot%20Resource/default.tres) | 3436 | 315.702 | 300.470 | â€” | â€” | 1319.191 | 1318.651 | Hayasa dev.12 |
| [gdscript](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/GDScript/grid.gd) | 4256 | 1014.834 | 1223.640 | 654.262 | â€” | 3059.084 | 8013.156 | Prism |
| [gdshader](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/GDShader/stylized_grass.gdshader) | 3453 | 452.683 | 704.074 | â€” | â€” | 1024.139 | 1705.297 | Hayasa dev.12 |
| [genie](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Genie/web.gs) | 2238 | 276.194 | 424.271 | â€” | â€” | 655.589 | 742.944 | Hayasa dev.12 |
| [gherkin](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Gherkin/resources.story) | 645 | 75.352 | 76.085 | 49.452 | 105.909 | 148.253 | 290.243 | Prism |
| [git-commit](https://github.com/shikijs/textmate-grammars-themes/commit/8f1828ebccc57930cf0adde9b35ae929584fe191) | 45 | 3.892 | 4.334 | â€” | â€” | 6.473 | 6.183 | Hayasa dev.12 |
| [git-rebase](https://github.com/shikijs/textmate-grammars-themes/commit/8f1828ebccc57930cf0adde9b35ae929584fe191) | 58 | 4.739 | 5.390 | â€” | â€” | 6.192 | 7.045 | Hayasa dev.12 |
| [gleam](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Gleam/contributor.gleam) | 1937 | 189.955 | 191.715 | â€” | â€” | 370.650 | 860.574 | Hayasa dev.12 |
| [glimmer-js](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Glimmer%20JS/template-only.gjs) | 3031 | 583.764 | 747.649 | â€” | â€” | 1006.860 | 2242.327 | Hayasa dev.12 |
| [glimmer-ts](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Glimmer%20TS/class.gts) | 2031 | 546.413 | 671.810 | â€” | â€” | 1608.033 | 3863.631 | Hayasa dev.12 |
| [glsl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/GLSL/pntriangles.tesc) | 3608 | 355.750 | 366.798 | 328.424 | 325.607 | 2615.738 | 6933.993 | Highlight.js |
| [gn](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/GN/isolate.gni) | 4946 | 413.833 | 428.864 | 390.228 | â€” | 1335.007 | 1148.116 | Prism |
| [gnuplot](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Gnuplot/surface1.16.gnu) | 2205 | 206.953 | 221.279 | â€” | â€” | 975.247 | 2592.095 | Hayasa dev.12 |
| [go](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Go/oapi-codegen.go) | 1158 | 91.438 | 99.716 | 56.760 | 138.318 | 509.589 | 978.468 | Prism |
| [graphql](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/GraphQL/schema-kitchen-sink.graphqls) | 1909 | 359.913 | 416.072 | 375.364 | 615.795 | 781.698 | 921.689 | Hayasa dev.12 |
| [groovy](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Groovy/filenames/Jenkinsfile) | 939 | 107.475 | 124.808 | 120.105 | 156.308 | 560.010 | 950.133 | Hayasa dev.12 |
| [hack](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Hack/Recipe.hh) | 2855 | 504.732 | 621.365 | â€” | â€” | 1749.307 | 19902.138 | Hayasa dev.12 |
| [haml](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Haml/buttons.html.haml.deface) | 1189 | 387.771 | 462.667 | 216.489 | 345.385 | 433.576 | 1894.000 | Prism |
| [handlebars](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Handlebars/each.hbs) | 219 | 123.235 | 162.086 | 90.942 | 236.944 | 126.750 | 259.318 | Prism |
| [haskell](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Haskell/maze-solving.hs) | 2626 | 257.504 | 302.361 | 359.802 | 510.514 | 984.108 | 2927.188 | Hayasa dev.12 |
| [haxe](https://github.com/HaxeFoundation/haxe/blob/12831532bb78e38acebbb9d11c595e5c18afaf9b/std/hl/Type.hx) | 3500 | 399.932 | 698.825 | 381.470 | 658.464 | 1659.857 | 3245.989 | Prism |
| [hcl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/HCL/example.hcl) | 74 | 14.549 | 22.085 | 12.481 | â€” | 33.414 | 65.274 | Prism |
| [hjson](https://github.com/hjson/hjson/blob/414a9871b82ce80d8b140e30ff3458706904c160/testCases/pass1_result.hjson) | 1204 | 148.046 | 144.314 | â€” | â€” | 524.398 | 620.448 | Hayasa dev.12 |
| [hlsl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/HLSL/bloom.cginc) | 2640 | 519.994 | 643.889 | 356.401 | â€” | 830.043 | 2267.496 | Prism |
| [html](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/HTML/Crear_logo.hta) | 4985 | 530.209 | 584.105 | 1014.986 | 1844.750 | 4642.546 | 10857.642 | Hayasa dev.12 |
| [html-derivative](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/HTML/pages.html) | 1551 | 141.014 | 183.732 | â€” | â€” | 2058.413 | 3161.854 | Hayasa dev.12 |
| [http](https://github.com/pygments/pygments/blob/156d85fdd18d34427fe893527e71da91dcfb0eb5/tests/examplefiles/http/http_response_example) | 3589 | 206.998 | 179.569 | 83.784 | 98158.399 | 603.575 | 828.853 | Prism |
| [hurl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Hurl/body.hurl) | 1159 | 308.820 | 340.197 | â€” | â€” | 168.443 | 236.026 | Shiki JS |
| [hxml](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/HXML/vshaxe.hxml) | 581 | 79.186 | 123.745 | â€” | â€” | 72.456 | 89.416 | Shiki JS |
| [hy](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Hy/fizzbuzz) | 394 | 69.363 | 97.774 | â€” | 247.435 | 160.230 | 179.554 | Hayasa dev.12 |
| [imba](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Imba/main.imba) | 2020 | 763.617 | 884.425 | â€” | â€” | 1770.619 | 5955.971 | Hayasa dev.12 |
| [ini](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/INI/my.cnf) | 3534 | 529.145 | 650.112 | 152.319 | 632.310 | 361.316 | 419.265 | Prism |
| [java](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Java/generated-jooq-table.java) | 3577 | 415.730 | 429.287 | 520.834 | 805.563 | 1701.689 | 4367.489 | Hayasa dev.12 |
| [javascript](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/JavaScript/run) | 2690 | 297.090 | 291.544 | 420.398 | 1025.601 | 7917.429 | 21571.630 | Hayasa dev.12 |
| [jinja](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Jinja/home.j2) | 2451 | 818.034 | 937.061 | â€” | 913.387 | 462.371 | 624.442 | Shiki JS |
| [jison](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Jison/lex.jison) | 2889 | 690.395 | 728.974 | â€” | â€” | 1653.718 | 4768.244 | Hayasa dev.12 |
| [json](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/JSON/small.tfstate) | 3854 | 142.377 | 158.427 | 246.503 | 748.526 | 622.043 | 896.245 | Hayasa dev.12 |
| [json5](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/JSON5/package.json5) | 779 | 46.822 | 49.472 | 70.643 | 244.559 | 195.281 | 295.365 | Hayasa dev.12 |
| [jsonc](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/JSON%20with%20Comments/coc.jsonc) | 2954 | 518.308 | 494.142 | â€” | 532.022 | 469.859 | 544.343 | Shiki JS |
| [jsonl](https://github.com/openai/human-eval/blob/b9453e8f1865df0a0057a1383767caa400acfbcf/data/example_samples.jsonl) | 419 | 17.081 | 17.885 | â€” | â€” | 96.138 | 133.777 | Hayasa dev.12 |
| [jsonnet](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Jsonnet/intersection.jsonnet) | 1808 | 167.435 | 164.743 | â€” | â€” | 231.985 | 492.311 | Hayasa dev.12 |
| [jssm](https://github.com/StoneCypher/jssm/blob/5c4ab75931b1d1155162e41f5e62b7f9adf3bf72/src/machines/rapunzel.fsl) | 3517 | 118.935 | 137.639 | â€” | â€” | 231.313 | 580.503 | Hayasa dev.12 |
| [jsx](https://github.com/pygments/pygments/blob/156d85fdd18d34427fe893527e71da91dcfb0eb5/tests/examplefiles/jsx/general.jsx) | 1376 | 380.676 | 363.926 | 459.519 | 794.058 | 4163.432 | 13187.788 | Hayasa dev.12 |
| [julia](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Julia/stockcorr.jl) | 1444 | 199.416 | 307.314 | 131.943 | 194.033 | 578.097 | 2247.610 | Prism |
| [just](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Just/kitchen-sink.just) | 4466 | 2553.453 | 1926.776 | â€” | â€” | 1934.891 | 2925.871 | Shiki JS |
| [kdl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/KDL/system76-scheduler.kdl) | 2777 | 392.315 | 488.794 | â€” | â€” | 461.532 | 740.901 | Hayasa dev.12 |
| [kotlin](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Kotlin/Foo.kt) | 971 | 244.845 | 253.015 | 123.650 | 164.277 | 442.481 | 751.427 | Prism |
| [kusto](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Kusto/example-create-sflogs-table.csl) | 361 | 25.840 | 30.936 | 24.532 | â€” | 142.551 | 206.495 | Prism |
| [latex](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/TeX/authortitle.cbx) | 2921 | 539.225 | 637.399 | 231.886 | 509.270 | 1067.187 | 2507.084 | Prism |
| [lean](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Lean%204/BirthdayProblem.lean) | 3895 | 1091.448 | 1100.390 | â€” | â€” | 625.090 | 1072.708 | Shiki JS |
| [less](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Less/screen.less) | 194 | 37.374 | 34.312 | 43.164 | 122.160 | 259.306 | 357.507 | Hayasa dev.12 |
| [liquid](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Liquid/layout.liquid) | 3902 | 1664.513 | 1978.221 | 1241.494 | â€” | 2472.093 | 4990.948 | Prism |
| [llvm](https://github.com/llvm-mirror/llvm/blob/2c4ca6832fa6b306ee6a7010bfb80a3f2596f824/test/CodeGen/X86/vec_split.ll) | 3500 | 264.241 | 588.734 | 201.123 | 638.127 | 1628.614 | 1111.339 | Prism |
| [log](https://github.com/logpai/loghub/blob/dd61d0952749ee7963bde24220d1be5ede023033/HPC/HPC_2k.log) | 15926 | 1385.369 | 1643.491 | 1350.058 | â€” | 3128.005 | 12427.867 | Prism |
| [logo](https://github.com/inexorabletash/jslogo/blob/26dfcac41daa4477182ce7c1a00acbd913ab5fd5/examples.txt) | 1413 | 102.561 | 208.338 | â€” | â€” | 388.120 | 525.959 | Hayasa dev.12 |
| [lua](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Lua/vidya-file-modder.pd_lua) | 3211 | 352.143 | 366.533 | 303.607 | 449.411 | 1161.575 | 2183.620 | Prism |
| [luau](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Luau/ser.luau) | 3940 | 328.928 | 313.030 | â€” | â€” | 1449.894 | 2373.446 | Hayasa dev.12 |
| [make](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Makefile/file-icons.make) | 3374 | 271.640 | 297.401 | 211.408 | 328.246 | 798.313 | 878.391 | Prism |
| [markdown](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Markdown/csharp6.workbook) | 4626 | 624.237 | 641.802 | 1394.351 | 204.963 | 6767.467 | 10729.537 | Highlight.js |
| [marko](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Marko/rgb-sliders.marko) | 893 | 274.225 | 342.113 | â€” | â€” | 1278.415 | 3154.177 | Hayasa dev.12 |
| [matlab](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/MATLAB/fit_adapt_linear.m) | 3448 | 323.239 | 372.290 | 451.183 | 1009.183 | 1036.073 | 2880.896 | Hayasa dev.12 |
| [mdc](https://github.com/nuxt/content/blob/807b28c71d79ad926b9b95e2f10f04abb8ed4cab/docs/content/docs/4.utils/4.query-collection-search-sections.md) | 3685 | 967.921 | 821.192 | â€” | â€” | 2397.710 | 36706.626 | Hayasa dev.12 |
| [mdx](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/MDX/sample.mdx) | 3077 | 866.944 | 1165.769 | â€” | â€” | 11233.411 | 6571.318 | Hayasa dev.12 |
| [mermaid](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Mermaid/c4c-diagram.mermaid) | 2068 | 157.706 | 152.511 | 54.518 | â€” | 66.189 | 257.590 | Prism |
| [mipsasm](https://github.com/pygments/pygments/blob/156d85fdd18d34427fe893527e71da91dcfb0eb5/tests/examplefiles/mips/function_with_stack.mips) | 2225 | 334.922 | 392.090 | â€” | 388.542 | 638.933 | 603.084 | Hayasa dev.12 |
| [mojo](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Mojo/Matmul.mojo) | 4691 | 802.787 | 1094.651 | â€” | â€” | 4073.943 | 9276.325 | Hayasa dev.12 |
| [moonbit](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/MoonBit/rbtree.mbt) | 3248 | 622.183 | 943.654 | â€” | â€” | 1236.983 | 3212.632 | Hayasa dev.12 |
| [move](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Move/Main.move) | 656 | 143.850 | 225.779 | â€” | â€” | 270.400 | 417.701 | Hayasa dev.12 |
| [narrat](https://github.com/liana-p/narrat-engine/blob/5ab42d5fcd798011770093e5148baffde2cbef6f/demo-template/public/data/quest.narrat) | 2664 | 363.471 | 567.507 | â€” | â€” | 700.071 | 1286.873 | Hayasa dev.12 |
| [nextflow](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Nextflow/rnaseq.nf) | 3707 | 320.311 | 370.969 | â€” | â€” | 873.512 | 1489.372 | Hayasa dev.12 |
| [nextflow-groovy](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Nextflow/blast.nf) | 1928 | 104.874 | 132.413 | â€” | â€” | 188.725 | 336.454 | Hayasa dev.12 |
| [nginx](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Nginx/filenames/nginx.conf) | 1781 | 454.783 | 478.941 | 148.739 | 416.546 | 634.754 | 1025.605 | Prism |
| [nim](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Nim/main.nim) | 1616 | 234.882 | 323.084 | 248.346 | 360.397 | 1574.290 | 2536.189 | Hayasa dev.12 |
| [nix](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Nix/nginx.nix) | 2448 | 243.022 | 261.706 | 205.923 | 637.097 | 1143.024 | 1681.266 | Prism |
| [nushell](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Nushell/this_week_in_nu.nu) | 2489 | 307.875 | 393.049 | â€” | â€” | 1279.969 | 2055.870 | Hayasa dev.12 |
| [objective-c](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Objective-C/SBJsonParser.h) | 3530 | 187.593 | 416.396 | 55.863 | 243.673 | 416.084 | 678.749 | Prism |
| [objective-cpp](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Objective-C%2B%2B/EventHandlerMac.mm) | 15989 | 1697.923 | 2588.242 | â€” | â€” | 10645.250 | 32773.022 | Hayasa dev.12 |
| [ocaml](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/OCaml/sigset.ml) | 2175 | 453.719 | 504.788 | 86.709 | 251.115 | 948.939 | 1564.377 | Prism |
| [odin](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Odin/sample.odin) | 15974 | 2320.465 | 3155.257 | 1247.806 | â€” | 17010.678 | 14929.418 | Prism |
| [openscad](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/OpenSCAD/not_simple.scad) | 396 | 76.490 | 108.582 | â€” | 89.388 | 203.916 | 316.109 | Hayasa dev.12 |
| [pascal](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Pascal/bulls-and-cows.pascal) | 3503 | 429.830 | 464.256 | 411.489 | 583.373 | 1603.685 | 2680.586 | Prism |
| [perl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Perl/exception_handler.pl) | 3018 | 587.815 | 822.845 | 488.387 | 1279.020 | 1458.925 | 3679.010 | Prism |
| [php](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/PHP/ThriftGenerated.php) | 2051 | 287.799 | 306.843 | 570.942 | 743.418 | 1756.013 | 5369.882 | Hayasa dev.12 |
| [pkl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Pkl/SchemaGenerator.pkl) | 2594 | 164.850 | 167.499 | â€” | â€” | 556.952 | 1403.254 | Hayasa dev.12 |
| [plsql](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/PLSQL/plsqlguide.pck) | 2329 | 294.139 | 339.758 | 89.301 | â€” | 635.821 | 941.098 | Prism |
| [po](https://github.com/pygments/pygments/blob/156d85fdd18d34427fe893527e71da91dcfb0eb5/tests/examplefiles/pot/de.MoinMoin.po) | 16054 | 508.484 | 617.342 | 545.165 | â€” | 1522.762 | 2263.625 | Hayasa dev.12 |
| [polar](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Polar/gitcloud.polar) | 3224 | 303.069 | 324.149 | â€” | â€” | 607.000 | 1089.782 | Hayasa dev.12 |
| [postcss](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/PostCSS/sample.postcss) | 2165 | 510.714 | 594.179 | â€” | â€” | 800.421 | 1541.026 | Hayasa dev.12 |
| [powerquery](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Power%20Query/fnMxToolboxLookup.pq) | 4452 | 452.599 | 461.919 | 349.332 | â€” | 2175.006 | 2426.450 | Prism |
| [powershell](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/PowerShell/ZLocation.psd1) | 3168 | 166.238 | 160.958 | 95.065 | 247.763 | 1571.872 | 1362.387 | Prism |
| [prisma](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Prisma/now-example-schema.prisma) | 2624 | 216.776 | 236.703 | â€” | â€” | 426.617 | 491.222 | Hayasa dev.12 |
| [prolog](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Prolog/logic-problem.pro) | 1771 | 356.170 | 437.315 | 156.533 | 574.609 | 722.502 | 1188.920 | Prism |
| [proto](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Protocol%20Buffer/addressbook.proto) | 487 | 81.705 | 84.333 | 63.448 | 80.939 | 160.845 | 106.495 | Prism |
| [pug](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Pug/hello.pug) | 168 | 65.003 | 81.346 | 51.171 | â€” | 247.620 | 370.423 | Prism |
| [puppet](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Puppet/expiringhost.pp) | 843 | 82.609 | 169.307 | 84.397 | 161.214 | 206.082 | 341.796 | Hayasa dev.12 |
| [purescript](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/PureScript/ReactiveJQueryTest.purs) | 3500 | 450.404 | 544.983 | 445.465 | â€” | 1021.210 | 2501.187 | Prism |
| [python](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Python/backstage.fcgi) | 3555 | 393.646 | 401.618 | 364.556 | 653.240 | 3281.292 | 13146.292 | Prism |
| [qml](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/QML/common.qbs) | 7327 | 670.786 | 1158.037 | 686.491 | 1711.592 | 6220.165 | 14108.511 | Hayasa dev.12 |
| [qmldir](https://github.com/qt/qtdeclarative/blob/131e9a6b10cfbadf4b6e9f661b568fe91954a1ea/tests/auto/quickcontrols/customization/data/styles/identified/qmldir) | 1673 | 198.944 | 293.267 | â€” | â€” | 305.591 | 336.989 | Hayasa dev.12 |
| [qss](https://github.com/ColinDuquesnoy/QDarkStyleSheet/blob/6f3962e63749893f951be73ebfec93e83fffebf2/qdarkstyle/dark/darkstyle.qss) | 15974 | 1185.943 | 1237.711 | â€” | â€” | 2510.259 | 2947.600 | Hayasa dev.12 |
| [r](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/R/filenames/expr-dist) | 4129 | 473.477 | 751.594 | 307.688 | 1249.204 | 1124.950 | 2445.411 | Prism |
| [racket](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Racket/scribble.scrbl) | 1095 | 214.596 | 275.361 | 47.280 | â€” | 980.678 | 1183.537 | Prism |
| [raku](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Raku/ANSIColor.pm) | 3683 | 648.685 | 732.854 | â€” | â€” | 1027.064 | 1228.517 | Hayasa dev.12 |
| [razor](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/HTML%2BRazor/Index.cshtml) | 1908 | 564.043 | 644.342 | 357.730 | â€” | 1133.029 | 1568.056 | Prism |
| [reg](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Windows%20Registry%20Entries/sample.reg) | 1913 | 173.474 | 178.682 | â€” | â€” | 306.829 | 539.789 | Hayasa dev.12 |
| [regexp](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Regular%20Expression/modeline-vim.regexp) | 241 | 102.340 | 146.376 | 70.441 | â€” | 172.702 | 252.883 | Prism |
| [rel](https://github.com/relationalai-oss/relationalai-sdk-python/blob/fdea5fdec84231ae0bb3f2bfd32ed84e962052ae/integration_tests/test_query.py) | 32 | 14.910 | 18.085 | â€” | â€” | 12.773 | 16.441 | Shiki JS |
| [riscv](https://github.com/riscv-software-src/riscv-tests/blob/61d7d4863db26c864aeeb84c8381b614b762085e/isa/rv64uzbb/orn.S) | 3490 | 465.232 | 578.729 | â€” | â€” | 758.723 | 1119.160 | Hayasa dev.12 |
| [ron](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/RON/config.ron) | 248 | 37.767 | 54.542 | â€” | â€” | 62.188 | 96.084 | Hayasa dev.12 |
| [rosmsg](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/ROS%20Interface/Marker.msg) | 2860 | 150.158 | 145.977 | â€” | â€” | 289.505 | 413.622 | Hayasa dev.12 |
| [rst](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/reStructuredText/HACKING.rst.txt) | 15880 | 1920.290 | 2588.224 | â€” | â€” | 941.328 | 4261.762 | Shiki JS |
| [ruby](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Ruby/filenames/Dangerfile) | 3376 | 270.587 | 249.073 | 326.167 | 971.404 | 1354.211 | 5601.651 | Hayasa dev.12 |
| [rust](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Rust/base64url) | 942 | 128.103 | 133.728 | 209.689 | 257.431 | 556.761 | 1905.203 | Hayasa dev.12 |
| [sas](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/SAS/proc.sas) | 405 | 66.901 | 93.561 | 71.166 | 52.272 | 40.852 | 43.884 | Shiki JS |
| [sass](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Sass/screen.sass) | 175 | 31.016 | 34.608 | 33.624 | â€” | 90.192 | 170.343 | Hayasa dev.12 |
| [scala](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Scala/node11.sc) | 3292 | 338.025 | 489.068 | 269.299 | 400.779 | 861.529 | 2750.584 | Prism |
| [scheme](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Scheme/fft.ss) | 2550 | 236.001 | 410.900 | 243.886 | 902.702 | 740.245 | 1265.892 | Hayasa dev.12 |
| [scss](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/SCSS/screen.scss) | 194 | 28.812 | 28.859 | 55.693 | 73.220 | 425.075 | 1233.054 | Hayasa dev.12 |
| [sdbl](https://github.com/1c-syntax/bsl-parser/blob/fc29781bec7f2e77f2c0d7bf3b25a8a21fdf7cdc/src/test/resources/sdbl/select08.sdbl) | 3231 | 496.880 | 612.023 | â€” | â€” | 1783.851 | 2537.379 | Hayasa dev.12 |
| [shaderlab](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/ShaderLab/Fog.shader) | 2693 | 340.168 | 503.396 | â€” | â€” | 1080.921 | 2528.515 | Hayasa dev.12 |
| [shellscript](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Shell/filenames/.tmux.conf) | 3162 | 540.273 | 565.406 | 502.815 | 309.428 | 1143.501 | 2239.676 | Highlight.js |
| [shellsession](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/ShellSession/gem-install.sh-session) | 1750 | 302.662 | 372.127 | 42.079 | 77.237 | 214.504 | 217.421 | Prism |
| [smalltalk](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Smalltalk/Dinner.st) | 2997 | 316.377 | 534.020 | 137.358 | 348.416 | 972.694 | 2634.033 | Prism |
| [solidity](https://github.com/pygments/pygments/blob/156d85fdd18d34427fe893527e71da91dcfb0eb5/tests/examplefiles/solidity/test.sol) | 2692 | 401.421 | 601.568 | 283.890 | â€” | 1129.753 | 2812.267 | Prism |
| [soy](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Closure%20Templates/example.soy) | 374 | 190.114 | 247.579 | 196.454 | â€” | 191.549 | 411.882 | Hayasa dev.12 |
| [sparql](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/SPARQL/string-matching.sparql) | 1434 | 287.735 | 373.602 | 207.506 | â€” | 539.889 | 782.827 | Prism |
| [splunk](https://github.com/splunk/security_content/blob/d4fb497d5314c085b8e3d1d304ae44ecba380756/detections/endpoint/7zip_commandline_to_smb_share_path.yml) | 1122 | 117.043 | 125.803 | â€” | â€” | 394.327 | 1004.952 | Hayasa dev.12 |
| [sql](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/SQL/videodb.ddl) | 2015 | 201.571 | 215.815 | 143.575 | 285.562 | 4272.621 | 6859.118 | Prism |
| [ssh-config](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/SSH%20Config/filenames/ssh_config) | 396 | 19.405 | 25.811 | â€” | â€” | 74.074 | 74.163 | Hayasa dev.12 |
| [stata](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Stata/regress_example.do) | 385 | 60.983 | 84.288 | 20.985 | 31.947 | 217.660 | 616.405 | Prism |
| [stylus](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Stylus/demo.styl) | 431 | 127.351 | 126.744 | 130.510 | 150.496 | 515.166 | 662.539 | Hayasa dev.12 |
| [surrealql](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/SurrealQL/expressions.surql) | 887 | 106.015 | 166.030 | â€” | â€” | 508.956 | 1618.006 | Hayasa dev.12 |
| [svelte](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Svelte/TodoMVC.svelte) | 4496 | 1239.713 | 1283.944 | â€” | â€” | 11117.683 | 17557.837 | Hayasa dev.12 |
| [swift](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Swift/section-59.swift) | 700 | 87.049 | 98.439 | 75.686 | 263.817 | 730.203 | 1650.423 | Prism |
| [system-verilog](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/SystemVerilog/endpoint_phy_wrapper.svh) | 6115 | 937.039 | 1108.099 | â€” | â€” | 5456.901 | 10470.257 | Hayasa dev.12 |
| [systemd](https://github.com/systemd/systemd/blob/2a0edfffabc925670f878c9b0066fe7c3afe843d/units/systemd-journald.service.in) | 2881 | 151.255 | 140.127 | 110.660 | 226.698 | 347.344 | 477.714 | Prism |
| [talonscript](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Talon/find_and_replace.talon) | 2612 | 259.846 | 283.422 | â€” | â€” | 571.561 | 823.713 | Hayasa dev.12 |
| [tasl](https://github.com/underlay/tasl/blob/e0350ff0317f3030dc260e8efbccd5824ea20308/test/mapping-schema.tasl) | 936 | 248.315 | 287.478 | â€” | â€” | 244.946 | 330.392 | Shiki JS |
| [tcl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Tcl/stream-0.1.tm) | 4700 | 692.134 | 965.415 | 517.168 | 717.596 | 894.498 | 1642.719 | Prism |
| [templ](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/templ/posts.templ) | 1126 | 363.124 | 539.910 | â€” | â€” | 795.606 | 1572.702 | Hayasa dev.12 |
| [terraform](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/HCL/main.tf) | 3164 | 222.610 | 250.806 | â€” | â€” | 1314.522 | 1884.791 | Hayasa dev.12 |
| [tex](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/TeX/perl.toc) | 1124 | 187.243 | 262.906 | 95.279 | 132.723 | 74.192 | 182.434 | Shiki JS |
| [toml](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/TOML/filenames/uv.lock) | 1548 | 97.458 | 103.650 | 113.812 | 180.362 | 325.405 | 402.213 | Hayasa dev.12 |
| [ts-tags](https://github.com/lit/lit/blob/b17fb14470c69a68205c10b69451883da07f4dde/examples/nextjs-v13/src/simple-greeter.ts) | 1396 | 472.086 | 674.948 | â€” | â€” | 4470.659 | 8929.515 | Hayasa dev.12 |
| [tsv](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/TSV/z.vcf) | 1032 | 17.637 | 18.712 | â€” | â€” | 101.930 | 56.593 | Hayasa dev.12 |
| [tsx](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/TSX/require.tsx) | 10885 | 1536.873 | 1705.415 | 2176.863 | 4172.282 | 16810.739 | 11493.636 | Hayasa dev.12 |
| [turtle](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Turtle/rdf-syntax-grammar.ttl) | 350 | 55.069 | 75.198 | 41.209 | â€” | 49.804 | 68.623 | Prism |
| [twig](https://github.com/twigphp/Twig/blob/c7a9e141452aac46d7dabc7afabc5e2c00f63ad0/tests/Loader/Fixtures/inheritance/array_inheritance_valid_parent.html.twig) | 112 | 53.139 | 83.445 | 37.603 | 76.414 | 62.456 | 109.299 | Prism |
| [typescript](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/TypeScript/cache.ts) | 2868 | 421.582 | 437.786 | 642.582 | 1183.563 | 6784.583 | 13977.075 | Hayasa dev.12 |
| [typespec](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/TypeSpec/petstore.tsp) | 1459 | 269.499 | 289.432 | â€” | â€” | 552.813 | 1057.354 | Hayasa dev.12 |
| [typst](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Typst/fiction.typ) | 5459 | 1297.794 | 1298.753 | â€” | â€” | 2277.452 | 12655.930 | Hayasa dev.12 |
| [v](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/V/nbody.v) | 3766 | 637.200 | 963.275 | 532.706 | â€” | 1695.898 | 6812.608 | Prism |
| [vala](https://github.com/GNOME/vala/blob/f9cc077c678b583c002b4c9ef191764c84b5631c/vala/valaswitchlabel.vala) | 3496 | 362.275 | 591.031 | 266.620 | 243.567 | 648.315 | 890.883 | Highlight.js |
| [vb](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Visual%20Basic%20.NET/Module1.vb) | 261 | 23.739 | 23.474 | 16.906 | 22.552 | 363.798 | 237.954 | Prism |
| [verilog](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Verilog/button_debounce.v) | 3334 | 346.827 | 500.175 | 147.119 | 393.921 | 587.850 | 950.587 | Prism |
| [vhdl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/VHDL/foo.vhd) | 217 | 65.556 | 72.673 | 30.478 | 27.598 | 190.647 | 376.281 | Highlight.js |
| [viml](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Vim%20script/settings.vimrc) | 2540 | 232.015 | 241.130 | 265.922 | 343.082 | 1953.608 | 4574.100 | Hayasa dev.12 |
| [vue](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Vue/pre-processors.vue) | 467 | 209.805 | 267.038 | â€” | â€” | 640.110 | 1024.732 | Hayasa dev.12 |
| [vue-html](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Vue/basic.vue) | 47 | 26.459 | 29.742 | â€” | â€” | 38.447 | 62.535 | Hayasa dev.12 |
| [vue-vine](https://github.com/vue-vine/vue-vine/blob/4619dec971d8c2458ecdfa94c7d3764e23f54db3/packages/e2e-vite/src/fixtures/vine-model-modifiers.vine.ts) | 3655 | 1019.681 | 1319.717 | â€” | â€” | 2189.835 | 4261.492 | Hayasa dev.12 |
| [vyper](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Vyper/crowdfund.vy) | 1595 | 261.697 | 332.960 | â€” | â€” | 1625.647 | 3969.670 | Hayasa dev.12 |
| [wasm](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/WebAssembly/local-cse.wast) | 2922 | 268.360 | 262.374 | 338.678 | 1020.610 | 869.084 | 2206.883 | Hayasa dev.12 |
| [wenyan](https://github.com/wenyan-lang/wenyan/blob/97f0a4b8c5a815467c5c2cac08215d722efde208/examples/quine.wy) | 3725 | 296.738 | 461.443 | â€” | â€” | 337.296 | 800.247 | Hayasa dev.12 |
| [wgsl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/WGSL/animate_shader.wgsl) | 1632 | 295.404 | 391.329 | 254.269 | â€” | 725.666 | 1676.355 | Prism |
| [wikitext](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Wikitext/mediawiki.mediawiki) | 5349 | 903.626 | 863.744 | 237.611 | â€” | 390.214 | 5112.777 | Prism |
| [wit](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/WebAssembly%20Interface%20Type/wasi-io.wit) | 10599 | 776.041 | 1408.158 | â€” | â€” | 1441.984 | 2326.781 | Hayasa dev.12 |
| [wolfram](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Wolfram%20Language/WSTP.wlt) | 3636 | 470.885 | 704.541 | 297.579 | 1334.214 | 2195.880 | 22924.045 | Prism |
| [xml](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/XML/namespace-strict.sch) | 3522 | 490.037 | 641.621 | 330.483 | 639.011 | 429.868 | 607.285 | Prism |
| [xsl](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/XSLT/test.xslt) | 547 | 155.106 | 243.394 | 109.567 | 185.614 | 151.650 | 187.464 | Prism |
| [yaml](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/YAML/filenames/CITATION.cff) | 3742 | 429.070 | 412.026 | 348.166 | 801.470 | 4405.084 | 2473.989 | Prism |
| [zenscript](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/ZenScript/sample.zs) | 3948 | 598.233 | 852.278 | â€” | â€” | 1101.979 | 1110.834 | Hayasa dev.12 |
| [zig](https://github.com/github-linguist/linguist/blob/ebda35ed17a8c60935e25f0a9845507b1417e479/samples/Zig/cat.zig) | 1906 | 324.249 | 428.342 | 445.940 | â€” | 766.372 | 1833.640 | Hayasa dev.12 |
