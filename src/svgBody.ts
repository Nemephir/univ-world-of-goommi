import { Bodies, type Body, type IBodyDefinition } from 'matter-js';

// Extrait les sommets du premier <polygon> (exact) ou <path> (échantillonné) d'un SVG
function extractVertices(svgText: string): { x: number; y: number }[] {
    const doc   = new DOMParser().parseFromString(svgText, 'image/svg+xml');
    const shape = doc.querySelector('polygon, path') as SVGGeometryElement | null;
    if (!shape) throw new Error('SVG sans <polygon> ni <path>');

    if (shape.tagName.toLowerCase() === 'polygon') {
        const nums = (shape.getAttribute('points') ?? '').trim().split(/[\s,]+/).map(Number);
        const pts: { x: number; y: number }[] = [];
        for (let i = 0; i + 1 < nums.length; i += 2) pts.push({ x: nums[i]!, y: nums[i + 1]! });
        return pts;
    }

    // <path> : il faut l'insérer dans le DOM pour mesurer sa longueur
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.style.cssText = 'position:absolute;visibility:hidden';
    svg.appendChild(document.importNode(shape, true));
    document.body.appendChild(svg);
    const path  = svg.firstChild as SVGGeometryElement;
    const total = path.getTotalLength();
    const count = 48;
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i < count; i++) {
        const p = path.getPointAtLength((total * i) / count);
        pts.push({ x: p.x, y: p.y });
    }
    svg.remove();
    return pts;
}

/**
 * Charge un SVG et crée un body dont la forme physique suit son contour,
 * avec le SVG affiché comme sprite.
 * @param url   chemin du SVG (ex: '/hexa.svg')
 * @param x,y   position du centre dans le monde
 * @param size  largeur en pixels du monde (le ratio du SVG est conservé)
 */
export async function createSvgBody(url: string, x: number, y: number, size: number, options: IBodyDefinition = {}): Promise<Body> {
    const text = await (await fetch(url)).text();
    const root = new DOMParser().parseFromString(text, 'image/svg+xml').documentElement;
    const vb   = root.getAttribute('viewBox')?.split(/[\s,]+/).map(Number);
    const svgW = vb?.[2] ?? Number(root.getAttribute('width'));

    const scale    = size / svgW;
    const vertices = extractVertices(text).map(p => ({ x: p.x * scale, y: p.y * scale }));

    const body = Bodies.fromVertices(x, y, [vertices], {
        ...options,
        render: {
            ...options.render,
            sprite: { texture: url, xScale: scale, yScale: scale },
        },
    });
    return body;
}
