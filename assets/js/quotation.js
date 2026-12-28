(() => {
  const quote = document.querySelector(".quotation");
  if (!quote) return;
  const words = quote.querySelectorAll("button");
  const svg = quote.querySelector(".word-link");
  const ends = svg.querySelectorAll("circle");

  // Anchor the thread to the typeset words, including when the translation wraps.
  function draw() {
    const rect = svg.getBoundingClientRect();
    const [german, english] = Array.from(words, (word) => word.getBoundingClientRect());
    const x = german.left + german.width / 2 - rect.left;
    const y = german.bottom - rect.top + 2;
    const tx = english.left + english.width / 2 - rect.left;
    const ty = english.top - rect.top - 3;
    const mid = (y + ty) / 2;
    svg.querySelector("path").setAttribute("d", "M " + x + " " + y + " C " + x + " " + mid + " " + tx + " " + mid + " " + tx + " " + ty);
    ends[0].setAttribute("cx", x);
    ends[0].setAttribute("cy", y);
    ends[1].setAttribute("cx", tx);
    ends[1].setAttribute("cy", ty);
  }
  function toggle(on) {
    if (on) draw();
    quote.classList.toggle("paired", on);
    words.forEach((word) => word.setAttribute("aria-pressed", String(on)));
  }
  words.forEach((word) => word.addEventListener("click", () => toggle(!quote.classList.contains("paired"))));
  quote.addEventListener("keydown", (e) => {
    if (e.key === "Escape") toggle(false);
  });
  document.addEventListener("click", (e) => {
    if (quote.classList.contains("paired") && !quote.contains(e.target)) toggle(false);
  });
  if ("ResizeObserver" in window) new ResizeObserver(draw).observe(quote);
  else window.addEventListener("resize", draw);
})();
