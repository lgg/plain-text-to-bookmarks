# VK bookmarks (legacy)

The original 2017 VK extraction instructions depended on jQuery and an old VK page layout. They are no longer recommended; the current VK interface has not been verified.

If you already have VK post URLs, paste them into the online tool and choose **VK posts by owner ID**, or run:

```sh
text2bookmark links.txt --group vk -o vk-bookmarks.html
```

Supported forms include `https://vk.com/wall-123_456`, `https://m.vk.com/wall123_456`, and `https://vk.com/feed?w=wall-123_456`. Other valid links go into Other.

To collect URLs, use VK's own copy-link/share action on saved posts. No automatic scraping or external scripts are required. The old extraction workflow remains in Git history.

See [issue #1](https://github.com/lgg/plain-text-to-bookmarks/issues/1) for the original migration-site idea.
