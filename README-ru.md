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

Один URL на строку; название после табуляции. `--extract` извлекает ссылки из текста. Вход и выход `-` означают stdin/stdout. Существующие файлы не перезаписываются. TXT сохраняет только URL; JSON сохраняет нормализованные названия и папки; CSV добавляет апостроф к названиям, похожим на формулы; для точных названий используйте JSON, не выполняйте формулы из недоверенных CSV. Дубликаты удаляются внутри итоговой папки. Лимит ввода — 10 МиБ, вложенности папок — 100 уровней; лимит развёрнутых данных HTML — 32 МиБ. Пустые папки, даты, иконки и прочие метаданные браузера не сохраняются.

Импортируйте HTML через менеджер закладок браузера.

## Разработка

```sh
npm test
npm run serve
```

Локальный сервер: http://127.0.0.1:8080/ (если порт занят, задайте переменную PORT). Для публикации: Settings → Pages → Deploy from a branch → master → /docs.

[Режим VK (legacy)](vkfaves2bookmarks.md) · [MIT](LICENSE)
