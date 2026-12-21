---
title: "Components with clear responsibilities"
description: "Keep layouts, content, and controls reusable by making each component responsible for a small part of the page."
publishedAt: 2026-11-10
category: "Component design"
tags: ["Architecture", "Accessibility"]
minutes: 4
demo: true
---

## Let the page choose the composition

Consider a project preview. It might appear in a wide editorial layout on the home page and in a compact list on a collection page. Its project name and status have the same meaning in each case, but placement and scale are contextual. Let the wrapper select the composition and the core component render the project information.

Choose an interface that can be described in one sentence. A preview can show the name, status and summary for a project. A layout can decide how much space to give that preview. Separating those choices keeps a page from depending on style decisions made for a different viewport.

## Share rules that need to stay consistent

A language toggle needs consistent labeling and a link to the corresponding route. A section title needs predictable heading semantics. These rules deserve one implementation because changing them in one place should change them across the site.

- Let navigation render links for destinations and buttons for immediate actions.
- Keep visible labels aligned with accessible names.
- Provide sensible defaults for optional information.
- Let each layout define which content belongs above the fold.

### Add variants for a reason

A compact list and a long article preview serve distinct reading tasks. Give them explicit names if they share enough structure to belong to the same component, and keep the space in each layout proportional to the information it needs to show.

## Verify the component in context

Test the preview with a long translated title, a short title, and a missing optional field. Increase text size and use the Tab key to move through the page. The same component may feel appropriate in a spacious desktop layout and crowded in a narrow column; looking at both surfaces is the fastest way to learn where the boundary belongs.

After a pattern appears in at least two meaningful contexts, revisit which decisions those instances should share.
