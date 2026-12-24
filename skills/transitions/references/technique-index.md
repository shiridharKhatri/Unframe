# Technique index

111 techniques. 90 have a ready implementation, named as `file.function` in `assets/motion/` when this skill includes it. The others are built from the description. Levels are intensity 1 to 6.

## Typography

| Technique | For | Function | Levels | Time | Phone | Reduced motion |
|---|---|---|---|---|---|---|
| Line Mask Reveal (`line-mask-reveal`) | Give a headline an entrance without hiding it from readers | `text.revealText` | 1-4 | 500-900ms, 70ms stagger | re-split after resize because lines change | text shown at once |
| Word Cascade (`word-cascade`) | Set reading tempo for a short statement | `text.revealText` | 1-4 | 300-600ms, 40ms stagger | halve stagger on phones | text shown at once |
| Character Assembly (`character-assembly`) | Make a name memorable as it forms | `text.revealText` | 3-6 | 400-800ms, 25ms stagger | fewer characters, smaller offset | text shown at once |
| Scramble Decode (`scramble-decode`) | Suggest data being resolved | `text.scrambleText` | 2-5 | 400-900ms | same | final text immediately |
| Variable Axis on Scroll (`variable-axis-scroll`) | Let weight or width express progress | `text.variableType` | 3-6 | tied to scroll | clamp axis range to half | static mid value |
| Pointer Weight Field (`pointer-weight-field`) | Letters gain weight near the pointer | rAF | 4-6 | continuous while near | disabled on touch | static weight |
| Scroll Highlight (`scroll-highlight`) | Pace a manifesto as it is read | `text.scrollHighlight` | 2-4 | tied to scroll | same | full ink throughout |
| Ring Text (`ring-text`) | A compact badge that repeats a true fact | `text.ringText` | 2-5 | 20-40s per turn | hide below 360px | static ring |
| Text Along a Route (`text-along-route`) | Tie words to a drawn line | `text.textOnPath` | 3-5 | tied to scroll | straighten path on phones | static offset |
| Stretching Headline (`stretch-headline`) | Show tension or elasticity | `text.stretchText` | 4-6 | 200-600ms recovery | clamp to 1.15 | static |
| Running Line (`running-line`) | Keep a phrase present while other things stay still | `text.marquee` | 3-5 | 60-90px per second | slower on phones | static single line |
| Type Behind Subject (`type-behind-cutout`) | Place words inside real depth | `parallax.depthScene` | 3-6 | tied to scroll | reduce occlusion on portrait | static composition |
| Image-filled Type (`image-filled-type`) | Open a view through letters | background-clip: text | 3-5 | tied to scroll | larger letters, fewer | static image fill |
| Perspective Title (`perspective-title`) | Send a title into distance | CSS 3D transform | 4-6 | tied to scroll | reduce angle to 25 degrees | flat title |
| Masked Title Swap (`title-swap`) | Change chapter names in place | `micro.swapText` | 1-4 | 180-260ms | same | instant change |
| Outline to Solid (`outline-to-solid`) | Show selection in large lists | CSS | 2-4 | 200-350ms | solid by default on touch | instant |
| Per-line Parallax (`per-line-parallax`) | Loosen a stacked headline | `parallax.driftLines` | 3-5 | tied to scroll | half travel | static |

## Image

| Technique | For | Function | Levels | Time | Phone | Reduced motion |
|---|---|---|---|---|---|---|
| Clip Open (`clip-open`) | Reveal a picture along its own geometry | `image.clipReveal` | 1-4 | 700-1200ms | same | visible at once |
| Sliced Arrival (`sliced-arrival`) | Bring order out of parts | `image.sliceReveal` | 2-5 | 600-1000ms, 60ms stagger | three slices | whole image |
| Pixel Resolve (`pixel-resolve-reveal`) | Sharpen from coarse to fine | `image.pixelResolve` | 2-5 | 500-900ms | same | full image |
| Pointer Tilt (`pointer-tilt`) | Give a flat object a sense of thickness | `image.tilt` | 2-5 | continuous while over | none on touch | flat |
| Follow Preview (`follow-preview`) | Show the destination of text links | `image.hoverPreview` | 2-5 | 150-250ms lag | inline thumbnails | static beside link |
| Image Trail (`image-trail`) | Let play uncover a body of work | `image.imageTrail` | 4-6 | 600-900ms life | tap drops one frame | disabled |
| Comparison Seam (`compare-seam`) | Prove a difference | `image.compare` | 1-4 | direct | larger handle | same, it is user driven |
| Image Panel Accordion (`panel-accordion`) | Browse a small set at full height | `image.expandPanels` | 2-4 | 450-700ms | horizontal bands | instant swap |
| Scroll Frame Sequence (`frame-sequence`) | Turn an object or scene by scrolling | `image.imageSequence` | 4-6 | tied to scroll | half the frames, smaller size | one key frame |
| Brush Uncover (`brush-uncover`) | Invite touch to discover a layer | `image.brushReveal` | 3-6 | user paced | one finger, page scroll kept by a handle | reveal button |
| Lens Swap (`lens-swap`) | Look inside | `image.lens` | 2-5 | continuous | drag lens | toggle whole view |
| Scroll Drift Crop (`ken-burns-scroll`) | Keep a still picture alive | `parallax.maskedParallax` | 1-4 | tied to scroll | less travel | static crop |
| Frame to Full Screen (`fullscreen-grow`) | Enter a story through its picture | `scroll.expandFrame` | 3-5 | one viewport of scroll | start at 84 percent width | full image in flow |
| Filmstrip Snap (`filmstrip-snap`) | Browse frames by hand | scroll-snap | 1-4 | native | native swipe | same |
| Contact Sheet Zoom (`contact-zoom`) | Move from set to single | `transitions.sharedElement` | 2-5 | 350-600ms | same | instant |
| Mask Shape Swap (`mask-shape-swap`) | Change picture through a meaningful shape | CSS mask | 3-5 | 500-900ms | same | instant |
| Duotone Shift (`duotone-shift`) | Recolour a picture with the section | blend modes | 2-4 | 300-500ms | same | instant |

## Parallax

| Technique | For | Function | Levels | Time | Phone | Reduced motion |
|---|---|---|---|---|---|---|
| Layered Depth Scene (`layered-depth-scene`) | Enter a place | `parallax.depthScene` | 3-6 | one to two viewports | two or three layers, 40 percent travel | still composition |
| Pointer Depth (`pointer-depth`) | Give a still scene parallax by looking around | `parallax.pointerDepth` | 3-6 | continuous until settled | off on touch | still |
| Reverse Drift (`reverse-drift`) | Separate two columns | `parallax.scrollParallax` | 2-5 | tied to scroll | single column | static |
| Horizontal Drift (`horizontal-drift`) | Suggest travel sideways | `parallax.scrollParallax` | 3-5 | tied to scroll | half travel | static |
| Zoom Depth (`zoom-depth`) | Move forward through planes | `parallax.cameraPath` | 4-6 | two viewports | fewer planes | middle still |
| Camera Truck and Tilt (`camera-truck`) | Film-like movement across a scene | `parallax.cameraPath` | 4-6 | per scene | two keys only | first key still |
| Masked Window (`masked-window`) | See a larger world through an opening | `parallax.maskedParallax` | 2-4 | tied to scroll | same | static crop |
| Fog Bank (`fog-bank`) | Soften distance and hide joins | `parallax.driftLoop` | 3-5 | 40-90s loop | one plane | still fog |
| Foreground Pass (`foreground-pass`) | Hide a scene change behind something near | `parallax.scrollParallax` | 4-6 | 20 percent of a scene | same | simple cut |
| Depth Map Photo (`depth-photo`) | True depth from one picture | `webgl.depthPhoto` | 4-6 | continuous until settled | scroll driven, small | still image |
| Native Scroll Parallax (`css-native-parallax`) | Parallax without script | `motion.css#uf-drift` | 1-4 | tied to scroll | media query variant | no animation |

## Scroll

| Technique | For | Function | Levels | Time | Phone | Reduced motion |
|---|---|---|---|---|---|---|
| Sticky Steps (`sticky-steps`) | Explain a thing in stages | `scroll.stepScene` | 2-5 | 300-600ms per state | figure in the top half | all states listed as stills |
| Pinned Timeline (`pinned-timeline`) | Control a complex sequence precisely | `gsap.gsapStory` | 4-6 | 1.5 to 3 viewports | unpin and play per section | timeline at end |
| Sideways Hall (`sideways-hall`) | Walk along a wall of work | `scroll.horizontalTrack` | 3-5 | height equals track width | native horizontal scroll | native horizontal scroll |
| Stacked Sheets (`stacked-sheets`) | Give chapters physical order | `scroll.stackSheets` | 2-4 | tied to scroll | no recede, smaller offset | plain sections |
| Ground Colour Shift (`ground-colour-shift`) | Mark a change of subject | `scroll.colourShift` | 2-5 | 400-700ms | same | instant change |
| Line Drawing (`line-drawing`) | Trace a route or structure | `scroll.drawPath` | 2-5 | tied to scroll | shorter path | full line |
| Travelling Marker (`route-marker`) | Show where you are on a journey | `scroll.routeMarker` | 2-5 | tied to scroll | same | marker at active stop |
| Velocity Lean (`velocity-lean`) | Feel speed in the material | `scroll.velocitySkew` | 3-5 | 200-400ms recovery | clamp 3 degrees | none |
| Scrubbed Video (`video-scrub`) | Use footage as an explainable object | `scroll.scrubVideo` | 4-6 | tied to scroll | play inline instead | poster frame |
| Product Assembly (`product-assembly`) | Explain construction | `scroll.assemble` | 4-6 | two viewports | stepped stills | assembled still plus list |
| Colour-coded Chapters (`exhibit-steps`) | Orient within a long page | `scroll.stepScene` | 1-4 | 200-300ms | same | instant |
| Moving Seam (`section-seam`) | Join two sections with one shape | SVG path or clip-path | 2-5 | tied to scroll | lower amplitude | static seam |
| Reading Progress (`reading-progress`) | Tell the reader how much is left | `motion.css#uf-progress` | 1-3 | tied to scroll | same | kept, it is information |
| Gentle Snap (`scroll-snap-chapters`) | Help scenes land | CSS scroll-snap proximity | 2-4 | native | proximity only | none |
| Real Figure Count (`pinned-counter`) | Let a true number register | `micro.countTo` | 1-3 | 600-1200ms | same | final value |
| Smoothed Scrolling (`smooth-scroll`) | Even out wheel steps for heavy scroll scenes | `lenis.smoothScroll` | 4-6 | continuous | native touch | off |

## Micro

| Technique | For | Function | Levels | Time | Phone | Reduced motion |
|---|---|---|---|---|---|---|
| Magnetic Target (`magnetic-target`) | Draw attention to one action | `micro.magnetic` | 3-5 | 300ms return | press scale instead | none |
| Directional Fill (`directional-fill`) | Acknowledge where you came from | `micro.directionalFill` | 2-4 | 220-380ms | press fill from tap point | instant fill |
| Moving Indicator (`moving-indicator`) | Keep one sense of current | `micro.movingIndicator` | 1-3 | 180-280ms | same | instant move |
| Press Sink (`press-sink`) | Confirm contact immediately | `micro.pressFeedback` | 1-4 | 80-120ms | same | colour change only |
| Status Button (`status-button`) | Carry a request from start to finish | `micro.statusButton` | 1-3 | 160-240ms per change | same | instant changes |
| Context Cursor (`context-cursor`) | Explain what a drag or press will do | `micro.contextCursor` | 3-6 | 120ms follow | none | none |
| Disclosure Height (`disclosure-height`) | Open detail without a jump | `micro.disclosure` | 1-3 | 200-320ms | same | instant |
| Dialog Arrival (`dialog-arrival`) | Show where a dialog came from | `micro.dialogMotion` | 1-3 | 180-280ms in, 120ms out | bottom sheet | instant |
| Ordered Panel Slide (`panel-slide-order`) | Teach the position of tabs | `micro.tabsMotion` | 1-3 | 180-260ms | swipe friendly | instant |
| Toast Queue (`toast-queue`) | Report outcomes and offer undo | `micro.toastStack` | 1-2 | 200ms in, 5-8s stay | above bottom dock | instant |
| Considerate Tooltip (`tooltip-delay`) | Name an icon-only control | `micro.tooltip` | 1-2 | 100-140ms | long press or visible label | instant |
| Field Feedback (`field-feedback`) | Say what is wrong, where and how to fix it | `micro.fieldFeedback` | 1-2 | 160-240ms | same | message only |
| List Reorder (`list-reorder`) | Make order changes legible | `micro.reorderList` | 1-3 | 180-260ms | long-press handle | instant positions |
| Copy Confirmation (`copy-separate`) | Prove the copy worked | `micro.copyButton` | 1-3 | 150ms, 1600ms hold | same | label only |
| Row Completion (`row-complete`) | Mark work done with weight | `transitions.flip` | 1-2 | 160ms then 220ms | same | instant |
| Directional Image Entry (`direction-hover-image`) | Rows show an image from the entry side | `micro.directionalFill` | 2-4 | 260-400ms | inline image | instant |
| Elastic Drag (`elastic-drag`) | Show limits when pulled past the end | `micro.dragTrack` | 2-4 | 250-400ms | native overscroll where possible | hard stop |
| Menu Sequence (`menu-sequence`) | Open navigation with order | `micro.dialogMotion` | 2-5 | 350-550ms total | same | instant |
| Icon Acts Its Meaning (`icon-act`) | Make controls explain themselves | `icons.bindKubai` | 1-4 | library defined | tap or state change | rest pose changes state only |
| Honest Placeholder (`skeleton-shape`) | Hold layout during a real wait | CSS | 1-2 | 1.5s | same | static shapes |

## Transition

| Technique | For | Function | Levels | Time | Phone | Reduced motion |
|---|---|---|---|---|---|---|
| Shared Element Move (`shared-frame-move`) | Keep the eye on the chosen thing | `transitions.sharedElement` | 2-5 | 300-500ms | shorter | cross-fade or cut |
| Iris from Pointer (`iris-open`) | Tie a change to its cause | `transitions.iris` | 2-5 | 400-650ms | same | cut |
| Curtain Pass (`curtain-pass`) | Cover a heavy change | `transitions.curtain` | 3-5 | 500-700ms total | vertical | cut |
| Directional Pages (`directional-pages`) | Show order among siblings | `transitions.directional` | 1-4 | 220-320ms | matches swipe | cut |
| Layout Morph (`layout-morph`) | Change view without losing place | `transitions.flip` | 1-4 | 260-420ms | visible items only | instant |
| Shader Dissolve (`shader-dissolve`) | Make one picture become another | `webgl.dissolve` | 4-6 | 700-1200ms | cross-fade | cross-fade |
| Perspective Turn (`perspective-turn`) | Rotate from one face to the next | CSS 3D | 4-6 | 600-900ms | slide | cut |
| Zoom Into Item (`zoom-into-item`) | Enter a place by approaching it | `transitions.sharedElement` | 4-6 | 500-800ms | smaller scale | cut |
| Persistent Layer (`persistent-layer`) | Keep one thing alive across pages | app shell | 3-6 | 400-900ms | same | pose changes instantly |
| Native Page Transition (`cross-document`) | Continuity on multi-page sites | `motion.css#view-transition` | 1-4 | 200-350ms | same | none via media query |

## Webgl

| Technique | For | Function | Levels | Time | Phone | Reduced motion |
|---|---|---|---|---|---|---|
| Displacement Hover (`ripple-displace`) | Make an image feel like a surface | `webgl.displaceImage` | 4-6 | 500-900ms | on arrival | plain image |
| Water Surface (`water-surface`) | Calm moving reflection | `webgl.waterSurface` | 4-6 | ambient | half resolution | still frame |
| Living Terrain (`height-terrain`) | Travel over land | `three.terrainScene` | 5-6 | tied to scroll | fewer segments, DPR 1.5 | rendered still |
| Exploded Model (`exploded-model`) | Take a product apart | `three.explodedModel` | 5-6 | tied to scroll | stills | assembled still |
| Particles That Mean Something (`data-particles`) | Show many real items at once | `three.pointsMorph` | 5-6 | 900-1600ms | fewer points | static arrangement |
| Configurator Swap (`configurator-swap`) | See the option you picked | Three.js | 4-6 | 400-800ms | same | instant |
| Light Study (`light-study`) | Show form by moving light | Three.js or normal map | 4-6 | continuous until settled | slow auto path, stops | still |
| Glass Refraction (`glass-refraction`) | A material the brand really uses | Three.js transmission | 5-6 | continuous until settled | static render | still |
| Fluid Ink (`fluid-ink`) | Visible trace of touch | WebGL simulation | 5-6 | decays in 2-4s | lower grid size | off |
| Atmospheric Field (`fog-field`) | Weather behind content | `webgl.fogField` | 4-6 | ambient | third resolution | still frame |

## Illustration

| Technique | For | Function | Levels | Time | Phone | Reduced motion |
|---|---|---|---|---|---|---|
| Shape Morph (`svg-morph`) | Show that one thing becomes another | SVG path interpolation | 2-4 | 300-600ms | same | swap |
| Diagram Flow (`diagram-flow`) | Show direction and rate | SVG dash animation | 1-4 | value dependent | vertical diagram | arrows only |
| Hand-drawn Note (`hand-drawn-note`) | A human aside at the right moment | `scroll.drawPath` | 2-4 | 500-900ms | inline note | drawn |
| Stitched Border (`stitch-border`) | Finish an edge as craft | `scroll.drawPath` | 2-4 | tied to scroll | shorter border | complete |
| Fold Open (`fold-open`) | Reveal by unfolding | CSS 3D | 3-5 | 600-900ms per fold | one fold | flat |

## Data

| Technique | For | Function | Levels | Time | Phone | Reduced motion |
|---|---|---|---|---|---|---|
| Chart Trace (`chart-trace`) | Read a series in time | `scroll.drawPath` | 1-4 | 900-1400ms | last third only | full chart |
| Chart State Change (`chart-state-change`) | Compare two views of the same data | `transitions.flip` | 1-4 | 500-800ms | same | instant |
| Live Value Tick (`live-value-tick`) | Notice that a value changed | WAAPI | 1-2 | 600ms | same | static mark |

## Stillness

| Technique | For | Function | Levels | Time | Phone | Reduced motion |
|---|---|---|---|---|---|---|
| Deliberate Stillness (`still-hold`) | Give the eye rest between movements | none | 1-6 | one viewport | same | same |
| One Light Change (`single-light-change`) | Shift mood without movement | `image.crossExposure` | 1-4 | 1200-2400ms | same | final exposure |
