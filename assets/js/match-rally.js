(() => {
  "use strict";

  window.startMatchRally = function ({ host, origin, getTarget, reducedMotion, onFinish }) {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;touch-action:none;";
    host.appendChild(canvas);

    const style = getComputedStyle(host);
    const ink = style.getPropertyValue("--global-text-color").trim() || "#161616";
    const paper = style.getPropertyValue("--global-bg-color").trim() || "#fff";
    const clamp = (n, low = 0, high = 1) => Math.max(low, Math.min(n, high));
    const ease = (u) => u * u * (3 - 2 * u);
    const mix = (a, b, u) => a + (b - a) * u;
    const arc = (u) => 4 * u * (1 - u);
    let left, top, w, h, radius, stick;
    let frame,
      previous,
      elapsed = 0,
      lastInput = -10,
      lastHit = -10,
      hits = 0;
    let mouse = 0.5,
      keyboard = 0.5,
      pause = 0,
      stopped = false;
    const pressed = new Set();
    const players = [0, 1].map(() => ({ y: 0.5, speed: 0, swing: 0, score: 0 }));
    // Court-relative units let a resize preserve the rally and its predicted impact point.
    const ball = { x: 0.5, y: 0.48, vx: -0.78, vy: -0.82 };
    const sparks = [];
    const intro = 0.98;
    const duration = 13;

    function resize() {
      const box = canvas.getBoundingClientRect();
      const scale = Math.min(3, window.devicePixelRatio || 1);
      canvas.width = Math.round(box.width * scale);
      canvas.height = Math.round(box.height * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      w = Math.min(box.width * 0.82, box.height * 1.12, 760);
      h = Math.min(box.height * 0.47, w * 0.8, 395);
      left = (box.width - w) / 2;
      top = (box.height - h) / 2;
      radius = clamp(h * 0.016, 3.4, 5.7);
      stick = clamp(h * 0.28, 42, 104);
    }

    function pointer(event) {
      mouse = clamp((event.clientY - top) / h);
      lastInput = elapsed;
    }

    function key(event) {
      if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
      event.preventDefault();
      if (event.type === "keydown") {
        if (!pressed.size) keyboard = players[0].y;
        pressed.add(event.key);
      } else {
        pressed.delete(event.key);
      }
    }

    function finish() {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", key);
      canvas.removeEventListener("pointermove", pointer);
      canvas.removeEventListener("pointerdown", pointer);
      canvas.remove();
    }

    // Unfold the vertical reflections, then fold the intercept into the table.
    function intercept() {
      const travel = (ball.vx > 0 ? 1 - ball.x : ball.x) / Math.abs(ball.vx);
      const y = ball.y + travel * ball.vy;
      return 1 - Math.abs(1 - (((y % 2) + 2) % 2));
    }

    function movePlayer(p, side, dt) {
      const receiving = side === Number(ball.vx > 0);
      // A fast, angled return is harder for the opponent to read.
      const error = side ? 0.066 + 0.2 * clamp(Math.abs(ball.vy) - 0.59) : 0.066;
      let target = receiving ? intercept() + error * Math.sin(2.1 * hits + 0.8) : 0.5;
      if (!side) {
        if (pressed.size) {
          const dir = Number(pressed.has("ArrowDown")) - Number(pressed.has("ArrowUp"));
          keyboard = clamp(keyboard + dt * dir * 1.75);
          mouse = keyboard;
          lastInput = elapsed;
        }
        if (elapsed - lastInput < 1.3) target = mouse;
      }
      const margin = stick / (2 * h);
      target = clamp(target, margin, 1 - margin);
      const response = side ? 6.4 : elapsed - lastInput < 1.3 ? 23 : 11;
      p.speed += ((target - p.y) * response * response - 2 * response * p.speed) * dt;
      p.y = clamp(p.y + p.speed * dt, margin, 1 - margin);
      p.swing *= Math.exp(-dt * 11);
    }

    function ping(x, y) {
      sparks.push({ x, y, time: elapsed });
      lastHit = elapsed;
    }

    function play(dt) {
      players.forEach((p, side) => movePlayer(p, side, dt));
      if (pause > 0) {
        pause -= dt;
        return;
      }
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      if (ball.y < 0 || ball.y > 1) {
        ball.y = ball.y < 0 ? -ball.y : 2 - ball.y;
        ball.vy *= -1;
        ping(ball.x, Math.round(ball.y));
      }
      if (ball.x > 0 && ball.x < 1) return;
      const side = Number(ball.x >= 1);
      const p = players[side];
      const offset = ((ball.y - p.y) * h) / (stick / 2 + radius);
      if (Math.abs(offset) > 1) {
        players[1 - side].score++;
        pause = 0.52;
        Object.assign(ball, { x: 0.5, y: 0.5, vx: side ? -0.85 : 0.85, vy: side ? -0.68 : 0.68 });
        return;
      }
      hits++;
      p.swing = 1;
      ball.x = side;
      ball.vx = (side ? -1 : 1) * Math.min(1.24, 0.78 + hits * 0.042);
      const deflection = 1.06 * offset + 0.32 * ball.vy + 0.18 * p.speed;
      ball.vy = (deflection < 0 ? -1 : 1) * clamp(Math.abs(deflection), 0.54, 1.48);
      ping(side, ball.y);
    }

    function circle(x, y, r, fill) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      if (fill) ctx.fill();
      else ctx.stroke();
    }

    function drawStick(p, side) {
      const size = stick / 100;
      const sign = side ? 1 : -1;
      ctx.save();
      ctx.translate(left + side * w + sign * (radius + 3 * size + p.swing * 4), top + h * p.y);
      ctx.rotate(sign * (0.05 * p.speed - 0.11 * p.swing));
      ctx.scale(size, size);
      ctx.fillStyle = paper;
      ctx.fillRect(-3, -36, 6, 86);
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-3, -36, 6, 86);
      ctx.save();
      ctx.globalAlpha *= 0.34;
      ctx.fillStyle = ink;
      ctx.fillRect(0.8, -36, 2, 86);
      ctx.fillRect(-1.6, -32, 0.6, 51);
      ctx.restore();
      // Rounded mineral tip and a tiny reflected glint.
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.moveTo(-3, -33);
      ctx.bezierCurveTo(-9, -39, -6, -50, 0, -50);
      ctx.bezierCurveTo(7, -50, 8, -36, 3, -33);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = paper;
      circle(-2, -45, 1.35, true);
      ctx.restore();
    }

    function drawCourt(alpha) {
      ctx.save();
      ctx.strokeStyle = ctx.fillStyle = ink;
      const y = top - radius;
      ctx.globalAlpha = alpha * 0.26;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (const edge of [y, top + h + radius]) {
        ctx.moveTo(left - 12, edge);
        ctx.lineTo(left + w + 12, edge);
      }
      ctx.stroke();
      ctx.setLineDash([2, 6]);
      ctx.beginPath();
      ctx.moveTo(left + w / 2, y);
      ctx.lineTo(left + w / 2, top + h + radius);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = alpha * 0.64;
      ctx.font = '11px ui-monospace, "SFMono-Regular", monospace';
      const baseline = top + h + radius + 25;
      ctx.fillText("YOU  " + players[0].score, left - 6, baseline);
      ctx.textAlign = "right";
      ctx.fillText(players[1].score + "  AI", left + w + 6, baseline);
      for (let i = 0; i < 13; i++) {
        ctx.globalAlpha = alpha * (i < Math.ceil(duration - elapsed) ? 0.55 : 0.1);
        circle(left + w / 2 + (i - 6) * 8, baseline - 4, 1.3, true);
      }
      ctx.globalAlpha = alpha;
      players.forEach(drawStick);
      for (const s of sparks) {
        const age = clamp((elapsed - s.time) / 0.33);
        ctx.globalAlpha = alpha * (1 - age) * 0.6;
        circle(left + w * s.x, top + h * s.y, radius * (1 + 3.8 * ease(age)), false);
      }
      while (sparks.length && elapsed - sparks[0].time > 0.33) sparks.shift();
      ctx.restore();
    }

    function tick(now) {
      if (stopped) return;
      let dt = previous == null ? 0 : Math.max(0, (now - previous) / 1000);
      previous = now;
      const before = elapsed;
      elapsed += dt;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!reducedMotion && elapsed > intro && before < duration) {
        dt = Math.min(0.25, Math.min(duration, elapsed) - Math.max(intro, before));
        for (; dt > 0; dt -= 1 / 120) play(Math.min(dt, 1 / 120));
      }
      const arrival = reducedMotion ? 1 : ease(clamp(elapsed / intro));
      const departure = reducedMotion ? 0 : ease(clamp((elapsed - duration) / 0.91));
      const amount = arrival * (1 - departure);
      drawCourt(reducedMotion ? 1 : ease(clamp(amount * 2)));
      let x = left + w * ball.x;
      let y = top + h * ball.y;
      if (!reducedMotion) {
        const period = departure > 0 && getTarget ? getTarget() || origin : origin;
        x = mix(period.x, x, amount);
        y = mix(period.y, y, amount) - arc(amount) * Math.min(96, h * 0.28);
      }
      ctx.fillStyle = ink;
      const bounce = clamp(1 - (elapsed - lastHit) / 0.12);
      const scale = pause > 0 && elapsed < duration ? ease(clamp(1 - pause / 0.52)) : 1;
      circle(x, y, mix(1.55, radius, amount) * scale * (1 + 0.15 * bounce), true);
      if (reducedMotion ? elapsed >= 3 : departure === 1) {
        finish();
        onFinish();
      } else {
        frame = requestAnimationFrame(tick);
      }
    }

    resize();
    window.addEventListener("resize", resize);
    if (!reducedMotion) {
      canvas.addEventListener("pointermove", pointer);
      canvas.addEventListener("pointerdown", pointer);
      window.addEventListener("keydown", key);
      window.addEventListener("keyup", key);
    }
    frame = requestAnimationFrame(tick);
    return finish;
  };
})();
