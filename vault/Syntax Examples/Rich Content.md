---
title: Rich Content
tags: [syntax, callouts, math, code]
---

# Rich Content

This note demonstrates advanced content features including callouts, math, highlights, and syntax-highlighted code.

## Highlights

This is ==highlighted text== that stands out. You can use highlights to mark ==important concepts== in your notes.

## Callouts

> [!note] A Simple Note
> This is a note callout. Use it for general information and side notes.

> [!tip] Pro Tip
> Callouts help organize information visually. Each type has a distinct color and icon.

> [!warning] Be Careful
> This is a warning callout. Use it for important caveats.

> [!info] Information
> Callouts support **bold**, *italic*, and `code` formatting inside them.

> [!success] All Tests Passing
> The build completed successfully with no errors.

> [!danger] Critical Issue
> Do not delete the configuration file. It cannot be recovered.

> [!question] FAQ
> How do callouts work? They use a special blockquote syntax with a type indicator.

> [!example] Code Example
> Here's how you define a function:
> `const add = (a, b) => a + b;`

> [!quote] Famous Words
> The only way to do great work is to love what you do. — Steve Jobs

### Collapsible Callouts

> [!tip]- Click to expand
> This callout starts collapsed. Click the title to expand it and see the content inside.

> [!note]+ Expanded by default
> This callout starts expanded but can be collapsed by clicking the title.

## Mathematics

### Inline Math

Euler's identity states that $e^{i\pi} + 1 = 0$, which connects five fundamental constants.

The quadratic formula is $x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$.

### Block Math

The Gaussian integral:

$$\int_{-\infty}^{\infty} e^{-x^2} dx = \sqrt{\pi}$$

Maxwell's equations in differential form:

$$\nabla \cdot \mathbf{E} = \frac{\rho}{\varepsilon_0}$$

$$\nabla \times \mathbf{B} = \mu_0 \mathbf{J} + \mu_0 \varepsilon_0 \frac{\partial \mathbf{E}}{\partial t}$$

A matrix example:

$$A = \begin{pmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \\ 7 & 8 & 9 \end{pmatrix}$$

## Code Blocks with Syntax Highlighting

```typescript
interface Note {
  title: string;
  content: string;
  tags: string[];
}

function parseNote(markdown: string): Note {
  const title = markdown.match(/^#\s+(.+)/m)?.[1] ?? 'Untitled';
  return { title, content: markdown, tags: [] };
}
```

```python
from dataclasses import dataclass
from typing import List

@dataclass
class Note:
    title: str
    content: str
    tags: List[str]

def parse_note(markdown: str) -> Note:
    """Parse a markdown string into a Note."""
    lines = markdown.strip().split('\n')
    title = lines[0].lstrip('# ') if lines[0].startswith('#') else 'Untitled'
    return Note(title=title, content=markdown, tags=[])
```

```rust
fn main() {
    let numbers: Vec<i32> = (1..=10).collect();
    let sum: i32 = numbers.iter().sum();
    println!("Sum of 1 to 10: {}", sum);
}
```

```css
.callout {
  border-left: 4px solid var(--accent);
  padding: 12px 16px;
  margin: 16px 0;
  border-radius: 0 6px 6px 0;
  background: var(--bg-secondary);
}
```

## Tables

| Left Aligned | Center Aligned | Right Aligned |
|:-------------|:--------------:|--------------:|
| Cell 1       | Cell 2         | Cell 3        |
| Data A       | Data B         | $E = mc^2$    |
| More         | Content        | Here          |

---

See also: [[Basic Markdown]] for standard formatting, and [[Links and Navigation]] for linking features.
