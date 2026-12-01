# Plain Text to Bookmarks

Convert text links to browser bookmarks and back — locally, without uploads or dependencies.

**[Online tool](https://lgg.github.io/plain-text-to-bookmarks/)** (Pages activation pending) · [Русский](README-ru.md)

- TXT, Netscape bookmarks HTML, CSV and JSON import/export
- Duplicate removal, sorting, domain grouping and VK post grouping
- Custom titles, preview, light/dark/system theme

## CLI

Node.js 22+:

```sh
npm install -g .
text2bookmark links.txt
text2bookmark links.txt -o my-bookmarks.html --dedupe --group domain
text2bookmark bookmarks.html --from html --to text -o links.txt
text2bookmark --help
```

One URL per line; optionally add a title separated by a tab. Use `--extract` for URLs embedded in prose. Input/output can be `-` for stdin/stdout. Existing files are never overwritten.

Import the generated HTML file using your browser's bookmark manager. HTTP, HTTPS and FTP URLs are accepted; unsafe schemes and credentials are rejected. Text export loses titles and folders; JSON and CSV preserve them. Treat CSV from untrusted sources as text, not executable spreadsheet formulas.

## Development

```sh
npm test
npm run serve
```

Open http://127.0.0.1:8080/. Deploy the `docs/` directory on GitHub Pages (Settings → Pages → Deploy from a branch → master → /docs).

[VK bookmarks (legacy)](vkfaves2bookmarks.md) · [MIT](LICENSE)
