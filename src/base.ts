import { Composite, Engine, Mouse, MouseConstraint, Render, Runner } from 'matter-js';
import { WORLD_H, WORLD_W } from "./config.ts";

// Canvas de rendu du moteur de jeu
export const canvas = document.getElementById('render-canvas') as HTMLCanvasElement;
canvas.width        = WORLD_W;
canvas.height       = WORLD_H;

// Contexte de dessin du canvas
export const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;

// Création du moteur physique
export const engine:Engine = Engine.create();

// Création de la zone de rendu du moteur
export const render = Render.create({
    canvas,
    engine,
    options: {
        width     : WORLD_W,
        height    : WORLD_H,
        pixelRatio: 1,
        wireframes: false,
    },
});

// Boucle de rendu
Render.run(render);
export const runner = Runner.create();

// Souris (coordonnées converties écran -> monde par setScale dans resize)
export const mouse = Mouse.create(canvas);
export const mouseConstraint = MouseConstraint.create(engine, {
    mouse,
    constraint: { stiffness: 0.2, render: { visible: false } },
});
Composite.add(engine.world, mouseConstraint);
render.mouse = mouse;

resize();
window.addEventListener('resize', resize);


// Fonctions de contrôle
export function start():void {
    Runner.run(runner, engine);
}
export function pause():void {
    Runner.stop(runner);
}
function resize() {
    // Seule la taille d'AFFICHAGE (CSS) change, en gardant le ratio du monde
    const scale = Math.min(window.innerWidth / WORLD_W, window.innerHeight / WORLD_H);
    canvas.style.width  = `${WORLD_W * scale}px`;
    canvas.style.height = `${WORLD_H * scale}px`;

    // La souris est en pixels écran : on la ramène en pixels du monde
    Mouse.setScale(mouse, { x: 1 / scale, y: 1 / scale });
}