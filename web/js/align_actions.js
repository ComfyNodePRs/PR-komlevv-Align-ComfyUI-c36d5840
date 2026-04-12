export const ACTION_IDS = Object.freeze({
  HORIZONTAL_ALIGN_LEFT: "horizontal-align-left",
  HORIZONTAL_ALIGN_CENTER: "horizontal-align-center",
  HORIZONTAL_ALIGN_RIGHT: "horizontal-align-right",
  HORIZONTAL_DISTRIBUTE_CENTER: "horizontal-distribute-center",
  VERTICAL_ALIGN_TOP: "vertical-align-top",
  VERTICAL_ALIGN_CENTER: "vertical-align-center",
  VERTICAL_ALIGN_BOTTOM: "vertical-align-bottom",
  VERTICAL_DISTRIBUTE_CENTER: "vertical-distribute-center",
});

export const ALIGN_ACTIONS = [
  {
    id: ACTION_IDS.HORIZONTAL_ALIGN_LEFT,
    label: "Horizontal Align Left",
    icon: `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="17.94" y="11.04" width="6.45" height="76.99" fill="currentColor"/><rect x="29.6" y="28.66" width="32.24" height="22.94" fill="currentColor"/><rect x="29.6" y="56.44" width="48.85" height="12.02" fill="currentColor"/></svg>`,
  },
  {
    id: ACTION_IDS.HORIZONTAL_ALIGN_CENTER,
    label: "Horizontal Align Center",
    icon: `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="46.78" y="11.04" width="6.45" height="76.99" fill="currentColor"/><rect x="33.88" y="28.66" width="32.24" height="22.94" fill="currentColor"/><rect x="25.57" y="56.44" width="48.85" height="12.02" fill="currentColor"/></svg>`,
  },
  {
    id: ACTION_IDS.HORIZONTAL_ALIGN_RIGHT,
    label: "Horizontal Align Right",
    icon: `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="75.61" y="11.04" width="6.45" height="76.99" transform="translate(157.68 99.07) rotate(-180)" fill="currentColor"/><rect x="38.16" y="28.66" width="32.24" height="22.94" transform="translate(108.57 80.25) rotate(-180)" fill="currentColor"/><rect x="21.55" y="56.44" width="48.85" height="12.02" transform="translate(91.96 124.9) rotate(-180)" fill="currentColor"/></svg>`,
  },
  {
    id: ACTION_IDS.VERTICAL_ALIGN_TOP,
    label: "Vertical Align Top",
    icon: `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="47.24" y="-17.33" width="6.45" height="76.99" transform="translate(71.63 -29.3) rotate(90)" fill="currentColor"/><rect x="43.75" y="34.25" width="32.24" height="22.94" transform="translate(105.59 -14.16) rotate(90)" fill="currentColor"/><rect x="13.12" y="48.01" width="48.85" height="12.02" transform="translate(91.57 16.47) rotate(90)" fill="currentColor"/></svg>`,
  },
  {
    id: ACTION_IDS.VERTICAL_ALIGN_CENTER,
    label: "Vertical Align Center",
    icon: `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="47.24" y="11.5" width="6.45" height="76.99" transform="translate(100.46 -.46) rotate(90)" fill="currentColor"/><rect x="43.75" y="38.53" width="32.24" height="22.94" transform="translate(109.88 -9.88) rotate(90)" fill="currentColor"/><rect x="13.12" y="43.99" width="48.85" height="12.02" transform="translate(87.55 12.45) rotate(90)" fill="currentColor"/></svg>`,
  },
  {
    id: ACTION_IDS.VERTICAL_ALIGN_BOTTOM,
    label: "Vertical Align Bottom",
    icon: `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="47.24" y="40.34" width="6.45" height="76.99" transform="translate(-28.37 129.3) rotate(-90)" fill="currentColor"/><rect x="43.75" y="42.81" width="32.24" height="22.94" transform="translate(5.59 114.16) rotate(-90)" fill="currentColor"/><rect x="13.12" y="39.97" width="48.85" height="12.02" transform="translate(-8.43 83.53) rotate(-90)" fill="currentColor"/></svg>`,
  },
  {
    id: ACTION_IDS.HORIZONTAL_DISTRIBUTE_CENTER,
    label: "Horizontal Distribute Center",
    icon: `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="57.21" y="11.5" width="6.45" height="76.99" fill="currentColor"/><rect x="30.88" y="11.5" width="6.45" height="76.99" fill="currentColor"/><rect x="44.31" y="37.55" width="32.24" height="22.94" transform="translate(109.46 -11.41) rotate(90)" fill="currentColor"/><rect x="9.68" y="43.01" width="48.85" height="12.02" transform="translate(83.13 14.91) rotate(90)" fill="currentColor"/></svg>`,
  },
  {
    id: ACTION_IDS.VERTICAL_DISTRIBUTE_CENTER,
    label: "Vertical Distribute Center",
    icon: `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="46.78" y="1.07" width="6.45" height="76.99" transform="translate(10.43 89.57) rotate(-90)" fill="currentColor"/><rect x="46.78" y="27.4" width="6.45" height="76.99" transform="translate(-15.89 115.89) rotate(-90)" fill="currentColor"/><rect x="32.9" y="28.1" width="32.24" height="22.94" fill="currentColor"/><rect x="24.6" y="59.88" width="48.85" height="12.02" fill="currentColor"/></svg>`,
  },
];
