import './style.css';
import { Bodies, Composite } from 'matter-js';
import { engine, setDraggable, setHighlightable, start } from "./base.ts";
import { createSvgBody } from "./svgBody.ts";

var ground = Bodies.rectangle(400, 610, 810, 60, { isStatic: true });
var boxA   = Bodies.rectangle(400, 200, 80, 80);
var boxB   = Bodies.rectangle(450, 50, 80, 80);
Composite.add(engine.world, [ground, boxA, boxB]);
setHighlightable(boxA);
setDraggable(boxA);

createSvgBody('/hexa.svg', 500, 150, 120)
    .then(hexa => {
        Composite.add(engine.world, hexa);
        setHighlightable(hexa);
        setDraggable(hexa);
    });

start();
//setTimeout(pause, 500);
//setTimeout(start, 1500);