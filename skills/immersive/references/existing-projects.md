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
| `/redesign` | New structure and look, same functions, brand kept when asked |
| `/remix` | A different direction, same content |

Small diffs in existing files are easier to review than replacements. Do not upgrade frameworks, change the package manager, or add a component library along the way. Add a dependency only when it is used, and name it in the report.

## Afterwards

1. Run the same build, lint and tests. New failures are yours.
2. Walk through the list of what people can do. Submit forms only against local or test systems.
3. Compare metadata and routes with the start.
4. Report changed files, new dependencies, anything not verified, and how to undo it.
