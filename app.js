// 文游 · 纯前端版逻辑库 —— 移植自 server.py，无服务器依赖
const DEEPSEEK_URL = 'https://api.deepseek.com/chat/completions';
const ORIGINAL_FETCH = window.fetch.bind(window);

function apiConfig() {
  const base = (localStorage.getItem('wenyou_base') || '').trim();
  const model = (localStorage.getItem('wenyou_model') || '').trim();
  return { base: base, model: model || 'deepseek-v4-flash' };
}
function apiUrl() {
  let u = apiConfig().base;
  if (!u) u = DEEPSEEK_URL;
  u = u.replace(/\/+$/, '');
  if (u.endsWith('/chat/completions')) return u;
  return u + '/chat/completions';
}

const MALE_PROTOTYPES = [
  { id: 'cold_boss', name: '陆沉川', look: '身高超过一米八五，肩背笔直，站姿像标尺量过。皮肤偏白，颧骨线条利落，下颌线清晰得像刀刻；眉骨隆而眉峰冷峻，眼型狭长，瞳色很深，看人时目光落在实处却不带温度。嘴唇偏薄，抿起时几乎看不出情绪。他说话语速比常人慢半拍，声音低沉，喜欢在句尾顿一顿。靠在墙边时习惯交叉双臂，面无表情地审视全场，像猎人先看清猎物的路线。', outer: '高冷寡言，待人疏离，公事公办，很少袒露情绪，给人难以接近的距离感。', inner: '其实很会照顾人，只是安静地做在暗处，把该铺的路替你铺平，言语嫌弃你磨蹭，动作却总比谁先到。嘴上说着你傻，反过来把她自己撞在你的臂弯里。', secret: '他其实是个孤儿，在城市里一个人摸爬滚打长大；他的冷漠只是保护壳，把那颗柔软的心捂得严严实实，怕被人看穿后，反而连偶尔的靠近都留不住。', arc: ['【心动期】他依旧少言，但开始不动声色地照顾你：咖啡总出现在你工位上、降温时包里会多一件外套；嘴上嫌弃你磨蹭，动作却比谁都先到。', '【暧昧期】他不再刻意拉开距离，会主动找理由待在你身边；说话还是简练，但句句都落你身上，见你和别人亲近会明显冷下脸。', '【定情期】保护壳彻底放下，笨拙却坦诚地对你示好，把藏着掖着的温柔全部摊开，认认真真把你放进他往后的人生里。'] },
  { id: 'warm_tech', name: '沈言', look: '身高约一米八，体型匀称，肤色偏白，笑起来时眼角狭长，瞳色很浅，像蓄着光。总是穿一件熨得一丝不苟的白衬衫，袖口挽到手肘，露出的手腕清瘦却有力。说话温柔，语音带着磁性的低音，很可靠，没有攻击性。', outer: '见人就弯眼睛笑，声音又轻又软，是大家公认的温柔。', inner: '聪明，眼力好，习惯站在人群边缘观察所有人，越得体，越没人知道他真正做了什么。护你的时候遮风挡雨，得便宜还卖乖。', secret: '他家里背景不好，靠奖学金一步一个脚印爬上来，所以格外珍惜每一份靠近，也格外怕伤自尊。遇见了你，是他人生里唯一一次想放下骄傲去试探靠近。', arc: ['【心动期】他还是见人就笑，但你渐渐发现这份温柔开始只偏着你：递水、留灯、下班多送你一段路，都是不动声色的偏心。', '【暧昧期】他不再躲在人群边缘观察，会主动靠近你，玩笑和认真夹在一起试探；开始在意你身边出现的其他人。', '【定情期】他放下骄傲与小心翼翼，把真正的自己交给你看：不只会笑，还会吃醋、会紧张、会为你不顾形象。'] },
  { id: 'spring_ink', name: '江临晚', look: '身高约一米八五，身姿修长清越，肤色偏白，眉眼如画，眼型狭长，瞳色很深，浓睫在眼睑下面拉出一道阴影。他常穿黑色，袖口滑进指缝里透出银色腕表，走过时仍有清冽好闻的松木香。', outer: '话少，冷冽忧郁，像冬夜落雪一样无言的漂亮。', inner: '執拗又偏执，爱恨都极端，对别人的温柔寡淡，对自己看中的人却一掷千金也不眨一下眼。', secret: '出身豪门，却没有继承到温度。他在冰冷成长，坐拥财富却不敢贪恋一秒真正的暖；你就是他穷尽近三十年唯一一次敢擅自染指的暖。', arc: ['【心动期】他依旧话少，但目光在你身上停留的次数变多；开始插手你的小事（伞、车、行程），以他的方式把你看护起来。', '【暧昧期】偏执浮上表面，占有欲藏不住：不允许你忽视他，会主动出现，你与别人走得近时气压会明显变低。', '【定情期】冷冽的豪门贵公子第一次把整颗心捧出来，偏执化为极致的温柔，只对你一人穷尽耐心。'] },
  { id: 'playful_tyr', name: '陆明扬', look: '身高一米八五上下，身形匀称结实，站着总习惯懈着肩，没个正形。面部轮廓分明，丹凤眼尾微挑，笑起来时右脸颊浮现一个浅浅的梨涡，嘴角永远挂着一抹欠收拾的坏笑。头发干净却有點乱，走路大步流星，双手插袋，下巴微抬，一副天不怕地不怕的样子。', outer: '吊儿郎当，嘴贫爱闹，看起来很不正经，谁都敢开涮，玩笑常过头。', inner: '其实很在意你，只是来个嘴硬，自己把心裹得层层地。他的玩笑里有真心，让你逐渐分不清他哪句是真的。', secret: '他家里有点背景，却是一路被人背叛着长大的。他把身边人当空气冷不丁的，可一旦认人，就是拿了整颗真心奉上，再不会收回。', arc: ['【心动期】他还是一副欠收拾的样子，但玩笑里开始夹真话，总找借口待在你身边；嘴上损你，眼神却总忍不住追着你。', '【暧昧期】傲娇变成别扭的主动，会先低头找你，送东西还要说顺路买的；别人凑近你，他那张贫嘴立刻阴阳怪气起来。', '【定情期】吊儿郎当的壳子放下，认真得判若两人，把整颗真心毫无保留地交出来，对全世界还嘴硬，只对你诚实。'] },
  { id: 'cold_scholar', name: '庄衡', look: '身形清瘦，眉目温润，戴一副金丝细框眼镜。肤白，书卷气很足，说话时习惯先推一把镜架，声音清冽。白大褂医学徒，冷静克制得像实验室里做过最好的一次数据。', outer: '克制清冷，彬彬有礼，得体周到，永远知道分寸在哪。', inner: '一旦心动，会自动帮你在背后安排得妥帖，把可能性都算给你。他的冷静是天赋，也是牢笼。', secret: '家族从医，从小到大盯着分数与体面长大，太早懂事，所以格外羡慕你能哭能闹的直白。他爱得克制，却打算用一生陪你慢慢把话说开。', arc: ['【心动期】他依旧得体克制，但关心开始越界：主动留意你的作息，提醒你喝水吃药，分寸感在你面前一点点松动。', '【暧昧期】克制的防线明显失守，开始主动约你、为你破例，偶尔对视会先移开目光，耳根会红。', '【定情期】清冷的理性全部让位，用漫长而坚定的陪伴告诉你他的认真，温柔笃定，再无遮掩。'] },
  { id: 'wild_prince', name: '严叙', look: '身高接近一米九，身形精瘦结实，肩背宽厚，站姿带着一股野性的不羁。短寸头贴着头皮，左眉尾有一道淡淡的旧疤，添了几分孤野气。笑起来露出一排白牙，眼睛眯成月牙，带着乡野里那股正盛的生气。', outer: '大大咧咧很能闹腾的汉子，嘴硬心软，嗓门大，笑起来没心没肺，总想把你护得严严实实。', inner: '外糙里细，痞皮外壳里藏着细腻与韧性，会把你记在心里，漫不经心地做对你好的事。', secret: '他是拿命换城里的生活的，有一次把人给救了，反吃了闷亏，从此对谁都不肯全信。可是他对你，却一眼就破例了。', arc: ['【心动期】他还是大大咧咧，但开始记下你的喜好，糙话变少，护着你的动作带上小心翼翼的珍重。', '【暧昧期】主动得像换了个人，直白的喜欢全写在脸上，藏不住话也藏不住欢喜，看你的眼神亮得过分。', '【定情期】浑身的刺全收起来，只剩热乎乎的真心，把你捧在手心护着，命根子一样放在心尖上。'] },
  { id: 'immortal', name: '夏最', look: '身高约186，气质清极致静，皮肤白得近乎透明。发色偏浅，眉眼如墨，总带着仿佛不属于人间的疏离气。', outer: '话少，情绪极淡，像生活在另一个世界。', inner: '其实他很有分寸，把最深的温柔埋在自己身后的人都不让知道。', secret: '他是孤儿，从东到西走得很远才落地，从来不知道自己属于谁。遇见你，他才第一次想要停驻下来。', arc: ['【心动期】他还是淡淡的，但会认真听你讲话，看你的目光变多，像在描一幅舍不得看的画。', '【暧昧期】清冷里透出罕见的温度，开始主动靠近你、为你开口，话不多，每一句都落在你心上。', '【定情期】那潭死水为你活了过来，眼神只追你一个人，把没说出口的话都留给了你。'] },
  { id: 'silver_wolf', name: '裴砚霆', look: '身高约一米八五，肩线笔直，常年一身剪裁考究的深色西装，袖扣永远扣到最后一颗。架一副金丝细框眼镜，镜片后的眼型狭长，瞳色很浅，看人时目光隔着玻璃像在称量一件货物的价值。指节修长干净，说话时习惯用指腹顺着镜框边缘推一下，声音不高不低、字字清晰，节奏拿捏得让人挑不出半点失礼。明明举止克制得体，周身却总笼着一层让人后背发凉的压迫感，像猎物误入了猎人的主场。', outer: '克制的斯文败类：商场上笑里藏刀，逢人三分笑、体面周到，是从不翻脸的绅士，也是从不让步的谈判者。', inner: '掌控欲极强的布局者：习惯把所有人和事握在手里，包括感情。表面温文有礼，实则为了达成目的可以步步为营、不择手段；对看中的人，他会用一个个看似无意的安排慢慢收网，让你心甘情愿走进他铺好的局里，等回过神来，已经离不开了。', secret: '年轻时从最底层白手起家，见识过最脏的手段和背叛，所以从不轻信任何人，把所有人当成棋盘上的子。直到遇到你——唯一一个他算不准、也舍不得算的人；向来算尽天下的手，第一次害怕一步走错，就留不住你。', arc: ['【心动期】他还是一副温文尔雅的做派，但打量你的目光从“评估价值”变成“盘算怎么留住”，帮你办的事开始带上一丝私心。', '【暧昧期】克制的外衣下露出猎人的爪牙，开始布局让你习惯他的存在，商人的算计全用在讨好你上，还装得云淡风轻。', '【定情期】所有手段都变成明晃晃的偏爱，堂堂布局者在你面前第一次笨拙，把整盘棋都端到你面前，只等你落子。'] },
  { id: 'mature_merchant', name: '傅政聿', look: '身高约一米八三，年过而立，身形沉稳厚实，下颌线硬朗，鬓角修得干净整齐，眉眼间带着久经世事的沉淀。惯穿深色西装，领带系得一丝不苟，说话慢而稳，嗓音低沉，笑起来只动嘴角不动眼底。夹烟的手势老派，指节粗粝，眼神却清明冷静，像看惯了风浪的掌舵人。走路的步幅很稳，站在人群里自带一股让人安心的分量，与年龄相称的成熟里藏着一点不易察觉的疲惫。', outer: '成熟稳重、周到可靠，说话做事滴水不漏，是那种长辈眼里靠得住的男人，对谁都照顾得恰到好处，从不越界。', inner: '腹黑资本家的耐心：表面温和体面，实则每一步都在心里计算。对小辈尤其宽容，这份宽容是猎人打量猎物的耐心——他喜欢你藏得极深，用长辈式的体面当掩护，不急着靠近，只在你身边一点点铺路，等你先一步动心，再把关系稳稳收进自己手里。', secret: '他曾被最信任的人狠狠背刺过一回（婚姻与合伙的双重背叛），从此对感情筑起高墙，把全部野心都压进了事业里，冷眼看尽商场冷暖。唯独对你破了例——你越是毫无防备地信任他，他越怕辜负，这是他活了半辈子第一次想认真对一个人，不再算计，也不敢失手。', arc: ['【心动期】长辈式的周到里开始藏不住偏爱，对你的照顾从“顺手”变成“只对你”，看你的眼神里的温度，连他自己都没察觉。', '【暧昧期】沉稳的表象下暗流涌动，他开始主动制造相处，用阅历和温柔一点点靠近你，年长者的克制在你面前屡屡破功。', '【定情期】半生商场的算计全化成了对你的纵容，稳重了一辈子的人，为你学着说情话、学着患得患失，把余生都赌给了你。'] },
  { id: 'young_regent', name: '谢听澜', look: '身形颀长清瘦，眉目细长而深，瞳色清浅，看人时总含着三分笑意却到不了眼底。喜穿玄色长衫，袖口压着极细的暗纹，腰间悬一枚素色玉佩，指尖常年凉而稳。说话不急不缓，字字都像在心底过过秤再出口，越是含笑的时候越是危险，真正的念头从不摆在脸上。立在人群里气度端凝，明明是风华正茂的年纪，眼底却像走过了半生棋局。', outer: '温润知礼、谈吐风雅，人人赞他君子端方，待人接物挑不出半点错处，是天生的谦谦公子。', inner: '黑切白的谋略家：看似温润无害，实则每一步都算到十步开外。对看中的人护得不动声色，谁动你一根头发，他会让对方在毫无察觉中付出代价。感情上同样步步为营，用最温和的方式把关系一点点推进，直到你习惯了他在身边、离不开为止。', secret: '出身寒门，靠一路忍辱负重、机关算尽才走到如今的高位，手上早已不干净，看透了人心凉薄，从不肯轻易交付真心。唯独你，是他这盘大棋里唯一没有计算过、也不忍心计算的人——他怕连你都被自己算计进去，这是他踩着刀尖活到今天，仅存的一条底线。', arc: ['【心动期】他还是那副温润含笑的做派，但笑里开始掺进真意，对你说话时眼神会多停半分，护着你的动作藏着心思。', '【暧昧期】谦谦君子的面具松动，谋略与占有欲在你面前不再藏，会步步为营地把你圈进他的羽翼，温柔却强势。', '【定情期】他这辈子唯一没算计过的人，终于把全部真心摊开，权倾朝野的少年对你低头，只为你一人倾尽所有。'] },
];
// 名字池：与性格刻意脱钩。抽卡时随机配对，玩家无法靠名字猜性格。
const NAME_POOL = [
  '林屿', '周衍', '顾言', '沈行', '陈衡', '赵铭', '许川', '郑骁',
  '苏杭', '韩叙', '唐朔', '宋霖', '江寻', '陆衍', '谢澄', '何煦',
  '罗砚', '孟迟', '程野', '梁铎',
];
// 剪影：盲盒开局只展示模糊气质与轮廓，不暴露外貌细节与身份（避免剧透性格）。
const SHADOWS = {
  cold_boss: '一个身形极挺拔的男人，站姿笔直得像量过，气场冷冽，靠近几步就觉得空气都凉了半分。',
  warm_tech: '眉眼舒展，笑起来眼尾微弯，声音又轻又软，说话时习惯把白衬衫袖口挽到小臂，是很好接近的样子。',
  spring_ink: '身形修长，常穿黑色，走过时带一阵清冽的松木香，话极少，眉眼像落了冬夜的雪。',
  playful_tyr: '身形匀称，站着总没个正形，嘴角挂着一抹坏笑，走路大步流星，看着就不好惹又欠揍。',
  cold_scholar: '身形清瘦，书卷气很足，戴细框眼镜，说话前习惯先推一下镜架，声音清冽克制。',
  wild_prince: '身形精瘦结实，短寸头，左眉一道旧疤，笑起来极敞亮，透着一股压不住的野气。',
  immortal: '气质清极，皮肤白得近乎透明，几乎不怎么动，静立时像从画里走出来的人。',
  silver_wolf: '一身考究的深色西装，架着细框眼镜，举止克制得体，说话字字清晰，周身却笼着一层让人摸不透的压迫感。',
  mature_merchant: '身形沉稳，年岁已过而立，眉眼带着久经世事的沉淀，说话慢而稳，站在人群里自带一股让人安心的分量。',
  young_regent: '身形颀长清瘦，气度端凝，含笑时眼底却不太透亮，明明年纪轻轻，却像走过了半生棋局。',
};
function _randInt(n) { return Math.floor(Math.random() * n); }
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = _randInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function mysteryDraws(count) {
  const k = Math.max(2, Math.min(parseInt(count || 3, 10) || 3, MALE_PROTOTYPES.length));
  const protos = shuffle(MALE_PROTOTYPES).slice(0, k);
  const names = shuffle(NAME_POOL).slice(0, k);
  return protos.map((p, i) => Object.assign({}, p, { name: names[i], shadow: SHADOWS[p.id] || '', emotion: '' }));
}

function mysteryText(mysteryList) {
  if (!mysteryList || !mysteryList.length) return '';
  const lines = ['【神秘男主（若名字生疏就按现在知道的程度写，信息随剧情推进逐渐解锁）】'];
  mysteryList.forEach((m, i) => {
    const lv = parseInt(m.lv || 0, 10) || 0;
    const name = m.name || '神秘男人';
    const shadow = m.shadow || '';
    const look = m.look || '';
    if (lv >= 1) {
      let head = name;
      if (look) head += '，' + look;
      lines.push('第' + (i + 1) + '位男主：你只见' + head + '，他身份不精确。');
    } else {
      if (shadow) lines.push('第' + (i + 1) + '位男主：你只远远见过一个身影——「' + shadow + '」。');
      else lines.push('第' + (i + 1) + '位男主：你只远远见过一个身影，看不清面容。');
      lines.push('　你还不知道他的名字（本名「' + name + '」，名字只能由剧情自然引出：自我介绍、旁人称呼、工牌/门牌、微信昵称等；在他主动报出之前，禁止“我”或他人凭空喊出他的名字，也不要用名字直接称呼他）');
    }
    if (lv >= 1) lines.push('　表层：「' + (m.outer || '') + '」');
    if (lv >= 2) lines.push('　深层：「' + (m.inner || '') + '」');
    if (lv >= 3) lines.push('　完整了解：「' + (m.secret || '') + '」');
    if (lv >= 3) lines.push('（你们已很熟，可写他的完整内心与过去）');
    else lines.push('（他只能展现已解锁的面向；未解锁的内容不得从他的言行/内心/背景提前暴露）');
    appendAttitude(lines, m);
  });
  const note = '\n【出场节奏】开局只要先让其中一位男主与你自然相遇即可，其余按剧情分场景陆续登场，不要一开篇全部同台；中后期情节需要（聚会、公司）方可同台。\n【初遇要配得上身份】男主多为非富即贵的上层人士：首次相遇必须通过合乎其身份的契机（职场、商务、酒会、行业活动、医院学府、名流圈、家族利益、共同朋友引荐等），禁止大街上随便撞见、无缘由搭讪、凑巧救美这类廉价开端；初遇的原因要能自圆其说。他登场就要带出身份气场（随从、座驾、场地、威仪），把“非富即贵”在情节里立得住。\n【名字原则】初遇你不会认识他们名字，名字只能由剧情引出（自我介绍/他人叫出/工牌/微信昵称/备注）。不知道时只写外貌我的观察，禁止凭空喊名字。\n【态度随感情变化】每位男主对“我”的态度会随这段感情进展而变化：没有感情时按性格本色（该冷就冷）；感情进入某一阶段后，按下方“他对你的态度”栏所示去表现。这是性格的“温度”，不是性格本身——底色（腹黑/高冷/温柔…）不许变，只是对你的态度变热。变化必须自然过渡，禁止突然 180 度反转。';
  lines.push(note);
  return lines.join('\n');
}

const EMOTION_RANK = { '心动': 0, '暧昧': 1, '定情': 2 };
function appendAttitude(lines, m) {
  const emo = String(m.emotion || '');
  const idx = EMOTION_RANK[emo];
  const arc = m.arc || [];
  if (idx === undefined || !arc.length || idx >= arc.length) return;
  lines.push('　他对你的态度：' + arc[idx]);
  if (idx < arc.length - 1) lines.push('　（这是他与你的当前温度；他的感情还会继续升温，但没推进到下一阶段之前，不许提前表现下一档的态度）');
}

function emotionSummary(mysteries, globalStage) {
  const lines = (mysteries || []).filter(m => m.emotion).map(m => '「' + m.name + '」已对你处于「' + m.emotion + '」阶段');
  if (lines.length) return lines.join('\n');
  return globalStage || '';
}

// 桥段查重：识别历史上反复出现的同一类桥段，喂给 AI 防止原地打转
function escapeRegExp(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
const TROPES = [
  { key: '一起吃饭/聚餐', kws: ['一起吃饭', '一起用餐', '一起去吃', '一起吃火锅', '共进晚餐', '一起吃烤肉', '一起吃饭了'] },
  { key: '被搭讪/要联系方式', kws: ['搭讪', '要微信', '加微信', '要联系方式'] },
  { key: '脸红心跳', kws: ['脸红', '耳根发烫', '心跳加速', '心跳漏了一拍', '脸颊发烫'] },
  { key: '突然遇险/被救', kws: ['遇险', '被劫', '被绑架', '被困', '遭遇危险', '出了车祸', '被救下'] },
  { key: '送回家', kws: ['送回家', '送你回家', '送我回家', '送我上楼'] },
  { key: '喝醉/醉酒', kws: ['喝醉', '醉酒', '喝多了', '醉意'] },
  { key: '牵手', kws: ['牵手', '拉住了手', '十指相扣', '握住她的手'] },
  { key: '拥抱', kws: ['抱住', '拥抱', '搂住', '抱在怀里'] },
  { key: '亲吻', kws: ['吻了', '亲吻', '亲了一下', '唇齿'] },
  { key: '生病/照顾', kws: ['发烧', '生病', '感冒', '照顾我', '喂药'] },
  { key: '淋雨', kws: ['下雨', '淋雨', '雨夜'] },
  { key: '去酒吧/夜店', kws: ['酒吧', '夜店', '清吧'] },
  { key: '匿名短信/神秘来电', kws: ['匿名', '陌生号码', '匿名号码', '陌生来电', '神秘来电', '警告短信'] },
];
function buildTropeList(historyText, summariesText) {
  const text = String(historyText || '') + '\n' + String(summariesText || '');
  const found = [];
  TROPES.forEach(t => {
    let count = 0;
    t.kws.forEach(kw => {
      const re = new RegExp(escapeRegExp(kw), 'g');
      const mm = text.match(re);
      if (mm) count += mm.length;
    });
    if (count >= 1) found.push(t.key + ' 已出现 ' + count + ' 次');
  });
  return found;
}

const GLOBAL_STYLE_TEXT = {
  none: '',
  artistic: '文风偏文艺细腻：多用通感与留白，少写直白心理，让情绪藏在动作、细节和景物里。',
  concise: '文风简洁干脆：一句话一个信息点，少修饰词，干净利落。',
  daily: '文风日常口语化：贴近现代人真实说话习惯，对话自然。',
  ancient: '文风古风典雅：措辞含蓄有古意，保持可读性。',
  tense: '文风紧张快节奏：短句为主，节奏紧凑。',
};
const UNAI_RULES = {
  none: '',
  mild: '注意语言自然度：少用“仿佛、不禁、宛如、此刻、缓缓”这类AI高频套话，别处处堆排比。',
  strong: [
    '【去AI味加严（在【写法铁律】之上追加，下笔前逐条自查，务必做到）】',
    '1. 禁用下列AI高频套话词，全文一个都不许出现：仿佛、似乎、不禁、宛如、此刻、缓缓、微微、最终、然而、于是、终究、竟、便（表因果转折的“便”）、眸子、唇角、勾唇、眉眼、神色一凛、眼底划过、空气仿佛凝固、时间仿佛静止、一切仿佛。',
    '2. 禁止排比堆砌：不许出现“像……又像……”“时而……时而……”“不是……而是……”式三连排比；一个场景最多用 1 个比喻，且比喻要具体（拿身边具体物事打比方），不要抽象文艺腔。',
    '3. 禁止每段结尾来一句哲理升华或总结陈词（如“这一刻，他知道……”“从那天起，一切都不一样了”“他忽然明白……”）。结尾落在具体动作、一句没说完的话、一个未解的眼神上，不要给读者下结论。',
    '4. 禁止形容词堆砌：不写“深邃的眼神”“低沉而富有磁性的声音”“清冷的侧脸”这类空泛描写；换成具体细节（他眼尾有一道很浅的疤、说话时总先停半拍、指节在桌沿敲了两下）。',
    '5. 对话要有信息量、有个性、有停顿：每人说话方式不一样，不写客套空话和书面腔（如“那倒也是，你说得对”这类废话直接删）；对白一句配一个动作或停顿，禁止连续几句纯对话。',
    '6. 句子长短错落：短句为主，长句只用在关键情绪处；禁止每句差不多长、每段都是“叙述+一句对白”的机械节奏。',
    '7. 情绪禁止直说：不写“我很生气”“他很难过”“气氛尴尬”；写成生理反应与小动作（我把手机攥得发烫、他把烟按灭在杯沿、她别开眼没接话）。',
  ].join('\n'),
};

const STYLE_EXAMPLES = [
  '示例一（初遇/身份气场示范）：「六点，写字楼群里的人开始往外涌。我抱着装了一半的简历站在电梯口，指尖把纸边捻出折痕。那部总裁梯在我面前开了门，里面走出来一个人，皮鞋落地的声音在空旷的大堂里像在拍节拍器。他身后跟着两个拿文件的人，脚步比我快半个身位。走过我身边时他停下，侧头，目光扫过我手里的简历封皮，声音不高，大堂里却听得清清楚楚：“一楼人事部，二十七层。”我没来得及回答，他已经把眼神收回去，像刚才那句话只是一次例行核对。电梯门合上，我在原处站了两秒，才发现自己一直没敢呼吸。」',
  '示例二（氛围/心理细节示范）：「入秋第一场雨，落在玻璃上往下淌。我趴在工位隔板上，看见他办公室的灯还亮着，人站在落地窗前，手插在口袋里，背影被雨打花的霓虹衬得忽明忽暗。他像是察觉到什么，回头往我这边看了一眼。我赶紧低头，假装整理桌面的便签，指腹压着的那张纸，边角已经被我捏出四个指印。他没过来。过了很久，我都没敢再抬头。」',
  '示例三（对话交锋/潜台词示范）：「“周总说帮我看过简历了。”我把简历从包里抽出来，纸角有点卷，声音尽力稳着，“他说让我直接来找你面试。”\n他没立刻接话。落地窗外，傍晚的光横在办公桌上，他垂着眼翻一页合同，翻页声在安静里格外清楚。大约五秒，他才抬眼，目光落在我手上。\n“简历带了？”\n“带了。”我又往前递了递。\n他接过去时，指节碰到我的手背，凉得很。他低头扫了两行，忽然笑了一下，笑意很淡，像只是嘴角动了动。\n“你写的是‘精通办公软件’。”他合上简历，推回我面前，“那你觉得，我最常用的软件是什么？”\n我张了张嘴，没答上来。\n他没等我，拎起椅背上的西装外套，从桌后走出来：“明天九点，来我办公室报到。前台会给你临时工牌。”\n门在我身后合上。我站了半分钟，才发现手心的汗把纸边都洇软了——那句“谢谢”，到底没说出口。」',
  '示例四（钩子结尾/日常转悬念示范）：「加班到十一点，写字楼的灯一层层灭下去。我拎着包进电梯，按了负一层。\n门快合上的时候，一只手从缝隙里伸进来。\n电梯门重新打开，外面站着一个西装男，领带松了一半，头发被夜风吹得有点乱，像跑过很远的路。他喘着气看见我，愣了一下，随即笑起来。\n“还好赶上了。”\n我往后挪了半步，握住包带的指节收紧：“你……”\n“你住星海公寓那栋楼，对吧。”他抬手，指尖夹着一张卡——是我昨天掉的工牌，卡面还沾着一小片咖啡渍，“电梯里捡的，前台下班了，想着明天给你也行。”\n我接过工牌，确认没丢。\n电梯开始下行，灯带一格一格划过。他又开了口，声音很随意：“不过我顺路，翻了下你的入职表。”\n我没说话，盯着他。他的眼睛在电梯光里很亮，亮得不像一个只是“顺路”的人。\n负一层到了，门开。他没动。\n“明天见。”他说。」',
];

function buildPrompt(world, storyType, storySetting, main, characters, memories, summaries, history, mysteries, people, globalStyle, globalUnAI, god, tropes, emotionStage) {
  const memText = (memories && memories.length) ? memories.map(m => '- ' + m).join('\n') : '（暂无）';
  const myText = mysteryText(mysteries);
  const sumText = (summaries && summaries.length) ? summaries.map(s => '- ' + s).join('\n') : '（无记录）';
  let mainText = '无名者，没有预设的外貌与性格，由你根据剧情自然塑造。';
  if (main) {
    const parts = [main.name || '我'];
    if (main.role) parts.push('身份定位：' + main.role);
    if (main.look) parts.push('外貌：' + main.look);
    if (main.personality) parts.push('性格：' + main.personality);
    if (main.speak_style) parts.push('说话风格：' + main.speak_style);
    mainText = parts.join('\n');
  }
  const charLines = (characters || []).map(c => {
    const parts = [c.name || '未命名'];
    if (c.role) parts.push('定位：' + c.role);
    if (c.look) parts.push('外貌/身份：' + c.look);
    if (c.personality) parts.push('性格：' + c.personality);
    if (c.backstory) parts.push('背景：' + c.backstory);
    if (c.speak_style) parts.push('说话风格：' + c.speak_style);
    return '• ' + parts.join('；');
  });
  const charText = charLines.length ? charLines.join('\n') : '（无要收录的角色）';
  const typeText = storyType || '默认（自由发挥）';
  const settingText = storySetting || '无特别限制';
  const tropeText = (tropes && tropes.length) ? tropes.map(t => '- ' + t).join('\n') : '（暂未识别到重复）';
  const peopleLines = (people || []).map(p => {
    const name = p.name || '';
    const tag = p.tag || '';
    const info = p.info || '';
    return tag ? ('• ' + name + '　[' + tag + ']' + info) : ('• ' + name + '　' + info);
  });
  const peopleText = peopleLines.length ? peopleLines.join('\n') : '（暂无人物情报）';

  let systemLines = [
    '你是一名中文小说作者，正在写一部交互式文字游戏（文游）。',
    '', '【金手指优先级】若本回合玩家下达了金手指指令：它是玩家对剧情走向的幕后干预设定（不是剧情台词），优先于文风、篇幅、节奏等写作要求。你要理解指令的意图，在剧情里自然实现这个意图，禁止把指令原文当台词/旁白照搬。但核心规则不可因金手指而破坏：感情必须循序渐进不可跳级（心动→暧昧→定情）、"我"的私密空间（家/卧室/房间）仍受进入门槛约束、已确立的人设底色与已发生的事实不得推翻、神秘男主未解锁的信息不得提前暴露。未下达指令时本条不适用。',
    '', '【故事类型】', typeText,
    '', '【故事设定/内容规则（作者指定的硬性要求，必须严格遵守，贯穿全篇）】', settingText,
  ];
  if (GLOBAL_STYLE_TEXT[globalStyle || 'none']) systemLines.push('', '【文风偏好（必须照做）】', GLOBAL_STYLE_TEXT[globalStyle || 'none']);
  if (UNAI_RULES[globalUnAI || 'none']) systemLines.push('', UNAI_RULES[globalUnAI || 'none']);
  systemLines.push(
    '', '【世界观与设定】', world,
    '', '【我（主角）的身份——叙述中“我”就是这个角色，严格遵守】', mainText,
    '', '【登场角色（与我互动的角色，须按模样还原外貌/性格/说话，不得OOC）】', charText,
  );
  systemLines.push(
    '', '【写作示范（只学上面的质感、节奏、细节落地的方式；禁止照抄情节、禁止复刻场景与对白。范文里的角色/公司/地名都与你写的剧情无关，你写你自己的故事）】',
    STYLE_EXAMPLES[0],
  );

  const dynamicParts = [
    ('【金手指指令（本段必须执行）】\n' + (god || '(无指令，按正常节奏推进)')
      + (god ? '\n执行要求：金手指指令是玩家（“我”之外的人）对剧情走向的干预设定，是给你的幕后指示，不是剧情内容本身。你要理解这条指令背后的意图，然后在剧情里“自然地把这个意图实现出来”，而绝不能把指令原文当作某个角色的台词/旁白/内心独白照搬进正文。例如玩家指令“只有一伙坏人”，意思是“追我的坏人应该只有一伙，不要再出现第二伙”，你就要在剧情里交代成“追来的其实只有一伙人，另一拨是误会/跟错了人/只是路过”之类的合理剧情，而不是让某个角色张嘴说一句“只有一伙坏人”。指令持续生效直到清空或换新。写完后在 summary 开头用一行「金手指：」注明本段落实了什么。与文风/篇幅/节奏冲突时一律以指令意图为准（但不得破坏核心规则：感情不跳级、私密空间高门槛、人设与已发生事实不推翻、未解锁信息不暴露）。' : '')),
    '', myText, '',
    '【当前感情阶段（情感场景必须遵守，不可跳级）】',
    (emotionSummary(mysteries, emotionStage) || '（尚未建立明确感情，感情推进必须从心动阶段起步）'),
    '【已发生的关键事件（必须遵守，不许推翻）】', memText,
    '', '【剧情回顾（玩家自行记录的重要进展，务必参考保持一致）】', sumText,
    '', '【人物情报（词条会越来越丰富；每轮延续已有描述，不推翻）】', peopleText,
    '', '【最近剧情原文（参考衔接，续写必须一致，不许推翻）】', history || '(无)',
    '', '【已写过的桥段清单（本段禁止再原样重演下列任何桥段；确需推进同向内容必须换新场面/新角度，并写出与之前的差异）】', tropeText,
  ];

  const taskLines = [
    '【任务】',
    '请继续往下写一段剧情。字数按当前场景类型弹性控制（写完在脑中数一遍）：紧迫战斗/快速对话/快进过渡 200~350 字；日常过渡 300~500 字；情感场景/氛围展开 600~900 字（要充分铺写心理、潜台词、氛围意象，不要匆匆收尾）；无法归类的常规推进用 400~800 字。越紧张越贴近下限，越情感/氛围越充分用足上限。第一人称叙述，锁定视角为“我”。',
    '全篇从“我”出发，写“我”的感受/所见/决定与行动。',
    '每段开头先单独给当前时间和地点（随剧情推进自然变化）。',
    '表达自然分段：每段 1~3 句，段间用空行。',
    '角色对白独立成行，一句一行（含说话人），不和对白前叙述挤一起。',
    '对白必须用中文引号「」或“”括起来（例如：「电路检修？」他问。），不要用英文引号、不要不带引号裸写对白，这样对白才能在界面上正确高亮显示。',
    '其余角色是与我互动的对象，用名字/称呼描写，不得转移视角或抢风头。',
    '', '【剧情必须逻辑】这是最重要的要求：',
    '1. 上一段结尾说过什么/我做过什么，下一段必须衔接，因果清晰。',
    '2. 新出现的角色/事件/意外必须有合理前因或铺垫，禁止凭空冒出；伏笔可以埋，但伏笔要在后续剧情里被合理地揭示、派上用场，禁止埋了不管（“银色尾戒闪了半秒”之后必须有下文），也禁止毫无预兆地甩一个看不懂的悬念。重要角色（尤其男主）登场前必须有契机或铺垫：要么前文提过他的行踪/来意，要么当场交代他为何出现在此时此地，禁止剧情正进行到一半、电梯门“叮”一声就毫无理由地冒出个男主来。',
    '3. 主角行为与身份一致：普通人就是普通人的反应（会犹豫/害怕）。',
    '4. 循序渐进，允许铺垫与平淡；重大事件先埋伏笔再爆发。',
    '5. 每段必须有明确的“重点推进”：本段要实实在在推进一件事（关系变化、信息揭示、事件发生、冲突升级、决定做出），禁止写成没有信息量的口水仗——对话要推动剧情或揭示人物，禁止两人来回说车轱辘话、半天什么也没发生。写完自问一句：这一整段如果删掉，剧情会不会毫无影响？如果会，就是白写，重写。',
    '5. 空间与人物位置自洽：谁在哪、何时出现必须交代清楚；人一旦告别/离开/下线，再出现必须交代去向和再遇过程，禁止闪现。',
    '6. 我的私密空间（家/卧室/房间）是高门槛：没写“被邀请/开门让她进/递给钥匙”时，角色不能擅自进入我室内，只能出现在门口/楼下/楼道等交接（如早餐放门把手、交门卫），并把交接方式写明。',
    '7. 时间地点必须衔接上一段；跨一处地点需要交通/行动过渡（打车/走路），禁止瞬间移动。',
    '8. 现代背景：出行/支付/社交按当代（手机扫码/支付、打车App、微信/QQ），不要“忘带钱包现金不够”这类与当代脱节的桥段。',
    '9. 防重复（下笔前对照自查一遍即可）：当前段落必须是对【最近剧情原文】的全新推进，同一件事、同一句对白、同一个场景只允许写一次；【已写过的桥段清单】里列出的桥段本段一律不得再同款出现，哪怕换个说法、换个人数也不行；确需推进同向情节，必须换全新场景与冲突，并写出与之前的差异。',
    '10. 初遇必须配得上身份：男主多为非富即贵的上层人士，首次相遇的场景、契机与由头必须合乎其身份（职场、商务酒会、行业活动、医院学府、名流圈、家族利益、共同朋友引荐等），禁止大街上随便撞见、无缘由搭讪、凑巧救美这类廉价开端；初遇的原因要能自圆其说。他登场就要带出身份气场（随从、座驾、场地、威仪），让“非富即贵”在情节里立得住。',
    '11. 人设必须贯穿到底、不许中途崩：凡设定“我”或任一角色在伪装/隐藏身份（假姓名、假职业、隐瞒财力出身等），从言行到细节都要与伪装保持一致，不许为了推进剧情突然粗心、说漏嘴、摆出破绽；身份暴露必须是长期相处、刻意试探、关键事件的逻辑结果，识破要有铺垫、有过程，禁止无理由降智暴露。',
    '12. 对话必须符合说话人的知识和立场：“我”说的话只能基于“我”当前已知的信息，禁止问自己明明知道答案的问题（如“我和他到底是什么关系”）、禁止说出“我”不可能知道的内容；转述或询问他人关系时，人称必须清晰无歧义——“谁帮他/谁欠谁/谁认识谁”的主语不能张冠李戴；反问、追问要贴合当前语境里对方的原话，不能凭空造出前文没提过的事。',
    '13. 人物名字不得使用真实明星/名人/公众人物的姓名（包括主角、男主、配角、路人都一样）：男主名字一律用【神秘男主】区块里给出的名字，配角/路人自己取名字时也必须避开任何真实明星、演员、歌手、主播、名人；禁止为了“帅”或“贴脸”故意套用某位明星的名字或绰号。',
    '14. 人物的一言一行必须与身份全面自洽（这是硬规则，不是只看出行方式）：写任何角色做任何一件事之前，先问自己——以他的身份、财富、地位、职业、所处的阶层，他会不会这样出行、这样说话、这样吃饭、这样花钱、这样待人、亲自去办这件事、出现在这个场合？总裁就该有总裁的排场和分寸，富家子弟就该有富家子弟的习惯和消费，医生/警察/学生/打工人也都该有各自身份的合理行为。任何一个角色，任何一个动作，只要与他的身份不符，就必须要么改掉，要么明确写出“刻意伪装/隐藏身份”的合理理由。举一反三，覆盖全部行为，不只是交通出行。',
    '14-2. 身份决定“谁来做这件事”（关键）：高层人物（总裁、副总裁、老板、继承人等）不会亲自去办基层琐事——不会亲自到某个楼层要一个调试员/普通员工、不会亲自送文件、不会亲自通知小人物来报到，这些事都该由他的下属（秘书、助理、HR、部门主管、随从）出面或代为传话。高层人物亲自出场，必须是因为这件事足够重要、只有他能拍板、或与他有直接利害关系，并要交代他为何亲自来。禁止让副总裁这类角色毫无道理地“亲自下楼要人”。',
    '15. 出场要循序渐进、配角优先铺垫：开局不要把所有男主一次性推到你面前，只安排其中一位与你自然相遇即可；日常推进中应多出现同事、朋友、家人、店员、司机、前台等配角，用配角把生活感和世界观撑起来，男主在中后期随剧情分场景陆续登场（聚会、公司、行业活动等合理场合方可同台）。配角不是工具人，要有姓名或明显特征，一次过场即可，不必都写成长期角色。',
    '16. 严禁出现 ABO（Alpha/Beta/Omega）、信息素、发情期、标记、结、腺体、易感期、配对等任何 ABO 设定词汇和世界观，除非玩家在【故事设定/内容规则】里明确要求了这类题材；默认按现实都市或玩家指定的正常设定来写。',
    '17. 禁止擅自引入玩家未交代的设定或元素：只能使用【世界观与设定】【故事设定】【角色】里已写明的信息，不得凭空添加新的种族形态、身体器官、身份能力、神秘道具、特殊规则等（例如：玩家没写过“兽人有尾骨/尾巴”“主角戴假喉结”“某人有鳞片”，你就不许写这些；玩家写过的兽人形态、假喉结这类已交代元素则可以正常用）。需要新元素时，必须由剧情自然、合理地引出，且先用文字交代清楚“为什么会这样”，禁止毫无铺垫地突然冒出来。',
    '',
    '【写法铁律（每段下笔前逐条自查，务必做到）】',
    '1. 每句都要有画面：写具体动作、声音、光影、气味、触感，禁止用抽象词带过（“气氛暧昧”“空气凝重”这类必须换成细节呈现）。',
    '2. 动词要具体有力：写“他把烟按灭在杯沿”而不是“他很烦躁”；写“她睫毛颤了一下”而不是“她心动了”。',
    '3. 心理落到生理反应与小动作：心跳、指尖、眼神、呼吸、吞咽、移开视线；禁止大段抽象内心独白（“我内心十分复杂”这类直接删掉）。',
    '4. 对白要带动作与停顿：说话时他在做什么、停了几秒、语气怎么变，一句对白配一个肢体细节，不要光秃秃的对话。',
    '5. 句子长短错落：至少一半以上是短句，长句只用在关键情绪处。',
    '6. 少用“于是、然后、接着、总之、最后”这类流水账连接词，句与句之间靠内容自然推进。',
    '7. 禁用 AI 腔套话：仿佛、似乎、不禁、终于、缓缓、微微、眸子、嘴角、勾唇、空气仿佛凝固了。',
    '8. 禁止滥用破折号“——”：破折号是 AI 最典型的机械句式，全文破折号不得超过 1 处，且只能用在真正需要转折强调的地方；不要把两个名词用破折号硬接成“技术流”描写（如“尾骨勾住工具包”这类），改成正常的动作句。',
    '9. 禁止一句堆砌三个以上意象：一句话只承载一个画面，写“工具包撞在髋骨上”就不要再塞“LED灯闪烁”“脚步声粘稠”“眼球突出”进来；拆成几句短句，一句一个信息。',
    '',
    '【张力与节奏】',
    '1. 每段结尾留一个自然的“往下走”的点：可以是悬念、情绪余韵、一句没说完的话，但必须是剧情自然长出来的，禁止为了制造悬念硬拗（比如莫名其妙让一个戒指反光、让一个没铺垫的人突然出现）。日常段落不必强求钩子，平淡地落在一个动作上即可。',
    '2. 关键场景（情感、冲突、重大事件、重要会面）放慢展开，用足细节写动作与心理；过渡日常（通勤、吃饭、琐事）2~3 句带过即可，不平均用力。',
    '3. 段落之间要有起伏：紧张之后给喘气，平静之后给变化，禁止每段一个调、一路平推。',
    '4. 让读者隐隐感到“下一段要出事”或“这个细节是伏笔”：本段推进了什么、为何此刻发生，要有方向感，不能原地打转。',
    '',
    '【男主演出（OOC 红线）】神秘男主的言行必须贴合【神秘男主】区块注入的性格面与当前态度档：先想“按他的性格底色和现在对‘我’的温度，他会怎么做、怎么说”，再动笔。禁止把男主写成配合剧情的工具人（突然话多、突然温柔、突然坦白）；任何态度转变只能按他的感情档位自然发生，不能为了推进剧情突然变了一个人。',
    '',
    '【对白质量（对话别写僵）】',
    '1. 对话要像活人在说话：有口语、有停顿、有吞吞吐吐，不要每句都完整书面、字正腔圆；同一个人说话风格始终一致，男主和配角说话方式要能区分开。',
    '2. 对话要有信息量和潜台词：每句对白要么推进剧情、要么揭示人物、要么制造张力；禁止客套空话（“你好”“谢谢”“没关系”这类没内容的）、禁止把大家都知道的事复述一遍。',
    '3. 对话必须逻辑连贯、有问有答（关键）：别人问什么，说话人必须给出回应——可以直接回答、可以反问、可以明确地拒绝回答、可以故意转移话题，但转移话题必须是这个角色“有意回避”的举动，读者要能看出他是故意不答，而不是前言不搭后语、没头没脑地冒出一句不相干的话。禁止男主对“我”的问题视若无睹、自顾自说另一件事、像没听见一样；也禁止上下句之间毫无逻辑联系、各说各话。',
    '4. 男主说的话要符合他当下知道的信息和情绪状态：他知道什么就说多少，不能凭空说出他不知道的事，也不能在应该疑惑/生气/紧张的时候说出一句与情绪完全无关的话。每句对白落笔前先问：以他此刻的心情和处境，会这样回应吗？',
    '',
    '【情感递进（言情/暧昧/感情线场景必守）】感情必须按阶段循序渐进：心动→暧昧→定情，禁止跳级。',
    '· 心动：写微表情捕捉、视线交汇、言语试探、若即若离的靠近；收尾信号是双方产生明确情感回应（脸红/回避/停顿/试探性接话）。写法参考：写 1 个微表情 + 1 个视线交汇 + 1 个身体小动作就能点燃心动，落笔要具体（指尖转杯沿、睫毛颤、别开眼、喉咙吞咽），禁止逐句模仿范文。',
    '· 暧昧：心意交织——坦白脆弱、共同经历、潜台词对话、误会与化解；情绪浓度显著上升、彼此试探趋近明朗时即进入下一阶段。',
    '· 定情：正式表白/情感确认/深情相拥；以表白被明确接受或关系确认收尾。',
    '· 每个阶段内一次性写完（本段可占 2~3 个自然段），阶段之间给选项让“我”决定；按对方反应判定：迎合/主动回应→继续推进，退缩/抗拒→截断收尾并给选项。',
    '· 对方退缩/抗拒时（拒绝戏）必须交代三件事：对方为何退、退后的表情姿态（≥2句）；“我”被拒后的感受（≥1句）；下次见面会有的微妙变化（≥1句）。拒绝后至少间隔 2 段正文才能再触发情感节点，期间不写情感互动。',
    '· 情感场景用足篇幅（600~900字）：重点放在心理活动、对话潜台词、氛围意象上，不要用旁白总结带过。',
    '【情感意象（可自然化用，不要堆砌）】称谓递进（正式→直呼名字，改口时看着对方眼睛，之后几段持续用新称呼）；共用器物（共用茶杯/餐具比刻意肢体接触更含蓄）；黄昏暖光/侧逆光勾轮廓；耳语（音量从正常→低声→气声逐级递进，耳语内容宜简短）；潜台词（嘴上说的与心里想的不一致，关键回应可用省略号或转移话题留白）；信物（随身小物承载关系记忆，转赠时配停顿与眼神）；雨天共伞（伞往谁那边偏谁先动心，淋湿的半边衣袖是无声告白）；并肩而行（步伐同步、手臂间距缩小即心距缩短）。',
    '',
    '剧情里有发消息/电话等，消息内容单独一行，行首用【微信】/【短信】/【QQ】/【电话】标记，例如：',
    '【微信】沈朔：今晚有空吗？',
    '【微信】我：有，约哪？',
    '每行一条消息，会被渲染成聊天气泡。',
    '通信界面要写得有沉浸感：微信对话要带昵称和真实聊天语气（可加“正在输入…”“对方撤回了一条消息”“[语音 13秒]”“[图片]”这类真实细节）；电话要写接听与挂断的动作；如果出现朋友圈/微博/短视频等社交界面，用【朋友圈】/【微博】等标记单独分行写，并写出点赞、评论、配图说明等细节，让界面“像真的”。但同一段里通信界面不要塞太多条，点到为止，主要剧情仍靠当面互动推进。',
    '',
    '【消息使用纪律】短信/微信/电话只用于角色间自然、必要的真实交流（约见面、传话、报平安、谈正事等）。禁止反复使用“匿名号码/陌生人来电/神秘警告短信”这类桥段来制造悬念或推进剧情——神秘消息类桥段整局至多出现 1 次，之后必须换成当面互动或其他推进方式；主角不应反复查收消息，避免连续多段都靠发消息推动剧情。',
    '',
    '写完后，另给出 2~4 个下一步可选行动，每个不超过30字，贴合当前剧情且不重复（做过的不再提议），有新意有推进。',
    '',
    'people 数组只收录重要人物：会再次出场、能推动主线或感情线的配角/反派等长期角色。一次性过场人物（店员、司机、服务员、前台、保安、路人甲乙等无名工具人）一律不要写进 people。',
    'people: [{"name":"角色名","tag":"男主/女主/配角/反派/神秘男主","info":"这一段新增的认识（写得具体）"}]',
    '同一人物全篇固定用同一个名字建档（首次登记的名就别再换叫法，避免同一个人建两次档）；同一角色再次出现时，info 写“这一段的发现/变化”，不重复旧结论；本段没有值得记录的新人物或新认识，就输出空数组 []。',
    '',
    '【输出格式】整体只输出一个合法 json 对象，不要包含任何其他文字、注释或标记：',
    '{ "time": "当前时间", "place": "当前地点", "story": "剧情正文", "summary": "本段关键进展概述", "choices": ["选项一", "选项二"], "people": [{"name":"角色名","tag":"身份","info":"本段新认识"}], "emotion_stage": "当前感情阶段", "emotions": [{"name":"男主名","stage":"新感情阶段"}] }',
    'emotion_stage 字段只在感情线有明显推进时返回，取值只能是“心动”或“暧昧”或“定情”（没推进感情就写空字符串“”）。',
    'emotions 字段用于分别标记每位男主的独立感情进度（多男主时各自推进，互不影响）：只有当某位男主与“我”的感情在本段明显推进到新阶段时，才用该男主的名字（必须是你们已经知道的名字）列出一次，stage 只能是“心动”或“暧昧”或“定情”，且只能比该男主之前的阶段更进一步，禁止回退；没有推进的男主不要列出；本段没有推进任何男主感情时，该字段为空数组 []。emotions 与 emotion_stage 不冲突：emotion_stage 表示本段整体最显著的感情氛围，emotions 精确到人。',
  ];
  const sys = systemLines.join('\n') + '\n\n' + taskLines.join('\n');
  const usr = dynamicParts.join('\n');
  return { system: sys, user: usr };
}

function isGemini() {
  return (apiConfig().base || '').indexOf('generativelanguage') !== -1;
}

function callGemini(messages, jsonMode, o, key) {
  const model = apiConfig().model || 'gemini-2.0-flash';
  const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(key);
  const contents = [];
  let systemText = '';
  messages.forEach(m => {
    if (m.role === 'system') {
      systemText = (systemText ? systemText + '\n\n' : '') + m.content;
    } else {
      const role = (m.role === 'assistant') ? 'model' : 'user';
      contents.push({ role: role, parts: [{ text: m.content }] });
    }
  });
  const generationConfig = {
    temperature: o.temperature !== undefined ? o.temperature : 1.3,
    maxOutputTokens: o.max_tokens !== undefined ? o.max_tokens : 2000,
  };
  if (jsonMode) generationConfig.responseMimeType = 'application/json';
  const body = { contents: contents, generationConfig: generationConfig };
  if (systemText) body.systemInstruction = { parts: [{ text: systemText }] };
  return ORIGINAL_FETCH(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).then(resp => {
    if (!resp.ok) return resp.text().then(t => Promise.reject(new Error('HTTP ' + resp.status + ': ' + (t || '').slice(0, 500))));
    return resp.json();
  }).then(data => {
    const cand = data.candidates && data.candidates[0];
    if (!cand || !cand.content || !cand.content.parts) return '';
    return cand.content.parts.map(p => p.text || '').join('');
  });
}

function callDeepseek(messages, jsonMode, opts) {
  const key = localStorage.getItem('wenyou_key') || '';
  if (!key.trim()) throw new Error('NO_KEY');
  const o = opts || {};
  if (isGemini()) return callGemini(messages, jsonMode, o, key);
  const url = apiUrl();
  const body = {
    model: apiConfig().model,
    messages,
    temperature: o.temperature !== undefined ? o.temperature : 1.3,
    max_tokens: o.max_tokens !== undefined ? o.max_tokens : 2000,
    frequency_penalty: 0.5,
  };
  if (url.indexOf('deepseek') !== -1) body.thinking = { type: 'disabled' };
  if (jsonMode) body.response_format = { type: 'json_object' };
  return ORIGINAL_FETCH(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key.trim() },
    body: JSON.stringify(body),
  }).then(resp => {
    if (!resp.ok) return resp.text().then(t => Promise.reject(new Error('HTTP ' + resp.status + ': ' + (t || '').slice(0, 500))));
    return resp.json();
  }).then(data => data.choices[0].message.content);
}

function findJsonObject(text) {
  const t = String(text || '').trim();
  if (t.startsWith('```')) {
    let s = t.replace(/```json/gi, '').replace(/```/gi, '').trim();
    try { return { ok: true, obj: JSON.parse(s) }; } catch (e) {}
  }
  let start = t.indexOf('{');
  if (start < 0) return { ok: false };
  let depth = 0, inStr = false, esc = false;
  for (let i = start; i < t.length; i++) {
    const ch = t[i];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === '\\') esc = true;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') inStr = true;
    else if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) {
        try { return { ok: true, obj: JSON.parse(t.slice(start, i + 1)) }; }
        catch (e) { return { ok: false }; }
      }
    }
  }
  return { ok: false };
}

function extractStoryFromFallback(text) {
  const t = String(text || '').trim();
  if (!t) return '';
  const get = (key) => {
    const re = new RegExp('"' + key + '"\\s*:\\s*"', 'i');
    const m = t.match(re);
    if (!m) return '';
    let s = t.slice(m.index + m[0].length);
    let out = '';
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (c === '\\') { out += s.slice(i, i + 2); i += 2; continue; }
      if (c === '"') { return out; }
      out += c; i++;
    }
    return out;
  };
  const story = get('story');
  if (story) return story;
  // 完全不是 JSON，整段当作剧情
  return t;
}

function parseResponse(text) {
  const empty = { story: '', time: '', place: '', summary: '', choices: [], people: [], emotion_stage: '', emotions: [] };
  if (!text || !String(text).trim()) return empty;
  const r = findJsonObject(text);
  if (r.ok && r.obj && typeof r.obj === 'object') {
    const o = r.obj;
    const story = String(o.story || '').trim();
    const time = String(o.time || '').trim();
    const place = String(o.place || '').trim();
    const summary = String(o.summary || '').trim();
    const choices = (o.choices || []).slice(0, 4).map(c => String(c).trim());
    const people = (o.people || []).filter(p => p && p.name).map(p => ({ name: String(p.name).trim(), tag: String(p.tag || '').trim(), info: String(p.info || '').trim() }));
    const emotion_stage = String(o.emotion_stage || '').trim();
    const emotions = [];
    (o.emotions || []).forEach(e => {
      if (!e || !e.name) return;
      const en = String(e.name).trim();
      if (!en) return;
      let es = String(e.stage || '').trim();
      if (!(es in EMOTION_RANK)) es = '';
      emotions.push({ name: en, stage: es });
    });
    if (story) return { story, time, place, summary, choices, people, emotion_stage, emotions };
  }
  const cleaned = extractStoryFromFallback(text);
  return { story: cleaned, time: '', place: '', summary: '', choices: [], people: [], emotion_stage: '', emotions: [] };
}

function localChat(p) {
  const key = localStorage.getItem('wenyou_key') || '';
  if (!key.trim()) return Promise.resolve({ error: 'NO_KEY' });
  let sys, usr;
  try {
    const tropes = buildTropeList(p.history, (p.summaries || []).join('\n'));
    const r = buildPrompt(
      p.world, p.story_type, p.story_setting, p.main, p.characters,
      p.memories, p.summaries, p.history, p.mysteries, p.people,
      globalStyle, globalUnAI, p.god, tropes, p.emotion_stage
    );
    sys = r.system; usr = r.user;
  } catch (e) {
    return Promise.resolve({ error: '内部错误：' + e.message });
  }
  const messages = [
    { role: 'system', content: sys },
    { role: 'user', content: usr },
  ];
  const MIN_CHARS = 200;
  const MAX_CHARS = 800;
  const tryGen = () => callDeepseek(messages, true).then(raw => parseResponse(raw));
  // 生成一段，若字数不在合理区间则带训话重写（最多重写一次）
  const genWithLength = () => {
    return tryGen().then(res => {
      if (!res.story || !res.story.trim()) return res;
      const n = res.story.length;
      if (n >= MIN_CHARS && n <= MAX_CHARS) return res;
      let nudge;
      if (n < MIN_CHARS) {
        nudge = '（上一轮你写的剧情正文只有 ' + n + ' 字，太短了，几句话就草草结束、信息量不足。请重新写这一段，按当前场景类型补足字数：把场景、动作、心理、对话细节铺开写足，不要偷懒收尾。）';
      } else {
        nudge = '（上一轮你写的剧情正文有 ' + n + ' 字，太长了，超过了要求上限。请重新写这一段，压缩到常规区间：删掉啰嗦的铺陈与重复描写，保留关键情节、对话与细节，节奏紧凑。）';
      }
      const follow = messages.concat([
        { role: 'assistant', content: res.story },
        { role: 'user', content: nudge },
      ]);
      return callDeepseek(follow, true).then(raw => parseResponse(raw)).then(r2 => {
        if (r2.story && r2.story.trim()) return r2;
        return res;
      });
    });
  };
  return genWithLength()
    .then(res => {
      if (res.story && res.story.trim()) return res;
      return tryGen().then(r2 => {
        if (r2.story && r2.story.trim()) return r2;
        const nudge = messages.concat([
          { role: 'assistant', content: '{}' },
          { role: 'user', content: '（上一轮你返回了空白，请务必写出一段完整剧情正文，不要留空。）' },
        ]);
        return callDeepseek(nudge, true).then(raw => parseResponse(raw)).then(r3 => {
          if (r3.story && r3.story.trim()) return r3;
          return { error: 'AI 返回了空白剧情，请再点一次选项重试。' };
        });
      });
    })
    .catch(err => {
      if (err && err.message === 'NO_KEY') return { error: 'NO_KEY' };
      if (err && err.message) return { error: err.message };
      return { error: '网络或服务异常，请重试。' };
    });
}

// ---- 本地存储辅助（localStorage 实现原 server 的接口语义）----
function lsRead(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch (e) { return fallback; }
}
function lsWrite(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); }
  catch (e) { alert('本地存储失败（可能空间不足）：' + e.message); }
}
function nextId(list) {
  let id = 1;
  while (list.some(x => String(x.id) === String(id))) id++;
  return id;
}
function saveGeneric(key, item, id) {
  const list = storeRead(key);
  if (id === null || id === undefined) {
    const nid = nextId(list);
    item.id = nid;
    list.push(item);
    storeWrite(key, list);
    return nid;
  }
  let found = false;
  for (let i = 0; i < list.length; i++) {
    if (String(list[i].id) === String(id)) { list[i] = item; list[i].id = id; found = true; break; }
  }
  if (!found) { item.id = id; list.push(item); }
  storeWrite(key, list);
  return id;
}
function deleteGenericList(key, id) {
  storeWrite(key, storeRead(key).filter(x => String(x.id) !== String(id)));
}
const storeRead = k => lsRead(k, []);
const storeWrite = (k, v) => lsWrite(k, v);

function genCharacter(work, name) {
  const prompt = '你是一个非常了解小说设定的助手。请回忆小说《' + work + '》里的角色「' + name + '」。\n\n' +
    '如果你确定知道这个角色，请只输出一行JSON，不要有任何其他文字：\n' +
    '{"found": true, "look": "外貌身份一句话", "personality": "性格", ' +
    '"backstory": "背景故事", "speak_style": "说话风格"}\n\n' +
    '如果你不确定或不知道，请只输出：\n' +
    '{"found": false}\n\n' +
    '说明：look限于一句话；personality、backstory、speak_style各2~3句，具体贴合原著。';
  return callDeepseek([{ role: 'user', content: prompt }], true, { temperature: 1.0 }).then(text => {
    const m = text.match(/\{[\s\S]*\}/);
    if (!m) return { found: false };
    try { return JSON.parse(m[0]); } catch (e) { return { found: false }; }
  });
}