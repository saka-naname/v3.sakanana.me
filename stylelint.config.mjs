/** @type {import("stylelint").Config} */
export default {
  ignoreFiles: ["dist/**"],
  extends: [
    "stylelint-config-standard",
    "stylelint-config-html/astro",
    "stylelint-config-recess-order",
  ],
  overrides: [
    {
      files: ["**/*.astro"],
      rules: {
        "selector-pseudo-class-no-unknown": [
          true,
          { ignorePseudoClasses: ["global"] },
        ],
      },
    },
  ],
};
