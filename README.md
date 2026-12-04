# Firsthand Feed

Firsthand Feed is a local reading page for following AI, Silicon Valley, and startups. Public rankings sit above firsthand accounts with their context, original source, and selected responses. The interface and reading text are in Simplified Chinese.

## Run locally

Requires Node.js 22 or later. There are no packages to install.

```sh
npm start
```

Open [the local reading page](http://127.0.0.1:48735/). Keep the terminal running while you use it. For an offline preview, open `public/index.html` directly. Use the local server for AI and server-side ranking refreshes.

## Public sources

Hacker News, V2EX, GitHub Trending, and Hugging Face have public refresh paths. Product Hunt, Reddit r/startups, Bilibili, and Douyin start with dated snapshots and link back to their public boards. When a provider is unreachable, the page shows the most recent locally cached Chinese view or the included snapshot. Ranks and counts belong to their respective sources. No login or API key is needed to read the bundled content or fetch public rankings.

## Bring your own API key

1. In **AI 设置**, select OpenAI or DeepSeek, enter your own API key, and accept the suggested model or enter a model that supports JSON output through Chat Completions.
2. Click **刷新榜单** to translate new English headlines where the public source refresh is available. Cached or previously translated headlines are reused.
3. In **整理一条**, enter the source and author and paste one person's original text. You can optionally add replies, date, and counts. Generate a Chinese draft, edit it, then save it to the local feed.

The key is held in memory for the current browser page. The local relay sends it only to the selected provider for each requested action. Untranslated public headlines or the material pasted for an AI draft are sent to that provider. Author, date, source URL, and counts are copied from the form. Saved entries are stored in the local browser. Provider charges and limits apply to your own key.

The server listens only on `127.0.0.1`. This distribution is intended as a local application.

## 中文使用方式

解压后进入项目根目录，运行 `npm start`，打开 [本地阅读页](http://127.0.0.1:48735/)。需要翻译或整理时，点「AI 设置」填入自己的 OpenAI 或 DeepSeek 密钥。

- **刷新榜单**才会用当前配置翻译新出现的公开英文标题。打开页面时仍可读取公开来源并使用已有译文。
- **整理一条**需要你贴入原文。AI 生成草稿，确认保存后才加入个人自述区。
- 页面包含首版的公开来源样本。整理后的中文内容、原话短摘和原始链接保留在样本中。

## License and source material

The software is available under the [MIT License](LICENSE). Third-party titles, short quotations, and source material retain their respective attribution and rights. See the source links on each card. Demo material is provided as linked samples with Chinese write-ups and short excerpts.

Provider references live in the [OpenAI API documentation](https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create) and the [DeepSeek API documentation](https://api-docs.deepseek.com/).
