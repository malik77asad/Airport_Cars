/*
 * The hero's aircraft: a generic twin-engine long-haul airliner, built in code rather than loaded
 * from a file. The sizes are in metres and follow the real proportions of that class (57 m long,
 * 60 m span, 5.8 m fuselage), so it needs no model download, no licence and no texture files. It
 * carries no airline's name or livery.
 *
 * Axes: +x runs from the nose to the tail, +y is up, +z is out along the left wing.
 */
import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  SphereGeometry,
  SRGBColorSpace,
  Vector2,
  type Material,
} from "three";

const LENGTH = 56.7;
const RADIUS = 2.9;

const PAINT = "#f1eee7";
const CHARCOAL = "#1b1a18";
const CHAMPAGNE = "#c3a676";

type Point = readonly [number, number, number];

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Catmull-Rom through a table of [key, value...] rows, so lofted surfaces have no kinks. */
function sampleTable(table: readonly (readonly number[])[], key: number): number[] {
  let i = 0;
  while (i < table.length - 2 && key > table[i + 1][0]) i++;
  const p1 = table[i];
  const p2 = table[i + 1];
  const p0 = table[Math.max(0, i - 1)];
  const p3 = table[Math.min(table.length - 1, i + 2)];
  const span = p2[0] - p1[0];
  const t = clamp01((key - p1[0]) / span);
  const t2 = t * t;
  const t3 = t2 * t;
  return p1.slice(1).map((v1, column) => {
    const c = column + 1;
    const v2 = p2[c];
    const m1 = p2[0] === p0[0] ? 0 : ((v2 - p0[c]) / (p2[0] - p0[0])) * span;
    const m2 = p3[0] === p1[0] ? 0 : ((p3[c] - v1) / (p3[0] - p1[0])) * span;
    return (
      (2 * t3 - 3 * t2 + 1) * v1 + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * v2 + (t3 - t2) * m2
    );
  });
}

/** A skinned grid: `rows` rings of `columns` points, joined into one smooth surface. */
function gridGeometry(
  rows: number,
  columns: number,
  point: (row: number, column: number) => Point,
  uv?: (row: number, column: number) => readonly [number, number],
  /** Turns the faces round, for grids whose columns run the other way about the body. */
  flip = false,
) {
  const positions = new Float32Array(rows * columns * 3);
  const uvs = new Float32Array(rows * columns * 2);
  const indices: number[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < columns; c++) {
      const index = r * columns + c;
      positions.set(point(r, c), index * 3);
      uvs.set(uv?.(r, c) ?? [c / (columns - 1), r / (rows - 1)], index * 2);
      if (r < rows - 1 && c < columns - 1) {
        const below = index + columns;
        if (flip) indices.push(index, index + 1, below, index + 1, below + 1, below);
        else indices.push(index, below, index + 1, index + 1, below, below + 1);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/** Averages the normals along a closed grid's seam, where its first and last columns meet. */
function weldSeam(geometry: BufferGeometry, rows: number, columns: number) {
  const normals = geometry.getAttribute("normal") as BufferAttribute;
  for (let r = 0; r < rows; r++) {
    const a = r * columns;
    const b = a + columns - 1;
    const x = normals.getX(a) + normals.getX(b);
    const y = normals.getY(a) + normals.getY(b);
    const z = normals.getZ(a) + normals.getZ(b);
    const length = Math.hypot(x, y, z) || 1;
    normals.setXYZ(a, x / length, y / length, z / length);
    normals.setXYZ(b, x / length, y / length, z / length);
  }
  return geometry;
}

/** A 2D canvas for painting a texture, in the page or in a worker. */
function createTextureCanvas(width: number, height: number) {
  const canvas =
    typeof OffscreenCanvas === "undefined"
      ? Object.assign(document.createElement("canvas"), { width, height })
      : new OffscreenCanvas(width, height);
  const context = canvas.getContext("2d") as
    CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null;
  if (!context) throw new Error("2D canvas is not available");
  return { canvas, context };
}

/* ---------------------------------------------------------------- fuselage */

/** Crown line, keel line and half width at a distance from the nose. */
function fuselageSection(x: number) {
  const noseY = -0.95;
  const crownT = clamp01(x / 8.6);
  const keelT = clamp01(x / 6.4);
  const sideT = clamp01(x / 7.6);
  let top = lerp(noseY, RADIUS, Math.pow(1 - Math.pow(1 - crownT, 2.1), 0.57));
  let bottom = lerp(noseY, -RADIUS, Math.pow(1 - Math.pow(1 - keelT, 2.2), 0.5));
  let half = RADIUS * Math.pow(1 - Math.pow(1 - sideT, 2.2), 0.5);

  const tail = clamp01((x - 36) / (LENGTH - 36));
  if (tail > 0) {
    top = lerp(top, 2.05, Math.pow(tail, 2.4));
    bottom = lerp(bottom, 1.35, Math.pow(tail, 1.5) * (1.12 - 0.12 * tail));
    half = lerp(half, 0.3, Math.pow(tail, 1.75));
  }
  return { top, bottom, half };
}

function fuselagePoint(x: number, angle: number): Point {
  const { top, bottom, half } = fuselageSection(x);
  const centre = (top + bottom) / 2;
  // angle 0 is the crown; it grows towards the left side (+z).
  return [x, centre + ((top - bottom) / 2) * Math.cos(angle), half * Math.sin(angle)];
}

const TEXTURE_WIDTH = 4096;
const TEXTURE_HEIGHT = 1024;

/*
 * The fuselage paint: windows, doors, the cockpit glass, a cheat line and faint panel joints, drawn
 * once on a canvas that wraps the body. The canvas y axis is the angle around the body.
 */
function fuselageTextures() {
  const make = (background: string) => {
    const { canvas, context } = createTextureCanvas(TEXTURE_WIDTH, TEXTURE_HEIGHT);
    context.fillStyle = background;
    context.fillRect(0, 0, TEXTURE_WIDTH, TEXTURE_HEIGHT);
    return { canvas, context };
  };
  const paint = make(PAINT);
  const glow = make("#000000");
  const rough = make("#00ff00");

  const px = (x: number) => (x / LENGTH) * TEXTURE_WIDTH;
  const perMetre = TEXTURE_WIDTH / LENGTH;
  // Degrees from the crown, on the left (1) or right (-1) side.
  const py = (degrees: number, side: 1 | -1) =>
    (side === 1 ? degrees / 360 : 1 - degrees / 360) * TEXTURE_HEIGHT;
  const perDegree = TEXTURE_HEIGHT / 360;

  const { context: c } = paint;
  const { context: g } = glow;
  const { context: r } = rough;

  // Belly: a soft grey underside.
  const belly = c.createLinearGradient(0, py(112, 1), 0, py(112, -1));
  belly.addColorStop(0, "rgba(120,116,108,0)");
  belly.addColorStop(0.12, "rgba(120,116,108,0.5)");
  belly.addColorStop(0.88, "rgba(120,116,108,0.5)");
  belly.addColorStop(1, "rgba(120,116,108,0)");
  c.fillStyle = belly;
  c.fillRect(0, py(112, 1), TEXTURE_WIDTH, py(112, -1) - py(112, 1));

  // Panel joints: barely visible rings and stringers.
  c.strokeStyle = "rgba(60,56,50,0.13)";
  c.lineWidth = 1;
  for (let x = 6.2; x < 53; x += 3.35) {
    c.beginPath();
    c.moveTo(px(x), 0);
    c.lineTo(px(x), TEXTURE_HEIGHT);
    c.stroke();
  }
  for (const side of [1, -1] as const) {
    for (const degrees of [38, 104, 128]) {
      c.beginPath();
      c.moveTo(px(5), py(degrees, side));
      c.lineTo(px(50), py(degrees, side));
      c.stroke();
    }

    // Tail band: charcoal sweeping up the rear body into the fin, edged in champagne.
    const sweep = (offset: number) => {
      c.beginPath();
      c.moveTo(px(43.2 + offset), py(0, side));
      c.bezierCurveTo(
        px(45.5 + offset),
        py(50, side),
        px(48 + offset),
        py(110, side),
        px(52.5 + offset),
        py(180, side),
      );
      c.lineTo(px(LENGTH), py(180, side));
      c.lineTo(px(LENGTH), py(0, side));
      c.closePath();
    };
    sweep(-0.42);
    c.fillStyle = CHAMPAGNE;
    c.fill();
    sweep(0);
    c.fillStyle = CHARCOAL;
    c.fill();

    // Cabin windows, lit from inside, with gaps at the doors.
    const doors = [6.6, 17.2, 34.6, 44.2];
    const windowY = py(76, side);
    for (let x = 8.3; x < 43.2; x += 0.56) {
      if (doors.some((door) => Math.abs(door + 0.5 - x) < 0.98)) continue;
      const w = 0.27 * perMetre;
      const h = 9.4 * perDegree;
      c.fillStyle = "#4a463f";
      c.beginPath();
      c.roundRect(px(x) - w / 2 - 2, windowY - h / 2 - 2, w + 4, h + 4, w / 2);
      c.fill();
      c.fillStyle = "#17161a";
      c.beginPath();
      c.roundRect(px(x) - w / 2, windowY - h / 2, w, h, w / 2);
      c.fill();
      // A few blinds are down, as on any real flight.
      const seed = Math.abs(Math.sin(x * 91.7 + side * 13.1));
      if (seed > 0.16) {
        const level = 0.62 + seed * 0.38;
        g.fillStyle = `rgb(${Math.round(255 * level)},${Math.round(206 * level)},${Math.round(142 * level)})`;
        g.beginPath();
        g.roundRect(px(x) - w / 2 + 1, windowY - h / 2 + 1, w - 2, h - 2, w / 2);
        g.fill();
      }
    }

    // Doors.
    c.strokeStyle = "rgba(40,37,32,0.55)";
    c.lineWidth = 2.2;
    for (const door of doors) {
      if (door > 43) continue;
      const h = 44 * perDegree;
      c.beginPath();
      c.roundRect(px(door), py(86, side) - h / 2, 1.05 * perMetre, h, 9);
      c.stroke();
    }

    // Cockpit glass: one visor of three panes a side, split by thin posts.
    const sill = [
      [0, 1.72],
      [30, 1.8],
      [52, 2.3],
      [66, 3.05],
      [74, 4.05],
    ];
    const brow = [
      [0, 2.75],
      [30, 2.85],
      [50, 3.3],
      [64, 3.95],
      [74, 4.35],
    ];
    const panes = [
      [2, 31],
      [33.5, 54],
      [56, 71],
    ].map(([from, to]) => {
      const steps = Array.from({ length: 9 }, (_, index) => lerp(from, to, index / 8));
      return [
        ...steps.map((degrees) => [sampleTable(sill, degrees)[0], degrees] as const),
        ...steps.reverse().map((degrees) => [sampleTable(brow, degrees)[0], degrees] as const),
      ];
    });
    for (const pane of panes) {
      for (const [context, fill] of [
        [c, "#0b0c0f"],
        [r, "#000a00"],
      ] as const) {
        context.beginPath();
        pane.forEach(([x, degrees], index) => {
          if (index === 0) context.moveTo(px(x), py(degrees, side));
          else context.lineTo(px(x), py(degrees, side));
        });
        context.closePath();
        context.fillStyle = fill;
        context.fill();
        context.lineJoin = "round";
        context.lineWidth = 3;
        context.strokeStyle = fill;
        context.stroke();
      }
    }
  }

  const texture = (canvas: HTMLCanvasElement | OffscreenCanvas, colour: boolean) => {
    const map = new CanvasTexture(canvas);
    if (colour) map.colorSpace = SRGBColorSpace;
    map.anisotropy = 8;
    map.flipY = false;
    return map;
  };
  return {
    map: texture(paint.canvas, true),
    emissiveMap: texture(glow.canvas, true),
    roughnessMap: texture(rough.canvas, false),
  };
}

function buildFuselage() {
  const rows = 150;
  const columns = 73;
  // Rows bunch up at the nose, where the shape changes fastest.
  const xAt = (row: number) => {
    const t = row / (rows - 1);
    return t < 0.34 ? 9 * Math.pow(t / 0.34, 2) : lerp(9, LENGTH, (t - 0.34) / 0.66);
  };
  const angleAt = (column: number) => (column / (columns - 1)) * Math.PI * 2;
  const geometry = weldSeam(
    gridGeometry(
      rows,
      columns,
      (row, column) => fuselagePoint(xAt(row), angleAt(column)),
      (row, column) => [xAt(row) / LENGTH, column / (columns - 1)],
      true,
    ),
    rows,
    columns,
  );
  // The first ring is a single point, the nose tip: face it straight ahead.
  const normals = geometry.getAttribute("normal");
  for (let column = 0; column < columns; column++) normals.setXYZ(column, -1, 0, 0);
  const material = new MeshPhysicalMaterial({
    ...fuselageTextures(),
    roughness: 0.36,
    metalness: 0,
    emissive: new Color("#ffffff"),
    emissiveIntensity: 1.5,
    clearcoat: 0.85,
    clearcoatRoughness: 0.16,
  });
  return new Mesh(geometry, material);
}

/* ---------------------------------------------------------------- flying surfaces */

/** Half thickness of a supercritical-style section at a chord position, for a unit chord. */
function sectionThickness(t: number, ratio: number) {
  return (
    5 *
    ratio *
    (0.2969 * Math.sqrt(t) - 0.126 * t - 0.3516 * t ** 2 + 0.2843 * t ** 3 - 0.1036 * t ** 4)
  );
}

// [span, leading edge x, chord, height, twist (radians), thickness ratio]
type SurfaceTable = readonly (readonly [number, number, number, number, number, number])[];

const WING: SurfaceTable = [
  [0, 17.6, 13.4, -1.75, 0.05, 0.14],
  [2.9, 19.5, 11.7, -1.6, 0.045, 0.135],
  [9.6, 24.0, 7.2, -0.75, 0.025, 0.115],
  [16, 28.4, 5.2, 0.25, 0.008, 0.105],
  [22, 32.5, 3.75, 1.45, -0.008, 0.1],
  [26.4, 35.7, 2.6, 2.6, -0.02, 0.095],
  [28.6, 37.9, 1.75, 3.35, -0.025, 0.09],
  [30.1, 40.1, 0.55, 4.0, -0.03, 0.08],
];

const TAILPLANE: SurfaceTable = [
  [0, 47.0, 6.6, 1.15, 0, 0.1],
  [1.2, 47.9, 5.9, 1.25, 0, 0.1],
  [5.5, 51.1, 3.9, 1.8, 0, 0.095],
  [9.3, 53.95, 2.2, 2.3, 0, 0.09],
  [9.9, 54.7, 1.4, 2.38, 0, 0.08],
];

// The fin uses the same loft, with span running up instead of out.
const FIN: SurfaceTable = [
  [0, 39.6, 14.6, 0, 0, 0.055],
  [0.9, 43.2, 10.9, 0, 0, 0.085],
  [2.2, 45.0, 9.0, 0, 0, 0.1],
  [6, 48.2, 6.6, 0, 0, 0.1],
  [9.5, 51.3, 4.35, 0, 0, 0.095],
  [10.1, 52.2, 3.2, 0, 0, 0.08],
];

function surfacePoint(
  table: SurfaceTable,
  span: number,
  chordT: number,
  upper: boolean,
): { x: number; height: number } {
  const [lead, chord, height, twist, ratio] = sampleTable(table, span);
  const camber = 0.018 * Math.sin(Math.PI * chordT) * (table === WING ? 1 : 0);
  const half = sectionThickness(chordT, ratio);
  const local = (camber + (upper ? half : -half)) * chord;
  const along = (chordT - 0.25) * chord;
  return {
    x: lead + 0.25 * chord + along * Math.cos(twist) + local * Math.sin(twist),
    height: height - along * Math.sin(twist) + local * Math.cos(twist),
  };
}

/** Lofts one flying surface. `place` maps its span and height onto the aircraft. */
function buildSurface(
  table: SurfaceTable,
  material: Material,
  place: (x: number, span: number, height: number) => Point,
  spanRows = 46,
) {
  const perSide = 22;
  const columns = perSide * 2 + 1;
  const tip = table[table.length - 1][0];
  const geometry = gridGeometry(
    spanRows,
    columns,
    (row, column) => {
      const span = tip * Math.pow(row / (spanRows - 1), 0.92);
      // Trailing edge, over the top to the leading edge, and back underneath.
      const fraction = Math.abs(column - perSide) / perSide;
      const chordT = 1 - Math.cos((fraction * Math.PI) / 2);
      const { x, height } = surfacePoint(table, span, chordT, column < perSide);
      return place(x, span, height);
    },
    (row, column) => [
      1 - Math.cos((Math.abs(column - perSide) / perSide) * (Math.PI / 2)),
      Math.pow(row / (spanRows - 1), 0.92),
    ],
  );
  return new Mesh(geometry, material);
}

/** Wing skin: flap, aileron and slat joints on a light grey, u along the chord, v along the span. */
function wingTexture() {
  const size = 1024;
  const { canvas, context: c } = createTextureCanvas(size, size);
  c.fillStyle = "#cfccc4";
  c.fillRect(0, 0, size, size);
  // Bare metal leading edge.
  c.fillStyle = "#e8e6e0";
  c.fillRect(0, 0, size * 0.075, size);
  c.strokeStyle = "rgba(45,42,38,0.5)";
  c.lineWidth = 2;
  const line = (u1: number, v1: number, u2: number, v2: number) => {
    c.beginPath();
    c.moveTo(u1 * size, v1 * size);
    c.lineTo(u2 * size, v2 * size);
    c.stroke();
  };
  line(0.075, 0.08, 0.075, 0.95);
  line(0.72, 0.1, 0.72, 0.9);
  for (const v of [0.1, 0.31, 0.36, 0.66, 0.9]) line(0.72, v, 1, v);
  c.strokeStyle = "rgba(45,42,38,0.2)";
  line(0.58, 0.1, 0.6, 0.72);
  for (const v of [0.2, 0.42, 0.5, 0.58, 0.74, 0.82]) line(0.08, v, 0.72, v);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  map.flipY = false;
  return map;
}

/* ---------------------------------------------------------------- engines */

function buildEngine(fanBlade: Material) {
  const engine = new Group();
  const lathe = (points: [number, number][], material: Material, segments = 72) => {
    const mesh = new Mesh(
      new LatheGeometry(
        points.map(([radius, x]) => new Vector2(radius, x)),
        segments,
      ),
      material,
    );
    mesh.rotation.z = -Math.PI / 2;
    engine.add(mesh);
    return mesh;
  };

  const cowl = new MeshPhysicalMaterial({
    color: PAINT,
    roughness: 0.32,
    clearcoat: 0.8,
    clearcoatRoughness: 0.18,
    side: DoubleSide,
  });
  const lipMetal = new MeshStandardMaterial({ color: "#d9d7d2", metalness: 1, roughness: 0.2 });
  const duct = new MeshStandardMaterial({
    color: "#2a2927",
    roughness: 0.6,
    metalness: 0.3,
    side: DoubleSide,
  });
  const core = new MeshStandardMaterial({
    color: "#6f675c",
    metalness: 0.95,
    roughness: 0.38,
    side: DoubleSide,
  });

  // Polished intake lip, from inside the duct around to the outside.
  lathe(
    [
      [1.5, 0.62],
      [1.47, 0.36],
      [1.49, 0.14],
      [1.555, 0.02],
      [1.64, 0.0],
      [1.72, 0.07],
      [1.785, 0.24],
      [1.835, 0.52],
    ],
    lipMetal,
  );
  lathe(
    [
      [1.835, 0.52],
      [1.9, 1.1],
      [1.93, 1.9],
      [1.9, 2.8],
      [1.8, 3.6],
      [1.62, 4.45],
      [1.46, 5.05],
      [1.43, 5.05],
      [1.5, 4.3],
    ],
    cowl,
  );
  lathe(
    [
      [1.5, 0.62],
      [1.56, 1.3],
      [1.58, 2.4],
    ],
    duct,
  );
  // Exhaust: the core cowl, then the cone.
  lathe(
    [
      [1.2, 4.0],
      [1.1, 5.0],
      [0.9, 5.75],
      [0.72, 6.3],
      [0.68, 6.3],
      [0.72, 5.6],
    ],
    core,
  );
  lathe(
    [
      [0.5, 5.7],
      [0.44, 6.4],
      [0.22, 7.0],
      [0.0, 7.25],
    ],
    core,
  );
  // Back wall, so nothing shows through the fan or the exhaust.
  const wall = new Mesh(
    new CylinderGeometry(1.56, 1.56, 0.05, 48),
    new MeshBasicMaterial({ color: "#070706" }),
  );
  wall.rotation.z = Math.PI / 2;
  wall.position.x = 2.2;
  engine.add(wall);

  // The fan: 20 wide, twisted blades and a spinner with its white spiral.
  const fan = new Group();
  const bladeGeometry = gridGeometry(12, 7, (row, column) => {
    const radius = lerp(0.42, 1.52, row / 11);
    const across = column / 6 - 0.5;
    const pitch = lerp(0.55, 1.12, row / 11);
    const width = lerp(0.42, 0.66, smooth(row / 11));
    const sweep = 0.14 * Math.sin((row / 11) * Math.PI) - 0.1 * (row / 11);
    const angle = (across * width * Math.sin(pitch)) / radius + sweep * 0.35;
    return [
      across * width * Math.cos(pitch) - sweep,
      radius * Math.cos(angle),
      radius * Math.sin(angle),
    ];
  });
  for (let index = 0; index < 20; index++) {
    const blade = new Mesh(bladeGeometry, fanBlade);
    blade.rotation.x = (index / 20) * Math.PI * 2;
    fan.add(blade);
  }
  const spinner = new Mesh(
    new LatheGeometry(
      [
        [0, 0],
        [0.13, 0.09],
        [0.27, 0.28],
        [0.38, 0.55],
        [0.45, 0.9],
      ].map(([radius, x]) => new Vector2(radius, x)),
      40,
    ),
    new MeshStandardMaterial({ color: "#1c1b19", roughness: 0.35, metalness: 0.4 }),
  );
  spinner.rotation.z = -Math.PI / 2;
  spinner.position.x = -0.62;
  fan.add(spinner);
  const spiralPoints = 26;
  const spiral = new Mesh(
    gridGeometry(spiralPoints, 2, (row, column) => {
      const t = row / (spiralPoints - 1);
      const x = lerp(0.05, 0.42, t) + column * 0.055;
      const radius = 0.012 + 0.44 * Math.pow(x / 0.9, 0.62);
      const angle = t * Math.PI * 1.7;
      return [x - 0.63, radius * Math.cos(angle), radius * Math.sin(angle)];
    }),
    new MeshBasicMaterial({ color: "#d8d4ca", side: DoubleSide }),
  );
  fan.add(spiral);
  fan.position.x = 1.35;
  fan.name = "fan";
  engine.add(fan);
  return engine;
}

/* ---------------------------------------------------------------- assembly */

export type Aircraft = {
  group: Group;
  /** The two engine fans, turned a little each frame. */
  fans: Group[];
  dispose: () => void;
};

export function createAircraft(): Aircraft {
  const group = new Group();
  const fans: Group[] = [];

  const wingSkin = new MeshPhysicalMaterial({
    map: wingTexture(),
    roughness: 0.4,
    metalness: 0.12,
    clearcoat: 0.35,
    clearcoatRoughness: 0.3,
    side: DoubleSide,
  });
  const tailSkin = new MeshPhysicalMaterial({
    color: "#dedbd3",
    roughness: 0.4,
    clearcoat: 0.4,
    clearcoatRoughness: 0.25,
    side: DoubleSide,
  });
  const finSkin = new MeshPhysicalMaterial({
    color: CHARCOAL,
    roughness: 0.34,
    clearcoat: 0.9,
    clearcoatRoughness: 0.14,
    side: DoubleSide,
  });
  const champagne = new MeshPhysicalMaterial({
    color: CHAMPAGNE,
    roughness: 0.36,
    metalness: 0.45,
    clearcoat: 0.6,
    side: DoubleSide,
  });
  const fairingSkin = new MeshPhysicalMaterial({
    color: "#dcd8cf",
    roughness: 0.38,
    clearcoat: 0.7,
    clearcoatRoughness: 0.18,
  });
  const fanBlade = new MeshStandardMaterial({
    color: "#4d4b48",
    metalness: 0.85,
    roughness: 0.34,
    side: DoubleSide,
  });

  group.add(buildFuselage());

  // Belly fairing: where the wing meets the body.
  const fairingRows = 40;
  const fairingColumns = 41;
  group.add(
    new Mesh(
      gridGeometry(fairingRows, fairingColumns, (row, column) => {
        // Bulges below the body and slips back inside it at the top edge and at both ends.
        const t = row / (fairingRows - 1);
        const swell = Math.pow(Math.sin(Math.PI * Math.pow(t, 0.9)), 1.9);
        const angle = lerp(-1.5, 1.5, column / (fairingColumns - 1));
        const bulge = swell * Math.pow(Math.abs(Math.sin(2 * angle)), 0.8);
        return [
          lerp(11.5, 39, t),
          -0.35 - (2.4 + 0.92 * swell) * Math.cos(angle),
          (2.7 + 0.1 * swell + 0.52 * bulge) * Math.sin(angle),
        ];
      }),
      Object.assign(fairingSkin.clone(), { side: DoubleSide }),
    ),
  );

  for (const side of [1, -1] as const) {
    group.add(buildSurface(WING, wingSkin, (x, span, height) => [x, height, span * side], 60));
    group.add(buildSurface(TAILPLANE, tailSkin, (x, span, height) => [x, height, span * side]));

    // Flap track fairings under the trailing edge.
    for (const span of [6.4, 12.6, 16.8, 20.6]) {
      const { x, height } = surfacePoint(WING, span, 0.76, false);
      const [, chord] = sampleTable(WING, span);
      const length = chord * 0.52;
      const canoe = new Mesh(new SphereGeometry(1, 20, 14), fairingSkin);
      canoe.scale.set(length / 2, 0.24, 0.2);
      canoe.position.set(x + length * 0.12, height - 0.14, span * side);
      canoe.rotation.z = -0.06;
      group.add(canoe);
    }

    const engine = buildEngine(fanBlade);
    engine.position.set(18.7, -3.02, 9.7 * side);
    engine.rotation.y = side * 0.02;
    engine.rotation.z = 0.02;
    group.add(engine);
    const fan = engine.getObjectByName("fan");
    if (fan) fans.push(fan as Group);

    // Pylon: a thin blade from the top of the cowl to the wing.
    const pylonRows = 20;
    group.add(
      new Mesh(
        gridGeometry(pylonRows, 9, (row, column) => {
          const t = row / (pylonRows - 1);
          const x = lerp(20.0, 28.2, t);
          const around = (column / 8) * 2 - 1;
          const width = 0.23 * Math.sin(Math.PI * Math.min(1, 0.08 + t * 0.9)) + 0.02;
          const topLine = lerp(-1.35, -0.72, smooth(clamp01(t * 1.7)));
          const lowLine =
            lerp(-1.5, -1.05, smooth(t)) - 0.75 * Math.sin(Math.PI * Math.pow(t, 0.7));
          const drop = Math.abs(around);
          return [
            x,
            lerp(lowLine, topLine, drop),
            9.7 * side + width * Math.sign(around) * Math.sqrt(drop),
          ];
        }),
        tailSkin,
      ),
    );

    // Wing tip light: red on the left wing, green on the right.
    const tip = surfacePoint(WING, 28.9, 0.02, true);
    const light = new Mesh(
      new SphereGeometry(0.13, 12, 10),
      new MeshBasicMaterial({ color: side === 1 ? "#ff4a3d" : "#48ff9a", toneMapped: false }),
    );
    light.position.set(tip.x, tip.height, 28.9 * side);
    group.add(light);
  }

  group.add(buildSurface(FIN, finSkin, (x, span, height) => [x, 1.85 + span, height], 40));
  // A champagne band across the fin, set a hair proud of the skin.
  const BAND: SurfaceTable = FIN;
  const bandRows = 6;
  for (const upper of [true, false]) {
    group.add(
      new Mesh(
        gridGeometry(bandRows, 24, (row, column) => {
          const chordT = lerp(0.002, 0.998, column / 23);
          const span = lerp(7.0, 7.42, row / (bandRows - 1)) - chordT * 1.5;
          const { x, height } = surfacePoint(BAND, span, chordT, upper);
          return [x, 1.85 + span, height + (upper ? 0.014 : -0.014)];
        }),
        champagne,
      ),
    );
  }

  // Auxiliary power unit exhaust at the very end of the tail.
  const apu = new Mesh(
    new CylinderGeometry(0.3, 0.34, 0.3, 24),
    new MeshStandardMaterial({ color: "#3a3733", metalness: 0.9, roughness: 0.45 }),
  );
  apu.rotation.z = Math.PI / 2;
  apu.position.set(LENGTH, 1.7, 0);
  group.add(apu);

  group.traverse((object) => {
    if (object instanceof Mesh) {
      object.castShadow = true;
      object.receiveShadow = true;
    }
  });

  // Turn about the middle of the wing, not the nose.
  for (const child of group.children) child.position.x -= 27;

  return {
    group,
    fans,
    dispose() {
      group.traverse((object) => {
        if (!(object instanceof Mesh)) return;
        object.geometry.dispose();
        const material = object.material as MeshPhysicalMaterial;
        material.map?.dispose();
        material.emissiveMap?.dispose();
        material.roughnessMap?.dispose();
        material.dispose();
      });
    },
  };
}
