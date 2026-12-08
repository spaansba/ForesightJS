---
"js.foresight": patch
---

Skip scroll prediction and scroll hover checks until the first `pointermove`, so elements near the top-left corner no longer fire from the initial `(0, 0)` cursor. With `enableScrollPrediction: false`, the scroll hover check now uses the post-scroll rect and ignores elements outside the viewport.
