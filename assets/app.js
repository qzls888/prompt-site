'use strict';
const PAGE = 24;
const DATA_V = '202612311052'; // 每次发布必须换新值，破数据缓存
const dFetch = u => fetch(u + '?v=' + DATA_V, {cache:'no-store'});
let ALL = [], filtered = [], shown = 0, current = null;
const CAT_ZH = {"seedance-case":"Seedance 案例","cinematic":"电影感","advertising":"广告","action-vfx":"动作特效","animation":"动画","music":"音乐","自拍Vlog":"自拍 Vlog","product-commercial":"产品广告","imported":"导入精选","dialogue":"对白","action":"动作","image-to-video":"图生视频","workflow":"工作流","creative":"创意","男友POV":"男友视角","dialogue-driven":"对白驱动","showcase":"展示演示","多镜头卡点":"多镜头卡点","prompts":"提示词","fantasy-scifi":"奇幻科幻","nature":"自然风光","social-viral":"社交爆款","comparison":"对比测评","古风历史":"古风历史","portrait":"人像","独立示例":"独立示例","community":"社区案例","action-sports":"动作运动","复古年代":"复古年代","舞蹈":"舞蹈","technique-snippet":"技巧片段","quiet-moments":"静谧时刻","奇幻动画":"奇幻动画","comedy":"喜剧","一句话对话式":"一句话对话式","时尚人像":"时尚人像","长视频多段":"长视频多段","viral / pet / comedy":"爆款 / 宠物 / 喜剧","cinematic / dialogue-driven":"电影感 / 对白驱动","physics-sim / action":"物理模拟 / 动作","dialogue-driven / multi-character":"对白驱动 / 多角色","horror / suspense":"恐怖 / 悬疑","nature / timelapse":"自然 / 延时摄影","experimental / abstract":"实验 / 抽象","wuxia / action / chinese":"武侠 / 动作 / 中国风","dance":"舞蹈","architecture-mobility":"建筑与交通","education-science":"教育科普","production-control":"制作控制","professional-business":"职场商务","cinematic-vfx":"电影特效","commerce-beauty-retail":"电商美妆零售","industrial-manufacturing":"工业制造","nature-animals-seasons":"自然·动物·四季","people-dialogue-localization":"人物对白本地化","short-form-drama-series":"短剧连载","social-comedy-surreal-ugc":"社交喜剧·超现实","vfx-transitions-motion-graphics":"特效转场·动态图形","narrative":"叙事","motion-control":"运镜控制","landscape":"风景","abstract":"抽象","wuxia":"武侠","ecommerce-fashion":"电商时尚","architecture":"建筑","video-edit":"视频剪辑","viral-transform":"爆款变身","cinematic-styles":"电影风格","电影故事":"电影故事","music-video":"音乐视频","experimental":"实验","asmr":"ASMR 音效","craft":"手工艺","sports":"运动","x-inspired-workflows":"X 灵感工作流","open-source":"开源","cinematic-timed":"电影感·定时镜头","physics-sim":"物理模拟","pikaffects":"Pika 特效","ads-and-products":"广告与产品","anime-fantasy":"动漫奇幻","cinematic-storytelling":"电影叙事","music-comedy-social":"音乐·喜剧·社交","ugc-food-travel":"用户内容·美食旅行","转场换装":"转场换装","纪录片风光":"纪录片风光","电影感剧情":"电影感剧情","action-fight":"动作打斗","anime-manga":"动漫漫画","documentary":"纪录片","Long takes (up to 30 s)":"长镜头（最长30秒）","Video edit":"视频剪辑","转场变装":"转场变装","纪实风光":"纪实风光","男友POV视角互动":"男友视角互动","转场与变装特效":"转场与变装特效","fantasy":"奇幻","horror":"恐怖","Image to video (first frame)":"图生视频（首帧）","Fast drafts on Prime":"Prime 快速草稿","References: characters and products":"参考图：角色与产品","舞蹈编排":"舞蹈编排","舞蹈与动作表演":"舞蹈与动作表演","ugc-social":"用户内容·社交","drama-romance":"剧情爱情","chinese-native":"中文原生","First + last frame transitions":"首尾帧转场","Audio-driven":"音频驱动","Silent loops and backgrounds":"无声循环与背景","中国风":"中国风","ASMR":"ASMR 音效","commercial-product":"商业产品","sci-fi-cyberpunk":"科幻赛博朋克","nature-documentary":"自然纪录片","superhero-powers":"超级英雄超能力","comedy-meme":"喜剧梗图","lip-sync":"对口型","Seeded variations":"种子变体","电影感剧情短片":"电影感剧情短片","古风与东方美学":"古风与东方美学","epic-spectacle":"史诗奇观","男友视角":"男友视角","时尚特写":"时尚特写"};
const TAG_ZH = {"human-reviewed":"人工审核","cross-model-benchmark":"跨模型测评","5-layer":"五层结构","beginner":"入门","intermediate":"进阶","advanced":"高级","dialogue":"对白","action":"动作","product":"产品","image-to-video":"图生视频","UGC & Advertising":"用户内容与广告","structured-json":"结构化 JSON","cinematic":"电影感","rain":"雨景","Narrative Film":"叙事短片","reference":"参考图","T2V":"文生视频","sora-cookbook":"Sora 教程","nature":"自然","community":"社区","x-community":"X 社区","audio":"音频","chinese":"中文","photoreal":"照片级写实","portrait":"人像","comedy":"喜剧","close-up":"特写","text":"文字","macro":"微距","multi-shot":"多镜头","narrative":"叙事","pov":"第一视角","minimal-prompt":"极简提示词","sci-fi":"科幻","fantasy":"奇幻","documentary":"纪录片","edit":"剪辑","noir":"黑色电影","physics":"物理","viral":"爆款","Anime":"动漫","anime":"动漫","neon":"霓虹","transformation":"变身","music-video":"音乐视频","asmr":"ASMR 音效","lip-sync":"对口型","sports":"运动","vfx":"特效","Community Showcase":"社区展示","aerial":"航拍","perfume":"香水","dance":"舞蹈","dialogue-driven":"对白驱动","product-commercial":"产品广告","night":"夜景","lifestyle":"生活方式","tracking":"跟拍","timelapse":"延时摄影","fpv":"第一视角飞行","chase":"追逐","atmospheric":"氛围感","social-viral":"社交爆款","pikaffects":"Pika 特效","Action & VFX":"动作与特效","I2V":"图生视频","cyberpunk":"赛博朋克","technique-snippet":"技巧片段","fashion":"时尚","Fashion":"时尚","vlog":"Vlog","Vlog":"Vlog","food":"美食","wuxia":"武侠","dialog":"对白","Dialogue":"对白","parkour":"跑酷","start-end-frame":"首尾帧","style-transfer":"风格迁移","Horror":"恐怖","horror":"恐怖","pet":"宠物","test":"测试","watch":"手表","video-edit":"视频剪辑","character":"角色","cafe":"咖啡馆","slow-motion":"慢动作","hands":"手部","architecture":"建筑","consistency":"一致性","emotional":"情绪","storyboard":"分镜","experimental":"实验","ugc":"用户内容","craft":"手工艺","battle":"战斗","Gaming":"游戏","motion-graphics":"动态图形","first_frame":"首帧","first_last_frame":"首尾帧","tokyo":"东京","sunset":"日落","animal":"动物","music":"音乐","fluid":"流体","text-rendering":"文字渲染","character-consistency":"角色一致性","dawn":"黎明","skincare":"护肤","orbit":"环绕镜头","steadicam":"斯坦尼康","desert":"沙漠","medieval":"中世纪","street":"街景","destruction":"破坏","winter":"冬日","ink-wash":"水墨","animation":"动画","bamboo":"竹林","vintage":"复古","landscape":"风景","sunrise":"日出","family":"家庭","quiet-moments":"静谧时刻","multi-character":"多角色","tension":"紧张感","romance":"爱情","elements":"元素","slice-of-life":"生活切片","astronaut":"宇航员","creative":"创意","luxury":"奢华","oner":"一镜到底","combat":"格斗","motion-transfer":"动作迁移","reference-images":"参考图","playbook":"玩法手册","Comedy":"喜剧","ocean":"海洋","art":"艺术","marble":"大理石","iterative-edit":"迭代剪辑","push-in":"推镜头","everyday":"日常","thriller":"惊悚","multi-scene":"多场景","static":"静态","skateboard":"滑板","emotion":"情绪","subtle":"细腻","presenter":"主持人","paris":"巴黎","japanese":"日式","corporate":"企业","coffee":"咖啡","studio":"影棚","suit":"西装","ballroom":"舞厅","chef":"厨师","train":"火车","crowd":"人群","manhattan":"曼哈顿","minimal":"极简","morning":"清晨","space":"太空","gladiator":"角斗士","energy-drink":"能量饮料","fusion":"融合","low-angle":"低角度","wildlife":"野生动物","hk-cinema":"港片","open-source":"开源","motion-only":"纯动作","tiktok":"短视频","fantasy-scifi":"奇幻科幻","drama":"剧情","domestic":"居家","motion-control":"运镜控制","kung-fu":"功夫","sport":"运动","static-camera":"固定机位","negative-prompt":"负面提示词","zoom-in":"推近","cartoon":"卡通","forest":"森林","waterfall":"瀑布","long-take":"长镜头","urban":"都市","exploration":"探索","duel":"决斗","city":"城市","samurai":"武士","dragon":"龙","interactive":"互动","miniature":"微缩","whimsical":"奇趣","powers":"超能力","knight":"骑士","fight":"打斗","character-sheet":"角色设定图","audio-reference":"音频参考","shot-list":"镜头表","beats":"节拍","image-input":"图片输入","style-anchor":"风格锚点","ambient":"氛围","rainy":"雨天","shanghai":"上海","abstract":"抽象","typography":"字体排印","rhythm":"节奏","beauty":"美妆","short-film":"短片","fitness":"健身","rooftop":"天台","smartwatch":"智能手表","education":"教育","classroom":"教室","matcha":"抹茶","mandarin":"普通话","running":"跑步","park":"公园","food-beverage":"食品饮料","espresso":"浓缩咖啡","german":"德语","cantonese":"粤语","coast":"海岸","fisherman":"渔夫","letter":"信件","kitchen":"厨房","car":"汽车","mustang":"野马汽车","motocross":"摩托越野","ramp":"坡道","sprint":"冲刺","track":"赛道","manual":"手动","rural":"乡村","autumn":"秋日","clouds":"云层","wave":"海浪","rocks":"岩石","glacier":"冰川","canyon":"峡谷","alley":"小巷","subway":"地铁","market":"集市","istanbul":"伊斯坦布尔","construction":"施工","taxi":"出租车","rotate":"旋转","sneaker":"运动鞋","linen":"亚麻","laptop":"笔记本电脑","mediterranean":"地中海","balcony":"阳台","interior":"室内","modernist":"现代主义","brutalist":"粗野主义","library":"图书馆","corridor":"走廊","courtyard":"庭院","futuristic":"未来感","transit":"交通","temple":"寺庙","jungle":"丛林","spacecraft":"航天器","lantern":"灯笼","korean":"韩式","bmx":"小轮车","drone":"无人机","street-food":"街头小吃","color-change":"变色","surgical-edit":"精准剪辑","absurd":"荒诞","character-design":"角色设计","2d-illustration":"二维插画","cycling":"骑行","shoe":"鞋子","advertisement":"广告","castle":"城堡","t2v":"文生视频","i2v":"图生视频","quiet":"安静","window":"窗边","multilingual":"多语言","english":"英语","selfie-pov":"自拍视角","five-element":"五元素","orbital":"环绕","katana":"武士刀","failure-mode":"失败模式","atv":"全地形车","prompt-editor":"提示词编辑","meta-prompt":"元提示词","fire":"火焰","candle":"蜡烛","fabric":"织物","silk":"丝绸","gymnastics":"体操","ceramics":"陶瓷","basketball":"篮球","hummingbird":"蜂鸟","physical":"物理","cross-dimensional":"跨维度","hybrid":"混合","hair":"发型","simple":"简约","snow":"雪景","1920s":"1920年代","art-style":"艺术风格","painterly":"绘画感","lake":"湖泊","jiangnan":"江南","hanfu":"汉服","summer":"夏日","xianxia":"仙侠","warm":"温暖","match-cut":"匹配剪辑","headphones":"耳机","reunion":"重逢","golden-hour":"黄金时刻","minimal-dialog":"极简对白","stadium":"体育场","intimate":"亲密","still-life":"静物","ip-style":"IP 风格","native-audio":"原生音频","weightless":"失重","neo-noir":"新黑色电影","scene-context":"场景上下文","next-shot":"下一镜头","background-swap":"背景替换","scene-continuation":"场景延续","pan":"横摇镜头","police-chase":"警匪追逐","timestamp":"时间戳","camera-tilt":"俯仰镜头","cut-to":"切至","silence":"静默","trigger-entrance":"触发入场","multi-action":"多动作","camera-sequence":"镜头序列","robotic-arm":"机械臂","vehicle":"车辆","period-piece":"年代剧","victorian":"维多利亚时代","narration":"旁白","vfx-compositing":"特效合成","elements-library":"元素库","multi-element":"多元素","official-structure":"官方结构","text-to-video":"文生视频","official-example":"官方示例","3x3-grid":"九宫格","character-reference":"角色参考","brand-collab":"品牌联名","influencer":"网红","single-paragraph":"单段式","screenplay":"剧本","motion-blur":"运动模糊","beach":"海滩","earth":"地球","melt":"融化","explode":"爆炸","satisfying":"解压","squish":"挤压","inflate":"充气","levitate":"悬浮","mystical":"神秘","chinese-style":"中国风","kaleidoscope":"万花筒","facial-animation":"面部动画","coffee-shop":"咖啡店","keyframe":"关键帧","add":"添加","remove":"移除","re-style":"换风格","soft-light":"柔光","motorcycle":"摩托车","iceland":"冰岛","hologram":"全息","tutorial":"教程","brand":"品牌","promo":"宣传片","countdown":"倒计时","retail":"零售","humor":"幽默","automotive":"汽车","sketch-to-3d":"草图转三维","cat":"猫","cats":"猫","jump-cut":"跳切","intro":"片头","official":"官方","detective":"侦探","butterfly-light":"蝴蝶光","light-transition":"光影转场","green-screen":"绿幕","handheld":"手持拍摄","animals":"动物","game-cgi":"游戏 CG","military":"军事","tactical":"战术","teal-orange":"青橙色调","figure-skating":"花样滑冰","racing":"赛车","style-transition":"风格转场","underwater":"水下","bioluminescent":"生物发光","day-to-night":"昼夜交替","storm":"风暴","dashcam":"行车记录","aurora":"极光","hiking":"徒步","convenience-store":"便利店","yoga":"瑜伽","crane":"摇臂镜头","ramen":"拉面","alien":"外星","steampunk":"蒸汽朋克","airship":"飞艇","mountain":"山地","mech":"机甲","ar":"增强现实","ux":"用户体验","ip":"IP","superhero":"超级英雄","cooking":"烹饪","parody":"戏仿","pottery":"陶艺","ballet":"芭蕾","calligraphy":"书法","healing":"治愈","video-extension":"视频延长","chinese-classical":"中国古典","three-act":"三幕式","horror-comedy":"恐怖喜剧","robot":"机器人","monster":"怪兽","first-person":"第一人称","epic":"史诗","underdog":"逆袭","industrial":"工业","omni-reference":"全能参考","blacksmith":"铁匠","bullet-time":"子弹时间","snap-shockwave":"冲击波","time-passage":"时间流逝","aging":"变老","transformer":"变形金刚","json-format":"JSON 格式","scale":"尺度","wwii":"二战","normandy":"诺曼底","swords":"剑","night-market":"夜市","ground-to-aerial":"地面转航拍","wwi":"一战","trench-warfare":"堑壕战","cruise-ship":"游轮","rainforest":"雨林","amazon":"亚马逊雨林","nano-banana":"Nano Banana","unboxing":"开箱","multi-keyframe":"多关键帧","walking-tour":"步行游览","local-attribute":"本地属性","wardrobe-mix":"服装混搭","visual-style":"视觉风格","transcript":"逐字稿","multi-person":"多人","camera-template":"镜头模板","character-motion":"角色动作","character-replace":"角色替换","scene-preserve":"场景保留","lighting-transfer":"光影迁移","preprocessing":"预处理","3d-conversion":"三维转换","ninja":"忍者","transformers":"变形金刚","mecha":"机甲","mage":"法师","hong-kong-retro":"港式复古","cave":"洞穴","constraints":"约束条件","path-drawing":"路径绘制","landmarks-mashup":"地标混搭","city-aerial":"城市航拍","period":"年代","ultra-detailed":"超精细","cinematography":"摄影","short-prompt":"短提示词","strong-prompt":"强提示词","anamorphic":"变形宽银幕","timing":"时序","precise-timing":"精准时序","imax":"IMAX","16mm":"16毫米胶片","lighting-recipe":"打光方案","palette-anchors":"配色锚点","naturalistic":"自然主义","iteration":"迭代","restraint":"克制","continuity":"连贯性","single-change":"单一变化","sensory":"感官","claymation":"黏土动画","rally":"拉力赛","retro":"复古","1980s":"1980年代","crane-shot":"摇臂镜头","moody":"情绪感","shallow-dof":"浅景深","two-character":"双人","performance":"表演","timestamp-prompting":"时间戳提示词","adventure":"冒险","dark-fantasy":"黑暗奇幻","atmosphere":"氛围","crime-drama":"犯罪剧情","rack-focus":"变焦对焦","botanical":"植物","stylized":"风格化","voiceover":"旁白","romantic":"浪漫","news":"新闻","creator":"创作者","interview":"访谈","commentary":"解说","tea":"茶","wechat":"微信","seedance":"Seedance","Seedance":"Seedance","video-prompt":"视频提示词","workflow-method":"工作流方法","not-rerun":"未重跑","K-pop MV":"韩流 MV","GoPro":"GoPro","capcut":"剪映","game-ui":"游戏界面","vertical-video":"竖屏视频","structured-prompt":"结构化提示词","Travel":"旅行","commercial":"商业","Glitch":"故障风","Cloud Heads":"云端头像","Model Comparison":"模型对比","Character Continuity":"角色连贯","Character Introduction":"角色介绍","Prompt in Replies":"回复区提示词","Hailuo AI":"海螺 AI","T2VA":"文生视频音频","POV":"第一视角","Title Animation":"标题动画","Beat Sync":"卡点同步","R2V":"参考生视频","Music Video":"音乐视频","E-commerce hero video, paid social, brand launch":"电商主图视频·付费社交·品牌发布","Cafe brand content, recipe reels, packaging teaser":"咖啡品牌内容·食谱短片·包装预告","Character intro, documentary title card, casting board":"角色介绍·纪录片标题卡·选角板","Short film scene, series teaser, acting reference":"短片场景·剧集预告·表演参考","Animating product stills, photo revival, social posts from photos":"产品静图动效·照片复活·照片社交帖","Character swap, dance trends, character consistency in campaigns":"角色替换·舞蹈潮流·活动角色一致性","Sports content, brand campaign, energetic social cut":"运动内容·品牌活动·活力社交剪辑","Documentary open, travel brand, ambient screensaver":"纪录片开场·旅行品牌·氛围屏保","Title sequence backdrop, VJ loop, brand bumper":"标题序列背景·VJ 循环·品牌片头","Period drama teaser, game cinematic, Chinese-language short":"年代剧预告·游戏过场·中文短片","Apparel PDP hero video, seasonal lookbook, paid social fashion ad":"服装详情页主视频·季节 lookbook·时尚广告","Real-estate launch reel, architectural visualization, hospitality hero":"房产发布短片·建筑可视化·酒店主视频","scene-1-perfume":"场景1·香水","scene-2-reunion":"场景2·重逢","scene-3-kickflip":"场景3·滑板翻转","scene-4-i2v-cafe":"场景4·图生视频咖啡馆","scene-5-meeting":"场景5·会议","scene-6-horror-balloon":"场景6·恐怖气球","scene-7-mountain-sunrise":"场景7·山间日出","scene-8-liquid-metal":"场景8·液态金属","scene-9-wuxia-duel":"场景9·武侠决斗","scene-10-surfing-dog":"场景10·冲浪犬","cinematic-realistic":"电影感写实","cg-3d":"三维 CG","3D / CG":"三维 CG","Seeded variations":"种子变体","Long takes (up to 30 s)":"长镜头（最长30秒）","Video edit":"视频剪辑","Image to video (first frame)":"图生视频（首帧）","Fast drafts on Prime":"Prime 快速草稿","References: characters and products":"参考图：角色与产品","First + last frame transitions":"首尾帧转场","Audio-driven":"音频驱动","Silent loops and backgrounds":"无声循环与背景","ASMR":"ASMR 音效"};
const catZh = c => CAT_ZH[c] || c;
const tagZh = t => TAG_ZH[t] || catZh(t) || t;
const showTags = tags => (tags || []).filter(t => !/^(evidence:|stability:)/.test(t));
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const HUES = [335, 25, 265, 200, 160, 45, 300, 190];
const hue = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % HUES.length; return HUES[h]; };

async function load() {
  const r = await dFetch('data/index.json');
  const d = await r.json();
  const parts = await Promise.all(d.shards.map(s => dFetch('data/' + s).then(x => x.json())));
  ALL = parts.flatMap(p => p.items);
  try {
    const covers = await dFetch('data/covers.json').then(x => x.json());
    ALL.forEach(i => {
      if (!i.image && covers.real && covers.real[i.id]) i.image = covers.real[i.id];
      if (!i.image && covers.category && covers.category[i.id]) { i.image = covers.category[i.id]; i._catCover = true; }
    });
  } catch {}
  try {
    const videos = await dFetch('data/videos.json').then(x => x.json());
    ALL.forEach(i => { if (videos[i.id]) i.video = videos[i.id]; });
  } catch {}
  ALL.forEach(i => i._s = (i.title + ' ' + i.model + ' ' + i.category + ' ' + catZh(i.category) + ' ' + (i.tags || []).join(' ') + ' ' + (i.tags || []).map(tagZh).join(' ') + ' ' + i.content).toLowerCase());
  const m = d.meta;
  $('statsLine').textContent = `共 ${m.total} 条 · 可播放视频 ${m.withVideo || 0} 条 · 真实示例图 ${m.withRealImage || 0} 条 · 分类示例封面 ${m.withCategoryCover || 0} 条 · 一键复制直接用`;
  fillSelect('fModel', Object.keys(m.byModel));
  fillSelect('fCat', Object.keys(m.byCategory), catZh);
  fillSelect('fRatio', Object.keys(m.byRatio).filter(x => x !== '未标注'));
  const top = Object.entries(m.byCategory).slice(0, 10);
  $('catChips').innerHTML = top.map(([c, n]) =>
    `<button type="button" class="chip" data-cat="${esc(c)}">${esc(catZh(c))} ${n}</button>`).join('');
  document.querySelectorAll('.chip').forEach(ch => ch.onclick = () => {
    const on = ch.classList.contains('on');
    document.querySelectorAll('.chip').forEach(x => x.classList.remove('on'));
    $('fCat').value = on ? '' : ch.dataset.cat;
    if (!on) ch.classList.add('on');
    apply();
  });
  apply();
}
function fillSelect(id, vals, label = v => v) {
  $(id).innerHTML += vals.map(v => `<option value="${esc(v)}">${esc(label(v))}</option>`).join('');
}
function apply() {
  const q = $('q').value.trim().toLowerCase();
  const model = $('fModel').value, kind = $('fKind').value,
        cat = $('fCat').value, ratio = $('fRatio').value, sort = $('fSort').value;
  filtered = ALL.filter(i =>
    (!model || i.model === model) && (!kind || i.kind === kind) &&
    (!cat || i.category === cat) && (!ratio || i.ratio === ratio) &&
    (!q || i._s.includes(q)));
  if (sort === 'default') filtered.sort((a, b) => ((b.video ? 2 : 0) + ((b.image && !b._catCover) ? 1 : 0)) - ((a.video ? 2 : 0) + ((a.image && !a._catCover) ? 1 : 0)));
  if (sort === 'title') filtered.sort((a, b) => a.title.localeCompare(b.title, 'zh'));
  if (sort === 'long') filtered.sort((a, b) => b.content.length - a.content.length);
  shown = 0;
  $('grid').innerHTML = '';
  $('resultLine').textContent = `找到 ${filtered.length} 条`;
  $('empty').hidden = filtered.length > 0;
  more();
}
function card(i) {
  const h = hue(i.category);
  const meta = [i.ratio, i.duration].filter(Boolean).join(' · ');
  return `<article class="card" data-card="${i.id}">
    <div class="cover" ${i.video ? `data-play="${i.id}" title="点击播放预览"` : `data-open="${i.id}" title="点击查看详情"`} style="background:linear-gradient(135deg,hsl(${h},65%,42%),hsl(${(h + 60) % 360},70%,30%))">
      ${i.image ? `<img src="${esc(i.image.startsWith('/posters/') ? 'https://raw.githubusercontent.com/SkyNotSilent/awesome-MiniMax-H3-cases/main/public' + i.image : i.image)}" alt="${esc(i.title)}效果图" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}
      ${i.video ? '<span class="playbtn">▶</span>' : ''}
      <span class="kind">${i.kind === 'image' ? '🖼️' : '🎞️'}</span>
      ${i._catCover ? '<span class="meta">分类示例图</span>' : ''}
      ${meta ? `<span class="meta">${esc(meta)}</span>` : ''}
    </div>
    <div class="body">
      <h3 data-open="${i.id}" title="点击查看详情">${esc(i.title)}</h3>
      <p class="preview">${esc(i.content.slice(0, 160))}…</p>
      <div class="tags"><span class="tag">${esc(i.model)}</span><span class="tag">${esc(catZh(i.category))}</span>${showTags(i.tags).slice(0, 3).map(t => `<span class="tag">${esc(tagZh(t))}</span>`).join('')}</div>
      <div class="cardbtns">
        <button type="button" data-open="${i.id}">查看全文</button>
        <button type="button" class="copy" data-copy="${i.id}">复制提示词</button>
      </div>
    </div></article>`;
}
function more() {
  const slice = filtered.slice(shown, shown + PAGE);
  $('grid').insertAdjacentHTML('beforeend', slice.map(card).join(''));
  shown += slice.length;
  $('moreBtn').hidden = shown >= filtered.length;
  if (shown) $('resultLine').textContent = `找到 ${filtered.length} 条，已显示 ${shown} 条`;
}
const byId = id => ALL.find(i => i.id === id);
function openModal(id) {
  current = byId(id);
  $('mTitle').textContent = current.title;
  $('mBadges').innerHTML = [current.model, current.kind === 'image' ? '图片' : '视频', catZh(current.category), current.ratio, current.duration, ...showTags(current.tags).map(tagZh)]
    .filter(Boolean).map(t => `<span class="tag">${esc(t)}</span>`).join('');
  $('mContent').textContent = current.content;
  $('mSource').textContent = `来源：${current.source} · 许可：${current.license}` +
    (current.attribution ? ` · 署名：${current.attribution}` : '') +
    (current.upstreamCredit ? ` · 原作者：${current.upstreamCredit}` : '');
  const mv = $('mVideo'), tip = $('mVideoTip'), mi = $('mImg');
  tip.hidden = true;
  const imgSrc = current.image ? (current.image.startsWith('/posters/') ? 'https://raw.githubusercontent.com/SkyNotSilent/awesome-MiniMax-H3-cases/main/public' + current.image : current.image) : '';
  if (!current.video && imgSrc) { mi.src = imgSrc; mi.hidden = false; } else { mi.removeAttribute('src'); mi.hidden = true; }
  if (current.video) {
    mv.referrerPolicy = 'no-referrer';
    mv.src = current.video;
    if (current.image && !current.image.startsWith('/posters/')) mv.poster = current.image; else mv.removeAttribute('poster');
    mv.hidden = false;
    mv.load();
    clearTimeout(mv._t);
    mv._t = setTimeout(() => {
      if (mv.readyState < 2) { tip.textContent = '视频加载较慢或该来源暂时播不了，可点下方「查看原文」到原站观看。'; tip.hidden = false; }
    }, 12000);
    mv.onerror = () => { tip.textContent = '这条视频暂时播不了，可点下方「查看原文」到原站观看。'; tip.hidden = false; };
  } else { mv.pause(); mv.removeAttribute('src'); mv.load(); mv.hidden = true; }
  const a = $('srcLink');
  if (current.sourceUrl) { a.href = current.sourceUrl; a.hidden = false; } else a.hidden = true;
  $('modal').hidden = false;
  document.body.style.overflow = 'hidden';
}
function closeModal() { const mv = $('mVideo'); mv.pause(); $('modal').hidden = true; document.body.style.overflow = ''; }
function togglePreview(cover) {
  const i = byId(cover.dataset.play);
  let v = cover.querySelector('video');
  if (!v) {
    v = document.createElement('video');
    v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
    v.referrerPolicy = 'no-referrer';
    v.setAttribute('webkit-playsinline', '');
    if (i.image && !i.image.startsWith('/posters/')) v.poster = i.image;
    v.src = i.video;
    v.addEventListener('playing', () => { cover.classList.remove('loading'); cover.classList.add('playing'); });
    v.addEventListener('error', () => {
      cover.classList.remove('loading', 'playing'); cover.classList.add('verror');
      const b = cover.querySelector('.playbtn'); if (b) b.textContent = '播不了·看原文';
    }, true);
    cover.prepend(v);
  }
  if (v.paused) {
    document.querySelectorAll('.cover video').forEach(x => { if (x !== v) x.pause(); });
    cover.classList.add('loading');
    v.play().catch(() => { cover.classList.remove('loading'); });
    clearTimeout(v._t);
    v._t = setTimeout(() => {
      if (v.readyState < 2) {
        cover.classList.remove('loading');
        const b = cover.querySelector('.playbtn'); if (b && !cover.classList.contains('playing')) b.textContent = '加载慢·再点重试';
      }
    }, 12000);
  }
  else { v.pause(); cover.classList.remove('playing', 'loading'); }
}
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); }
  catch {
    const ta = document.createElement('textarea');
    ta.value = text; document.body.appendChild(ta); ta.select();
    document.execCommand('copy'); ta.remove();
  }
  const t = $('toast'); t.hidden = false;
  setTimeout(() => t.hidden = true, 1600);
}
let qTimer;
$('q').addEventListener('input', () => { clearTimeout(qTimer); qTimer = setTimeout(apply, 150); });
$('grid').addEventListener('click', e => {
  const c = e.target.closest('[data-copy]');
  if (c) { copyText(byId(c.dataset.copy).content); return; }
  const p = e.target.closest('[data-play]');
  if (p) { togglePreview(p); return; }
  const o = e.target.closest('[data-open]');
  if (o) { openModal(o.dataset.open); return; }
  const card = e.target.closest('[data-card]');
  if (card) openModal(card.dataset.card);
});
if (matchMedia('(hover:hover)').matches) {
  $('grid').addEventListener('mouseover', e => {
    const p = e.target.closest('[data-play]');
    if (p && !p.classList.contains('playing')) togglePreview(p);
  });
  $('grid').addEventListener('mouseout', e => {
    const p = e.target.closest('[data-play]');
    if (p && p.classList.contains('playing') && !p.contains(e.relatedTarget)) togglePreview(p);
  });
}
['fModel', 'fKind', 'fCat', 'fRatio', 'fSort'].forEach(id => $(id).addEventListener('change', apply));
$('moreBtn').onclick = more;
$('reset').onclick = () => {
  $('q').value = ''; ['fModel', 'fKind', 'fCat', 'fRatio', 'fSort'].forEach(id => $(id).value = id === 'fSort' ? 'default' : '');
  document.querySelectorAll('.chip').forEach(x => x.classList.remove('on'));
  apply();
};
$('modalClose').onclick = closeModal;
$('modal').addEventListener('click', e => { if (e.target === $('modal')) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
$('copyBtn').onclick = () => current && copyText(current.content);
load().catch(e => { $('statsLine').textContent = '数据加载失败：' + e.message; });
