import './style.css';
import { Engine, Render, Runner, Bodies, Composite } from 'matter-js';

// Récupération du canvas et de son contexte
const canvas = document.getElementById('render-canvas') as HTMLCanvasElement;
const ctx    = canvas.getContext('2d') as CanvasRenderingContext2D;

// Création du moteur physique
const engine:Engine = Engine.create();

// Création de la zone de rendu du moteur
const render = Render.create({ canvas, engine });

// Placement des éléments
var ground = Bodies.rectangle(400, 610, 810, 60, { isStatic: true });
var boxA   = Bodies.rectangle(400, 200, 80, 80);
var boxB   = Bodies.rectangle(450, 50, 80, 80);
Composite.add(engine.world, [ground, boxA, boxB]);

// Boucle de rendu
Render.run(render);
var runner = Runner.create();
Runner.run(runner, engine);