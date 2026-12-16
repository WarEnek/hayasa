var H={typescript:`type Point = { x: number; y: number }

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
}`};var V={go:`package main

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

distance(3, 4)`};var C=[{id:"abap",name:"ABAP",aliases:[]},{id:"actionscript-3",name:"ActionScript",aliases:[]},{id:"ada",name:"Ada",aliases:[]},{id:"angular-html",name:"Angular HTML",aliases:[]},{id:"angular-ts",name:"Angular TypeScript",aliases:[]},{id:"apache",name:"Apache Conf",aliases:[]},{id:"apex",name:"Apex",aliases:[]},{id:"apl",name:"APL",aliases:[]},{id:"applescript",name:"AppleScript",aliases:[]},{id:"ara",name:"Ara",aliases:[]},{id:"asciidoc",name:"AsciiDoc",aliases:["adoc"]},{id:"asm",name:"Assembly",aliases:[]},{id:"astro",name:"Astro",aliases:[]},{id:"awk",name:"AWK",aliases:[]},{id:"ballerina",name:"Ballerina",aliases:[]},{id:"bat",name:"Batch File",aliases:["batch"]},{id:"beancount",name:"Beancount",aliases:[]},{id:"berry",name:"Berry",aliases:["be"]},{id:"bibtex",name:"BibTeX",aliases:[]},{id:"bicep",name:"Bicep",aliases:[]},{id:"bird2",name:"BIRD2 Configuration",aliases:["bird"]},{id:"blade",name:"Blade",aliases:[]},{id:"bsl",name:"1C (Enterprise)",aliases:["1c"]},{id:"c",name:"C",aliases:[]},{id:"c3",name:"C3",aliases:[]},{id:"cadence",name:"Cadence",aliases:["cdc"]},{id:"cairo",name:"Cairo",aliases:[]},{id:"clarity",name:"Clarity",aliases:[]},{id:"clojure",name:"Clojure",aliases:["clj"]},{id:"cmake",name:"CMake",aliases:[]},{id:"cobol",name:"COBOL",aliases:[]},{id:"codeowners",name:"CODEOWNERS",aliases:[]},{id:"codeql",name:"CodeQL",aliases:["ql"]},{id:"coffee",name:"CoffeeScript",aliases:["coffeescript"]},{id:"common-lisp",name:"Common Lisp",aliases:["lisp"]},{id:"coq",name:"Coq",aliases:[]},{id:"cpp",name:"C++",aliases:["c++"]},{id:"crystal",name:"Crystal",aliases:[]},{id:"csharp",name:"C#",aliases:["c#","cs"]},{id:"css",name:"CSS",aliases:[]},{id:"csv",name:"CSV",aliases:[]},{id:"cue",name:"CUE",aliases:[]},{id:"cypher",name:"Cypher",aliases:["cql"]},{id:"d",name:"D",aliases:[]},{id:"dart",name:"Dart",aliases:[]},{id:"dax",name:"DAX",aliases:[]},{id:"desktop",name:"Desktop",aliases:[]},{id:"diff",name:"Diff",aliases:[]},{id:"docker",name:"Dockerfile",aliases:["dockerfile"]},{id:"dotenv",name:"dotEnv",aliases:[]},{id:"dream-maker",name:"Dream Maker",aliases:[]},{id:"edge",name:"Edge",aliases:[]},{id:"elixir",name:"Elixir",aliases:[]},{id:"elm",name:"Elm",aliases:[]},{id:"emacs-lisp",name:"Emacs Lisp",aliases:["elisp"]},{id:"erb",name:"ERB",aliases:[]},{id:"erlang",name:"Erlang",aliases:["erl"]},{id:"fennel",name:"Fennel",aliases:[]},{id:"fish",name:"Fish",aliases:[]},{id:"fluent",name:"Fluent",aliases:["ftl"]},{id:"fortran-fixed-form",name:"Fortran (Fixed Form)",aliases:["f","for","f77"]},{id:"fortran-free-form",name:"Fortran (Free Form)",aliases:["f90","f95","f03","f08","f18"]},{id:"fsharp",name:"F#",aliases:["f#","fs"]},{id:"gdresource",name:"GDResource",aliases:["tscn","tres"]},{id:"gdscript",name:"GDScript",aliases:["gd"]},{id:"gdshader",name:"GDShader",aliases:[]},{id:"genie",name:"Genie",aliases:[]},{id:"gherkin",name:"Gherkin",aliases:[]},{id:"git-commit",name:"Git Commit Message",aliases:[]},{id:"git-rebase",name:"Git Rebase Message",aliases:[]},{id:"gleam",name:"Gleam",aliases:[]},{id:"glimmer-js",name:"Glimmer JS",aliases:["gjs"]},{id:"glimmer-ts",name:"Glimmer TS",aliases:["gts"]},{id:"glsl",name:"GLSL",aliases:[]},{id:"gn",name:"GN",aliases:[]},{id:"gnuplot",name:"Gnuplot",aliases:[]},{id:"go",name:"Go",aliases:[]},{id:"graphql",name:"GraphQL",aliases:["gql"]},{id:"groovy",name:"Groovy",aliases:[]},{id:"hack",name:"Hack",aliases:[]},{id:"haml",name:"Ruby Haml",aliases:[]},{id:"handlebars",name:"Handlebars",aliases:["hbs"]},{id:"haskell",name:"Haskell",aliases:["hs"]},{id:"haxe",name:"Haxe",aliases:[]},{id:"hcl",name:"HashiCorp HCL",aliases:[]},{id:"hjson",name:"Hjson",aliases:[]},{id:"hlsl",name:"HLSL",aliases:[]},{id:"html",name:"HTML",aliases:[]},{id:"html-derivative",name:"HTML (Derivative)",aliases:[]},{id:"http",name:"HTTP",aliases:[]},{id:"hurl",name:"Hurl",aliases:[]},{id:"hxml",name:"HXML",aliases:[]},{id:"hy",name:"Hy",aliases:[]},{id:"imba",name:"Imba",aliases:[]},{id:"ini",name:"INI",aliases:["properties"]},{id:"java",name:"Java",aliases:[]},{id:"javascript",name:"JavaScript",aliases:["js","cjs","mjs"]},{id:"jinja",name:"Jinja",aliases:[]},{id:"jison",name:"Jison",aliases:[]},{id:"json",name:"JSON",aliases:[]},{id:"json5",name:"JSON5",aliases:[]},{id:"jsonc",name:"JSON with Comments",aliases:[]},{id:"jsonl",name:"JSON Lines",aliases:[]},{id:"jsonnet",name:"Jsonnet",aliases:[]},{id:"jssm",name:"JSSM",aliases:["fsl"]},{id:"jsx",name:"JSX",aliases:[]},{id:"julia",name:"Julia",aliases:["jl"]},{id:"just",name:"Just",aliases:[]},{id:"kdl",name:"KDL",aliases:[]},{id:"kotlin",name:"Kotlin",aliases:["kt","kts"]},{id:"kusto",name:"Kusto",aliases:["kql"]},{id:"latex",name:"LaTeX",aliases:[]},{id:"lean",name:"Lean 4",aliases:["lean4"]},{id:"less",name:"Less",aliases:[]},{id:"liquid",name:"Liquid",aliases:[]},{id:"llvm",name:"LLVM IR",aliases:[]},{id:"log",name:"Log file",aliases:[]},{id:"logo",name:"Logo",aliases:[]},{id:"lua",name:"Lua",aliases:[]},{id:"luau",name:"Luau",aliases:[]},{id:"make",name:"Makefile",aliases:["makefile"]},{id:"markdown",name:"Markdown",aliases:["md"]},{id:"marko",name:"Marko",aliases:[]},{id:"matlab",name:"MATLAB",aliases:[]},{id:"mdc",name:"MDC",aliases:[]},{id:"mdx",name:"MDX",aliases:[]},{id:"mermaid",name:"Mermaid",aliases:["mmd"]},{id:"mipsasm",name:"MIPS Assembly",aliases:["mips"]},{id:"mojo",name:"Mojo",aliases:[]},{id:"moonbit",name:"MoonBit",aliases:["mbt","mbti"]},{id:"move",name:"Move",aliases:[]},{id:"narrat",name:"Narrat Language",aliases:["nar"]},{id:"nextflow",name:"Nextflow",aliases:["nf"]},{id:"nextflow-groovy",name:"Nextflow Groovy",aliases:[]},{id:"nginx",name:"Nginx",aliases:[]},{id:"nim",name:"Nim",aliases:[]},{id:"nix",name:"Nix",aliases:[]},{id:"nushell",name:"nushell",aliases:["nu"]},{id:"objective-c",name:"Objective-C",aliases:["objc"]},{id:"objective-cpp",name:"Objective-C++",aliases:[]},{id:"ocaml",name:"OCaml",aliases:[]},{id:"odin",name:"Odin",aliases:[]},{id:"openscad",name:"OpenSCAD",aliases:["scad"]},{id:"pascal",name:"Pascal",aliases:[]},{id:"perl",name:"Perl",aliases:[]},{id:"php",name:"PHP",aliases:[]},{id:"pkl",name:"Pkl",aliases:[]},{id:"plsql",name:"PL/SQL",aliases:[]},{id:"po",name:"Gettext PO",aliases:["pot","potx"]},{id:"polar",name:"Polar",aliases:[]},{id:"postcss",name:"PostCSS",aliases:[]},{id:"powerquery",name:"PowerQuery",aliases:[]},{id:"powershell",name:"PowerShell",aliases:["ps","ps1"]},{id:"prisma",name:"Prisma",aliases:[]},{id:"prolog",name:"Prolog",aliases:[]},{id:"proto",name:"Protocol Buffer 3",aliases:["protobuf"]},{id:"pug",name:"Pug",aliases:["jade"]},{id:"puppet",name:"Puppet",aliases:[]},{id:"purescript",name:"PureScript",aliases:[]},{id:"python",name:"Python",aliases:["py"]},{id:"qml",name:"QML",aliases:[]},{id:"qmldir",name:"QML Directory",aliases:[]},{id:"qss",name:"Qt Style Sheets",aliases:[]},{id:"r",name:"R",aliases:[]},{id:"racket",name:"Racket",aliases:[]},{id:"raku",name:"Raku",aliases:["perl6"]},{id:"razor",name:"ASP.NET Razor",aliases:[]},{id:"reg",name:"Windows Registry Script",aliases:[]},{id:"regexp",name:"RegExp",aliases:["regex"]},{id:"rel",name:"Rel",aliases:[]},{id:"riscv",name:"RISC-V",aliases:[]},{id:"ron",name:"RON",aliases:[]},{id:"rosmsg",name:"ROS Interface",aliases:[]},{id:"rst",name:"reStructuredText",aliases:[]},{id:"ruby",name:"Ruby",aliases:["rb"]},{id:"rust",name:"Rust",aliases:["rs"]},{id:"sas",name:"SAS",aliases:[]},{id:"sass",name:"Sass",aliases:[]},{id:"scala",name:"Scala",aliases:[]},{id:"scheme",name:"Scheme",aliases:[]},{id:"scss",name:"SCSS",aliases:[]},{id:"sdbl",name:"1C (Query)",aliases:["1c-query"]},{id:"shaderlab",name:"ShaderLab",aliases:["shader"]},{id:"shellscript",name:"Shell",aliases:["bash","sh","shell","zsh"]},{id:"shellsession",name:"Shell Session",aliases:["console"]},{id:"smalltalk",name:"Smalltalk",aliases:[]},{id:"solidity",name:"Solidity",aliases:[]},{id:"soy",name:"Closure Templates",aliases:["closure-templates"]},{id:"sparql",name:"SPARQL",aliases:[]},{id:"splunk",name:"Splunk Query Language",aliases:["spl"]},{id:"sql",name:"SQL",aliases:[]},{id:"ssh-config",name:"SSH Config",aliases:[]},{id:"stata",name:"Stata",aliases:[]},{id:"stylus",name:"Stylus",aliases:["styl"]},{id:"surrealql",name:"SurrealQL",aliases:["surql"]},{id:"svelte",name:"Svelte",aliases:[]},{id:"swift",name:"Swift",aliases:[]},{id:"system-verilog",name:"SystemVerilog",aliases:[]},{id:"systemd",name:"Systemd Units",aliases:[]},{id:"talonscript",name:"TalonScript",aliases:["talon"]},{id:"tasl",name:"Tasl",aliases:[]},{id:"tcl",name:"Tcl",aliases:[]},{id:"templ",name:"Templ",aliases:[]},{id:"terraform",name:"Terraform",aliases:["tf","tfvars"]},{id:"tex",name:"TeX",aliases:[]},{id:"toml",name:"TOML",aliases:[]},{id:"ts-tags",name:"TypeScript with Tags",aliases:["lit"]},{id:"tsv",name:"TSV",aliases:[]},{id:"tsx",name:"TSX",aliases:[]},{id:"turtle",name:"Turtle",aliases:[]},{id:"twig",name:"Twig",aliases:[]},{id:"typescript",name:"TypeScript",aliases:["ts","cts","mts"]},{id:"typespec",name:"TypeSpec",aliases:["tsp"]},{id:"typst",name:"Typst",aliases:["typ"]},{id:"v",name:"V",aliases:[]},{id:"vala",name:"Vala",aliases:[]},{id:"vb",name:"Visual Basic",aliases:["cmd"]},{id:"verilog",name:"Verilog",aliases:[]},{id:"vhdl",name:"VHDL",aliases:[]},{id:"viml",name:"Vim Script",aliases:["vim","vimscript"]},{id:"vue",name:"Vue",aliases:[]},{id:"vue-html",name:"Vue HTML",aliases:[]},{id:"vue-vine",name:"Vue Vine",aliases:[]},{id:"vyper",name:"Vyper",aliases:["vy"]},{id:"wasm",name:"WebAssembly",aliases:[]},{id:"wenyan",name:"Wenyan",aliases:["\u6587\u8A00"]},{id:"wgsl",name:"WGSL",aliases:[]},{id:"wikitext",name:"Wikitext",aliases:["mediawiki","wiki"]},{id:"wit",name:"WebAssembly Interface Types",aliases:[]},{id:"wolfram",name:"Wolfram",aliases:["wl"]},{id:"xml",name:"XML",aliases:[]},{id:"xsl",name:"XSL",aliases:[]},{id:"yaml",name:"YAML",aliases:["yml"]},{id:"zenscript",name:"ZenScript",aliases:[]},{id:"zig",name:"Zig",aliases:[]}];var i=e=>document.querySelector(e),s=i("textarea"),w=i(".editor"),y=i("#preview"),O=i("#lines"),N=i(".demo"),f=i(".choose"),c=i("dialog"),h=i("input"),m=i("#list"),J=i("#stream"),x=[...document.querySelectorAll(".tab")],q=[...document.querySelectorAll(".strips i")],L=matchMedia("(prefers-reduced-motion:reduce)"),b=matchMedia("(max-width:680px)"),P=new Map(Object.entries({...H,...V})),d="typescript",R=0,D,r,l,W,X,j=O.textContent.split(`
`).length,S=!1,M=!1;function G(e,a){L.matches||e.animate(a,{duration:170,easing:"ease-out"})}function Q(){for(let e of q)e.style.removeProperty("scale")}L.onchange=Q;function B(){let e=x.some(a=>a.dataset.id===d);for(let a of x)a.setAttribute("aria-pressed",String(a.dataset.id===d));i(".choose span").textContent=e&&!b.matches?"More":C.find(a=>a.id===d).name,f.setAttribute("aria-label",i(".choose span").textContent+" \xB7 Choose a language"),f.setAttribute("aria-pressed",String(!e||b.matches))}function $(e){k(),e!==d&&(d=e,s.value=P.get(e)??"",s.placeholder="Paste "+C.find(a=>a.id===e).name+" code here",s.setSelectionRange(0,0),s.scrollTop=s.scrollLeft=0,B(),G(w,[{opacity:.65,transform:"translateY(3px)"},{opacity:1,transform:"none"}]),g())}function T(){y.scrollTop=O.scrollTop=s.scrollTop,y.scrollLeft=s.scrollLeft}function v(){clearTimeout(D),r?.terminate(),r=void 0,S=M=!1,y.textContent=s.value,i("#time").textContent="",i("#hint").textContent="Plain text \xB7 Edit to retry",T()}function _({data:e}){if(M=!1,clearTimeout(D),S)return K();if(e.seq!==R)return;let a=document.createElement("template");if(a.innerHTML=e.html,a.content.textContent!==s.value||a.content.querySelector(":not(pre,code,span)"))return v();y.replaceChildren(a.content),i("#time").textContent=e.ms<.01?"< 0.01 ms":e.ms.toFixed(2)+" ms",T()}function F(){if(!r){try{r=new Worker("./worker.js",{type:"module"})}catch{return}r.onmessage=_,r.onerror=v,r.onmessageerror=v}return r}function K(){if(S=!1,!F())return v();M=!0,r.postMessage({seq:R,language:d,content:s.value,theme:N.classList.contains("dark")?"dark":"light",full:!Object.hasOwn(H,d)}),D=setTimeout(v,4e3)}function g(){R++;let e=s.value.split(`
`);if(j!==e.length&&(j=e.length,O.textContent=Array.from({length:j},(a,n)=>n+1).join(`
`)),l&&!L.matches){let a=Math.max(0,e.length-q.length);for(let[n,t]of q.entries()){let u=e[a+n]?.length??0,p=.52+.48*Math.min(1,u/32)+" 1";t.style.scale!==p&&(t.style.scale=p)}}if(l||(y.textContent=s.value,i("#time").textContent=""),J.disabled=!s.value&&!l,i("#hint").textContent=!l&&!s.value?"Waiting for code":l?"Streaming\u2026":s.value.length===s.maxLength?"16,000 character limit":"Edit the code to try it",T(),!l&&!s.value){S=!1;return}M?S=!0:K()}function k(){l&&(clearTimeout(X),Q(),s.value=l,l=void 0,s.readOnly=!1,i("#stream span").textContent="Stream",i("#stream path").setAttribute("d","M6 4 20 12 6 20Z"),g())}J.onclick=()=>{if(l)return k();if(!s.value)return s.focus();L.matches||i(".fly").animate([{translate:"0 0"},{translate:"14px -8px",offset:.42},{translate:"0 0"}],{duration:520,easing:"ease-in-out"}),l=s.value;let e=Array.from(l),a=Math.min(4500,Math.max(1200,e.length*13)),n=performance.now(),t=0;s.scrollTop=s.scrollLeft=0;let u="";s.readOnly=!0,i("#stream span").textContent="Finish",i("#stream path").setAttribute("d","M5 5h14v14H5Z");function p(){let I=performance.now()-n;if(I>=a)return k();let A=Math.max(1,Math.ceil(e.length*I/a));A>t&&(u+=e.slice(t,A).join(""),t=A,s.value=u,g(),s.scrollTop=s.scrollHeight),X=setTimeout(p,48)}p()};document.addEventListener("visibilitychange",()=>{document.hidden&&k()});var o,E=new Map;function ee(e){if(E.has(e.id))return E.get(e.id);let a=document.createElement("div");a.id="lang-"+e.id,a.dataset.id=e.id,a.setAttribute("role","option"),a.textContent=e.name;let n=document.createElement("small");return n.textContent=e.id,n.setAttribute("aria-hidden","true"),a.append(n),E.set(e.id,a),a}function U(e){if(o?.setAttribute("aria-selected","false"),o=e,!o){h.removeAttribute("aria-activedescendant");return}o.setAttribute("aria-selected","true"),h.setAttribute("aria-activedescendant",o.id),o.scrollIntoView({block:"nearest"})}function Y(e){e&&($(e.dataset.id),c.close())}function z(){let e=h.value.trim().toLowerCase(),a=[];for(let n of C){let t=[n.id,n.name.toLowerCase(),...n.aliases];if(!t.some(p=>p.includes(e)))continue;let u=ee(n);t.includes(e)?a.unshift(u):a.push(u)}if(m.replaceChildren(...a),m.scrollTop=0,i("#empty").textContent=a.length?"":"No language found",U(e?m.firstElementChild:document.getElementById("lang-"+d)),!e&&o){let n=o.getBoundingClientRect().height,t=Math.floor(m.clientHeight/n/2);m.scrollTop=Math.max(0,(a.indexOf(o)-t)*n)}}m.onclick=e=>Y(e.target.closest("[role=option]"));f.onclick=()=>{h.value="",f.focus({preventScroll:!0}),document.documentElement.style.setProperty("--gutter",window.innerWidth-document.documentElement.clientWidth+"px"),c.showModal(),z()};i("#close").onclick=()=>c.close();c.onclick=e=>{let a=c.getBoundingClientRect();e.target===c&&(e.clientX<a.left||e.clientX>a.right||e.clientY<a.top||e.clientY>a.bottom)&&c.close()};h.oninput=z;h.onkeydown=e=>{if(e.isComposing||e.altKey||e.metaKey||e.ctrlKey)return;let a=e.key;if(!["Escape","Enter","ArrowDown","ArrowUp"].includes(a))return;if(e.preventDefault(),a==="Escape")return c.close();if(a==="Enter")return Y(o);let n=a==="ArrowDown",t=n?o?.nextElementSibling:o?.previousElementSibling;U(t??(n?m.firstElementChild:m.lastElementChild))};i(".languages").onkeydown=e=>{if(b.matches)return;let a=[...x,f],n=a.indexOf(e.target);if(n<0)return;let t={ArrowLeft:(n+a.length-1)%a.length,ArrowRight:(n+1)%a.length,Home:0,End:a.length-1};Object.hasOwn(t,e.key)&&(e.preventDefault(),a[t[e.key]].focus())};for(let e of x)e.onclick=()=>$(e.dataset.id);i("#theme").onclick=()=>{let e=N.classList.toggle("dark");G(i("#theme svg"),[{transform:"rotate(-35deg) scale(.78)"},{transform:"none"}]),i("#theme use").setAttribute("href",e?"#sun":"#moon"),i("#theme").title="Switch to "+(e?"light":"dark")+" code theme",i("#theme").setAttribute("aria-label",i("#theme").title),g()};for(let e of document.querySelectorAll("[data-copy]")){let a;e.onclick=async()=>{let n=e.dataset.copy==="install"?i(".install code").textContent:l??s.value;try{await navigator.clipboard.writeText(n),e.querySelector("use").setAttribute("href","#check"),G(e.querySelector("svg"),[{transform:"scale(.65)"},{transform:"scale(1.16)",offset:.65},{transform:"none"}]),clearTimeout(a),a=setTimeout(()=>e.querySelector("use").setAttribute("href","#copy"),1600),i("#message").textContent="Copied"}catch{e.dataset.copy==="code"?s.select():getSelection().selectAllChildren(i(".install code")),i("#message").textContent="Use your device\u2019s Copy command"}clearTimeout(W),W=setTimeout(()=>i("#message").textContent="",1800)}}s.onpointerdown=()=>w.classList.add("pointer");s.onblur=()=>w.classList.remove("pointer");s.oninput=()=>{P.set(d,s.value),g()};s.onscroll=T;s.readOnly=!1;b.onchange=()=>{let e=x.includes(document.activeElement);B(),b.matches&&e&&f.focus({preventScroll:!0})};B();s.value!==s.defaultValue&&(P.set(d,s.value),g());s.addEventListener("focus",F,{once:!0});window.addEventListener("load",()=>{if(r||!("IntersectionObserver"in window))return;let e=new IntersectionObserver(([a])=>{a.isIntersecting&&(e.disconnect(),F())});e.observe(w)},{once:!0});
