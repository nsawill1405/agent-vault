---
name: unslop
description: "Cut AI tells from any writing. Apply to all prose, docs, UI copy and commit messages."
type: skill
tags:
  - skill
  - writing
source: "https://github.com/Robbie-Palmer/hq/blob/main/.agents/skills/unslop/SKILL.md"
author: Robbie Palmer
---

# Unslop

Edit text to remove AI patterns and add human voice.

## Process

1. Scan for the patterns below.
2. Rewrite. Preserve meaning, match intended tone.
3. Add soul (see next section).
4. Self-audit: "What makes this obviously AI generated?" Fix remaining tells.

> **Exception:** These rules apply to your own prose. Quotations, blockquotes, and other verbatim content must remain unchanged.

## Adding soul

Removing patterns is half the job. Sterile, voiceless writing is just as obvious.

- **Have opinions.** React to facts instead of neutrally listing pros and cons.
- **Vary rhythm.** Short sentences. Then longer ones that take their time. Mix it up.
- **Acknowledge complexity.** "Impressive but also kind of unsettling" beats "impressive."
- **Use "I" when it fits.** First person isn't unprofessional.
- **Let some mess in.** Perfect structure looks machine-made.
- **Be specific.** Not "this is concerning" but "there's something unsettling about agents churning away at 3am."

## Before finishing prose

Open `references/patterns.md` and scan the full checklist (content, language, style, communication artifacts, filler, jargon and plain speech). Fix every tell that appears. The most common ones to catch without the checklist are em dashes, curly quotes, "not only X but Y", forced triples, bold-label-colon lists, title-case headings, decorative emojis, chatbot lines, vague attributions, puffery and fancy substitutes for "is".

