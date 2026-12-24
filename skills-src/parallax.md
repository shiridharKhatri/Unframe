---
name: parallax
description: Builds real multi-layer parallax and depth, with independently moving layers, masked windows, pointer depth, camera moves, depth-map photos and layered type, plus lighter versions for phones and reduced motion. Use when someone types /parallax or asks for parallax, depth, layered landscapes, a 2.5D hero or scroll scenes with foreground and background.
---

# Parallax

A scene with distances, not a background that scrolls slowly.

{{paths}}

1. Read [references/parallax.md](references/parallax.md).
2. Ask what the depth shows: a place, a distance, a stack, something hidden behind something else. If nothing, suggest a different treatment.
3. Check the pictures. Separate layers with alpha and picture behind each cut-out are needed for `depthScene`. A single photo can use `maskedParallax`, or `depthPhoto` with a depth map. Without pictures, use drawn ridgelines, contour lines or type at several distances. Do not fake layers by stacking the same photo.
4. Plan each layer in a table: file, depth, drift, bleed, phone crop, keep on phones or drop.
5. Build the still composition first. It must already be a good picture: it is what reduced motion shows.
6. Add `depthScene`, or `cameraPath` for pinned travel, from `assets/motion/parallax.js`. Place type between two layers.
7. Hunt for edges at the top and bottom of travel at 320x640, 768x1024, 1280x800 and 1920x1080. Fix with more bleed, not with less motion.
8. Resize, rotate, scroll fast both ways. Measure frames with `verify <url>` (the `LAB fast scroll` line); keep the opening under 900kB.
9. One layered scene per page is strong. Three are noise.

Report layers, total weight, the phone version and the source and licence of every picture.
