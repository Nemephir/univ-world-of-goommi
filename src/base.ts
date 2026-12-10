import { Engine, Render, Runner } from 'matter-js';

// Récupération du canvas et de son contexte
export const canvas = document.getElementById('render-canvas') as HTMLCanvasElement;
export const ctx    = canvas.getContext('2d') as CanvasRenderingContext2D;

// Création du moteur physique
export const engine:Engine = Engine.create();

// Création de la zone de rendu du moteur
export const render = Render.create({ canvas, engine });

// Boucle de rendu
Render.run(render);
export const runner = Runner.create();

// Fonctions de contrôle
export function start():void {
    Runner.run(runner, engine);
}
export function pause():void {
    Runner.stop(runner);
}