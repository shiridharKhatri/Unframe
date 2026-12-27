# Working in an existing project

The design may change completely. What the product does may not.

## Before the first edit

1. `detect .` prints framework, styling, animation libraries, protected areas and uncommitted work.
2. If there are uncommitted changes, they belong to someone. Do not stash, reset, reformat or overwrite them. Work around those files, or ask if they overlap.
3. Run the existing build, lint and tests. Write down what already fails.
4. Take screenshots of the current state at 390 and 1280px, if a browser is available.
5. List what each page lets people do: links, forms, filters, downloads, logins. This is the contract for afterwards.

## Leave alone

Authentication, API routes and calls, request and response shapes, database code, payments, permissions, form field names, validation rules and submit handlers, routes and URLs, analytics events and their selectors, consent, feature flags, environment files, deployment settings, and the meaning of the content.

Keep page titles, descriptions, canonical links, structured data, Open Graph tags, heading text that ranks, `id`s used as anchors, and test ids.

- Never print, copy or commit values from `.env` files.
- Never run migrations, deploys, publishing or commands that delete data.
- Change markup around a form, not its names, types or handlers.
- If the design needs something the backend does not provide, say so. Do not fake it with sample data in a real product.

## Scope

| Request | Change |
|---|---|
| A bug or a new field | Only that, in the existing design |
| `/polish`, `/animate`, `/icons` | Refine. Identity stays |
| `/everything`, "make this look better", "looks like AI" | As `/redesign`, unless one small thing was asked or the look should stay |
| `/redesign` | New structure and look, same functions, brand kept when asked |
| `/remix` | A different direction, same content |

## When the look should change

The usual failure is new colours and fonts on the old blocks. The page still reads as the template it was.

1. Before any edit write two lists. **Stays**: every function, link, form, name and fact. **Goes**: the opening, the order of the sections, and each block shape, named plainly ("three icon cards", "grid of equal cards", "centred headline with a button").
2. Build the new structure first, in greys, without effects. Compare the first screen and the longest section with the old ones. If someone could say "same page, restyled", start the layout again.
3. Give the main content a form from its own world: a departures board, a room plan, a contact sheet, a route drawn to scale. A card grid with another border is still a card grid, and so is a list of rows that each carry a tag, a status pill and a button. Show state through the thing itself: an empty seat in the plan, a missing print, a struck-out line.
4. Make one picture carry the first screen. No photographs? Draw the real items as large flat shapes in SVG, or let the lettering, a map or a plan be the picture. A headline beside a box of facts is the template again.
5. Of the concepts, the one that feels safest is usually the old page in other colours. For a public site take the one you can describe as a picture in a single sentence. Tools for daily work are the exception.
6. Rewrite empty phrases with facts that are already on the site. Facts you do not have are questions for the person, not inventions. That includes small promises such as "no deposit" or "checked every week", and item numbers.
7. Then type, colour and motion.

Keep logic changes small and easy to review. Markup and styles may be replaced. Do not upgrade frameworks, change the package manager, or add a component library along the way. Add a dependency only when it is used, and name it in the report.

## Afterwards

1. Run the same build, lint and tests. New failures are yours.
2. Walk through the list of what people can do. Submit forms only against local or test systems.
3. Compare metadata and routes with the start.
4. Report changed files, new dependencies, anything not verified, and how to undo it.
