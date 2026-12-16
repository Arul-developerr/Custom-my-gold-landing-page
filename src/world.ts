import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);
export const scrollSteps = 5;
export const names = [
  "Wedding Portrait",
  "Goddess Lakshmi",
  "Lord Ganesha",
  "Baby Portrait",
  "Anniversary",
  "Family Portrait",
  "Temple",
  "Gold Bars",
];
export const personal = [3, 0, 4, 5],
  heritage = [1, 2, 6];
export const category = (n: number) =>
  n === 7 ? 3 : personal.includes(n) ? 1 : 2;
const mod = (a: number) => ((a % 7) + 7) % 7,
  mix = T.MathUtils.lerp,
  smooth = T.MathUtils.smoothstep;
export const state = {
  p: 0,
  slide: 3,
  paused: matchMedia("(prefers-reduced-motion: reduce)").matches,
  hover: false,
  chosen: [3, 3, 1, 7],
  contact: 0,
  inspect: 0,
  zoom: 1,
  rx: 0,
  ry: 0,
  px: 0,
  py: 0,
  manual: false,
  preview: "",
};
const s = state;
let next = 0,
  goal = 3;
export function change(d: number) {
  goal += d;
  next = performance.now() + 2800;
  gsap.to(s, {
    slide: goal,
    duration: s.paused && reduced() ? 0 : 0.82,
    ease: "power2.inOut",
    overwrite: "auto",
  });
}
export const reduced = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;
export function reset() {
  gsap.to(s, {
    rx: 0,
    ry: 0,
    zoom: 1,
    duration: reduced() ? 0 : 0.55,
    overwrite: "auto",
  });
}
export function select(section: number, n: number) {
  s.chosen[section] = n;
  reset();
}
function studio(renderer: T.WebGLRenderer) {
  const room = new T.Scene();
  room.background = new T.Color(0.17, 0.11, 0.06);
  for (const [x, y, z, w, h, v] of [
    [-4, 4, 5, 4, 5, 3],
    [5, 2, 3, 1, 7, 5],
    [0, -5, 0, 6, 3, 0.9],
    [0, 5, -4, 8, 2, 4],
    [-6, 0, -3, 3, 6, 2],
  ]) {
    const panel = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ color: new T.Color(v, v * 0.92, v * 0.78) }),
    );
    panel.position.set(x, y, z);
    panel.lookAt(0, 0, 0);
    room.add(panel);
  }
  const pm = new T.PMREMGenerator(renderer),
    env = pm.fromScene(room, 0.01);
  pm.dispose();
  room.children.forEach((o) => {
    const m = o as T.Mesh;
    m.geometry.dispose();
    (m.material as T.Material).dispose();
  });
  return env;
}
function makeProducts(scene: T.Scene, compact: boolean) {
  const loader = new T.TextureLoader();
  const gold = new T.MeshStandardMaterial({
    color: 0xffb436,
    metalness: 1,
    roughness: 0.24,
  });
  const edgeSegments = compact ? 432 : 864;
  const edge = new T.CylinderGeometry(0.992, 0.992, 0.16, edgeSegments, 1, true);
  const pos = edge.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const f = (i % (edgeSegments + 1)) % 4 < 2 ? 1 : 0.982;
    pos.setXYZ(i, pos.getX(i) * f, pos.getY(i), pos.getZ(i) * f);
  }
  edge.computeVertexNormals();
  edge.rotateX(Math.PI / 2);
  const rimSegments = compact ? 96 : 160;
  const ring = new T.TorusGeometry(0.98, 0.022, compact ? 6 : 10, rimSegments),
    disc = new T.CircleGeometry(0.982, rimSegments);
  const reversePlate = document.createElement("canvas");
  reversePlate.width = reversePlate.height = 768;
  const surface = reversePlate.getContext("2d")!;
  const goldFinish = surface.createLinearGradient(0, 0, 768, 768);
  goldFinish.addColorStop(0, "#ac5912");
  goldFinish.addColorStop(0.5, "#ffda74");
  goldFinish.addColorStop(1, "#bb6d19");
  surface.fillStyle = goldFinish;
  surface.fillRect(0, 0, 768, 768);
  const logo = new T.CanvasTexture(reversePlate);
  logo.colorSpace = T.SRGBColorSpace;
  const emblem = new Image();
  emblem.onload = () => {
    const height = (616 * emblem.naturalHeight) / emblem.naturalWidth;
    surface.drawImage(emblem, 76, (768 - height) / 2, 616, height);
    logo.needsUpdate = true;
  };
  emblem.src = "/gold-emblem.webp";
  const reverse = new T.MeshStandardMaterial({
    map: logo,
    emissiveMap: logo,
    emissive: 0xffffff,
    emissiveIntensity: 0.78,
    metalness: 1,
    roughness: 0.35,
    envMapIntensity: 0.32,
  });
  const plate = document.createElement("canvas");
  plate.width = plate.height = 768;
  const pen = plate.getContext("2d")!;
  const print = new T.CanvasTexture(plate);
  print.colorSpace = T.SRGBColorSpace;
  let previous = "";
  function updatePreview() {
    if (previous === s.preview) return;
    previous = s.preview;
    const map = previous ? print : logo;
    reverse.map = reverse.emissiveMap = map;
    if (!previous) return;
    const g = pen.createLinearGradient(0, 0, 650, 760);
    ["#ac5912", "#ffda74", "#eba63c", "#ffdc85", "#bb6d19"].forEach(
      (color, i) => g.addColorStop(i / 4, color),
    );
    pen.fillStyle = g;
    pen.fillRect(0, 0, 768, 768);
    for (const radius of [324, 330, 369]) {
      pen.strokeStyle = "#a25c15";
      pen.lineWidth = 3;
      pen.beginPath();
      pen.arc(384, 384, radius, 0, Math.PI * 2);
      pen.stroke();
    }
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillStyle = "#65320d";
    pen.shadowColor = "#fff0aa";
    pen.shadowOffsetY = 2;
    pen.font = "italic 78px Georgia";
    const lines = previous
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 3);
    lines.forEach((l, i) =>
      pen.fillText(l, 384, 384 + (i - (lines.length - 1) / 2) * 92, 542),
    );
    pen.font = "38px Georgia";
    for (const y of [178, 590]) pen.fillText("✦", 384, y);
    print.needsUpdate = true;
  }
  const bars: T.Mesh[] = [];
  const models = names.map((_, i) => {
    const group = new T.Group();
    scene.add(group);
    if (i === 7) {
      const stamp = document.createElement("canvas");
      stamp.width = 1024;
      stamp.height = 512;
      const c = stamp.getContext("2d")!,
        im = new Image();
      const tex = new T.CanvasTexture(stamp);
      tex.colorSpace = T.SRGBColorSpace;
      im.onload = () => {
        c.fillStyle = "#edaa3e";
        c.fillRect(0, 0, 1024, 512);
        const matrix = new DOMMatrix([
          0.334, -0.214, 0.277, 0.214, 53, 229,
        ]).inverse();
        c.setTransform(matrix);
        c.drawImage(im, 0, 0);
        tex.needsUpdate = true;
      };
      im.src = "/bar.webp";
      const bevel = new RoundedBoxGeometry(2, 1, 0.36, 5, 0.078);
      const top = new T.MeshStandardMaterial({
        map: tex,
        bumpMap: tex,
        bumpScale: 0.012,
        emissiveMap: tex,
        emissive: 0xffffff,
        emissiveIntensity: 0.78,
        roughness: 0.32,
        metalness: 1,
        envMapIntensity: 0.42,
      });
      for (let j = 0; j < 2; j++) {
        const b = new T.Mesh(bevel, [gold, gold, gold, gold, top, gold]);
        b.position.z = j * 0.39 - 0.195;
        b.rotation.z = j * 0.16 - 0.08;
        bars.push(b);
        group.add(b);
      }
      return group;
    }
    const map = loader.load("/" + i + ".webp");
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    const mat = new T.MeshStandardMaterial({
      map,
      emissiveMap: map,
      emissive: 0xffffff,
      emissiveIntensity: 0.94,
      bumpMap: map,
      bumpScale: 0.009,
      metalness: 1,
      roughness: 0.48,
      envMapIntensity: 0.07,
    });
    const engraving = { value: 1 };
    const highlight = { value: 2 };
    group.userData.highlight = highlight;
    group.userData.engraving = engraving;
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.engraving = engraving;
      shader.uniforms.highlight = highlight;
      shader.fragmentShader =
        "uniform float engraving, highlight;\n" +
        shader.fragmentShader.replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
float field=1.-smoothstep(.37,.46,length(vMapUv-.5));
float blank=field*(1.-smoothstep(-.04,.04,engraving-vMapUv.y));
totalEmissiveRadiance=mix(totalEmissiveRadiance,vec3(.91,.46,.08),blank);
float reflection=1.-smoothstep(0.,.17,abs(vMapUv.x-.29*vMapUv.y-highlight));
totalEmissiveRadiance+=reflection*vec3(.46,.33,.14)*totalEmissiveRadiance.r;`,
        );
    };
    const face = new T.Mesh(disc, mat);
    face.position.z = 0.081;
    const back = new T.Mesh(disc, reverse);
    back.position.z = -0.081;
    back.rotation.y = Math.PI;
    group.add(face, back, new T.Mesh(edge, gold));
    for (const z of [-0.073, 0.073]) {
      const lip = new T.Mesh(ring, gold);
      lip.position.z = z;
      group.add(lip);
    }
    return group;
  });
  return { models, bars, updatePreview };
}
type Pose = number[];
function blend(a: Pose, b: Pose, t: number) {
  return a.map((x, i) => mix(x, b[i], t));
}
export function start(onUpdate: (chapter: number, coin: number) => void) {
  const canvas = document.querySelector("canvas")!,
    stage = document.querySelector<HTMLElement>("#stage")!,
    pages = Array.from(document.querySelectorAll<HTMLElement>(".copy"));
  const compact = matchMedia("(pointer: coarse)").matches;
  const budgetDevice = compact && navigator.hardwareConcurrency <= 4;
  let scaleLimit = compact ? (budgetDevice ? 1 : 1.25) : 1.5;
  let slowFrames = 0;
  stage.classList.toggle("compact-rendering", compact);
  let renderer: T.WebGLRenderer | undefined;
  try {
    renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: !compact });
  } catch {
    stage.classList.add("fallback");
  }
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(23, 1, 1, 50000);
  if (renderer) scene.environment = studio(renderer).texture;
  const { models, bars, updatePreview } = makeProducts(scene, compact);
  const glint = document.createElement("div");
  glint.className = "glint";
  stage.append(glint);
  const key = new T.DirectionalLight(0xffedc4, 0.42);
  scene.add(key);
  const shadows = models.map((_, i) => {
    const el = document.createElement("div");
    el.className = i === 7 ? "shadow stack" : "shadow";
    if (!renderer)
      el.style.backgroundImage = "url(/" + (i === 7 ? "bar" : i) + ".webp)";
    stage.prepend(el);
    return el;
  });
  let w = 0,
    h = 0,
    mobile = false,
    dist = 0,
    prev = -1,
    oldCoin = -1;
  function resize() {
    w = stage.clientWidth;
    h = stage.clientHeight;
    mobile = matchMedia(
      "(max-aspect-ratio: 9/10), (max-width: 660px) and (orientation: portrait)",
    ).matches;
    renderer?.setDrawingBufferSize(w, h, Math.min(devicePixelRatio, scaleLimit));
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    dist = h / (2 * Math.tan((camera.fov * Math.PI) / 360));
  }
  resize();
  window.addEventListener("resize", resize);
  const trigger = ScrollTrigger.create({
    trigger: "#track",
    start: "top top",
    end: "bottom bottom",
    scrub: true,
    onUpdate: (self) => {
      s.p = self.progress * scrollSteps;
      gsap
        .getTweensOf(s, false)
        .filter((t) => t.vars.slide !== undefined)
        .forEach((t) => t.paused(s.p > 0));
    },
  });
  s.p = trigger.progress * scrollSteps;
  let renderedProgress = s.p;
  const pointer = { x: s.px, y: s.py };
  next = performance.now() + 1800;
  // Run once at the top. Return control immediately on navigation or input.
  const opening = !location.hash && !scrollY && !reduced();
  const readyDeadline = performance.now() + 800;
  let introStart = 0,
    introDone = !opening;
  const reveal = [
    ".hero h1 span",
    ".hero h1 em",
    ".hero > div > p",
    ".hero .cta",
    ".hero .controls",
  ].map((selector) => document.querySelector<HTMLElement>(selector)!);
  function introTime(now: number) {
    if (introDone) return 2;
    const skip =
      reduced() ||
      s.p > 0 ||
      s.manual ||
      s.paused ||
      goal !== 3 ||
      s.contact > 0;
    const t = skip ? 2 : introStart ? (now - introStart) / 1000 : 0;
    reveal.forEach((node, index) => {
      const delay = 0.22 + 0.145 * index;
      const progress = smooth(t, delay, delay + 0.72);
      node.style.opacity = progress === 1 ? "" : String(progress);
      node.style.translate =
        progress === 1
          ? ""
          : "0 " + (1 - progress) ** 2 * (index < 2 ? 0.44 : 0.8) + "em";
    });
    if (t >= 1.65) introDone = true;
    return t;
  }
  const points = [
    [0.67, -0.24, 0.43, -0.7, 0.75],
    [0.63, 0.01, 0.51, -0.7, 0.74],
    [0.573, 0.2, 0.64, -0.49, 0.86],
    [0.632, 0.477, 1, -0.34, 1],
    [0.517, 0.795, 0.6, -0.22, 0.86],
    [0.599, 1.025, 0.64, -0.38, 0.77],
    [0.68, 1.29, 0.53, -0.55, 0.7],
    [0.74, 1.6, 0.45, -0.6, 0.7],
  ];
  let clock = 0,
    last = performance.now(),
    snapshot = "";
  const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
  motionPreference.addEventListener("change", () => {
    if (reduced()) s.paused = true;
  });
  function draw() {
    requestAnimationFrame(draw);
    const now = performance.now(),
      dt = Math.min(65, now - last);
    last = now;
    if (document.hidden) return;
    // One shared progress value keeps camera, products and copy together.
    // Time-based damping gives wheel steps a short, consistent settle.
    renderedProgress = reduced()
      ? s.p
      : T.MathUtils.damp(renderedProgress, s.p, 22, dt / 1000);
    if (Math.abs(renderedProgress - s.p) < .0001) renderedProgress = s.p;
    pointer.x = T.MathUtils.damp(pointer.x, s.px, 8, dt / 1000);
    pointer.y = T.MathUtils.damp(pointer.y, s.py, 8, dt / 1000);
    const intro = introTime(now);
    const low = reduced(),
      en = s.contact;
    if (
      !s.paused &&
      introDone &&
      !s.hover &&
      !s.manual &&
      !en &&
      !s.p &&
      !s.inspect &&
      now >= next
    ) {
      change(1);
      next = now + 1800;
    }
    if (!low) clock += dt * 0.001;
    const coin = mod(Math.round(s.slide)),
      chap = Math.round(renderedProgress);
    if (chap !== prev || coin !== oldCoin) {
      onUpdate(chap, coin);
      prev = chap;
      oldCoin = coin;
    }
    if (low) {
      const signature = [
        w,
        h,
        s.p,
        s.slide,
        ...s.chosen,
        s.contact,
        s.inspect,
        s.zoom,
        s.rx,
        s.ry,
        s.preview,
        document.readyState,
        performance.getEntriesByType("resource").length,
      ].join("|");
      if (snapshot === signature && now - next > 2000) return;
      snapshot = signature;
    }
    const p = low ? chap : renderedProgress,
      a = smooth(p, 0.08, 0.83),
      b = smooth(p, 1.18, 1.82),
      c = smooth(p, 2.18, 2.84),
      pair = smooth(p, 3.12, 3.86),
      finish = smooth(p, 4.13, 4.85);
    // Lower rendering resolution only after sustained slow frames on touch devices.
    if (compact && renderer && !low && introDone && scaleLimit > 0.8) {
      slowFrames = dt > 24 ? slowFrames + 1 : Math.max(0, slowFrames - 2);
      if (slowFrames >= 30) {
        scaleLimit = Math.max(0.8, scaleLimit - 0.2);
        slowFrames = 0;
        renderer.setDrawingBufferSize(w, h, Math.min(devicePixelRatio, scaleLimit));
      }
    }
    const ivory = (a - b + c - pair + finish) * (1 - en);
    stage.style.setProperty("--pair", String((pair - finish) * (1 - en)));
    stage.style.setProperty("--ivory", String(ivory));
    document.body.classList.toggle("ivory", ivory > 0.54);
    pages.forEach((page, i) => {
      const delta = p - i,
        alpha =
          (1 -
            smooth(
              Math.abs(delta),
              i === 0 ? 0.015 : 0.15,
              i === 0 ? 0.31 : 0.4,
            )) *
          (1 - en) *
          (1 - s.inspect);
      page.style.opacity = String(alpha);
      if (i >= 4) page.style.setProperty("--reveal", String(1 - alpha));
      page.style.transform = "translateY(" + -delta * 12 + "vh)";
      page.inert = alpha < 0.45;
    });
    const unit = Math.min(w * 0.163, h * 0.287),
      radius = mobile ? Math.min(w * 0.32, h * 0.165) : unit;
    const baseX = mobile ? 0.5 : 0.253,
      baseY = mobile ? 0.307 : 0.527;
    const big = mobile
      ? Math.min(w * 0.355, h * 0.185)
      : Math.min(w * 0.19, h * 0.34);
    const arc = Math.sin(Math.PI * a),
      orbit = Math.sin(Math.PI * b),
      close = Math.sin(Math.PI * c);
    camera.position.set(
      0,
      0,
      dist * (1 - 0.11 * arc - 0.07 * orbit - 0.15 * close),
    );
    key.position.set(3 + pointer.x * 2 - ivory * 4, 5 + pointer.y, 3);
    models.forEach((model, i) => {
      const k = mod(i - s.slide + 3),
        j = Math.floor(k);
      const [x, y, size, tilt, lum] = blend(points[j], points[j + 1], k - j);
      const focus = 1 - Math.min(1, Math.abs(k - 3));
      let pose = [
        mobile ? 0.5 + (y - 0.477) * 1.21 : x,
        mobile ? 0.3 + (y - 0.477) * 0.12 : y,
        radius * size,
        tilt,
        (1 - focus) * 0.22,
        (focus - 1) * radius * 1.6 -
          Math.max(0, Math.abs(k - 3) - 1) * radius * 0.88,
        lum,
      ];
      if (i === 7) pose = [baseX, baseY, 0, -0.9, 0, -big, 1];
      const portrait = i === s.chosen[1],
        trad = i === s.chosen[2],
        bar = i === 7;
      const out = [baseX, baseY, 0, -0.55, 0, -big, 1];
      const first = portrait
        ? [baseX, baseY, big, -0.33, 0, 0, 1]
        : [pose[0], pose[1] + (k < 3 ? -1 : 1) * 0.75, 0, -1, 0, -big, 1];
      pose = blend(pose, first, portrait ? a : smooth(p, 0, 0.55));
      pose[1] += (mobile ? 0.025 : 0.128) * arc;
      pose[4] -= arc * 1.26;
      const other = heritage.filter((n) => n !== s.chosen[2]).indexOf(i);
      const second = trad
        ? [baseX + 0.033, baseY + 0.055, big * 0.87, -0.32, 0.04, 0, 1]
        : other >= 0
          ? [
              baseX + (other ? 1 : -1) * (mobile ? 0.19 : 0.105),
              baseY - (mobile ? 0.085 : 0.155),
              big * 0.58,
              -0.42,
              other ? -0.16 : 0.18,
              -big * 0.82,
              0.89,
            ]
          : out;
      if (!portrait && p >= 1) pose = [baseX, baseY, 0, -0.6, 0, -big, 1];
      pose = blend(pose, second, b);
      pose[0] += orbit * (portrait ? -0.17 : 0.06);
      pose[4] += orbit * (portrait ? 1.12 : -0.52);
      if (bar) pose = [baseX, baseY, 0, -0.93, 0.2, -big, 1];
      pose = blend(
        pose,
        bar ? [baseX, baseY, big * 0.975, -0.86, -0.13, 0, 1] : out,
        c,
      );
      if (heritage.includes(i)) {
        pose[0] += close * (other === 1 ? 0.42 : -0.32);
        pose[4] += close * 1.36;
      }
      // The two audiences share the very same coins selected in the gallery.
      if (pair > 0) {
        const wave = Math.sin(Math.PI * pair),
          turn = Math.sin(Math.PI * finish);
        const radius = mobile
          ? Math.min(w * 0.225, h * 0.109)
          : Math.min(w * 0.116, h * 0.209);
        const drift = low
          ? 0
          : Math.sin(clock * 0.85 + (portrait ? 0 : 2)) * 0.032;
        const side = portrait ? 1 : -1;
        const duet = [
          0.5 + (side * radius * (mobile ? 0.65 : 0.47)) / w,
          (mobile ? 0.236 : 0.518) +
            (side * radius * (mobile ? 0.17 : 0.59)) / h,
          radius * (portrait ? 1 : 0.92),
          -0.28 + drift,
          side * 0.19 + drift,
          portrait ? 0 : -radius * 0.88,
          portrait ? 1 : 0.94,
        ];
        pose = blend(pose, portrait || trad ? duet : out, pair);
        pose[4] += wave * (bar ? -1 : side * 1.25);
        pose[1] += wave * (bar ? 0.35 : side * 0.17);
        const finalRadius = mobile
          ? Math.min(h * 0.115, w * 0.207)
          : big * 0.92;
        pose = blend(
          pose,
          trad
            ? [
                mobile ? 0.5 : 0.261,
                mobile ? 0.225 : 0.524,
                finalRadius,
                -0.31,
                drift * 2,
                0,
                1,
              ]
            : out,
          finish,
        );
        if (portrait || trad) {
          pose[4] += turn * side * 0.98;
          pose[0] += turn * (portrait ? 0.23 : -0.035);
          pose[1] += turn * (portrait ? 0.26 : 0);
        }
      }
      const selected = i === s.chosen[0];
      pose = blend(
        pose,
        selected
          ? [
              baseX,
              mobile ? 0.255 : 0.53,
              big * (mobile ? 0.71 : 0.92),
              bar ? -0.86 : -0.32,
              0,
              0,
              1,
            ]
          : out,
        en,
      );
      const current =
        en > 0.5 ? selected : chap === 0 ? i === coin : i === s.chosen[chap];
      if (s.inspect)
        pose = blend(
          pose,
          current
            ? [0.5, 0.48, Math.min(w * 0.39, h * 0.34), bar ? -0.8 : 0, 0, 0, 1]
            : out,
          s.inspect,
        );
      let [u, v, r, rx, ry, z, light] = pose;
      // The portrait turns out of the edge light as the stack fans open.
      if (intro < 1.65 && !bar) {
        const offset = Math.abs(k - 3);
        const spread = smooth(
          intro,
          0.24 + offset * 0.08,
          1.11 + offset * 0.15,
        );
        const turn = 1 - smooth(intro, 0, 1.19);
        const originX = mobile ? 0.5 : 0.632 + 0.105 * turn;
        const originY = mobile ? 0.3 : 0.477 + 0.025 * turn;
        u = mix(originX, u, spread);
        if (!mobile && k < 2) u -= 0.065 * Math.sin(Math.PI * spread);
        v = mix(originY, v, spread);
        if (i === 3) {
          ry += turn * 1.43;
          rx += turn * 0.24;
          r *= 1 + turn * 0.19;
          light *= 0.74 + 0.26 * (1 - turn);
        } else {
          r *= spread;
          ry -= 0.72 * (1 - spread);
          light *= 0.5 + 0.5 * spread;
        }
      }
      if (current) {
        const strength =
          en || s.inspect
            ? 1
            : chap
              ? smooth(1 - Math.abs(p - chap), 0.6, 0.88)
              : 0;
        rx += s.rx * strength;
        ry += s.ry * strength;
        r *= 1 + (s.zoom - 1) * strength;
        if (!low) {
          rx += pointer.y * 0.045;
          ry += pointer.x * 0.07 + Math.sin(clock * 0.8) * 0.043;
          v += Math.sin(clock * 1.3) * 0.004;
        }
      }
      const shadow = shadows[i];
      model.visible = r > 1;
      shadow.hidden = !model.visible;
      if (!model.visible) return;
      r *= 1 + 0.11 * arc + 0.12 * orbit + 0.24 * close;
      if (i === coin) {
        glint.style.transform =
          "translate(" +
          (u * w + r * 0.59) +
          "px," +
          (v * h - r * 0.767) +
          "px)";
        glint.style.opacity = String(
          (1 - en) *
            (1 - s.inspect) *
            (1 - smooth(p, 0, 0.2)) *
            focus *
            smooth(intro, 1.05, 1.27) *
            (0.56 +
              0.32 * Math.sin(clock * 2.6) +
              0.58 * (1 - smooth(intro, 1.27, 1.64))),
        );
      }
      const scale = (camera.position.z - z) / dist;
      model.position.set((u - 0.5) * w * scale, (0.5 - v) * h * scale, z);
      model.scale.setScalar(r * scale);
      model.rotation.set(rx, ry, bar ? 0.66 : 0, "XYZ");
      if (!bar) {
        model.userData.highlight.value =
          i === 3 ? mix(-0.55, 1.3, smooth(intro, 0.59, 1.49)) : 2;
        model.userData.engraving.value =
          portrait && !low && p < 1
            ? 1 - smooth(p, 0.36, 0.55) + smooth(p, 0.55, 0.94)
            : 1;
        const mat = (
          model.children[0] as T.Mesh<T.CircleGeometry, T.MeshStandardMaterial>
        ).material;
        mat.emissiveIntensity = light * light * 0.89;
        mat.envMapIntensity = 0.065 * light;
      } else bars[1].position.z = 0.195 + close * 0.65;
      const transformOnly = compact && !!renderer;
      const shadowRadius = transformOnly ? 64 : r;
      if (!transformOnly) shadow.style.width = shadow.style.height = 2 * r + "px";
      shadow.style.transform =
        "translate3d(" +
        (u * w - shadowRadius) +
        "px," +
        (v * h - shadowRadius) +
        "px,0) " +
        (transformOnly ? "scale(" + r / shadowRadius + ") " : "") +
        (renderer
          ? (bar ? "rotate(-29deg) " : "") +
            "scaleY(" +
            (bar ? 0.45 : Math.max(0.23, Math.abs(Math.cos(rx)))) +
            ") scaleX(" +
            (bar ? 0.88 : Math.max(0.13, Math.abs(Math.cos(ry)))) +
            ")"
          : "");
      shadow.style.zIndex = String(Math.round(1000 + z));
      shadow.style.opacity = String(
        light * (renderer && !bar ? 0.45 + 0.55 * Math.abs(Math.cos(ry)) : 1),
      );
    });
    updatePreview();
    renderer?.render(scene, camera);
    if (
      !introDone &&
      !introStart &&
      (now >= readyDeadline ||
        (models[3].children[0] instanceof T.Mesh &&
          models[3].children[0].material.map.image))
    ) {
      introStart = performance.now();
      next = introStart + 2700;
    }
  }
  draw();
}
