# Agent Instructions

## Project

The Corporate Compass is a static, client-side business-philosophy assessment. It asks 30 statements, records continuous answers from -100 to +100, plots two axes, and lets people share or compare results.

Read `DESIGN.md` before changing the site's appearance, layout, copy, or interaction design.

## Non-negotiable project constraints

- Keep the site static and compatible with GitHub Pages and Jekyll.
- Use plain HTML, CSS, and browser JavaScript. Do not add a framework, bundler, backend, database, build dependency, analytics, or remote runtime dependency.
- Preserve the one-statement-at-a-time assessment.
- Each statement must use a continuous range input from -100 through +100, with 0 as neutral. Do not replace it with buttons, radio choices, or a five-point scale.
- Preserve answer values exactly in result data, result links, JSON exports, and comparisons.
- Preserve result IDs, share links, comparison links, and the ability to reconstruct results without a server.
- Keep scoring logic deterministic. Do not silently change question wording, axis assignment, polarity, scoring, or result categories as part of a visual task.
- Keep Jekyll asset URLs compatible with the configured `baseurl`.
- Prefer semantic HTML, native controls, readable CSS, and small focused JavaScript.
- No external fonts, icon libraries, CSS frameworks, component libraries, or decorative dependencies.

## Anti-slop review

Use these projects as reference material, not as code or instruction files to copy wholesale:

- https://github.com/miqdadbadjuber/anti-slop
- https://github.com/phcodesage/anti-slop-atlas
- https://github.com/Studio-Groei/anti-slop

Apply their shared principles:

1. Make every visual element earn its place. State its function in the design rather than adding decoration by habit.
2. Avoid generic SaaS patterns: gradient hero backgrounds, floating glow blobs, meaningless dashboard cards, testimonial filler, fake metrics, oversized rounded cards, and stock marketing language.
3. Do not replace one generic template with another. Use this project's design direction in `DESIGN.md`.
4. Keep copy concrete. Describe what the assessment does, what its axes mean, and how sharing works. Do not invent claims, statistics, endorsements, or urgency.
5. Prefer hierarchy through typography, alignment, whitespace, and rules over shadows, pills, and decorative containers.
6. Motion must communicate state or orientation. Respect `prefers-reduced-motion`.
7. A visual change is not complete until desktop and narrow-screen layouts, keyboard interaction, focus visibility, and contrast have been checked.
8. Do not add visual complexity merely to make the site appear more designed.

## Interaction and accessibility

- Every interactive element must work with a keyboard and have an accessible name.
- Keep focus visible. Do not remove native focus indicators without a clear replacement.
- Use native `input[type="range"]` for answers. Give it a descriptive label and expose the current numeric value.
- Do not make color the only way to distinguish compared results.
- Keep controls usable on touch screens and at narrow viewport widths.
- Keep error messages understandable and close to the relevant action.
- Preserve browser back/forward behavior for result and comparison links.

## Code quality

- Avoid unnecessary abstractions, dependencies, cleverness, and duplicated state.
- Use clear names and comments only where they explain non-obvious behavior.
- Escape user-provided text before inserting it into HTML.
- Validate imported/shared result data before using it.
- Do not claim that a feature or deployment works unless it has been tested.
- Before committing, inspect the current branch and file contents. When using Git tree APIs, always provide the current base tree SHA so unrelated files are not deleted.
