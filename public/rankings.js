'use strict';

(() => {
  const savedAt = '2026-12-04';
  const hnThread = id => `https://news.ycombinator.com/item?id=${id}`;
  const bilibiliSearch = topic => `https://search.bilibili.com/all?keyword=${encodeURIComponent(topic)}`;
  const douyinSearch = topic => `https://www.douyin.com/search/${encodeURIComponent(topic)}`;
  const boardSources = [
    {
      id: 'hn', region: 'intl', mode: 'browser', title: 'Hacker News', label: '科技与创业热门讨论', url: 'https://news.ycombinator.com/',
      snapshot: [
        [1, '生成式 AI 带来的思考债务', hnThread(50757517), '71 积分 · 25 条评论', 'Intellectual Debt After Generative AI'],
        [3, '我离开科技大厂，开始用 AI 做产品', hnThread(50754860), '544 积分 · 270 条评论', 'I quit big tech to build with AI'],
        [6, '开放权重模型还落后多少？', hnThread(50748168), '659 积分 · 520 条评论', 'How far behind are open-weight models?'],
        [7, '用一张 RTX 4090 跑未改动的 748B DeepSeek 模型', hnThread(50751970), '324 积分 · 67 条评论', 'Unmodified 748B DeepSeek-v4.1-Flash on one RTX 4090'],
        [9, '通义千问 Qwen4-35B-A3B 模型', hnThread(50755448), '654 积分 · 141 条评论', 'Qwen4-35B-A3B'],
        [12, 'MiniMax-M4：开放权重的原生多模态混合专家模型', hnThread(50747624), '487 积分 · 164 条评论', 'MiniMax-M4, an open-weight, natively multimodal Mixture-of-Experts model'],
        [18, '有人把 1994 年的吉普切诺基接上了 ChatGPT', hnThread(50736151), '217 积分 · 118 条评论', 'Man hooks up his 1994 Jeep Cherokee to ChatGPT'],
        [20, 'OpenAI 融资遇到阻力', hnThread(50756365), '176 积分 · 153 条评论', 'OpenAI Is Struggling to Raise Capital: “Air has come out of the bubble”'],
      ],
    },
    {
      id: 'v2ex', region: 'cn', mode: 'local', title: 'V2EX', label: '中文开发者社区 · 热门话题', url: 'https://www.v2ex.com/?tab=hot',
      snapshot: [
        [2, '被阿里云封了，不光是封实例，账号也永封', 'https://www.v2ex.com/t/1262024', '97 条回复'],
        [5, '登录反重力要验证身份信息', 'https://www.v2ex.com/t/1262069', 'Google'],
        [7, 'workbuddy 这种中转产品的优势在哪？', 'https://www.v2ex.com/t/1262166', '47 条回复'],
        [8, '下个月不会续订 Codex 了', 'https://www.v2ex.com/t/1262003', '46 条回复'],
      ],
    },
    {
      id: 'producthunt', region: 'intl', title: 'Product Hunt', label: '新产品发布日榜 · 选读', url: 'https://www.producthunt.com/leaderboard',
      snapshotDate: '2026-12-03（榜单日期）',
      snapshot: [
        [1, 'hiCreator：把商品链接变成可签约的达人营销活动', 'https://www.producthunt.com/products/hicreator', '490 票', 'hiCreator — Turn a product link into a signed influencer campaign'],
        [2, 'Rook：测试 AI 智能体的工作流程和工具调用', 'https://www.producthunt.com/products/lambdatest', '412 票', 'Rook for Agent Assurance — Test your AI agents across workflows, tools and actions'],
        [3, 'CreateOS：为 AI 智能体提供开源沙箱', 'https://www.producthunt.com/products/createos', '287 票', 'CreateOS Sandbox OSS — Open-source sandboxes for AI agents. Fast and secure.'],
        [4, 'Wiro AI：给智能体一台电脑，执行你交代的任务', 'https://www.producthunt.com/products/wiro-ai', '273 票', 'Wiro AI — AI agents with their own computer do the work you outsource'],
        [7, 'pagent：让 AI 帮产品团队跑 A/B 测试', 'https://www.producthunt.com/products/pagent', '150 票', 'pagent — A/B tests without the work. Your AI Experiment Engineer'],
        [8, 'Faraday：能在网页、Mac 和 iPhone 上用的邮件收件箱', 'https://www.producthunt.com/products/faraday-4', '107 票', 'Faraday for iPhone'],
        [9, '微软发布首个语音到语音模型 MAI Realtime 1', 'https://www.producthunt.com/products/mai-image-2-3', '104 票', 'MAI Realtime 1'],
      ],
    },
    {
      id: 'github', region: 'intl', mode: 'local', title: 'GitHub Trending', label: '开源项目热榜 · 选读', url: 'https://github.com/trending?since=daily',
      snapshot: [
        [2, 'Superpowers：给编程智能体一套开发工作流', 'https://github.com/obra/superpowers', '当日新增 904 星', 'obra / superpowers'],
        [3, 'CLI-Anything：让 AI 智能体通过命令行操作软件', 'https://github.com/HKUDS/CLI-Anything', '当日新增 585 星', 'HKUDS / CLI-Anything'],
        [4, 'MiniMind：从零训练小型语言模型', 'https://github.com/jingyaogong/minimind', '当日新增 513 星', 'jingyaogong / minimind'],
        [5, 'Cursor 插件规范和官方插件', 'https://github.com/cursor/plugins', '当日新增 290 星', 'cursor / plugins'],
        [6, 'Firecrawl：为 AI 工具获取和整理网页内容', 'https://github.com/firecrawl/firecrawl', '当日新增 966 星', 'firecrawl / firecrawl'],
        [8, 'OpenVINO：优化和部署 AI 推理的开源工具', 'https://github.com/openvinotoolkit/openvino', '当日新增 126 星', 'openvinotoolkit / openvino'],
      ],
    },
    {
      id: 'papers', region: 'intl', mode: 'local', title: 'Hugging Face', label: 'AI 趋势论文 · 选读', url: 'https://huggingface.co/papers/trending',
      snapshot: [
        [1, 'Freehand：给 AI 智能体更少预设，能否做得更好？', 'https://huggingface.co/papers/2612.02442', '170 赞 · 微软研究院', 'Freehand: The Bitter Lesson Comes to Agent Harnesses'],
        [2, 'Harness²：让智能体递归改进自己的执行框架', 'https://huggingface.co/papers/2610.14224', '80 赞 · Google', 'Harness^2: Recursive Agent Harnessing for an Open World'],
        [3, 'TradingAgents：用大模型模拟金融交易团队', 'https://huggingface.co/papers/2412.20138', '173 赞', 'TradingAgents: Multi-Agents LLM Financial Trading Framework'],
        [4, 'Neso：用强化学习让大模型操控机器人', 'https://huggingface.co/papers/2612.02557', '45 赞', 'Neso: Unlocking Robot-Use Capability in LLMs Efficiently via Reinforcement Learning'],
      ],
    },
    {
      id: 'reddit', region: 'intl', title: 'Reddit', label: 'r/startups 创业者讨论 · 跳过置顶', url: 'https://www.reddit.com/r/startups/hot/',
      snapshotDate: '公开索引约一周前',
      snapshot: [
        [1, '在纽约做科技创业，怎么找合适的会计师和律师？', 'https://www.reddit.com/r/startups/comments/1y63rd4/whos_the_best_nyc_accountant_and_lawyer_for_a/', 'r/startups', 'Who’s the best NYC accountant and lawyer for a tech startup? I will not promote'],
        [2, '想加入早期创业公司，怎么联系创始人最合适？', 'https://www.reddit.com/r/startups/comments/1y5rm97/founders_whats_the_best_way_to_reach_out_to_you/', 'r/startups', 'Founders, whats the best way to reach out to you for someone looking to work with you? (I will not promote)'],
        [3, '人脉不多，怎么找到第一批测试用户？', 'https://www.reddit.com/r/startups/comments/1y5s3qt/how_do_you_find_your_first_testers_if_your/', 'r/startups', 'How do you find your first testers if your network isn’t expansive? [I will not promote]'],
        [4, '非欧盟创始人去西班牙还是法国？公司形式、开户和居留对比', 'https://www.reddit.com/r/startups/comments/1y63b97/spain_vs_france_as_a_noneu_founder_sl_vs_sas/', 'r/startups', 'Spain vs France as a non-EU founder: SL vs SAS, setup, banking and the residence-permit side (rough comparison) (I will not promote)'],
        [6, '只有一个可点击的手机 App 原型，怎么先验证需求？', 'https://www.reddit.com/r/startups/comments/1y5k4p7/how_would_you_validate_a_mobile_app_prototype/', 'r/startups', 'How would you validate a mobile app prototype before starting development?'],
        [7, '两位合伙人拿不准该用哪个大模型，干脆让团队盲测', 'https://www.reddit.com/r/startups/comments/1y69r5j/my_cofounder_and_i_agreed_about_which_llm_to_use/', 'r/startups', 'My cofounder and i agreed about which LLM to use for three weeks, so we settled it with a blind test.'],
        [9, '有了 Claude 和 ChatGPT，你还愿意为哪些 SaaS 付钱？', 'https://www.reddit.com/r/startups/comments/1y5e4h5/whats_the_new_saas_market_looking_like_i_will_not/', 'r/startups', 'What’s the new SaaS market looking like?'],
        [11, '第一个付费方案怎么定价？免费用户为什么愿意付钱？', 'https://www.reddit.com/r/startups/comments/1y592h2/how_did_you_price_your_first_paid_plan_and_what/', 'r/startups', 'how did you price your first paid plan, and what got free users to actually pay?'],
      ],
    },
    {
      id: 'bilibili', region: 'cn', title: '哔哩哔哩', label: '科技数码榜 · 选读', url: 'https://www.bilibili.com/v/popular/rank/tech',
      snapshotDate: '公开索引约两周前',
      snapshot: [
        [3, '没有了黄仁勋的英伟达，还会是那个英伟达吗？', bilibiliSearch('没有了黄仁勋的英伟达，还会是那个英伟达吗 差评君'), '72.6 万播放 · 站内搜索'],
        [6, '一个视频看懂星舰首次实现二级回收', bilibiliSearch('一个视频看懂星舰首次实现二级回收 新世纪的旅行者'), '39.6 万播放 · 站内搜索'],
        [9, '把 Windows 10 装进哔哩哔哩', bilibiliSearch('我把Windows10装进了哔哩哔哩里 LING不道'), '32.3 万播放 · 站内搜索'],
        [13, '为什么中国模型都在开源？', 'https://www.bilibili.com/video/BV1dZWv6XEAp/', '51.4 万播放'],
      ],
    },
    {
      id: 'douyin', region: 'cn', title: '抖音', label: '大众热点 · 科技与产业选读', url: 'https://www.douyin.com/share/billboard',
      snapshotDate: '2026-12-04 15:14',
      snapshot: [
        [2, '一汽大众宝来停产停售', douyinSearch('一汽大众宝来停产停售'), '1164.1 万+ 热度'],
        [6, '星布谷地正式上线', douyinSearch('星布谷地正式上线'), '1025.5 万+ 热度'],
        [8, 'AI 女主米珂穿搭走进现实', douyinSearch('AI女主米珂穿搭走进现实'), '914.8 万+ 热度'],
        [9, '影石 Ace Pro 3 开箱', douyinSearch('影石Ace Pro3开箱'), '913 万+ 热度'],
      ],
    },
  ];

  const boards = document.querySelector('#hot-boards');
  const refresh = document.querySelector('#refresh-hot');
  const region = document.querySelector('#hot-region');
  const localService = location.origin === 'http://127.0.0.1:48735';
  const displayDate = new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  });
  const cacheKey = id => `firsthand-feed.hotlists.v1.${id}`;
  const hasChinese = text => /\p{Script=Han}/u.test(text);
  const chineseTitles = new Map(boardSources.flatMap(source => source.snapshot
    .filter(row => row[4]).map(row => [row[2], row])));

  function element(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content !== undefined) node.textContent = content;
    return node;
  }

  function sourceLink(url, text, className) {
    const link = element('a', className, text);
    if (typeof url === 'string' && url.startsWith('https://')) link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
  }

  function draw(board, data, status) {
    board.label.textContent = data.label || board.source.label;
    board.status.textContent = status;
    const sourceUrl = data.sourceUrl || board.source.url;
    if (sourceUrl.startsWith('https://')) board.link.href = sourceUrl;
    board.list.replaceChildren(...data.rows.map(([rank, title, url, meta, original]) => {
      const item = element('li', 'hot-item');
      const text = element('div');
      text.append(sourceLink(url, title, 'hot-title'));
      if (meta) text.append(element('span', 'hot-meta', meta));
      if (original) {
        const details = element('details', 'hot-original');
        const originalTitle = element('p', '', original);
        originalTitle.lang = 'en';
        details.append(element('summary', '', '英文原题'), originalTitle);
        text.append(details);
      }
      item.append(element('span', 'hot-rank', `#${rank}`), text);
      return item;
    }));
  }

  const panels = boardSources.map(source => {
    const panel = element('article', 'hot-board');
    panel.dataset.source = source.id;
    panel.dataset.region = source.region;
    const top = element('div', 'hot-board-top');
    const heading = element('div');
    const label = element('span', 'hot-meta');
    heading.append(element('h3', '', source.title), label);
    const link = sourceLink(source.url, '原榜单');
    top.append(heading, link);
    const status = element('p', 'hot-status');
    status.setAttribute('role', 'status');
    const list = element('ol', 'hot-list');
    panel.append(top, status, list);
    boards.append(panel);
    const initial = { rows: source.snapshot, snapshotDate: source.snapshotDate || savedAt };
    const board = { source, label, status, list, panel, link, data: initial };
    try {
      const cached = JSON.parse(localStorage.getItem(cacheKey(source.id)));
      if (cached?.rows?.length && Number.isFinite(Date.parse(cached.at))) {
        board.data = cached;
        for (const row of cached.rows) if (row[4] && !chineseTitles.has(row[2])) chineseTitles.set(row[2], row);
      }
    } catch { /* The local page can also run with storage disabled. */ }
    draw(board, board.data, storedLabel(board.data));
    return board;
  });

  function storedLabel(data) {
    return data.at ? `保留上次结果 · ${displayDate.format(new Date(data.at))}` : `榜单快照 · ${data.snapshotDate}`;
  }

  async function fetchJson(url, timeout = 7000) {
    const response = await fetch(url, { credentials: 'omit', signal: AbortSignal.timeout(timeout) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  }

  async function readHackerNews() {
    const api = 'https://hacker-news.firebaseio.com/v0';
    const ids = await fetchJson(`${api}/topstories.json`);
    const items = await Promise.allSettled(ids.slice(0, 8).map(id => fetchJson(`${api}/item/${id}.json`)));
    const rows = items.flatMap((entry, index) => {
      const story = entry.value;
      if (!story?.title || !Number.isInteger(story.id) || story.dead || story.deleted) return [];
      return [[index + 1, story.title, hnThread(story.id), `${story.score ?? 0} 积分 · ${story.descendants ?? 0} 条评论`]];
    });
    return { rows, label: '首页热门 · 前 8' };
  }

  function decodeDisplayText(value) {
    const entities = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>' };
    return value.replace(/&(#x[0-9a-f]+|#\d+|amp|quot|apos|lt|gt);/gi, (entity, key) => {
      if (key[0] !== '#') return entities[key.toLowerCase()] ?? entity;
      const point = key[1].toLowerCase() === 'x' ? Number.parseInt(key.slice(2), 16) : Number(key.slice(1));
      return point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : entity;
    }).trim();
  }

  async function chineseRows(rows) {
    const pending = [];
    const localized = rows.map(([rank, title, url, meta], index) => {
      const known = chineseTitles.get(url);
      if (known) return [rank, known[1], url, meta, known[4]];
      const original = decodeDisplayText(title);
      if (hasChinese(original)) return [rank, original, url, meta];
      pending.push({ rank, original, url, meta, index });
      return null;
    });
    let problem = '';
    if (pending.length) {
      if (window.firsthandAI?.ready()) {
        try {
          const translations = await window.firsthandAI.translate(pending.map(item => item.original.slice(0, 500)));
          for (const [i, item] of pending.entries()) {
            if (!translations[i] || !hasChinese(translations[i])) continue;
            const result = [item.rank, translations[i], item.url, item.meta, item.original];
            chineseTitles.set(item.url, result);
            localized[item.index] = result;
          }
        } catch (error) {
          problem = error.message;
        }
      } else {
        problem = '未配置翻译密钥';
      }
    }
    return { rows: localized.filter(Boolean), problem };
  }

  async function update(board) {
    const { id, mode } = board.source;
    if (!mode || (mode === 'local' && !localService)) return;
    board.status.textContent = '正在读取公开榜单…';
    try {
      const data = id === 'hn' ? await readHackerNews() : await fetchJson(`/api/rankings/${id}`, 12000);
      if (!data.rows?.length) throw new Error('Empty ranking');
      const { rows, problem } = await chineseRows(data.rows);
      if (!rows.length) {
        draw(board, board.data, `${problem || '新标题暂未译成中文'} · ${storedLabel(board.data)}`);
        return;
      }
      board.data = { ...data, rows, at: new Date().toISOString() };
      try { localStorage.setItem(cacheKey(id), JSON.stringify(board.data)); } catch { /* Storage is optional. */ }
      const untranslated = data.rows.length - rows.length;
      const note = untranslated ? ` · ${untranslated} 条待译${problem ? `（${problem}）` : ''}` : '';
      draw(board, board.data, `已更新 · ${displayDate.format(new Date(board.data.at))}${note}`);
    } catch {
      draw(board, board.data, `暂时未能刷新 · ${storedLabel(board.data)}`);
    }
  }

  async function refreshBoards() {
    if (refresh.disabled) return;
    refresh.disabled = true;
    refresh.textContent = '正在刷新…';
    await Promise.allSettled(panels.map(update));
    refresh.disabled = false;
    refresh.textContent = '刷新榜单';
  }

  document.querySelector('#hot-note').textContent = localService
    ? '各榜保留自己的顺序和更新时间。要翻译新英文标题，可在「AI 设置」填写密钥后刷新。'
    : '直接打开 HTML 可以读样本及尝试更新 Hacker News。运行 npm start 并访问 127.0.0.1:48735 后可使用其他可刷新的榜单和 AI。';
  region.addEventListener('change', () => {
    for (const board of panels) board.panel.hidden = region.value !== 'all' && region.value !== board.source.region;
  });
  refresh.addEventListener('click', refreshBoards);
  refreshBoards();
})();
