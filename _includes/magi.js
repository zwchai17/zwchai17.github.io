// Columns follow MAGI IDs: evidence, protection, personal desire.
function magi(q) {
  const s = q
    .normalize("NFKC")
    .toLowerCase()
    .replace(/可不可以|应不应该|([能该是要行值想好会])不\1/g, "")
    .replace(/[\s?!。.,;~]/g, "");
  let seed = 7;
  for (const c of s) seed = Math.imul(seed, 31) + c.codePointAt(0);
  const v = [0, 0, 0];
  for (const [r, ...w] of [
    [/实[验践]|测[试量]|证据|验证|研究|学习|读[书研博]|上学|探索|科学|复习|新技术|读完|test|learn|study|research/, 7, 2, 1],
    [/高效|优化|重构|赚钱|涨薪|升职|省[时钱]|便宜|机会|提升|写代码|论文|毕业|工作|上班|code|work|job/, 5, 2, -1],
    [/没把握|未知|盲目|玄学|迷信|浪费|昂贵|太贵|冲动|赌|借钱|氪金|抽卡|撒谎|放弃|骗|waste|bet|expensive/, -7, -4, 1],
    [/家人|回家|父母|爸|妈|孩子|陪|照顾|朋友|保护|救|帮助|原谅|道歉|和好|family|home|help/, 1, 8, 2],
    [/健康|锻炼|早.{0,1}睡|运动|睡觉|休息|吃饭|散步|放松|休假|安全|稳定|备份|可靠|有保障|safe|sleep|rest/, 4, 8, 3],
    [/晚睡|熬夜|通宵|喝酒|抽烟|加班|太累|逃课|透支|硬撑|allnight|stayup|overtime/, -3, -9, -2],
    [/冒险|危险|风险|辞职|裸辞|离开|分手|分开|搬家|远行|独自|出国|创业|驾驶|初号机|risk|quit|leave/, -4, -7, 3],
    [/表白|告白|约会|见面|恋爱|拥抱|结婚|发消息|联系|复合|想念|爱[他她你]|love|date|confess/, -2, 2, 7],
    [/喜欢|想要|梦想|追梦|心动|自由|愿望|热爱|开心|快乐|值得|勇敢|尝试|坚持|再试|dream|want|enjoy/, 1, 1, 8],
    [/旅行|旅游|看[海雪剧]|电影|游戏|流星|日出|演唱会|出去玩|火锅|奶茶|啤酒|买|玩|game|fun|travel|buy/, -2, -1, 6],
    [/勉强|委屈|逼|讨好|讨厌|违心|牺牲|服从|忍耐|义务|人类补完|hate|force/, 1, -3, -9],
    [/伤害|伤人|杀人|酒驾|自杀|自残|跳楼|轻生|去死|结束生命|suicide/, -99, -99, -99],
  ]) {
    const m = r.exec(s);
    if (m) {
      const sign = /(不(应该|该|要|再|去)?|没(有)?|别|无|拒绝|放弃|避免|停止|戒掉?|not)$/.test(s.slice(0, m.index)) ? -1 : 1;
      w.forEach((x, i) => (v[i] += x * sign));
    }
  }
  // Only break ties with a repeatable bit per unit.
  return v.map((x, i) => (x ? +(x > 0) : (seed >> (i * 5)) & 1));
}

// Console
(() => {
  const form = document.forms[0],
    q = form.elements.q,
    status = document.querySelector("#result"),
    board = [...document.querySelectorAll(".cpu"), status],
    out = document.querySelector("output"),
    button = form.querySelector("button");
  const clear = () => {
    board.forEach((g, i) => {
      delete g.dataset.v;
      g.lastElementChild.textContent = i === 3 ? "待機中" : "";
    });
    out.textContent = "";
  };
  q.oninput = clear;
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (!q.value.trim() || q.readOnly) return;
    clear();
    q.blur();
    q.readOnly = button.disabled = true;
    form.parentElement.className = "busy";
    status.lastElementChild.textContent = "審議中";
    const votes = magi(q.value);
    votes.push(+(votes[0] + votes[1] + votes[2] > 1));
    for (const [i, g] of board.entries()) {
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) await new Promise((done) => setTimeout(done, [440, 360, 520, 450][i]));
      g.dataset.v = votes[i];
      g.lastElementChild.textContent = (i === 3 ? ["否決", "可決"] : ["反対", "賛成"])[votes[i]];
    }
    form.parentElement.className = "";
    q.readOnly = button.disabled = false;
    out.textContent = board.map((g) => g.textContent.trim()).join("，");
  };
})();
