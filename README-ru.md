# Plain Text to Bookmarks

Конвертация ссылок в закладки браузера и обратно. Все данные обрабатываются локально.

**[Онлайн-инструмент](https://lgg.github.io/plain-text-to-bookmarks/)** (ожидает включения Pages) · [English](README.md)

Поддерживаются TXT, HTML-закладки, CSV, JSON, удаление дубликатов, группировка по домену и ID автора VK, сортировка, предпросмотр, светлая и тёмная темы.

## CLI

Node.js 22+:

```sh
npm install -g .
text2bookmark links.txt
text2bookmark links.txt --dedupe --group domain -o bookmarks.html
text2bookmark bookmarks.html --from html --to text -o links.txt
text2bookmark --help
```

Один URL на строку; название после табуляции. `--extract` извлекает ссылки из текста. Вход и выход `-` означают stdin/stdout. Существующие файлы не перезаписываются. TXT сохраняет только URL; CSV и JSON — названия и папки. Не выполняйте формулы из недоверенных CSV в таблицах.

Импортируйте HTML через менеджер закладок браузера.

## Разработка

```sh
npm test
npm run serve
```

[Режим VK (legacy)](vkfaves2bookmarks.md) · [MIT](LICENSE)
