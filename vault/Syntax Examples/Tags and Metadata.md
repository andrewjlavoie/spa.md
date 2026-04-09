---
title: Tags and Metadata
author: Demo Vault
date: 2026-03-20
status: published
category: reference
tags: [syntax, tags, frontmatter, metadata]
aliases: [metadata guide, tagging]
---

# Tags and Metadata

This note demonstrates YAML frontmatter properties and tag usage.

## Frontmatter

The YAML block at the top of each note (between `---` delimiters) stores structured metadata. Open the **Metadata** section above to see this note's properties.

Common frontmatter fields:

| Field | Description |
|-------|-------------|
| `title` | Note title |
| `tags` | List of tags |
| `date` | Creation/publication date |
| `author` | Note author |
| `status` | Draft, published, archived |
| `aliases` | Alternative names |

## Inline Tags

You can also add tags inline with the `#` prefix:

- #syntax — tags can appear anywhere in text
- #organization/notes — nested tags use slashes
- #reference/quick — multi-level nesting works

## Tag Hierarchy

Tags support hierarchical organization:

- #programming/languages/typescript
- #programming/languages/python
- #programming/concepts/algorithms

Visit the [[Welcome|Tag Index]] (use the tag icon in the header) to browse all tags.

---

See also: [[Basic Markdown]] for formatting, [[Links and Navigation]] for linking.
