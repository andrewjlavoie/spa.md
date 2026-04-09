---
title: Programming
author: Demo Vault
date: 2026-03-01
status: published
tags: [programming, technology, software]
---

# Programming

Programming is the process of creating instructions for computers to execute. It combines logic, creativity, and problem-solving.

## Paradigms

- **Imperative** — step-by-step instructions (C, Python)
- **Functional** — computation as function evaluation (Haskell, Lisp)
- **Object-Oriented** — data and behavior bundled together (Java, C++)
- **Logic** — rules and inference (Prolog)

## Connections

Programming draws on [[Mathematics]] for algorithms, complexity theory, and formal methods. It connects to [[Philosophy]] through questions about artificial intelligence, consciousness, and ethics of technology.

## Languages

```javascript
// JavaScript — the language of the web
const greet = (name) => `Hello, ${name}!`;
console.log(greet('World'));
```

```python
# Python — versatile and readable
def quicksort(arr):
    if len(arr) <= 1:
        return arr
    pivot = arr[len(arr) // 2]
    left = [x for x in arr if x < pivot]
    middle = [x for x in arr if x == pivot]
    right = [x for x in arr if x > pivot]
    return quicksort(left) + middle + quicksort(right)
```

## Key Concepts

| Concept | Description |
|---------|-------------|
| Algorithm | Step-by-step problem-solving procedure |
| Data Structure | Way of organizing data for efficient access |
| Recursion | A function that calls itself |
| Concurrency | Multiple computations happening at once |
| Type System | Rules assigning types to program elements |
