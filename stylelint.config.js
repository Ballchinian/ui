const tokenProperties = [
  "/color$/",
  "/^background(-color|-image)?$/",
  "/^border/",
  "/^outline/",
  "/^margin/",
  "/^padding/",
  "/gap$/",
  "/^inset/",
  "fill",
  "stroke",
  "box-shadow",
  "font-family",
  "font-size",
  "border-radius",
];

export default {
  ignoreFiles: ["**/dist/**"],
  extends: ["stylelint-config-standard"],
  plugins: ["stylelint-declaration-strict-value"],
  rules: {
    "scale-unlimited/declaration-strict-value": [
      tokenProperties,
      {
        ignoreValues: [
          "/^(0|auto|none|solid|inherit|transparent|currentcolor)$/i",
          "/^(Highlight|HighlightText|LinkText)$/i",
        ],
        disableFix: true,
      },
    ],
  },
  overrides: [
    {
      files: ["packages/ui/src/tokens.css", "demo/sites/*.css"],
      rules: {
        "scale-unlimited/declaration-strict-value": null,
        "custom-property-empty-line-before": null,
      },
    },
  ],
};
