<div align="center">

<img src="docs/icon.svg" width="88" height="88" alt="Plain Text to Bookmarks logo">

<h1>Plain Text to Bookmarks</h1>

**From links to bookmarks. And back.**

Convert links and bookmarks between TXT, HTML, CSV and JSON.  
Locally, without uploads or runtime dependencies.

[![Open app](https://img.shields.io/badge/OPEN%20APP-6254d9?style=for-the-badge&logo=googlechrome&logoColor=white)](https://lgg.github.io/plain-text-to-bookmarks/)

![Version v2.1.0](https://img.shields.io/badge/version-v2.1.0-6254d9)
[![License MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
![Platform browser and CLI](https://img.shields.io/badge/platform-browser%20%2B%20CLI-6254d9)
![Runtime dependencies 0](https://img.shields.io/badge/runtime%20dependencies-0-brightgreen)

[Features](#features) · [Web app](#web-app) · [CLI](#cli) · [Formats](#formats-and-data-preservation) · [Development](#development) · [Русский](README-ru.md)

</div>

---

## Features

- Import and export TXT, Netscape bookmarks HTML, CSV and JSON.
- Preserve custom titles and nested folders.
- Remove duplicates and optionally strip UTM tracking parameters.
- Sort bookmarks and group them by domain or VK post owner.
- Browse a collapsible folder tree and inspect detailed input diagnostics.
- English/Russian interface; light, dark and system themes.

## Web app

1. Open the [online tool](https://lgg.github.io/plain-text-to-bookmarks/).
2. Paste links or choose a file, then select the input and output formats.
3. Choose the conversion options and review the preview.
4. Download the result or copy it to the clipboard.

To add exported HTML bookmarks to your browser, import the file using its bookmark manager.

### Conversion options

| Option | Behavior |
| --- | --- |
| Remove duplicates within folders | Removes duplicate URLs within each resulting folder. |
| Remove UTM tracking parameters | Removes `utm_*` query parameters before deduplication. Off by default. |
| Sort alphabetically | Sorts bookmarks by folder, title and URL. |
| Extract URLs from text | Finds URL candidates embedded in plain text. |
| Require all records to be valid | Blocks export when invalid records are detected. Off by default. |
| Grouping | Keeps original folders or replaces them with domain/VK owner groups. |

UTM cleanup applies to HTTP(S) links and preserves other query parameters and fragments. Removing parameters can invalidate signed URLs.

### Preview and error diagnostics

- **Preview:** collapsible folder tree, with 100 bookmarks per page.
- **Input problems:** record numbers, specific reasons and relevant input excerpts, with 50 affected records per page.
- Multiple invalid URL candidates in a line can be expanded and paged separately.
- **Find line in input** selects the affected line in plain-text mode.
- Strict mode blocks download and copy without hiding valid bookmarks or diagnostics. Without strict mode, valid records can still be exported.
- Long preview values and diagnostic excerpts are shortened for display only.

A line containing both valid and invalid URL candidates is reported as affected when extraction is enabled. Validation checks URL syntax and supported formats, not whether sites are reachable.

## CLI

Requires Node.js 22+.

### Install

From a local checkout of this repository:

```sh
npm install -g .
```

### Examples

Convert text links to HTML bookmarks:

```sh
text2bookmark links.txt
```

Clean UTM parameters, remove duplicates and group by domain:

```sh
text2bookmark links.txt -o my-bookmarks.html --dedupe --strip-utm --group domain
```

Convert HTML bookmarks back to plain text:

```sh
text2bookmark bookmarks.html --from html --to text -o links.txt
```

### Command-line options

| Option | Description |
| --- | --- |
| `--from text\|html\|csv\|json` | Input format (default: text). |
| `--to html\|text\|csv\|json` | Output format (default: HTML). |
| `-o`, `--output` | Output file path. |
| `--dedupe` | Remove duplicates within resulting folders. |
| `--strip-utm` | Remove UTM tracking parameters. |
| `--sort` | Sort alphabetically. |
| `--group none\|domain\|vk` | Folder grouping (default: none). |
| `--extract` | Extract URLs from plain text. |
| `--strict` | Reject the conversion if any detected record is invalid. |
| `-h`, `--help` | Show help. |
| `-v`, `--version` | Show the current version. |

- Plain-text input accepts one URL per line, optionally followed by a tab and a title.
- Use `-` as input or output for stdin/stdout.
- Existing output files are never overwritten.

## Formats and data preservation

| Output format | Preserves |
| --- | --- |
| TXT | URLs only. |
| HTML | URLs, titles and folder structure. |
| JSON | URLs, normalized titles and folders. |
| CSV | URLs, titles and folders; potentially formula-like titles are prefixed with an apostrophe. |

Use JSON for exact normalized titles. Do not treat untrusted CSV as executable spreadsheet content.

Empty folders, dates, icons and other browser-specific metadata are not preserved. The web app preserves original line endings in uploaded files until the text is edited.

## Supported input and limits

- HTTP, HTTPS and FTP URLs are accepted. Unsafe schemes and embedded credentials are rejected.
- UTF-8 or UTF-16 with BOM.

| Limit | Maximum |
| --- | ---: |
| Input size | 10 MiB |
| Input records | 100,000 |
| CSV columns | 128 |
| CSV cells | 500,000 |
| Folder depth | 100 levels |
| Expanded HTML import data | 32 MiB |

## Development

```sh
npm test
npm run serve
```

Open http://127.0.0.1:8080/ (or set the PORT environment variable if it is occupied). The local server also supports the `/plain-text-to-bookmarks/` project path.

GitHub Pages is enabled. Both `master` → `/docs` (direct app) and `master` → `/` (automatic redirect to `/docs/`) are supported.

[VK bookmarks (legacy)](vkfaves2bookmarks.md) · [MIT](LICENSE)
