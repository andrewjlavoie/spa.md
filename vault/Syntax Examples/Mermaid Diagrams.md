---
title: Mermaid Diagrams
tags: [syntax, mermaid, diagrams]
---

# Mermaid Diagrams

Mermaid allows you to create diagrams and visualizations using text-based syntax.

## Flowchart

```mermaid
graph TD
    A[Start] --> B{Is it working?}
    B -->|Yes| C[Great!]
    B -->|No| D[Debug]
    D --> B
    C --> E[Deploy]
```

## Sequence Diagram

```mermaid
sequenceDiagram
    participant User
    participant App
    participant Server
    User->>App: Click button
    App->>Server: API request
    Server-->>App: JSON response
    App-->>User: Update UI
```

## Pie Chart

```mermaid
pie title Project Languages
    "TypeScript" : 45
    "CSS" : 25
    "HTML" : 10
    "Markdown" : 20
```

## State Diagram

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Review : Submit
    Review --> Published : Approve
    Review --> Draft : Request Changes
    Published --> Archived : Archive
    Published --> Draft : Unpublish
```

---

See also: [[Rich Content]] for more advanced features, [[Basic Markdown]] for standard formatting.
