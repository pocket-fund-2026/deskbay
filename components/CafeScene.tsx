"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

// Decorative hero: a latte on a saucer with rising steam.
// shortcut: no shadows or post-processing, flat contact-shadow decal instead; upgrade only if it looks thin.

const canvasTex = (size: number, draw: (g: CanvasRenderingContext2D, s: number) => void) => {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  draw(c.getContext("2d")!, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

const radial = (stops: [number, string][]) =>
  canvasTex(128, (g, s) => {
    const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    stops.forEach(([o, col]) => r.addColorStop(o, col));
    g.fillStyle = r;
    g.fillRect(0, 0, s, s);
  });

const latteArt = () =>
  canvasTex(512, (g, s) => {
    const bg = g.createRadialGradient(s / 2, s / 2, 10, s / 2, s / 2, s / 2);
    bg.addColorStop(0, "#8a5a36");
    bg.addColorStop(0.7, "#5b3520");
    bg.addColorStop(1, "#3a2216");
    g.fillStyle = bg;
    g.fillRect(0, 0, s, s);
    g.filter = "blur(3px)";
    g.fillStyle = "#f3e3c8";
    // Rosetta: stacked tapering ellipses with a spine, the classic pour.
    for (let i = 0; i < 6; i++) {
      const y = s * (0.3 + i * 0.075);
      const w = s * (0.3 - i * 0.032);
      g.beginPath();
      g.ellipse(s / 2, y, w, s * 0.045, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.beginPath();
    g.ellipse(s / 2, s * 0.62, s * 0.05, s * 0.2, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#5b3520";
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(s / 2, s * 0.22);
    g.lineTo(s / 2, s * 0.82);
    g.stroke();
  });

export default function CafeScene() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return; // No WebGL: the hero copy stands on its own.
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = "width:100%;height:100%;display:block";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
    camera.position.set(0, 3.2, 8.2);
    camera.lookAt(0, 1.2, 0);

    scene.add(new THREE.HemisphereLight(0xfff1dc, 0x3a2216, 1.1));
    const key = new THREE.DirectionalLight(0xffe2b8, 2.6);
    key.position.set(-3, 5, 4);
    scene.add(key);
    const rim = new THREE.PointLight(0xd98c4a, 28, 14);
    rim.position.set(3.5, 2.5, -2.5);
    scene.add(rim);

    const rig = new THREE.Group();
    scene.add(rig);

    const porcelain = new THREE.MeshStandardMaterial({ color: 0xfff6e6, roughness: 0.28, metalness: 0.02, side: THREE.DoubleSide });
    const lathe = (pts: [number, number][]) =>
      new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 64);

    const saucer = new THREE.Mesh(
      lathe([[0, 0], [1.5, 0], [2.1, 0.12], [2.3, 0.2], [2.25, 0.23], [1.9, 0.17], [0.9, 0.1], [0, 0.1]]),
      porcelain,
    );
    const cup = new THREE.Mesh(
      lathe([[0, 0.1], [0.55, 0.1], [0.8, 0.22], [1.15, 1.0], [1.2, 1.3], [1.14, 1.3], [1.09, 1.0], [0.74, 0.3], [0, 0.3]]),
      porcelain,
    );
    cup.position.y = 0.1;
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.08, 14, 32, Math.PI * 1.35), porcelain);
    handle.position.set(1.12, 0.95, 0);
    handle.rotation.z = -Math.PI * 0.68;
    const coffeeTex = latteArt();
    const coffee = new THREE.Mesh(
      new THREE.CircleGeometry(1.08, 64),
      new THREE.MeshStandardMaterial({ map: coffeeTex, roughness: 0.35 }),
    );
    coffee.rotation.x = -Math.PI / 2;
    coffee.position.y = 1.28;

    const shadowTex = radial([[0, "rgba(20,10,4,0.5)"], [0.55, "rgba(20,10,4,0.18)"], [0.9, "rgba(20,10,4,0)"]]);
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(6.2, 6.2),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -0.02;
    rig.add(shadow, saucer, cup, handle, coffee);

    // Steam: soft sprites that rise, widen and fade on staggered phases.
    const puffTex = radial([[0, "rgba(255,255,255,0.9)"], [1, "rgba(255,255,255,0)"]]);
    const puffs = Array.from({ length: 10 }, (_, i) => {
      const mat = new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false });
      const sprite = new THREE.Sprite(mat);
      rig.add(sprite);
      return { sprite, mat, phase: i / 10, sway: Math.random() * Math.PI * 2, x: (Math.random() - 0.5) * 0.7 };
    });

    // Steam takes the page's current text colour so it reads in both themes.
    const steamColor = new THREE.Color();
    let lightTheme = false;
    const readTheme = () => {
      const p = getComputedStyle(document.documentElement).getPropertyValue("--color-paper").trim();
      if (p) steamColor.set(p);
      // Dark paper means a light theme, where cream-on-cream steam vanishes: use a warm taupe instead.
      lightTheme = steamColor.getHSL({ h: 0, s: 0, l: 0 }).l < 0.5;
      if (lightTheme) steamColor.set(0xb08a64);
      puffs.forEach((o) => o.mat.color.copy(steamColor));
    };
    readTheme();
    const mo = new MutationObserver(readTheme);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const mq = matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", readTheme);

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = el;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Narrow frames pull back so the saucer never clips.
      camera.position.z = camera.aspect < 1 ? 8.2 / Math.max(camera.aspect, 0.55) ** 0.8 : 8.2;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(() => { resize(); render(performance.now()); });
    ro.observe(el);

    const pointer = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / innerWidth) * 2 - 1;
      pointer.y = (e.clientY / innerHeight) * 2 - 1;
    };
    addEventListener("pointermove", onMove, { passive: true });

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let visible = true;
    const render = (now: number) => {
      const t = reduced ? 0 : now / 1000;
      rig.rotation.y += ((pointer.x * 0.5 - 0.35) - rig.rotation.y) * 0.05;
      rig.rotation.x += ((pointer.y * 0.12) - rig.rotation.x) * 0.05;
      puffs.forEach((o, i) => {
        const p = (t * 0.12 + o.phase) % 1;
        o.sprite.position.set(o.x + Math.sin(t * 0.8 + o.sway) * 0.25 * p, 1.5 + p * 2.0, Math.cos(t * 0.6 + i) * 0.15);
        o.sprite.scale.setScalar(0.5 + p * 1.5);
        o.mat.opacity = reduced ? 0.12 : Math.sin(p * Math.PI) * (lightTheme ? 0.3 : 0.22);
      });
      renderer.render(scene, camera);
    };
    const loop = (now: number) => {
      render(now);
      raf = visible ? requestAnimationFrame(loop) : 0;
    };
    resize();
    if (reduced) render(0);
    else raf = requestAnimationFrame(loop);

    // Pause off-screen so the scene isn't burning battery below the fold.
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf && !reduced) raf = requestAnimationFrame(loop);
    });
    io.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      visible = false;
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      mq.removeEventListener("change", readTheme);
      removeEventListener("pointermove", onMove);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
      });
      [porcelain, coffeeTex, shadowTex, puffTex, ...puffs.map((p) => p.mat)].forEach((r) => r.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={host} aria-hidden className="relative h-full w-full" />;
}
