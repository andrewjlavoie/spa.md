---
title: Block References
tags: [syntax, block-references, linking]
---

# Block References

Block references allow you to link to and embed specific paragraphs within notes.

## How Block IDs Work

Any paragraph can be given a unique identifier by appending `^block-id` at the end. ^intro-block

This paragraph has the ID `example-block` and can be referenced from other notes. ^example-block

## Key Points

- Block IDs must be unique within a note
- They can contain letters, numbers, and hyphens
- They're added at the end of any block-level element ^key-points

## Example Usage

To reference a block in another note, use: `[[Note Name^block-id]]`

To embed a block: `![[Note Name^block-id]]`

## Common Patterns

Block references are useful for:

1. Creating a single source of truth for definitions ^definitions-use
2. Building indexes and MOCs (Maps of Content)
3. Referencing specific paragraphs in long documents ^long-doc-use

---

See also: [[Links and Navigation]] for general linking, [[Rich Content]] for more features.
