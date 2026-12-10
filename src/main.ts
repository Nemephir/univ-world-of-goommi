import './style.css';
import { Bodies, Composite } from 'matter-js';
import { engine, pause, start } from "./base.ts";

var ground = Bodies.rectangle(400, 610, 810, 60, { isStatic: true });
var boxA   = Bodies.rectangle(400, 200, 80, 80);
var boxB   = Bodies.rectangle(450, 50, 80, 80);
Composite.add(engine.world, [ground, boxA, boxB]);

start();
//setTimeout(pause, 500);
//setTimeout(start, 1500);