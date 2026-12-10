---
keywords:
  - Introduction
  - JS.Foresight
  - ForesightManager
  - Astro
  - mouse prediction
  - tab prediction
description: Introduction to ForesightJS for Astro, a lightweight library that predicts user intent based on mouse movements and keyboard navigation
last_updated:
  date: 2026-11-14
  author: Bart Spaans
---

import Introduction from "../\_partials/\_introduction.mdx"

# Introduction

<Introduction />

## Next steps

In Astro you use ForesightJS through the `@foresightjs/astro` integration. It plugs into Astro's [built-in prefetch](https://docs.astro.build/en/guides/prefetch/) as an extra strategy: links are prefetched the moment intent is predicted instead of on hover or viewport entry.

Head to the [Quick start](./quick-start.md) to install it and register your first element. To learn what triggers your callbacks and how to tune them, read [Prediction strategies](./prediction-strategies.md).
