var a={typescript:`type Point = { x: number; y: number }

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
}`};self.onmessage=async({data:i})=>{let{render:d}=await import(i),l=Object.entries(a);async function o(){let t=0;for(let[e,n]of l){let s=await d(e,n);if(!s.includes("<span"))throw Error("Unstyled "+e);t+=s.length}return t}let f=await o();await o();let r=[];for(let t=0;t<7;t++){let e=performance.now();for(let n=0;n<5;n++)if(await o()!==f)throw Error("Unstable output");r.push((performance.now()-e)/5)}postMessage(r.sort((t,e)=>t-e)[3])};
