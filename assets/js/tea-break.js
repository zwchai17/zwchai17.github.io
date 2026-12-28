(() => {
  const story = document.getElementById("afternoon");
  const portrait = document.querySelector(".post-header figure");
  if (!story || !portrait || !story.showModal) return;

  const cup = document.createElement("button");
  cup.type = "button";
  cup.className = "cup-spot";
  cup.lang = "zh-CN";
  cup.setAttribute("aria-label", "茶杯，打开《照旧》");
  cup.setAttribute("aria-haspopup", "dialog");
  cup.setAttribute("aria-controls", story.id);
  portrait.append(cup);

  const date = story.querySelector(".episode-date");
  const title = story.querySelector("#episode-title");
  const line = story.querySelector("#scene-line");
  const replies = story.querySelector(".replies");
  const key = "tea.usual.v1";
  let next = "january";
  let turnPage = false;
  try {
    const saved = localStorage.getItem(key);
    if (saved === "june" || saved === "back") next = saved;
  } catch {
    // The whole story can also be read without storage.
  }

  function remember(chapter) {
    next = chapter;
    try {
      localStorage.setItem(key, chapter);
    } catch {
      // Keep reading in this tab.
    }
  }

  function show(lines, choices) {
    line.textContent = lines.join("\n");
    replies.replaceChildren();
    for (const [label, action] of choices) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      b.addEventListener("click", action);
      replies.append(b);
    }
    if (!story.open) story.showModal();
    replies.firstChild.focus({ preventScroll: true });
    story.scrollTop = 0;
  }

  function order(month, skipped = []) {
    const january = month === "january";
    story.dataset.month = month;
    date.hidden = false;
    date.textContent = "宇宙暦八〇〇年　" + (january ? "一月" : "六月");
    title.textContent = "イゼルローン";
    title.removeAttribute("aria-label");

    let lines = ["一杯俄式红茶。", "给您加点什么？"];
    if (skipped.length === 1) {
      lines = ["「" + skipped[0] + "就免了。」", january ? "窗外，舰队又近了一些。" : "书还摊在原来那一页。"];
    } else if (skipped.length === 2) {
      lines = ["不要果酱，也不要橘皮酱。", "那么……"];
    }
    const choices = ["果酱", "橘皮酱"].filter((x) => !skipped.includes(x)).map((x) => [x, () => order(month, [...skipped, x])]);
    choices.push(["蜂蜜", () => answer(january)]);
    show(lines, choices);
  }

  function answer(january) {
    if (january) {
      remember("june");
      show(["「不要果酱，也不要橘皮酱。加蜂蜜。」", "伊谢尔伦的主炮应了一声。"], [["再沏一杯", () => order("june")]]);
    } else {
      remember("back");
      turnPage = true;
      show(["「提督，茶好了。」", "茶匙在杯沿上轻轻应了一声。"], [["翻过一页", () => story.close()]]);
    }
  }

  // Only a returning reader gets the greeting.
  function welcome() {
    story.dataset.month = "back";
    date.hidden = true;
    title.setAttribute("aria-label", "オカエリナサイ");
    const greeting = document.createElement("span");
    greeting.className = "greeting";
    greeting.setAttribute("aria-hidden", "true");
    const last = document.createElement("span");
    last.textContent = "イ";
    greeting.append("オカエリナサ", last);
    title.replaceChildren(greeting);
    show(
      ["「您那杯，照旧。」"],
      [
        ["接过红茶", () => story.close()],
        [
          "从头再读",
          () => {
            remember("january");
            order("january");
          },
        ],
      ]
    );
  }

  cup.addEventListener("click", () => {
    turnPage = false;
    if (next === "back") welcome();
    else order(next);
  });
  story.querySelector(".leave-story").addEventListener("click", () => story.close());
  story.addEventListener("click", (e) => {
    if (e.target !== story) return;
    const r = story.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) story.close();
  });
  story.addEventListener("close", () => {
    cup.focus({ preventScroll: true });
    if (!turnPage) return;
    turnPage = false;
    const word = document.querySelector('.quotation button[aria-pressed="false"]');
    if (word) {
      word.click();
      word.scrollIntoView({ block: "nearest" });
    }
  });
  window.addEventListener("pagehide", () => {
    if (story.open) story.close();
  });
})();
