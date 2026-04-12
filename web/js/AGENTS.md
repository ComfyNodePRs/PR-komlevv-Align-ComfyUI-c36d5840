# Local agent rules for `web/js`

- Status: stable
- Scope: local rules for the frontend toolbar implementation and directly adjacent assets
- Applies to: `web/js/**`
- Source of truth level: local-root
- Last verified commit: 9bb835c68f9a68ecccdbeae32bd41382a1eb3556
- Update when: local layout, mounting policy, or frontend invariants change
- Supersedes: none
- Superseded by: none

## Purpose

This directory holds the active frontend implementation for the align toolbar custom node.

## Local rules

- keep the current flat asset layout under `web/js`
- do not recreate a feature subfolder for the toolbar assets without a strong repository-level reason
- keep CSS loading explicit from JS
- prefer simple browser-native UI behavior when it satisfies the current scope
- avoid broad DOM observation unless the behavior truly requires it
- avoid long-lived caching of live selection state
- keep action-bar integration narrow and focused on the current built-in control row
- if a change depends on upstream DOM structure or LiteGraph internals, update `docs/features/align_toolbar.md` and `docs/COMPATIBILITY.md` in the same commit
- inline string literals are discouraged; by default, strings should be promoted to named constants unless they are trivial, one-off, purely local, and not part of any contract
- when changing images or other binary assets, verify that the committed file is the intended file and not a broken, truncated, placeholder, stale, or re-encoded variant

## Important current files

- `align_panel.js` is the main frontend extension and action bar integration point
- `align_actions.js` is the canonical source of the six toolbar actions and their associated SVG data
- `align_panel.css` owns the minimal toolbar CSS and icon sizing rules
