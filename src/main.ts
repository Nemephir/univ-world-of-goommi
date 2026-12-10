import './style.css';
import { Bodies, Composite } from 'matter-js';
import { engine, setDraggable, setHighlightable, start } from "./base.ts";
import { createSvgBody, preloadSvg } from "./svgBody.ts";

await preloadSvg('/hexa.svg');

var ground = Bodies.rectangle(400, 610, 810, 60, { isStatic: true });
var boxA   = Bodies.rectangle(400, 200, 80, 80);
var boxB   = Bodies.rectangle(450, 50, 80, 80);
Composite.add(engine.world, [ground, boxA, boxB]);
setHighlightable(boxA);
setDraggable(boxA);

const hexa = createSvgBody('/hexa.svg', 500, 150, 120);
Composite.add(engine.world, hexa);
setHighlightable(hexa);
setDraggable(hexa);

// 6 petits hexagones, apparition à un x aléatoire (au-dessus du sol : x entre 40 et 760)
for (let i = 0; i < 6; i++) {
    const x = 40 + Math.random() * 720;
    Composite.add(engine.world, createSvgBody('/hexa.svg', x, -50 - i * 70, 60));
}

start();
//setTimeout(pause, 500);
//setTimeout(start, 1500);