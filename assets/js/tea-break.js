(() => {
  const story = document.getElementById("afternoon");
  const portrait = document.querySelector(".post-header figure");
  if (!story || !portrait || !story.showModal) return;

  const cup = document.createElement("button");
  cup.type = "button";
  cup.className = "cup-spot";
  cup.lang = "zh-CN";
  cup.setAttribute("aria-label", "茶杯，打开番外");
  cup.setAttribute("aria-haspopup", "dialog");
  cup.setAttribute("aria-controls", story.id);
  portrait.append(cup);

  const chapters = {
    request: ["第一話", "午後三時の休暇"],
    reply: ["第二話", "一枚の休暇届"],
    book: ["後日談", "歴史は続く"],
  };
  const scenes = {
    request: {
      lines: ["图书馆明早就要来收书了。", "能不能批我半天假？还差最后一章。"],
      choices: [
        ["准假，给他添杯红茶", "read"],
        ["驳回", "appeal"],
      ],
    },
    appeal: {
      lines: ["那就麻烦你写一份驳回理由吧。", "等你写完，我大概也读完了。"],
      choices: [
        ["算了，准假", "read"],
        ["拿起笔", "pen"],
      ],
    },
    pen: {
      lines: ["啊，那支笔没墨了。", "我刚才写假条的时候就发现了。"],
      choices: [
        ["把钢笔还给他", "read"],
        ["明天再写", "leave"],
      ],
    },
    read: {
      lines: ["多谢。要是有人来找我，", "就说我正在研究过去的战例。"],
      choices: [["轻轻带上门", "leave"]],
      nextVisit: "reply",
    },
    reply: {
      lines: ["上次那一章，我读完了。", "今天换我替你值班。茶在你手边。"],
      choices: [
        ["收下假条", "rest"],
        ["可我还有工作", "busy"],
      ],
    },
    busy: {
      lines: ["这倒巧了，我也有工作。", "头一件，就是送你去休假。"],
      choices: [["那就拜托你了", "rest"]],
    },
    rest: {
      lines: ["放心。要是有人来找你，", "我就说，你正在研究过去的战例。"],
      choices: [["端起红茶", "leave"]],
      nextVisit: "book",
    },
    book: {
      lines: ["关于那本书，稍微出了点麻烦。", "……原来还有下卷。"],
      choices: [
        ["再批半天", "read"],
        ["从头再看", "restart"],
      ],
    },
  };

  // Only the next episode is remembered, and only on this device.
  const key = "afternoon.episode.v1";
  let chapter = "request";
  let next = chapter;
  try {
    const saved = localStorage.getItem(key);
    if (Object.hasOwn(chapters, saved)) next = saved;
  } catch {
    // Private browsing may disable persistence.
  }
  function remember(id) {
    next = id;
    try {
      localStorage.setItem(key, id);
    } catch {
      /* Continue within the tab. */
    }
  }
  const answers = story.querySelector(".replies");
  function show(id) {
    if (id === "leave") {
      story.close();
      return;
    }
    if (id === "restart") {
      id = chapter = "request";
      remember(id);
    }
    const scene = scenes[id];
    if (scene.nextVisit) remember(scene.nextVisit);
    story.querySelector(".episode-number").textContent = "外伝　" + chapters[chapter][0];
    story.querySelector("#episode-title").textContent = chapters[chapter][1];
    story.querySelector(".leave-note").hidden = id !== "reply";
    story.querySelector("#scene-line").textContent = scene.lines.join("\n");
    answers.replaceChildren();
    for (const [label, action] of scene.choices) {
      const choice = document.createElement("button");
      choice.type = "button";
      choice.textContent = label;
      choice.addEventListener("click", () => show(action));
      answers.append(choice);
    }
    if (!story.open) story.showModal();
    answers.firstChild.focus({ preventScroll: true });
    story.scrollTop = 0;
  }

  cup.addEventListener("click", () => {
    chapter = next;
    show(chapter);
  });
  story.querySelector(".leave-story").addEventListener("click", () => story.close());
  story.addEventListener("click", (e) => {
    if (e.target !== story) return;
    const r = story.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) story.close();
  });
  story.addEventListener("close", () => cup.focus({ preventScroll: true }));
  window.addEventListener("pagehide", () => {
    if (story.open) story.close();
  });
})();
