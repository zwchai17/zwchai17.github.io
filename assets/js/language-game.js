(() => {
  "use strict";
  const name = document.querySelector(".name-chinese");
  const scene = document.getElementById("language-game");
  const quote = document.querySelector(".quote-container");
  if (!name || !name.textContent.startsWith("柴") || !scene || !scene.showModal || !quote || !window.startMatchRally) return;

  const art = scene.querySelector(".lg-art");
  const verses = scene.querySelector(".lg-verses");
  const title = scene.querySelector(".lg-title");
  const period = quote.querySelector(".lg-period");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const trigger = document.createElement("span");
  trigger.id = "match-trigger";
  trigger.tabIndex = 0;
  trigger.setAttribute("role", "button");
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.setAttribute("aria-description", "语言游戏");
  trigger.textContent = "柴";
  name.replaceChildren(trigger, name.textContent.slice(1));

  // Reuse the visible text, including its punctuation, for the two readings.
  for (const line of quote.querySelectorAll("p")) {
    const copy = line.cloneNode(true);
    copy.removeAttribute("style");
    verses.appendChild(copy);
  }

  function position(node, depth = 0.5) {
    const r = node.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height * depth };
  }

  // Each flame layer rises independently, with slower movement near the base.
  function flame(c, t, intensity) {
    const wind = 0.18 * Math.sin(5 * t) + 0.09 * Math.sin(13 * t) + 0.05 * Math.sin(21 * t);
    const height = (77 + 6 * Math.sin(8 * t) + 4 * Math.sin(19 * t)) * intensity;
    const width = 18 + 1.5 * Math.cos(15 * t);
    c.save();
    c.globalCompositeOperation = "lighter";
    for (const [scale, hue, middle] of [
      [1.1, "#e64a0600", "#ef5200a6"],
      [0.89, "#ff970000", "#ffae16dc"],
      [0.56, "#ffe6ad00", "#fff9eaff"],
    ]) {
      const h = height * scale;
      const w = width * scale;
      const tip = h * wind + Math.sin(t * 9 * scale) * 2;
      const sway = Math.cos(t * 7) * w * 0.26;
      const fill = c.createLinearGradient(0, -h, 0, 7);
      fill.addColorStop(0, hue);
      fill.addColorStop(0.42, middle);
      fill.addColorStop(0.78, middle);
      fill.addColorStop(1, "#f95b0910");
      c.fillStyle = fill;
      c.beginPath();
      c.moveTo(tip, -h);
      c.bezierCurveTo(tip + sway, -0.72 * h, w + sway, -0.51 * h, w, -0.27 * h);
      c.bezierCurveTo(w, 0.09 * h, -0.8 * w, 0.2 * h, -w, -0.18 * h);
      c.bezierCurveTo(-1.2 * w, -0.45 * h, tip - sway - 1, -0.79 * h, tip, -h);
      c.fill();
    }
    c.restore();
  }

  function matchstick(c, fire) {
    c.save();
    c.rotate(0.53);
    const grain = c.createLinearGradient(0, -4, 0, 4);
    ["#e7ac69", "#ffd496", "#bc854d", "#674224"].forEach((color, n) => grain.addColorStop(n / 3, color));
    c.fillStyle = grain;
    c.fillRect(0, -4, 156, 8);
    const char = c.createLinearGradient(0, 0, 156, 0);
    char.addColorStop(0, "#241511");
    char.addColorStop(0.04 + fire * 0.09, "#311a0e");
    char.addColorStop(0.13 + fire * 0.16, "#77320d55");
    char.addColorStop(0.27 + fire * 0.24, "#1a0d0000");
    char.addColorStop(1, "#0a0604c4");
    c.fillStyle = char;
    c.fillRect(0, -4, 156, 8);
    for (let i = 1; i <= 14; i++) {
      c.fillStyle = i % 2 ? "#fff5c32c" : "#1c0b0330";
      c.fillRect(19 + ((i * 37) % 95), 2.9 * Math.sin(23 * i), 16 + ((i * 3) % 22), 0.55);
    }
    const tip = c.createRadialGradient(-3, -4, 0, -2, 0, 11);
    tip.addColorStop(0, fire ? "#ffedaa" : "#a24b32");
    tip.addColorStop(0.52, fire ? "#ec5d14" : "#672b1e");
    tip.addColorStop(1, "#180e0b");
    c.fillStyle = tip;
    c.beginPath();
    c.ellipse(0, 0, 11, 7.4, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  function strike(from) {
    const canvas = document.createElement("canvas");
    art.appendChild(canvas);
    const c = canvas.getContext("2d");
    const reduced = motion.matches;
    const start = performance.now();
    const embers = Array.from({ length: 32 }, () => ({
      angle: Math.random() * Math.PI * 2,
      launch: 60 + Math.random() * 245,
      life: 0.36 + Math.random() * 0.72,
    }));
    let frame, w, h, size, tipX, tipY;
    function resize() {
      w = art.clientWidth;
      h = art.clientHeight;
      const ratio = Math.min(2, devicePixelRatio || 1);
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      size = Math.min(w / 360, h / 735, 1.42);
      tipX = w * 0.5 - 38 * size;
      tipY = h * 0.385;
      if (reduced) draw(start + 3000);
    }
    function draw(now) {
      const t = (now - start) / 1000;
      const lift = ease(t / 0.58);
      const swipe = ease((t - 0.54) / 0.23);
      const settle = ease((t - 0.74) / 0.44);
      const age = t - 0.65;
      const fire = ease(age / 0.21);
      const x = from.x * (1 - lift) + (tipX + (91 - 114 * swipe + 23 * settle) * size) * lift;
      const y = from.y * (1 - lift) + (tipY + (37 - 37 * settle) * size) * lift - 64 * size * Math.sin(Math.PI * lift);
      c.clearRect(0, 0, w, h);
      c.save();
      c.translate(x, y);
      const scale = 0.16 + (size - 0.16) * lift;
      c.scale(scale, scale);
      if (age > 0) {
        const flash = Math.exp(-age * 5);
        const bright = 0.95 + 0.035 * Math.sin(t * 12) + 0.015 * Math.cos(t * 29);
        c.globalAlpha = Math.min(1, fire + 3 * flash) * bright;
        const halo = c.createRadialGradient(0, -20, 0, 0, -20, 385 + 68 * flash);
        halo.addColorStop(0, "#ffde85fb");
        halo.addColorStop(0.055, "#fe8808c4");
        halo.addColorStop(0.15, "#ff660149");
        halo.addColorStop(0.38, "#ffa01018");
        halo.addColorStop(1, "#ff9e0900");
        c.fillStyle = halo;
        c.fillRect(-460, -480, 920, 920);
        for (const e of embers) {
          if (age > e.life) continue;
          const u = age / e.life;
          const dx = Math.cos(e.angle) * e.launch;
          const dy = Math.sin(e.angle) * e.launch - 52;
          c.strokeStyle = "#ffd789";
          c.lineWidth = 1.35 * (1 - u);
          c.globalAlpha = (1 - u) ** 2;
          c.beginPath();
          c.moveTo(dx * age, dy * age + age * age * 175);
          c.lineTo(dx * (age + 0.04), dy * (age + 0.04) + (age + 0.04) ** 2 * 175);
          c.stroke();
        }
        c.globalAlpha = 1;
      }
      c.save();
      c.rotate(-0.53 * (1 - lift) + (lift - settle) * 0.27);
      matchstick(c, fire);
      c.restore();
      if (fire) flame(c, t, fire * (1 + Math.exp(-age * 4)));
      c.restore();
      if (!reduced) frame = requestAnimationFrame(draw);
    }
    resize();
    if (!reduced) frame = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(frame);
      canvas.remove();
    };
  }

  function align() {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    art.appendChild(svg);
    const [de, en] = verses.children;
    function trace() {
      svg.replaceChildren();
      const bottom = de.getBoundingClientRect().bottom;
      const top = en.getBoundingClientRect().top;
      ["meaning", "word", "language", "use"].forEach((key, index) => {
        const selector = '[data-pair="' + key + '"]';
        const a = de.querySelector(selector).getBoundingClientRect();
        const b = en.querySelector(selector).getBoundingClientRect();
        // On wrapped lines, omit peripheral links that would cross the type.
        if (bottom - a.bottom > 14 || b.top - top > 14) return;
        const x = a.left + a.width / 2,
          y = a.bottom + 7;
        const X = b.left + b.width / 2,
          Y = b.top - 7;
        const mid = (y + Y) / 2;
        const focus = key === "use";
        const delay = 260 + index * 115;
        function add(tag, attrs) {
          const el = document.createElementNS(svg.namespaceURI, tag);
          for (const [attr, value] of Object.entries(attrs)) el.setAttribute(attr, value);
          svg.appendChild(el);
          return el;
        }
        const ink = focus ? "#22221e" : "#cececa";
        const path = add("path", {
          d: "M" + x + " " + y + " C" + x + " " + mid + " " + X + " " + mid + " " + X + " " + Y,
          fill: "none",
          stroke: ink,
          "stroke-width": focus ? 1.45 : 0.85,
          pathLength: 1,
          "stroke-dasharray": 1,
        });
        if (!motion.matches && path.animate)
          path.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 700, delay, fill: "backwards" });
        for (const [cx, cy, wait] of [
          [x, y, delay],
          [X, Y, delay + 610],
        ]) {
          const dot = add("circle", { cx, cy, r: focus ? 3.3 : 1.9, fill: ink });
          if (!motion.matches && dot.animate) dot.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: wait, fill: "backwards" });
        }
      });
    }
    const observer = new ResizeObserver(trace);
    observer.observe(verses);
    window.addEventListener("resize", trace);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", trace);
      svg.remove();
    };
  }

  let stop, timer;
  function close() {
    clearTimeout(timer);
    if (stop) stop();
    stop = null;
    scene.close();
    scene.classList.remove("is-returning");
    document.documentElement.classList.remove("lg-open");
    delete scene.dataset.act;
  }

  function act(stage, numeral, verb) {
    if (stop) stop();
    stop = null;
    clearTimeout(timer);
    timer = setTimeout(close, 30000);
    scene.dataset.act = stage;
    title.querySelector(".lg-numeral").textContent = numeral;
    title.querySelector("span").textContent = verb;
    if (!motion.matches && title.animate && stage !== "strike") title.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 480 });
  }

  function begin() {
    if (scene.open) return;
    const from = position(trigger, 0.63);
    document.documentElement.classList.add("lg-open");
    act("strike", "I", "Strike");
    scene.showModal();
    stop = strike(from);
  }

  function advance() {
    if (scene.dataset.act === "strike") {
      act("find", "II", "Find");
      stop = align();
    } else if (scene.dataset.act === "find") {
      const origin = position(verses.querySelector(".lg-period"), 0.81);
      act("play", "III", "Play");
      stop = window.startMatchRally({
        host: art,
        origin,
        reducedMotion: motion.matches,
        getTarget() {
          scene.classList.add("is-returning");
          return position(period, 0.81);
        },
        onFinish: close,
      });
    }
  }

  function activate(event, action) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    if (!event.repeat) action();
  }
  trigger.addEventListener("click", begin);
  trigger.addEventListener("keydown", (event) => activate(event, begin));
  scene.addEventListener("click", advance);
  scene.addEventListener("keydown", (event) => activate(event, advance));
  scene.addEventListener("cancel", (event) => {
    event.preventDefault();
    close();
  });
  window.addEventListener("pagehide", () => {
    if (scene.open) close();
  });
})();
