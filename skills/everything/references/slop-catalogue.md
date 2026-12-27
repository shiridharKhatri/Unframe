# Catalogue of generic patterns

85 patterns. **Measured** ones are found by `scan` (source) or `verify` (rendered page). **Judged** ones need someone who looks.

## Colour

**Purple to blue gradient as brand** (`purple-blue-gradient`, measured by scan)
Spot it: Gradient stops with hues between 230 and 310 on heroes, buttons or text. Why it hurts: It is the most common untouched default, so the page reads as nobody's. Fine when: The brand already owns these hues, or the subject is ultraviolet, orchids, dusk. Instead: One flat brand colour; tonal shift within one hue; colour sampled from subject imagery. Fix: Replace the gradient with the darkest accent token and spend colour on one large field instead.

**Gradient-filled headline** (`gradient-text`, measured by scan)
Spot it: background-clip: text with a gradient. Why it hurts: Emphasis by effect rather than by words or scale; contrast varies per letter. Fine when: An image or meaningful ramp seen through very large type. Instead: Size contrast; weight contrast; a rewritten line. Fix: Set the headline in solid ink and raise its size or shorten it.

**Glowing backdrop shapes** (`random-glow`, measured by scan)
Spot it: Large blurred elements or wide radial gradients behind content. Why it hurts: Light without a source; adds paint cost and no information. Fine when: Light that belongs to a depicted scene. Instead: Plain ground; photographed light; tonal section change. Fix: Delete the element, then check whether the section still needs a focal point.

**Near-black with a single neon accent** (`near-black-neon`, judged)
Spot it: Ground below L 0.18 plus one acid accent used everywhere. Why it hurts: A stock mood that replaces a colour idea. Fine when: Instruments, stadiums, night subjects. Instead: Deep hue with real chroma; light ground with dark panels. Fix: Choose a ground hue from the subject and restrict the accent to action.

**Cream page, thin serif, clay accent** (`cream-serif-terracotta`, judged)
Spot it: Ground near #F4F1EA with high-contrast serif and orange-brown accent. Why it hurts: Has become the tasteful default of generated pages. Fine when: Brands that truly live there: clay, paper, bakery. Instead: Cooler or stronger paper tone; a different serif class; saturated field. Fix: Move at least two of the three: ground, face, accent.

**Low-contrast grey copy** (`grey-on-tint`, measured by verify)
Spot it: Text under 4.5:1, or 3:1 when large. Why it hurts: Fails readers and looks unsure. Fine when: Disabled controls, logos. Instead: Ink at full strength with smaller size; weight contrast. Fix: Darken to the ink token and use size for hierarchy.

**Every number gets a colour** (`rainbow-status`, judged)
Spot it: Three or more accent hues in one panel without legend. Why it hurts: Colour stops meaning anything. Fine when: Categorical data with a stable key. Instead: One accent for change; words for status. Fix: Reduce to ink plus one alert colour.

**Pale tint behind each block** (`tinted-everything`, judged)
Spot it: Every section or tile has its own 5 percent tint. Why it hurts: Weak grouping, washed page. Fine when: Coded categories. Instead: Whitespace grouping; one strong field. Fix: Remove tints, then add one real colour field where the page turns.

## Decoration

**Decorative blobs** (`floating-blobs`, measured by verify)
Spot it: Absolutely placed organic shapes with no content or label. Why it hurts: Filler that any brand could use. Fine when: Shapes that are the subject: cells, dough, islands. Instead: Crop of real imagery; strong empty space. Fix: Remove and enlarge the real subject into the space.

**Noise over everything** (`grain-overlay`, measured by scan)
Spot it: Full-page fixed noise layer. Why it hurts: Costs paint, dulls type. Fine when: Film or print subject, kept below text. Instead: Texture inside images only; Paper or print character through halftone in the artwork. Fix: Confine to image containers or delete.

**Faint grid or dot background** (`background-grid`, measured by scan)
Spot it: Repeating line or dot gradient behind sections. Why it hurts: Empty technical styling. Fine when: Canvas tools, maps, drafting subject. Instead: Visible composition grid used by content; A ruled ground only where something is measured against it. Fix: Remove, or align real content to it.

**Little badges around the hero** (`floating-badges`, measured by verify)
Spot it: Absolutely placed small pills around an image. Why it hurts: Fragments of invented data. Fine when: Real hotspots. Instead: Caption; callout with a line to its subject. Fix: Convert to anchored callouts or delete.

**Sparkles for anything automatic** (`sparkle-ai`, measured by scan)
Spot it: Sparkle icon or emoji by feature names. Why it hurts: Cliche and vague. Fine when: Established product convention. Instead: Name what happens; An icon of the result: a draft, a summary, a translation. Fix: Use the verb: Summarise, Draft, Sort.

**Crosshairs and corner brackets** (`corner-crosshair`, judged)
Spot it: Technical marks with no measuring role. Why it hurts: Engineering costume. Fine when: Real crop or measure tools. Instead: Real dimensions; A caption with scale, source and date. Fix: Remove.

**Decorative dividers between all sections** (`divider-ornament`, judged)
Spot it: Same ornament repeated. Why it hurts: Interrupts rhythm. Fine when: Folk or book design with motif. Instead: Space; tone. Fix: Keep one, delete the rest.

## Surface

**Glass panels by default** (`glass-panels`, measured by scan)
Spot it: backdrop-filter blur on more than two components. Why it hurts: Blurs content, costs GPU, implies depth that is not there. Fine when: Controls floating over live imagery or maps. Instead: Solid surface; scrim; edge shading. Fix: Swap for an opaque surface token and keep one glass element at most.

**One large radius on all things** (`radius-everything`, measured by scan)
Spot it: Over 70 percent of rounded rules share one value of 12px or more. Why it hurts: Removes hierarchy between container and control. Fine when: Deliberately soft product language with a radius scale. Instead: Square containers with soft controls; nested radius rule. Fix: Define three radii by role and set containers to the smallest.

**Everything is a pill** (`pill-buttons`, measured by scan)
Spot it: More than four selectors with radius 999px or 50vw. Why it hurts: Buttons, tags and tabs become one thing. Fine when: Toggles, true tags. Instead: Rectangular buttons; text links with arrows that act; block actions. Fix: Keep pills for one component type only.

**Every element in a card** (`card-everything`, measured by verify)
Spot it: More than 60 percent of content blocks have border or shadow plus radius plus padding. Why it hurts: Boxes replace composition; content fragments. Fine when: Draggable, selectable or comparable objects. Instead: Rules; columns; whitespace; full-bleed bands. Fix: Strip the box from anything a user cannot act on.

**Cards inside cards** (`nested-cards`, measured by verify)
Spot it: A card-like box contains another card-like box. Why it hurts: Double padding wastes space and blurs hierarchy. Fine when: A document preview within a tool. Instead: Headings and rules inside one container; A definition list or table for repeated facts. Fix: Flatten the inner boxes to rows.

**Same soft shadow under everything** (`soft-shadow-all`, measured by scan)
Spot it: One box-shadow value used in five or more rules. Why it hurts: Elevation loses meaning. Fine when: Exactly one floating layer type. Instead: Overlap; tone; hard edges. Fix: Reserve shadow for things above the page, such as menus and dragged items.

**Hairline border on every block** (`border-all`, measured by scan)
Spot it: 1px low-contrast borders on most containers. Why it hurts: Wireframe look; noise between content. Fine when: Tables, inputs, maps. Instead: Space; alignment; one strong rule. Fix: Remove borders, realign, then restore only those that prevent confusion.

**Coloured bar on the left of boxes** (`left-accent-bar`, measured by scan)
Spot it: border-left of 3px or more with accent on callouts. Why it hurts: Automatic decoration for anything noteworthy. Fine when: Real quotations, diff views. Instead: Indent; larger type; margin note. Fix: Replace with a change of measure or a margin note.

## Layout

**Centred hero with two buttons** (`hero-centred`, measured by verify)
Spot it: Centred h1, centred paragraph, two adjacent buttons in the first viewport. Why it hurts: The template everyone starts with. Fine when: A single-purpose tool or ceremonial tone. Instead: Corner weight; split tension; working demo; type monolith. Fix: Choose a hero from the generator and place text by column, not by centre.

**Three equal feature columns** (`three-up-features`, measured by verify)
Spot it: Three siblings of equal width each with icon or image, heading and short text. Why it hurts: Equal weight says nothing matters most. Fine when: Three truly parallel choices such as plans. Instead: One large plus two small; table; annotated figure; sentence list. Fix: Rank the items, give the first half the width, demote the rest to rows.

**Bento grid as filler** (`bento-default`, measured by scan)
Spot it: Grid with mixed spans whose tiles are rounded boxes of unrelated content. Why it hurts: Density without argument. Fine when: Real dashboard of live items. Instead: Weighted mosaic from data; narrative rows. Fix: Order the tiles by importance and tell them as a sequence.

**Hero, logos, features, quotes, pricing, FAQ, call** (`predictable-order`, measured by verify)
Spot it: Section headings or classes match that order. Why it hurts: The visitor can skip it because they have read it before. Fine when: Conversion page with test evidence. Instead: Story structures from the dataset; Open with the answer the visitor came for, then the evidence. Fix: Pick a scroll structure and rewrite the order from the visitor's questions.

**Identical section spacing** (`same-section-padding`, measured by scan)
Spot it: Four or more sections share the same block padding. Why it hurts: No tempo, everything equally important. Fine when: Reference documentation. Instead: Scale pulse; abutting sections; long silence before the key point. Fix: Give sections a height rhythm such as 100, 40, 140, 60.

**Everything in one centred container** (`container-1200`, measured by scan)
Spot it: A single max-width wraps every section. Why it hurts: Width stops being expressive. Fine when: Long-form reading. Instead: Named grid lines with full, wide and text tracks; Let images and tables set their own width against a shared left edge. Fix: Let at least one section break to full width and one narrow to a measure.

**Alternating image and text rows** (`zigzag-rows`, judged)
Spot it: Three or more rows flip image left then right. Why it hurts: Rhythm by reflex. Fine when: Step-by-step guides. Instead: Sticky counterpart; one large image with notes. Fix: Merge the rows into one figure with stepped text.

**Fifty-fifty split everywhere** (`split-fifty`, judged)
Spot it: Most two-column areas are equal halves. Why it hurts: No dominant element. Fine when: True comparisons. Instead: 38/62, 25/75, overlaps; One full-width element with the other set into it. Fix: Decide which side matters and give it two thirds.

**Four stat tiles, chart, table** (`dashboard-template`, judged)
Spot it: Dashboard opens with equal metric tiles over one large chart. Why it hurts: Answers no question a user came with. Fine when: Monitoring walls with agreed metrics. Instead: Morning brief; today focus; exception list. Fix: Ask what decision is made here and lead with it.

**Full-height hero with little in it** (`empty-vast-hero`, measured by verify)
Spot it: First viewport has under 12 words and no imagery or tool. Why it hurts: Delays the reason for coming. Fine when: Luxury or cinematic openings with strong imagery. Instead: Shorter hero showing the start of content; An opening that already works: a search, a map, today's departures. Fix: Cut height to 70svh and let the next section show.

**Centred body copy** (`centred-paragraphs`, measured by verify)
Spot it: Centre-aligned paragraphs over three lines. Why it hurts: Ragged starts slow reading. Fine when: Invitations, short verse. Instead: Flush-left text on an offset column; Text hung from a margin note or a date. Fix: Align left and move the column instead.

## Typography

**Familiar default sans** (`default-sans`, measured by scan)
Spot it: Inter, Poppins, Roboto, Montserrat or system-ui as the display face. Why it hurts: Typeface carries no identity. Fine when: Dense tools where neutrality is the point, or brand font. Instead: A typography system from the dataset; The brand's own typeface, licensed and self-hosted. Fix: Run the generator for a type system and load it locally.

**Small label above every heading** (`eyebrow-labels`, measured by verify)
Spot it: Two or more headings preceded by short uppercase or tracked text. Why it hurts: Adds a line that repeats the heading. Fine when: Real categories, dates or sections in publications. Instead: A better heading; metadata after the title. Fix: Delete them all and restore only those that carry facts.

**Wide uppercase labels everywhere** (`uppercase-tracking`, measured by scan)
Spot it: text-transform uppercase with letter spacing in five or more rules. Why it hurts: Shouting quietly; hard to read. Fine when: Signage and engraved identities. Instead: Sentence case at medium weight; No label at all where the heading already says it. Fix: Switch to sentence case and drop tracking.

**One coloured or italic word in the headline** (`accent-word`, measured by verify)
Spot it: Heading contains a single em or span with a different colour or style. Why it hurts: Emphasis ornament without meaning. Fine when: Titles of works, actual contrast in the sentence. Instead: Rewrite so the stress falls naturally; One size change for the whole phrase. Fix: Remove the span; if the line dies, rewrite the line.

**01, 02, 03 on unordered things** (`numbered-everything`, measured by verify)
Spot it: Leading zero numerals before items that are not steps. Why it hurts: Suggests sequence that does not exist. Fine when: Real steps, chapters, plates. Instead: Names; icons that act; nothing. Fix: Remove numerals unless order changes meaning.

**Monospace for a technical feel** (`mono-labels`, measured by scan)
Spot it: Five or more labels, tags, dates, captions or buttons set in a monospace face. Why it hurts: Costume, not information. Fine when: Code, coordinates, aligned figures. Instead: Tabular figures in the text face; Small text in the same family with real units. Fix: Use font-variant-numeric in the main face.

**Oversized headline with crushed leading** (`tight-huge-type`, measured by verify)
Spot it: Computed line height under 0.9 with more than one line and descenders. Why it hurts: Lines collide at some widths. Fine when: Caps-only posters. Instead: Leading 0.95 to 1.05 for mixed case; A condensed width instead of negative tracking. Fix: Raise line-height and test all breakpoints.

**Lines longer than 80 characters** (`long-measure`, measured by verify)
Spot it: Paragraph width above about 80 characters. Why it hurts: Eyes lose the next line. Fine when: Tables and code. Instead: 60 to 70ch column; Two columns for reference text. Fix: Set max-inline-size: 66ch on text elements.

**No scale contrast** (`flat-scale`, measured by verify)
Spot it: Largest to body ratio under 2, or more than nine sizes. Why it hurts: Nothing leads, or everything does. Fine when: Dense tools. Instead: Fewer sizes with larger jumps; Weight or width contrast where size must stay close. Fix: Cut to five sizes from one ratio.

**Single words left on the last line** (`orphan-words`, measured by scan)
Spot it: Headings without text-wrap balance or pretty. Why it hurts: Looks unattended. Fine when: Languages with complex wrapping. Instead: text-wrap: balance for headings, pretty for prose; Edit the line, which often improves it. Fix: Add text-wrap rules and re-check at 375px.

**Strings of facts joined by dots** (`middot-meta`, measured by verify)
Spot it: Three or more facts joined by middle dots in several places. Why it hurts: Metadata as decoration. Fine when: One compact byline. Instead: Definition list; sentence. Fix: Write a sentence or align facts in columns.

## Copy

**Dash-spliced dramatic copy** (`dash-drama`, measured by scan)
Spot it: More than one em dash per 80 words of interface copy. Why it hurts: A recognisable cadence of generated prose. Fine when: A house style that uses them. Instead: Full stops; commas; colons. Fix: Split into two sentences or cut the aside.

**Elevate, unlock, seamless, supercharge** (`elevate-verbs`, measured by scan)
Spot it: Listed marketing verbs and adjectives in headings. Why it hurts: Could describe any product. Fine when: None worth keeping. Instead: Verb plus object the user recognises; The number or fact behind the claim. Fix: Say what the person can now do, with a number if true.

**It is not just X, it is Y** (`not-just-x`, measured by scan)
Spot it: Pattern of negated then upgraded claim. Why it hurts: Rhetorical filler. Fine when: Correcting a real misconception. Instead: State Y with proof; Drop the comparison and show the thing. Fix: Delete the first clause.

**Three clipped fragments** (`triple-fragments`, measured by scan)
Spot it: Headline of three one or two word sentences. Why it hurts: Cadence without content. Fine when: Safety instructions, real slogans. Instead: One specific sentence; A short list with real detail in each item. Fix: Write the sentence the fragments avoid.

**Invented statistics** (`fake-stats`, measured by scan)
Spot it: 10k+, 99.9 percent, 4.9 stars without source. Why it hurts: Untrue, and readers know. Fine when: Supplied, sourced, dated figures. Instead: Qualitative fact; nothing. Fix: Remove it, or ask for the real figure and cite it.

**Invented quotations** (`fake-testimonials`, judged)
Spot it: Quotes with generic names and roles not supplied by the owner. Why it hurts: Deceptive. Fine when: Supplied quotes with consent. Instead: Named method; public reviews by link. Fix: Delete; leave a documented slot in content data, not on the page.

**Trusted by logo rows with no basis** (`fake-logos`, measured by scan)
Spot it: Trusted by, As seen in, with placeholder marks. Why it hurts: Deceptive and generic. Fine when: Real customers with permission. Instead: One real case told in two lines; Nothing, until there are customers to name. Fix: Remove the row.

**Get started, Learn more** (`vague-cta`, measured by scan)
Spot it: Generic action labels used twice or more. Why it hurts: User cannot predict the result. Fine when: Conventional sign-up in a known app. Instead: Verb plus object: See the March departures; The object itself as the link: the course title, the product name. Fix: Rename each action to its outcome.

**Placeholder text left behind** (`lorem-left`, measured by scan)
Spot it: Lorem ipsum, Your text here, Jane Doe. Why it hurts: Unfinished. Fine when: None. Instead: Real content; honest omission. Fix: Replace or remove the element.

**Labels like SYSTEM ONLINE** (`status-theatre`, measured by scan)
Spot it: Decorative codes, coordinates, versions or status words that map to nothing. Why it hurts: Costume data; mildly deceptive. Fine when: True live values. Instead: Nothing; real metadata. Fix: Delete, or connect to a real source.

**Scroll to explore hint** (`scroll-cue`, measured by scan)
Spot it: Scroll, Scroll down text with arrow in hero. Why it hurts: Tells people what they already do. Fine when: Horizontal or unusual scroll direction. Instead: Let content peek above the fold; A line, path or image that visibly continues below the edge. Fix: Reduce hero height so the next section shows.

## Iconography

**Icon in a rounded tile above headings** (`icon-tiles`, measured by verify)
Spot it: Small square with radius and tint containing one icon beside a heading, repeated. Why it hurts: Ornament that slows scanning. Fine when: App launchers, category pickers. Instead: Icon inline with label; real picture; none. Fix: Remove tiles; keep an icon only where it is a control or category.

**Several icon families** (`mixed-icons`, measured by scan)
Spot it: Imports from two or more icon packages, or mixed stroke widths. Why it hurts: Visual accents differ. Fine when: Brand marks beside UI icons. Instead: One Kubai style for the project; Text labels where the set has no match. Fix: Run icons scan and migrate to a single family.

**Emoji as interface icons** (`emoji-icons`, measured by scan)
Spot it: Emoji inside buttons, headings or list markers. Why it hurts: Render differently per platform; read aloud oddly. Fine when: User content, chat. Instead: Kubai icon with label; words. Fix: Replace with an icon or plain text.

**Icons that never respond** (`dead-icons`, measured by scan)
Spot it: UI icons without hover, focus or state behaviour. Why it hurts: Missed chance to explain; feels pasted. Fine when: Icons inside dense tables. Instead: Kubai with trigger auto or parent; No icon where it adds nothing to the label. Fix: Bind to the parent control and choose the right trigger.

**Arrow glued to every link** (`arrow-suffix`, measured by verify)
Spot it: Links ending in an arrow character more than twice. Why it hurts: Habit rather than direction. Fine when: Next and previous, external links. Instead: Underline; position. Fix: Keep on directional links only.

## Imagery

**Generic stock imagery** (`stock-people`, judged)
Spot it: Smiling team at laptop, handshake, headset. Why it hurts: Shows no real thing about the business. Fine when: None. Instead: Product in use; place; hands at work; no image. Fix: Replace with a specific subject or remove.

**Flat vector people illustration** (`flat-blob-illustration`, judged)
Spot it: Faceless figures with long limbs and abstract plants. Why it hurts: Signals a template. Fine when: Commissioned consistent set. Instead: Diagram; photo; type. Fix: Remove and use a real interface or object.

**Product shown in fake browser chrome** (`fake-browser`, measured by verify)
Spot it: Three coloured dots in a bar above a picture or code. Why it hurts: Frame adds nothing and looks staged. Fine when: Browser products. Instead: Cropped real interface at true scale; working demo. Fix: Drop the frame and crop to the part being discussed.

**Typing terminal** (`fake-terminal`, measured by verify)
Spot it: Animated command lines that execute nothing. Why it hurts: Theatre for developers who will notice. Fine when: Recorded real session. Instead: Copyable command; real output as text. Fix: Show the command with a copy control and its true output.

**Floating tilted screenshots** (`tilted-screens`, measured by scan)
Spot it: rotateX or rotateY on static screenshots. Why it hurts: Harder to read, says nothing. Fine when: Hardware shown on its device. Instead: Straight crop with callouts; The working component itself, live on the page. Fix: Flatten and enlarge the relevant area.

## Motion

**Everything fades up** (`fade-up-all`, measured by scan)
Spot it: Same translateY plus opacity on five or more elements or sections. Why it hurts: Motion with no meaning, delays reading. Fine when: One group once. Instead: Clip along geometry; no motion; signature moment. Fix: Remove all, then add one signature moment and leave the rest still.

**Every card scales on hover** (`hover-scale-all`, measured by scan)
Spot it: Three or more :hover rules with scale over 1.02. Why it hurts: Suggests action where there may be none. Fine when: Image zoom inside a clip on real links. Instead: Directional fill; underline; icon acts. Fix: Remove from non-links, vary by component role.

**One easing and one duration everywhere** (`one-easing`, measured by scan)
Spot it: Over 80 percent of transitions share ease, 0.3s. Why it hurts: Mechanical sameness. Fine when: Very small tools. Instead: Motion tokens by role: enter, exit, move, press; Springs for things people drag, curves for things that arrive. Fix: Create four tokens and map by role.

**transition: all** (`transition-all`, measured by scan)
Spot it: transition: all in styles. Why it hurts: Animates layout by accident. Fine when: None. Instead: Named properties; No transition where the change should be instant. Fix: List the exact properties.

**Constant bouncing or pulsing** (`endless-bounce`, measured by scan)
Spot it: Infinite animations on more than two elements, or bounce or pulse names. Why it hurts: Steals attention for ever. Fine when: Real progress. Instead: Single play; motion on intent. Fix: Limit to one iteration or delete.

**Every list staggers in** (`stagger-lists`, measured by scan)
Spot it: Incremental delays on more than two lists. Why it hurts: Users wait for content they came for. Fine when: First reveal of a small signature set. Instead: Show at once; animate changes only. Fix: Remove from repeat views.

**Artificial loading screen** (`preloader`, measured by scan)
Spot it: Full-screen overlay with timer or fake percentage. Why it hurts: Punishes return visits. Fine when: Large real assets with true progress. Instead: Poster, then enhance; Skeletons in the true layout when data is slow. Fix: Remove and prioritise the first image.

**Wheel interception** (`scroll-hijack`, measured by scan)
Spot it: wheel listener with preventDefault or full-page snap mandatory. Why it hurts: Breaks expectation, trackpads and assistive tech. Fine when: Zoom inside a map or canvas. Instead: Sticky scenes; proximity snap. Fix: Delete the handler and use sticky positioning.

**Desktop choreography on phones** (`desktop-on-mobile`, measured by scan)
Spot it: Scroll or pointer effects without a width, pointer or matchMedia branch. Why it hurts: Janky and disorienting on small screens. Fine when: Effects verified on phones. Instead: Fewer layers; tap; native scroll. Fix: Add a coarse pointer branch with reduced travel.

**No reduced motion path** (`no-reduced-motion`, measured by scan)
Spot it: Animations present without prefers-reduced-motion. Why it hurts: Can cause illness. Fine when: None. Instead: Still composition with the same content; Opacity changes under 200ms in place of travel. Fix: Add the query and make end states the default.

**Content invisible until script runs** (`hidden-until-js`, measured by scan)
Spot it: opacity: 0 in CSS for content revealed by script. Why it hurts: Blank page on error or slow load. Fine when: Overlays closed by default. Instead: Set start state in script; animate from. Fix: Move the initial state into the animation itself.

**Cursor effect with no purpose** (`cursor-gimmick`, measured by scan)
Spot it: cursor: none on body, trailing dots. Why it hurts: Harms precision and access. Fine when: Drawing tools. Instead: Context label beside native cursor; A native cursor value such as grab, zoom-in or crosshair. Fix: Restore the cursor and label only drag zones.

**Particles behind text** (`particle-background`, measured by scan)
Spot it: Particle library or canvas behind content. Why it hurts: Unrelated to subject, constant cost. Fine when: Particles that are data. Instead: Nothing; still image. Fix: Delete.

## Components

**Untouched kit components** (`generic-components`, measured by scan)
Spot it: Default tokens of a UI kit unchanged. Why it hurts: Same as thousands of sites. Fine when: Internal tools at speed. Instead: Re-token radius, type, density, colour; Native elements styled from the project's own tokens. Fix: Override the theme with generated tokens.

**FAQ by reflex** (`accordion-faq`, judged)
Spot it: FAQ section with questions nobody asked. Why it hurts: Hides content; padding. Fine when: Real support questions. Instead: Put answers where the doubt arises; Plain headed answers, searchable with find-in-page. Fix: Move each answer beside the thing it explains.

**Everything opens in a modal** (`modal-for-all`, judged)
Spot it: Dialogs for simple edits or reading. Why it hurts: Breaks flow and history. Fine when: Destructive or focused tasks. Instead: Inline expansion; page with URL. Fix: Convert to inline or a route.

**Auto-playing carousel** (`carousel-default`, measured by scan)
Spot it: Interval advancing slides. Why it hurts: Most slides go unseen; moves under the reader. Fine when: User-paced galleries. Instead: Show the best one; native snap strip. Fix: Stop autoplay and show the first two items at once.

**Unlabelled icon buttons** (`icon-only-actions`, measured by verify)
Spot it: Buttons with no accessible name. Why it hurts: Guesswork. Fine when: Universal glyphs with a name and tooltip. Instead: Visible label; Icon with an accessible name and a tooltip in dense tools. Fix: Add text or aria-label plus tooltip.

**Several sticky bars** (`sticky-everything`, measured by verify)
Spot it: More than two fixed or sticky elements at once on phones. Why it hurts: Eats the viewport. Fine when: Editors. Instead: One bar, hides on scroll; Anchored section links that sit in the margin. Fix: Merge or release them.
