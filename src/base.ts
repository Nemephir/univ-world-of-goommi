import { Body, Composite, Engine, Events, Mouse, MouseConstraint, Query, Render, Runner } from 'matter-js';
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

// Bodies qu'on peut attraper : ils passent dans la catégorie 2, seule vue par la souris.
// Pendant la prise, ils deviennent des capteurs (isSensor) : plus de collision.
const DRAGGABLE_CATEGORY = 0x0002;
mouseConstraint.collisionFilter.mask = DRAGGABLE_CATEGORY;
export function setDraggable(...bodies: Body[]):void {
    bodies.forEach(b => {
        b.collisionFilter.category = DRAGGABLE_CATEGORY;
        b.parts.forEach(p => p.collisionFilter.category = DRAGGABLE_CATEGORY);
    });
}
Events.on(mouseConstraint, 'startdrag', e => { (e as unknown as { body: Body }).body.isSensor = true; });
Events.on(mouseConstraint, 'enddrag',   e => { (e as unknown as { body: Body }).body.isSensor = false; });

// Bodies qui ont droit à la surbrillance au survol
const highlightables = new Set<Body>();
export function setHighlightable(...bodies: Body[]):void {
    bodies.forEach(b => highlightables.add(b));
}

// Surbrillance du body survolé (ou attrapé), uniquement s'il est dans highlightables
Events.on(render, 'afterRender', () => {
    const bodies  = Composite.allBodies(engine.world).filter(b => highlightables.has(b));
    const grabbed = mouseConstraint.body && highlightables.has(mouseConstraint.body) ? mouseConstraint.body : undefined;
    const hovered: Body | undefined = grabbed ?? Query.point(bodies, mouse.position)[0];
    if (!hovered) return;

    ctx.save();
    ctx.beginPath();
    // body composé : parts[0] est le parent, on dessine chaque partie
    const parts = hovered.parts.length > 1 ? hovered.parts.slice(1) : [hovered];
    for (const part of parts) {
        const v = part.vertices;
        ctx.moveTo(v[0]!.x, v[0]!.y);
        for (let i = 1; i < v.length; i++) ctx.lineTo(v[i]!.x, v[i]!.y);
        ctx.closePath();
    }
    ctx.fillStyle   = 'rgba(255, 255, 255, 0.25)';
    ctx.strokeStyle = '#ffeb3b';
    ctx.lineWidth   = 4;
    ctx.shadowColor = '#ffeb3b';
    ctx.shadowBlur  = 20;
    ctx.fill();
    ctx.stroke();
    ctx.restore();
});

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

    // Pas de Mouse.setScale : Matter.Mouse compense déjà le rapport
    // clientWidth / canvas.width (taille CSS vs résolution interne).
}