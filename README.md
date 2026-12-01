# Plain Text to Bookmarks

Convert text links to browser bookmarks and back — locally, without uploads or dependencies.

**[Online tool](https://lgg.github.io/plain-text-to-bookmarks/)** · [Русский](README-ru.md)

- TXT, Netscape bookmarks HTML, CSV and JSON import/export
- Duplicate removal, optional UTM tracking cleanup, sorting, domain grouping and VK post grouping
- Collapsible folder-tree preview and separate detailed input diagnostics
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

One URL per line; optionally add a title separated by a tab. Use `--extract` for URLs embedded in prose. Input/output can be `-` for stdin/stdout. Existing files are never overwritten. Use `--strict` to reject the whole conversion if any detected input record is invalid. The web app offers the equivalent **Require all records to be valid** option and displays affected record numbers and reasons in a separate diagnostic panel. With extraction enabled, a line with both a valid URL and an invalid URL candidate is reported as affected. Grouping by domain or VK replaces original folders. Enable **Remove UTM tracking parameters** or `--strip-utm` to remove HTTP(S) query keys starting with `utm_` before deduplication (off by default); other query parameters and fragments are preserved. Removing query parameters can invalidate signed URLs. The web preview shows 100 bookmarks per page in a collapsible tree; Input problems shows record numbers, reasons and relevant input excerpts, 50 affected records per page.

Import the generated HTML file using your browser's bookmark manager. HTTP, HTTPS and FTP URLs are accepted; unsafe schemes and credentials are rejected. Text export loses titles and folders; JSON preserves normalized titles and folders; CSV also preserves folders but prefixes potentially formula-like titles with an apostrophe. Use JSON for exact titles; do not treat untrusted CSV as executable spreadsheet content. Duplicate removal is scoped to the resulting folder. Input supports UTF-8 or UTF-16 with BOM, up to 10 MiB and 100,000 records (CSV: up to 128 columns and 500,000 cells); folders deeper than 100 levels are rejected, and HTML imports have a 32 MiB expanded-data safety limit. Empty folders, dates, icons and other browser-specific metadata are not preserved. The web app preserves original line endings in uploaded files until the text is edited.

## Development

```sh
npm test
npm run serve
```

Open http://127.0.0.1:8080/ (or set the PORT environment variable if it is occupied). The local server also supports the `/plain-text-to-bookmarks/` project path. GitHub Pages is enabled. Both `master` → `/docs` (direct app) and `master` → `/ (root)` (automatic redirect to `/docs/`) are supported.

[VK bookmarks (legacy)](vkfaves2bookmarks.md) · [MIT](LICENSE)
