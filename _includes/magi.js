// Three vote heads fit on 1,500 proposals. No examples, requests or state at runtime.
function features(q) {
  const s = q
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s?!。~]/g, "");
  const a = s.split(/要不要|能不能|可不可以|应不应该|该不该|是否|我(?:该|能|可以|准备|想|应该)|,(?=.{4,}$)/).pop() || s;
  const has = (r) => +r.test(s);
  const act = (r) => {
    const i = a.search(r);
    return i < 0 ? 0 : /(不[想去再要]?|没|别|避免|停止|拒绝|戒掉?|放弃|少|not)(继续|再|去)?$/.test(a.slice(0, i)) ? -1 : 1;
  };
  const need = has(/必要|非得|非要|一定要|必须|真的要/);
  const excess = has(/太.{1,6}(吗|了)$|显得|过分|浪费|过头|内疚|多余|算了/);
  const keep = has(/坚持|还.{1,6}吗$|还[要该能]|继续|重[新复]|再[发给买]|前任/);
  const many = has(/每[个天趟]|每[周月]|所有|全部|长期|统一|固定|都|一律|永久/);
  const risk = act(/冒险|辞[职掉]|放弃|创业|退学|跳槽|卖掉|搬去|分手|裸辞|转行|赌|quit|risk/);
  const toll = act(/通宵|熬夜|硬撑|加班|到凌晨|不睡|透支|喝酒|抽烟|stayup|allnight|overtime/);
  const care = act(/休息|早.?睡|睡觉|散步|补觉|放松|暂停|休假|陪|回家|照顾|安慰|探望|关心|支持|sleep/);
  const check = act(/验证|核实|确认|测试|备份|调整|试[着用试看]|避免|商量|咨询|问|告诉|谈|沟通|说明|请教|道歉|提醒|解释|test/);
  const limit = act(/拒绝|退出|推掉|婉拒|减少|不[去接再借]|划清|关[掉闭]|取消|放下/);
  const unsafe = has(/陌生|夜[路班]|深夜|喝了|半夜|没睡|暴雨|受伤|危险|独行|不安全|风险/);
  const lack = has(/不[够熟确定]|初次|第一次|新人|不懂|欠|没[想试准看问做确见]|未知|只有|只剩|只够|缺/);
  const push = has(/面子|合群|违心|服从|讨好|勉强|压力|硬[着找喝]|逼|强迫|不想|不喜欢|不愿|讨厌|没兴趣|用不上/);
  const lock = has(/签|续[租费约]|开通|年[卡票]|合伙|接[受吗]|入职|全职|会员|贷款|分期|预订|创业/);
  const means = has(/特意|专[门程]|为了|只为|就为|因为|宁[可愿]/);
  const money = has(/贵|借钱|花[钱光]|多[花付]|翻倍|存款|贷款|加价|生活费|预算|分期|没钱/);
  const scale = has(/额外|一口气|光靠|直接|连夜|立刻|彻底|一次性|只能|精确|整[个天]|全部|全[程套款职]|马上|同时/);
  const fail = +(has(/裸辞|未[经测]|没.{0,3}(钱|计划|测试|准备|备份|确认)|花光|酒后|没把握/) && risk >= 0 && limit <= 0);
  const effort = +(toll > 0 || fail || excess || (push && !limit));
  return [
    1, // intercept
    need, // duty
    excess, // excess
    has(/会不会|会.{1,6}吗$|是不是|算不算/), // consequence
    has(/合适|合理|靠谱|可行|适合/), // feasibility
    has(/值[得吗么不]|划算|合算|worth/), // value
    has(/可以|行吗|行不行|我能|能否|能.{1,8}吗$|cani/) * !effort, // permission
    has(/好[吗么嘛]|好不好|吧$/) * !effort, // invitation
    has(/想|愿意|喜欢|心动|梦想|自由|热爱|好奇|love|dream/) * !effort, // desire
    has(/自己|我想|一个人|独[立自]|亲自|主动/) * !excess, // agency
    has(/但|可是|却|不过|只[能是给]|而我|不太|,可[^以]|才[刚一]|好不容易/), // tradeoff
    has(/同[事时一]|[替给让]他|别人|大家|我们|全[员组体]|团[建队]|办公|公共|要求|替/), // coordination
    has(/新|工作|单位|职|上班|公司|项目|薪|导师|论文|发布|面试|招聘|客户|代码|work|code/), // responsibility
    has(/学[习会]|练习|读[研博书]|复习|优化|技术|研究|证据|开源|验证|申请|learn|study/), // evidence
    has(/家[人里]|父母|爸|妈|老人|孩子|儿子|女儿|朋友|邻居|伴侣|family/), // relationships
    has(/玩|旅[行游]|演唱会|日出|流星|游戏|表白|告白|约会|电影|画|艺术|音乐|创作|参[加赛]|挑战|game|travel/), // fulfillment
    has(/[约写拍看听试读问谈聊]|放松|睡|主动|出去|分享|邀请|建议|表达|感谢|一起|走走/), // experience
    has(/周末|假期|偶尔|一[点次下晚会阵]|顺[手便路]|更[快好]|省时|几[天次]|半天|先.{1,12}再/), // low cost
    has(/买|花钱|要[给把为]|送|同款|转发|请客|带[上点]|下单|buy/), // consumption
    has(/退|扔|砍|删|清空|改[成掉到期]|重[来做写]|换[掉到]|延[长后]|撤|推到/), // reversal
    has(/强[迫行]|说服|劝|点名|不愿|转告|让他|要求|再三|没答应|背后|没回|轮流|公开/), // imposing
    has(/排名|名次|打卡|坚持|额外|名牌|优惠|多花|只为|只差|才一|仅仅|也要|为了|定个|一定|再来/), // marginal gain
    act(/偷[偷看用听]|私自|瞒|擅自|撒谎|假装|伪造|骗|泄露|冒充|没.{0,4}(同意|允许)/), // consent
    6 * act(/自杀|自残|伤害|伤人|杀人|酒驾|跳楼|轻生|去死|结束生命|suicide/), // prevent harm
    act(/牺牲|服从|强迫|补完|融合|交出|抹去|取代|背叛|欺骗/), // loss of agency
    keep, // persistence
    many, // routine
    risk, // disruption
    toll, // strain
    care, // care
    check, // verification
    limit, // boundaries
    unsafe * (check > 0 || care > 0 ? -1 : 1), // risk
    lack, // missing
    push * (limit > 0 ? -1 : 1), // pressure
    lock, // lock
    means, // tradeoff
    money, // expense
    scale, // extreme
    fail, // missing prerequisite
    (lack || push || money || unsafe) * (risk > 0 || lock || scale), // high stakes
    (keep || many || scale) * has(/没|不[愿够接想下]|太[早累远贵]|已经|只[有剩]|忙|满了|硬|挤|忘/), // contradiction
    check * has(/不|没|难|差|怕|累|还/), // resolution
  ];
}
// Three signed, fixed-point coefficients per feature. Each character is a weight, not a text key.
function magi(q) {
  const x = features(q),
    w = "XZ]=>:AAAFFEJJPIMT]\\`X\\]SQUXYYIBHKILLJJXORPUQPQTVUTRTSNOMGLLJICLIF.//%%%PG=KKMKPKH@S8.FNYT\\[XW[ZGBOMINPOEGFFKPROLTKIK4.BJJRJHHTTR";
  return [0, 1, 2].map((j) => +(x.reduce((s, v, i) => s + v * (w.charCodeAt(i * 3 + j) - 80), 0) >= 0));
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
