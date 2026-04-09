# Basic Markdown

This note demonstrates standard markdown rendering.

## Text Formatting

Here is **bold text**, *italic text*, and ~~strikethrough text~~.

You can combine **bold and *italic* together**.

## Lists

### Unordered List

- First item
- Second item
  - Nested item
  - Another nested item
- Third item

### Ordered List

1. Step one
2. Step two
3. Step three
   1. Sub-step
   2. Another sub-step

### Task List

- [x] Set up the project
- [x] Write markdown parser
- [ ] Add graph view
- [ ] Deploy to GitHub Pages

## Blockquotes

> This is a blockquote. It can span multiple lines and contain **formatting**.
>
> It can also have multiple paragraphs.

## Code

Inline code: `const x = 42;`

Code block:

```javascript
function greet(name) {
  console.log(`Hello, ${name}!`);
}

greet('World');
```

```python
def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)

print([fibonacci(i) for i in range(10)])
```

## Tables

| Feature | Status | Priority |
|---------|--------|----------|
| Markdown rendering | Done | High |
| Wikilinks | Done | High |
| Graph view | In Progress | Medium |
| Mobile layout | Planned | Low |

## Horizontal Rule

---

## Images

Images from the vault's assets folder can be embedded here.

## Links

External link: [Obsidian](https://obsidian.md)

---

*This note demonstrates basic markdown features supported by the viewer.*
