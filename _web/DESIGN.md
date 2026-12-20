# EDA Library · Interface guide

Carry this appearance into V15 and future updates. The page runs directly from disk. Keep styles, scripts, icons, diagrams and package data self-contained. No dependency manager or web font is needed.

## Design defaults

- Load surface.css before the module overrides. Finish with appearance.css. Its light and dark custom properties define colors, surface opacity, shadows, motion and corner radii. Keep new module styles focused on layout.
- Use the system font stack. Body text starts at 16 px. Keep labels readable at 14 px and reserve smaller sizes for secondary information.
- Group related controls on a single rounded surface. Use spacing for separation, a quiet divider for data rows and a visible ring for keyboard focus. Keep chip geometry and diagnostic data precise.
- Use .rHeading for title and actions, .rPanel for content, .btn.primary for the main action and .textBtn for secondary links. State controls expose aria-pressed. Use text as well as color for pass and review results.
- Use native buttons, labeled inputs and the shared dialog. The sidebar can collapse on a desktop. On small screens the More button opens all workbenches.
- Put shared animation and navigation in surface.js. Motion is brief, triggered by interaction and optional. Honor prefers-reduced-motion. Avoid moving technical drawings or editors while someone is working.
- For a new full-screen view, include its ID in surfaceKeys, keep the existing view-switching logic in sync and check mobile navigation with the menu open.

## Dark navigation and motion

- Preserve the original light palette. In dark mode give each sidebar icon its own --signal, a soft backing and a neutral label. Use a charcoal selected row with white type and an accent marker. Keep large surfaces neutral black, with the page fading from very dark blue to black from left to right. Reserve brighter colors for controls and illustrations.
- Keep folder colors in darkFolders and colors in main.js. Check labels, icons, counts and selected states in both themes before adding a new collection.
- Restore the eda-night preference in the head before the catalog is parsed. Use a short view transition for theme changes only. Animate the two desktop grid columns and translate the fixed-width sidebar together. Preserve its scroll position, hide it from keyboard navigation when collapsed and avoid swapping the page for an image. Keep the reduced motion path immediate. Limit animations to the visible area and avoid a second bounce on navigation buttons.

## Dropdowns

- Keep catalog values in the original tool, lang and order selects. The controls in filters.js use those options and dispatch change events. After a catalog update, keep the catalogrender event so labels and filters stay in sync.
- Use the shared rounded menu styles, a clear checkmark and brief spring motion. Test long choices at both viewport edges, focus, touch, type-ahead, Escape and keyboard selection. Workbench selectors keep native behavior, with rounded popups in browsers that support base-select.

## Before release

Test at phone, tablet and desktop widths. Check keyboard focus, list and grid, both appearances, opening and closing sheets, sidebar visibility and every workbench. Verify the existing examples and progress import. Use the rebuild helper to make a custom page. Keep the original index.html with its matching WSL launcher for local runs.

## Appearance preferences

Preserve the original Black background gradients and the nav rail's rounded corners. Default to dark mode, violet accents, #6754DA primary buttons, Expressive motion, Low glow and Full performance. Keep system reduced motion authoritative. The Liquid sidebar switch controls the spring highlight, row and icon response. Preserve ordinary touch scrolling. Keep all eight visual effects independently adjustable. Accent and button colors must leave engineering visuals intact. The device stores preferences separately under eda-appearance-v1.
