'use strict';

(() => {
  const byId = id => document.getElementById(id);
  const settings = byId('ai-settings');
  const organizer = byId('organize-entry');
  const settingsForm = byId('ai-settings-form');
  const organizeForm = byId('organize-form');
  const draft = byId('entry-draft');
  const status = byId('organize-status');
  const settingsStatus = byId('ai-settings-status');
  const defaults = { openai: 'gpt-4.1-mini', deepseek: 'deepseek-flash' };
  const entriesKey = 'firsthand-feed.entries.v1';
  const local = location.origin === 'http://127.0.0.1:48735';
  let config = null;
  let draftSource = null;
  let revision = 0;

  const read = id => byId(id).value.trim();
  const write = (id, value) => { byId(id).value = value; };

  function savedEntries() {
    try {
      const entries = JSON.parse(localStorage.getItem(entriesKey));
      return Array.isArray(entries) ? entries : [];
    } catch {
      return [];
    }
  }

  async function ai(payload) {
    if (!local) throw new Error('请通过项目的本地服务打开页面，再使用 AI。');
    if (!config) throw new Error('请先在「AI 设置」填写自己的 API 密钥。');
    const response = await fetch('/api/ai', {
      method: 'POST', credentials: 'omit', signal: AbortSignal.timeout(55000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...config, ...payload }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || '模型请求失败，请稍后重试。');
    return result;
  }

  window.firsthandAI = {
    ready: () => local && Boolean(config),
    translate: async titles => (await ai({ task: 'translate', titles })).translations,
    savedEntries,
  };

  byId('ai-configure').addEventListener('click', () => {
    write('ai-key', '');
    settingsStatus.textContent = !local ? '请先运行 npm start，再访问 http://127.0.0.1:48735。' : config ? '当前页已有可用配置，留空密钥可保留。' : '';
    settings.showModal();
  });
  byId('ai-provider').addEventListener('change', () => {
    write('ai-model', '');
    byId('ai-model').placeholder = defaults[read('ai-provider')];
  });
  byId('close-settings').addEventListener('click', () => settings.close());
  settings.addEventListener('close', () => write('ai-key', ''));
  byId('clear-settings').addEventListener('click', () => {
    config = null;
    write('ai-key', '');
    settingsStatus.textContent = '已清除当前页面的密钥。';
  });
  settingsForm.addEventListener('submit', event => {
    event.preventDefault();
    if (!local) return;
    const provider = read('ai-provider');
    const key = read('ai-key') || (config?.provider === provider ? config.key : '');
    const model = read('ai-model') || defaults[provider];
    if (!key || !/^[\x21-\x7e]+$/.test(key) || !/^[\w.:/-]{1,120}$/.test(model)) {
      settingsStatus.textContent = '请填入该服务商的有效密钥和模型名。';
      return;
    }
    config = { provider, model, key };
    write('ai-key', '');
    settingsStatus.textContent = '已应用。点「刷新榜单」可翻译新标题，也可以直接整理一条自述。';
  });

  byId('ai-organize').addEventListener('click', () => organizer.showModal());
  byId('close-organize').addEventListener('click', () => organizer.close());

  function readSource() {
    let url;
    try { url = new URL(read('entry-url')); }
    catch { throw new Error('请填写可打开的 HTTP 或 HTTPS 原文链接。'); }
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) {
      throw new Error('请填写可打开的 HTTP 或 HTTPS 原文链接。');
    }
    const source = {
      url: url.href, author: read('entry-author'), platform: read('entry-platform'),
      topic: read('entry-topic'), region: read('entry-region'), date: read('entry-date') || null,
      metric: read('entry-metric'), score: read('entry-score') ? Number(read('entry-score')) : null,
      sourceText: read('entry-raw'), replyText: read('entry-replies'),
    };
    if (!source.author || !source.platform || !source.sourceText) throw new Error('请填好平台、发言人和原文。');
    return source;
  }

  organizeForm.addEventListener('input', () => {
    revision += 1;
    if (!draft.hidden) status.textContent = '素材有改动，请重新生成草稿。';
    draft.hidden = true;
    draftSource = null;
  });
  organizeForm.addEventListener('submit', async event => {
    event.preventDefault();
    const started = revision;
    const button = byId('generate-entry');
    button.disabled = true;
    draft.hidden = true;
    draftSource = null;
    status.textContent = '正在生成中文草稿…';
    try {
      const source = readSource();
      const result = await ai({ task: 'organize', sourceText: source.sourceText, replyText: source.replyText });
      if (started !== revision) {
        status.textContent = '素材有改动，请重新生成草稿。';
        return;
      }
      draftSource = source;
      write('draft-title', result.title);
      write('draft-context', result.context);
      write('draft-body', result.body.join('\n\n'));
      write('draft-replies', result.replies.map(reply => `${reply.author}｜${reply.text.replace(/\s+/g, ' ')}`).join('\n'));
      draft.hidden = false;
      status.textContent = '草稿已生成。可以先编辑，再保存到本机。';
      byId('draft-title').focus();
    } catch (error) {
      status.textContent = error instanceof TypeError ? '本地服务暂不可用，请确认它还在运行。' : error.message;
    } finally {
      button.disabled = false;
    }
  });

  draft.addEventListener('submit', event => {
    event.preventDefault();
    if (!draftSource || draft.hidden) return;
    const { sourceText, replyText, ...source } = draftSource;
    const replies = read('draft-replies').split('\n').filter(line => line.trim()).map(line => {
      const separator = line.indexOf('｜');
      return {
        author: separator < 0 ? '未署名' : line.slice(0, separator).trim() || '未署名',
        text: line.slice(separator + 1).trim(), role: '用户提供的回复',
      };
    }).filter(reply => reply.text);
    const title = read('draft-title');
    const body = read('draft-body').split(/\n\s*\n/).filter(Boolean);
    if (!title || !body.length) {
      status.textContent = '请填写标题和正文再保存。';
      return;
    }
    const entry = {
      record: { ...source, id: crypto.randomUUID(), title, lang: /\p{Script=Han}/u.test(sourceText) ? 'zh-CN' : 'en', relativeDate: '未提供' },
      discussion: { context: read('draft-context') || '未提供', body, replies, original: sourceText, sourceReplies: replyText,
        note: replies.length ? '按粘贴材料整理的回复。' : '本次没有保存相关回复。', translated: true },
    };
    try {
      localStorage.setItem(entriesKey, JSON.stringify([entry, ...savedEntries()]));
    } catch {
      status.textContent = '浏览器没有保存成功。草稿仍在页面里，可以复制内容，或释放存储空间后重试。';
      return;
    }
    window.dispatchEvent(new CustomEvent('firsthand:entry', { detail: entry }));
    organizeForm.reset();
    draft.reset();
    draft.hidden = true;
    draftSource = null;
    status.textContent = '';
    organizer.close();
    location.hash = 'voices';
  });
})();
