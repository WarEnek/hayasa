var v={typescript:`type Point = { x: number; y: number }

function glide(from: Point, to: Point) {
  const dx = to.x - from.x
  const dy = to.y - from.y
  return Math.hypot(dx, dy)
}

glide({ x: 0, y: 0 }, { x: 3, y: 4 })`,python:`from math import hypot

def glide(start, end):
    x, y = start
    return hypot(end[0] - x, end[1] - y)

distance = glide((0, 0), (3, 4))
print(f"Distance: {distance}")`,rust:`fn glide(from: (f64, f64), to: (f64, f64)) -> f64 {
    let dx = to.0 - from.0;
    let dy = to.1 - from.1;
    dx.hypot(dy)
}

fn main() {
    println!("{}", glide((0., 0.), (3., 4.)));
}`,sql:`SELECT
  squirrel,
  ROUND(AVG(distance), 2) AS avg_glide
FROM flights
WHERE season = 'autumn'
GROUP BY squirrel
ORDER BY avg_glide DESC
LIMIT 5;`,javascript:`const glide = ([x, y], [a, b]) => {
  return Math.hypot(a - x, b - y)
}

const distance = glide([0, 0], [3, 4])
console.log(distance)`,css:`.squirrel {
  --speed: 420ms;
  transition: transform var(--speed);
}

.squirrel:hover {
  transform: translateX(12px);
}`,html:`<main>
  <h1>Hayasa</h1>
  <p>Ready for takeoff?</p>
  <button type="button">Glide</button>
</main>`,json:`{
  "name": "Hayasa",
  "languages": 235,
  "dependencies": [],
  "ready": true
}`};var H={go:`package main

import "fmt"

func main() {
    fmt.Println("Ready for takeoff!")
}`,java:`class Flight {
    public static void main(String[] args) {
        System.out.println(Math.hypot(3, 4));
    }
}`,kotlin:`fun main() {
    println("Hello, Hayasa!")
}`,swift:`let speed = 42
print("Speed: \\(speed)")`,ruby:`def distance(x, y)
  Math.hypot(x, y)
end

puts distance(3, 4)`,php:`<?php
function glide(float $x, float $y): float {
    return hypot($x, $y);
}

echo glide(3, 4);`,c:`#include <stdio.h>

int main(void) {
    puts("Hello, Hayasa!");
    return 0;
}`,cpp:`#include <iostream>
#include <cmath>

int main() {
    std::cout << std::hypot(3, 4);
}`,csharp:`using System;

var distance = Math.Sqrt(3 * 3 + 4 * 4);
Console.WriteLine(distance);`,lua:`local function glide(x, y)
  return math.sqrt(x*x + y*y)
end

print(glide(3, 4))`,jsx:`export function Flight({ name }) {
  return <h1>Hello, {name}!</h1>
}`,tsx:`type Props = { name: string }

export function Flight({ name }: Props) {
  return <h1>Hello, {name}!</h1>
}`,yaml:`name: Hayasa
languages: 235
features:
  - HTML
  - tokens
  - streaming`,toml:`[flight]
name = "Hayasa"
speed = 42`,graphql:`query Flight($id: ID!) {
  flight(id: $id) {
    distance
    speed
  }
}`,markdown:`# Hayasa

Highlight **code** as it arrives.

- [Usage](https://github.com/WarEnek/hayasa)
- Examples`,shellscript:`#!/bin/sh

for lang in ts js python; do
  echo "Highlighting $lang"
done`,diff:`@@ -1,2 +1,2 @@
-const speed = 20
+const speed = 42
 console.log(speed)`,xml:`<flight speed="42">
  <name>Hayasa</name>
</flight>`,vue:`<script setup>
const name = "Hayasa"
<\/script>

<template>
  <h1>{{ name }}</h1>
</template>`,svelte:`<script>
  let name = "Hayasa"
<\/script>

<h1>Hello, {name}!</h1>`,docker:`FROM node:24-alpine
WORKDIR /app
COPY . .
CMD ["node", "index.js"]`,dart:`void main() {
  final name = "Hayasa";
  print("Hello, $name!");
}`,zig:`const std = @import("std");

pub fn main() void {
    std.debug.print("Hayasa", .{});
}`,r:`distance <- function(x, y) {
  sqrt(x^2 + y^2)
}

distance(3, 4)`};var u=[{id:"abap",name:"ABAP",aliases:[]},{id:"actionscript-3",name:"ActionScript",aliases:[]},{id:"ada",name:"Ada",aliases:[]},{id:"angular-html",name:"Angular HTML",aliases:[]},{id:"angular-ts",name:"Angular TypeScript",aliases:[]},{id:"apache",name:"Apache Conf",aliases:[]},{id:"apex",name:"Apex",aliases:[]},{id:"apl",name:"APL",aliases:[]},{id:"applescript",name:"AppleScript",aliases:[]},{id:"ara",name:"Ara",aliases:[]},{id:"asciidoc",name:"AsciiDoc",aliases:["adoc"]},{id:"asm",name:"Assembly",aliases:[]},{id:"astro",name:"Astro",aliases:[]},{id:"awk",name:"AWK",aliases:[]},{id:"ballerina",name:"Ballerina",aliases:[]},{id:"bat",name:"Batch File",aliases:["batch"]},{id:"beancount",name:"Beancount",aliases:[]},{id:"berry",name:"Berry",aliases:["be"]},{id:"bibtex",name:"BibTeX",aliases:[]},{id:"bicep",name:"Bicep",aliases:[]},{id:"bird2",name:"BIRD2 Configuration",aliases:["bird"]},{id:"blade",name:"Blade",aliases:[]},{id:"bsl",name:"1C (Enterprise)",aliases:["1c"]},{id:"c",name:"C",aliases:[]},{id:"c3",name:"C3",aliases:[]},{id:"cadence",name:"Cadence",aliases:["cdc"]},{id:"cairo",name:"Cairo",aliases:[]},{id:"clarity",name:"Clarity",aliases:[]},{id:"clojure",name:"Clojure",aliases:["clj"]},{id:"cmake",name:"CMake",aliases:[]},{id:"cobol",name:"COBOL",aliases:[]},{id:"codeowners",name:"CODEOWNERS",aliases:[]},{id:"codeql",name:"CodeQL",aliases:["ql"]},{id:"coffee",name:"CoffeeScript",aliases:["coffeescript"]},{id:"common-lisp",name:"Common Lisp",aliases:["lisp"]},{id:"coq",name:"Coq",aliases:[]},{id:"cpp",name:"C++",aliases:["c++"]},{id:"crystal",name:"Crystal",aliases:[]},{id:"csharp",name:"C#",aliases:["c#","cs"]},{id:"css",name:"CSS",aliases:[]},{id:"csv",name:"CSV",aliases:[]},{id:"cue",name:"CUE",aliases:[]},{id:"cypher",name:"Cypher",aliases:["cql"]},{id:"d",name:"D",aliases:[]},{id:"dart",name:"Dart",aliases:[]},{id:"dax",name:"DAX",aliases:[]},{id:"desktop",name:"Desktop",aliases:[]},{id:"diff",name:"Diff",aliases:[]},{id:"docker",name:"Dockerfile",aliases:["dockerfile"]},{id:"dotenv",name:"dotEnv",aliases:[]},{id:"dream-maker",name:"Dream Maker",aliases:[]},{id:"edge",name:"Edge",aliases:[]},{id:"elixir",name:"Elixir",aliases:[]},{id:"elm",name:"Elm",aliases:[]},{id:"emacs-lisp",name:"Emacs Lisp",aliases:["elisp"]},{id:"erb",name:"ERB",aliases:[]},{id:"erlang",name:"Erlang",aliases:["erl"]},{id:"fennel",name:"Fennel",aliases:[]},{id:"fish",name:"Fish",aliases:[]},{id:"fluent",name:"Fluent",aliases:["ftl"]},{id:"fortran-fixed-form",name:"Fortran (Fixed Form)",aliases:["f","for","f77"]},{id:"fortran-free-form",name:"Fortran (Free Form)",aliases:["f90","f95","f03","f08","f18"]},{id:"fsharp",name:"F#",aliases:["f#","fs"]},{id:"gdresource",name:"GDResource",aliases:["tscn","tres"]},{id:"gdscript",name:"GDScript",aliases:["gd"]},{id:"gdshader",name:"GDShader",aliases:[]},{id:"genie",name:"Genie",aliases:[]},{id:"gherkin",name:"Gherkin",aliases:[]},{id:"git-commit",name:"Git Commit Message",aliases:[]},{id:"git-rebase",name:"Git Rebase Message",aliases:[]},{id:"gleam",name:"Gleam",aliases:[]},{id:"glimmer-js",name:"Glimmer JS",aliases:["gjs"]},{id:"glimmer-ts",name:"Glimmer TS",aliases:["gts"]},{id:"glsl",name:"GLSL",aliases:[]},{id:"gn",name:"GN",aliases:[]},{id:"gnuplot",name:"Gnuplot",aliases:[]},{id:"go",name:"Go",aliases:[]},{id:"graphql",name:"GraphQL",aliases:["gql"]},{id:"groovy",name:"Groovy",aliases:[]},{id:"hack",name:"Hack",aliases:[]},{id:"haml",name:"Ruby Haml",aliases:[]},{id:"handlebars",name:"Handlebars",aliases:["hbs"]},{id:"haskell",name:"Haskell",aliases:["hs"]},{id:"haxe",name:"Haxe",aliases:[]},{id:"hcl",name:"HashiCorp HCL",aliases:[]},{id:"hjson",name:"Hjson",aliases:[]},{id:"hlsl",name:"HLSL",aliases:[]},{id:"html",name:"HTML",aliases:[]},{id:"html-derivative",name:"HTML (Derivative)",aliases:[]},{id:"http",name:"HTTP",aliases:[]},{id:"hurl",name:"Hurl",aliases:[]},{id:"hxml",name:"HXML",aliases:[]},{id:"hy",name:"Hy",aliases:[]},{id:"imba",name:"Imba",aliases:[]},{id:"ini",name:"INI",aliases:["properties"]},{id:"java",name:"Java",aliases:[]},{id:"javascript",name:"JavaScript",aliases:["js","cjs","mjs"]},{id:"jinja",name:"Jinja",aliases:[]},{id:"jison",name:"Jison",aliases:[]},{id:"json",name:"JSON",aliases:[]},{id:"json5",name:"JSON5",aliases:[]},{id:"jsonc",name:"JSON with Comments",aliases:[]},{id:"jsonl",name:"JSON Lines",aliases:[]},{id:"jsonnet",name:"Jsonnet",aliases:[]},{id:"jssm",name:"JSSM",aliases:["fsl"]},{id:"jsx",name:"JSX",aliases:[]},{id:"julia",name:"Julia",aliases:["jl"]},{id:"just",name:"Just",aliases:[]},{id:"kdl",name:"KDL",aliases:[]},{id:"kotlin",name:"Kotlin",aliases:["kt","kts"]},{id:"kusto",name:"Kusto",aliases:["kql"]},{id:"latex",name:"LaTeX",aliases:[]},{id:"lean",name:"Lean 4",aliases:["lean4"]},{id:"less",name:"Less",aliases:[]},{id:"liquid",name:"Liquid",aliases:[]},{id:"llvm",name:"LLVM IR",aliases:[]},{id:"log",name:"Log file",aliases:[]},{id:"logo",name:"Logo",aliases:[]},{id:"lua",name:"Lua",aliases:[]},{id:"luau",name:"Luau",aliases:[]},{id:"make",name:"Makefile",aliases:["makefile"]},{id:"markdown",name:"Markdown",aliases:["md"]},{id:"marko",name:"Marko",aliases:[]},{id:"matlab",name:"MATLAB",aliases:[]},{id:"mdc",name:"MDC",aliases:[]},{id:"mdx",name:"MDX",aliases:[]},{id:"mermaid",name:"Mermaid",aliases:["mmd"]},{id:"mipsasm",name:"MIPS Assembly",aliases:["mips"]},{id:"mojo",name:"Mojo",aliases:[]},{id:"moonbit",name:"MoonBit",aliases:["mbt","mbti"]},{id:"move",name:"Move",aliases:[]},{id:"narrat",name:"Narrat Language",aliases:["nar"]},{id:"nextflow",name:"Nextflow",aliases:["nf"]},{id:"nextflow-groovy",name:"Nextflow Groovy",aliases:[]},{id:"nginx",name:"Nginx",aliases:[]},{id:"nim",name:"Nim",aliases:[]},{id:"nix",name:"Nix",aliases:[]},{id:"nushell",name:"nushell",aliases:["nu"]},{id:"objective-c",name:"Objective-C",aliases:["objc"]},{id:"objective-cpp",name:"Objective-C++",aliases:[]},{id:"ocaml",name:"OCaml",aliases:[]},{id:"odin",name:"Odin",aliases:[]},{id:"openscad",name:"OpenSCAD",aliases:["scad"]},{id:"pascal",name:"Pascal",aliases:[]},{id:"perl",name:"Perl",aliases:[]},{id:"php",name:"PHP",aliases:[]},{id:"pkl",name:"Pkl",aliases:[]},{id:"plsql",name:"PL/SQL",aliases:[]},{id:"po",name:"Gettext PO",aliases:["pot","potx"]},{id:"polar",name:"Polar",aliases:[]},{id:"postcss",name:"PostCSS",aliases:[]},{id:"powerquery",name:"PowerQuery",aliases:[]},{id:"powershell",name:"PowerShell",aliases:["ps","ps1"]},{id:"prisma",name:"Prisma",aliases:[]},{id:"prolog",name:"Prolog",aliases:[]},{id:"proto",name:"Protocol Buffer 3",aliases:["protobuf"]},{id:"pug",name:"Pug",aliases:["jade"]},{id:"puppet",name:"Puppet",aliases:[]},{id:"purescript",name:"PureScript",aliases:[]},{id:"python",name:"Python",aliases:["py"]},{id:"qml",name:"QML",aliases:[]},{id:"qmldir",name:"QML Directory",aliases:[]},{id:"qss",name:"Qt Style Sheets",aliases:[]},{id:"r",name:"R",aliases:[]},{id:"racket",name:"Racket",aliases:[]},{id:"raku",name:"Raku",aliases:["perl6"]},{id:"razor",name:"ASP.NET Razor",aliases:[]},{id:"reg",name:"Windows Registry Script",aliases:[]},{id:"regexp",name:"RegExp",aliases:["regex"]},{id:"rel",name:"Rel",aliases:[]},{id:"riscv",name:"RISC-V",aliases:[]},{id:"ron",name:"RON",aliases:[]},{id:"rosmsg",name:"ROS Interface",aliases:[]},{id:"rst",name:"reStructuredText",aliases:[]},{id:"ruby",name:"Ruby",aliases:["rb"]},{id:"rust",name:"Rust",aliases:["rs"]},{id:"sas",name:"SAS",aliases:[]},{id:"sass",name:"Sass",aliases:[]},{id:"scala",name:"Scala",aliases:[]},{id:"scheme",name:"Scheme",aliases:[]},{id:"scss",name:"SCSS",aliases:[]},{id:"sdbl",name:"1C (Query)",aliases:["1c-query"]},{id:"shaderlab",name:"ShaderLab",aliases:["shader"]},{id:"shellscript",name:"Shell",aliases:["bash","sh","shell","zsh"]},{id:"shellsession",name:"Shell Session",aliases:["console"]},{id:"smalltalk",name:"Smalltalk",aliases:[]},{id:"solidity",name:"Solidity",aliases:[]},{id:"soy",name:"Closure Templates",aliases:["closure-templates"]},{id:"sparql",name:"SPARQL",aliases:[]},{id:"splunk",name:"Splunk Query Language",aliases:["spl"]},{id:"sql",name:"SQL",aliases:[]},{id:"ssh-config",name:"SSH Config",aliases:[]},{id:"stata",name:"Stata",aliases:[]},{id:"stylus",name:"Stylus",aliases:["styl"]},{id:"surrealql",name:"SurrealQL",aliases:["surql"]},{id:"svelte",name:"Svelte",aliases:[]},{id:"swift",name:"Swift",aliases:[]},{id:"system-verilog",name:"SystemVerilog",aliases:[]},{id:"systemd",name:"Systemd Units",aliases:[]},{id:"talonscript",name:"TalonScript",aliases:["talon"]},{id:"tasl",name:"Tasl",aliases:[]},{id:"tcl",name:"Tcl",aliases:[]},{id:"templ",name:"Templ",aliases:[]},{id:"terraform",name:"Terraform",aliases:["tf","tfvars"]},{id:"tex",name:"TeX",aliases:[]},{id:"toml",name:"TOML",aliases:[]},{id:"ts-tags",name:"TypeScript with Tags",aliases:["lit"]},{id:"tsv",name:"TSV",aliases:[]},{id:"tsx",name:"TSX",aliases:[]},{id:"turtle",name:"Turtle",aliases:[]},{id:"twig",name:"Twig",aliases:[]},{id:"typescript",name:"TypeScript",aliases:["ts","cts","mts"]},{id:"typespec",name:"TypeSpec",aliases:["tsp"]},{id:"typst",name:"Typst",aliases:["typ"]},{id:"v",name:"V",aliases:[]},{id:"vala",name:"Vala",aliases:[]},{id:"vb",name:"Visual Basic",aliases:["cmd"]},{id:"verilog",name:"Verilog",aliases:[]},{id:"vhdl",name:"VHDL",aliases:[]},{id:"viml",name:"Vim Script",aliases:["vim","vimscript"]},{id:"vue",name:"Vue",aliases:[]},{id:"vue-html",name:"Vue HTML",aliases:[]},{id:"vue-vine",name:"Vue Vine",aliases:[]},{id:"vyper",name:"Vyper",aliases:["vy"]},{id:"wasm",name:"WebAssembly",aliases:[]},{id:"wenyan",name:"Wenyan",aliases:["\u6587\u8A00"]},{id:"wgsl",name:"WGSL",aliases:[]},{id:"wikitext",name:"Wikitext",aliases:["mediawiki","wiki"]},{id:"wit",name:"WebAssembly Interface Types",aliases:[]},{id:"wolfram",name:"Wolfram",aliases:["wl"]},{id:"xml",name:"XML",aliases:[]},{id:"xsl",name:"XSL",aliases:[]},{id:"yaml",name:"YAML",aliases:["yml"]},{id:"zenscript",name:"ZenScript",aliases:[]},{id:"zig",name:"Zig",aliases:[]}];var s=e=>document.querySelector(e),a=s("textarea"),h=s("#preview"),P=s("#lines"),R=s(".demo"),k=s(".choose"),r=s("dialog"),x=s("input"),O=s("#stream"),C=[...document.querySelectorAll(".tab")],V=[...document.querySelectorAll(".strips i")],W=matchMedia("(prefers-reduced-motion:reduce)"),L=matchMedia("(max-width:680px)"),D=new Map(Object.entries({...v,...H})),d="typescript",w=0,A,m,t,q,M,g=!1,b=!1;function E(){let e=C.some(i=>i.dataset.id===d);for(let i of C)i.setAttribute("aria-pressed",String(i.dataset.id===d));s(".choose span").textContent=e&&!L.matches?"More":u.find(i=>i.id===d).name,k.setAttribute("aria-label",s(".choose span").textContent+" \xB7 Choose a language"),k.setAttribute("aria-pressed",String(!e||L.matches))}function j(e){T(),d=e,a.value=D.get(e)??"",a.placeholder="Paste "+u.find(i=>i.id===e).name+" code here",a.scrollTop=a.scrollLeft=0,E(),y()}function S(){h.scrollTop=P.scrollTop=a.scrollTop,h.scrollLeft=a.scrollLeft}function f(){clearTimeout(A),m?.terminate(),m=void 0,g=b=!1,h.textContent=a.value,s("#time").textContent="",s("#hint").textContent="Plain text \xB7 Edit to retry",S()}function J({data:e}){if(b=!1,clearTimeout(A),g)return F();if(e.seq!==w)return;let i=document.createElement("template");if(i.innerHTML=e.html,i.content.textContent!==a.value||i.content.querySelector(":not(pre,code,span)"))return f();if(h.replaceChildren(i.content),!W.matches){let o=a.value.split(`
`).slice(-8);V.forEach((c,n)=>{let l=o[n]?.length??0;c.style.scale=t?.52+.48*Math.min(1,l/32)+" 1":""})}s("#time").textContent=e.ms<.01?"< 0.01 ms":e.ms.toFixed(2)+" ms",S()}function F(){if(g=!1,!m){try{m=new Worker("./worker.js",{type:"module"})}catch{return f()}m.onmessage=J,m.onerror=f,m.onmessageerror=f}b=!0,m.postMessage({seq:w,language:d,content:a.value,theme:R.classList.contains("dark")?"dark":"light",full:!Object.hasOwn(v,d)}),A=setTimeout(f,4e3)}function y(){w++;let e=a.value.split(`
`).length;if(P.textContent=Array.from({length:e},(i,o)=>o+1).join(`
`),t||(h.textContent=a.value),t||(s("#time").textContent=""),O.disabled=!a.value&&!t,s("#hint").textContent=!t&&!a.value?"Waiting for code":t?"Streaming\u2026":a.value.length===a.maxLength?"16,000 character limit":"Edit the code to try it",S(),!t&&!a.value){g=!1;return}b?g=!0:F()}function T(){t&&(cancelAnimationFrame(M),a.value=t,t=void 0,a.readOnly=!1,s("#stream span").textContent="Stream",s("#stream path").setAttribute("d","M6 4 20 12 6 20Z"),y())}O.onclick=()=>{if(t)return T();if(!a.value)return a.focus();t=a.value;let e=Array.from(t),i=Math.min(4500,Math.max(1200,e.length*13)),o=performance.now(),c=-1;a.readOnly=!0,s("#stream span").textContent="Finish",s("#stream path").setAttribute("d","M5 5h14v14H5Z");function n(l){if(l-o>=i)return T();let p=Math.floor(Math.max(0,l-o)/48);p!==c&&(c=p,a.value=e.slice(0,Math.max(1,Math.ceil(e.length*(l-o)/i))).join(""),y(),a.scrollTop=a.scrollHeight),M=requestAnimationFrame(n)}M=requestAnimationFrame(n)};function G(){let e=x.value.trim().toLowerCase(),i=[],o=n=>[n.name.toLowerCase(),n.id,...n.aliases].includes(e),c=e?[...u].sort((n,l)=>Number(o(l))-Number(o(n))):u;for(let n of c){if(![n.id,n.name,...n.aliases].some(N=>N.toLowerCase().includes(e)))continue;let l=document.createElement("button");l.textContent=n.name;let p=document.createElement("small");p.textContent=n.id,l.append(p),l.onclick=()=>{r.close(),j(n.id),a.focus({preventScroll:!0})},i.push(l)}s("#list").replaceChildren(...i.length?i:["No language found"]),s("#list").scrollTop=0}k.onclick=()=>{x.value="",G(),r.showModal()};s("#close").onclick=()=>r.close();r.onclick=e=>{let i=r.getBoundingClientRect();e.target===r&&(e.clientX<i.left||e.clientX>i.right||e.clientY<i.top||e.clientY>i.bottom)&&r.close()};x.oninput=G;x.onkeydown=e=>{if(e.key==="Escape"){e.preventDefault(),r.close();return}let i=s("#list button");e.key==="Enter"&&i?.click(),e.key==="ArrowDown"&&i?.focus()};for(let e of C)e.onclick=()=>j(e.dataset.id);s("#theme").onclick=()=>{let e=R.classList.toggle("dark");s("#theme use").setAttribute("href",e?"#sun":"#moon"),s("#theme").title="Switch to "+(e?"light":"dark")+" code theme",s("#theme").setAttribute("aria-label",s("#theme").title),y()};for(let e of document.querySelectorAll("[data-copy]"))e.onclick=async()=>{let i=e.dataset.copy==="install"?s(".install code").textContent:t??a.value;try{await navigator.clipboard.writeText(i),e.querySelector("use").setAttribute("href","#check"),setTimeout(()=>e.querySelector("use").setAttribute("href","#copy"),1600),s("#message").textContent="Copied"}catch{e.dataset.copy==="code"?a.select():getSelection().selectAllChildren(s(".install code")),s("#message").textContent="Use your device\u2019s Copy command"}clearTimeout(q),q=setTimeout(()=>s("#message").textContent="",1800)};a.oninput=()=>{D.set(d,a.value),y()};a.onscroll=S;a.readOnly=!1;L.onchange=E;j(d);
