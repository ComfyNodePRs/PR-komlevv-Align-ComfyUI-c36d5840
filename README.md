![Toolbar preview](preview.png)

# komlevv Align ComfyUI

Alignment toolbar for ComfyUI with support for nodes, groups, and reroute dots.

## Features

- 8 layout actions:
  - Horizontal Align Left
  - Horizontal Align Center
  - Horizontal Align Right
  - Horizontal Distribute Center
  - Vertical Align Top
  - Vertical Align Center
  - Vertical Align Bottom
  - Vertical Distribute Center
- Mounted in the built-in action bar, to the left of the standard controls
- Uses the same theme color tokens as the built-in action bar buttons
- Uses the browser's native tooltip via the standard `title` attribute
- Supports mixed selection of nodes, groups, and reroute dots
- Center-distribute actions keep the first and last items fixed and distribute the intermediate item centers evenly between them

## Target environment

- ComfyUI 0.18.2 Portable
- ComfyUI_frontend v1.41.21
- Templates v0.9.36
- Edge 146.0.3

## Install

Clone into `custom_nodes`, restart ComfyUI, then reload the frontend.
