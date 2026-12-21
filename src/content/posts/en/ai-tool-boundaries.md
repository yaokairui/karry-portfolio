---
title: "Designing the boundary of a small AI tool"
description: "Turn a broad automation idea into a reviewable workflow with clear inputs, evidence, and human decisions."
publishedAt: 2026-11-18
category: "AI engineering"
tags: ["Automation", "Review"]
minutes: 4
demo: true
---

## Begin with a reviewable output

Imagine a tool that checks whether the information on a draft product label is complete. In an early demo, a reviewer could give it a mock label and a short checklist. The result might highlight a missing field and include the matching checklist item. This creates a small unit of work that can be evaluated by a person before anyone discusses scaling it.

Write down what should happen when the text is uncertain. A reviewer might need to request a clearer image, select a product category or dismiss a proposed match. The interface needs to retain the original input and make each decision traceable.

## Separate evidence from suggestions

When the tool notices a possible mismatch, show the text it relied on alongside its proposed concern. Then let the reviewer confirm that the text applies. A suggestion does not change the state until the reviewer accepts it.

| State               | What to display                            |
| ------------------- | ------------------------------------------ |
| Evidence found      | Exact text and the relevant checklist item |
| Information missing | The field to check and a way to correct it |
| Needs review        | The uncertain match and a reviewer action  |

### Preserve an exit path

A reviewer should be able to step back, correct a record or continue with a manual process. Record only the information the team needs to understand the decision. Synthetic inputs are useful here because reviewers can change the example without exposing internal files.

> The interesting question for a prototype is whether users can understand and correct its output.

## Test with small realistic cases

Use a tidy input first to establish the expected interaction. Then try an ambiguous term, a missing label and two conflicting entries. For each case, list the human action you expect to take next. This makes it easier to see whether the prototype should adjust its explanations, its data model or its scope.

Ask someone to run the cases while speaking aloud. The words they use when they are confused can inform field labels and help text. Another review can then focus on which parts of the task are safe to automate.
