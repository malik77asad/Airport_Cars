/*
 * Light, camera and movement for the hero aircraft. The still pictures of it on the site are
 * rendered from this same scene (see README, "The aircraft"), so the live canvas can fade in over
 * its own still without anything appearing to move.
 */
import {
  ACESFilmicToneMapping,
  BackSide,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
} from "three";

import { createAircraft } from "@/components/aircraft/aircraft-model";

export type AircraftView = {
  /** Heading, pitch and roll of the aircraft, in degrees. */
  heading: number;
  pitch: number;
  roll: number;
  /** Camera position and target, in metres, with the aircraft's wing at the origin. */
  camera: readonly [number, number, number];
  target: readonly [number, number, number];
  fov: number;
};

/** The hero: nose towards the headline, seen from the front left, level with the wing. */
export const HERO_VIEW: AircraftView = {
  heading: 54,
  pitch: 7,
  roll: 13,
  camera: [-4, -1, 57],
  target: [2.6, 0.4, 0],
  fov: 40,
};

const RAD = Math.PI / 180;

/** The sky the paint reflects: dark overhead, a warm band on the horizon, two soft studio strips. */
function createEnvironment(renderer: WebGLRenderer) {
  const scene = new Scene();
  scene.add(
    new Mesh(
      new SphereGeometry(100, 48, 32),
      new ShaderMaterial({
        side: BackSide,
        vertexShader:
          "varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader: `
          varying vec3 vDir;
          void main(){
            float h = vDir.y;
            vec3 zenith = vec3(0.045,0.055,0.075);
            vec3 mid = vec3(0.22,0.23,0.27);
            vec3 warm = vec3(1.25,0.82,0.5);
            vec3 ground = vec3(0.06,0.055,0.055);
            vec3 c = mix(mid, zenith, smoothstep(0.05,0.75,h));
            c = mix(ground, c, smoothstep(-0.35,0.04,h));
            float side = 0.5 + 0.5*dot(normalize(vDir.xz+1e-4), normalize(vec2(-0.75,0.55)));
            c += warm * exp(-pow((h-0.02)/0.13,2.0)) * pow(side,2.0) * 1.35;
            gl_FragColor = vec4(c,1.0);
          }`,
      }),
    ),
  );
  const strip = (
    size: [number, number],
    position: [number, number, number],
    colour: string,
    power: number,
  ) => {
    const mesh = new Mesh(
      new PlaneGeometry(...size),
      new MeshBasicMaterial({ color: new Color(colour).multiplyScalar(power), side: 2 }),
    );
    mesh.position.set(...position);
    mesh.lookAt(0, 0, 0);
    scene.add(mesh);
  };
  strip([90, 16], [-30, 62, 30], "#dfe6f2", 5);
  strip([60, 10], [40, 30, 60], "#ffe2bd", 3);

  const generator = new PMREMGenerator(renderer);
  const texture = generator.fromScene(scene, 0.02).texture;
  generator.dispose();
  scene.traverse((object) => {
    if (object instanceof Mesh) {
      object.geometry.dispose();
      (object.material as MeshBasicMaterial).dispose();
    }
  });
  return texture;
}

export type AircraftScene = {
  resize: (width: number, height: number, pixelRatio: number) => void;
  /** Draws one frame. `time` is seconds since the start; the pointer runs from -1 to 1. */
  render: (time: number, pointer?: { x: number; y: number }) => void;
  dispose: () => void;
};

export function createAircraftScene(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  view: AircraftView = HERO_VIEW,
): AircraftScene {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  const environment = createEnvironment(renderer);
  scene.environment = environment;
  scene.environmentIntensity = 0.62;

  const camera = new PerspectiveCamera(view.fov, 1, 1, 400);
  camera.position.set(...view.camera);
  camera.lookAt(new Vector3(...view.target));

  // Low sun from the front left, a cool rim from behind, and very little fill.
  const sun = new DirectionalLight("#ffe0ba", 4);
  sun.position.set(-60, 34, 58);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0012;
  sun.shadow.normalBias = 0.16;
  sun.shadow.radius = 2.5;
  Object.assign(sun.shadow.camera, {
    left: -38,
    right: 38,
    top: 38,
    bottom: -38,
    near: 10,
    far: 180,
  });
  const rim = new DirectionalLight("#a9c1ea", 2.6);
  rim.position.set(48, 40, -64);
  scene.add(sun, rim, new HemisphereLight("#8fa0bd", "#33291f", 0.18));

  const aircraft = createAircraft();
  // The nose is at -x, so a positive heading brings it towards the camera.
  const attitude = new Group();
  attitude.add(aircraft.group);
  attitude.rotation.order = "YZX";
  scene.add(attitude);

  const drift = { x: 0, y: 0 };

  return {
    resize(width, height, pixelRatio) {
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    },
    render(time, pointer = { x: 0, y: 0 }) {
      // Every movement is a sine that starts at zero, so frame one matches the still exactly.
      drift.x += (pointer.x - drift.x) * 0.035;
      drift.y += (pointer.y - drift.y) * 0.035;
      attitude.rotation.y = (view.heading + Math.sin(time * 0.21) * 2.6 + drift.x * 3.2) * RAD;
      attitude.rotation.z = (-view.pitch - Math.sin(time * 0.34) * 0.7 + drift.y * 1.4) * RAD;
      attitude.rotation.x = (view.roll + Math.sin(time * 0.27) * 1.5 + drift.x * 1.6) * RAD;
      attitude.position.y = Math.sin(time * 0.42) * 0.42;
      for (const fan of aircraft.fans) fan.rotation.x = time * 2.4;
      renderer.render(scene, camera);
    },
    dispose() {
      aircraft.dispose();
      environment.dispose();
      sun.shadow.map?.dispose();
      renderer.dispose();
    },
  };
}
