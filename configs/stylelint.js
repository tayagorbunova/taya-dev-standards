const COLOR_PROPERTIES = ["/^(?!--).*color$/", "background", "fill", "stroke"];

const SPACING_PROPERTIES = ["font-size", "/^margin/", "/^padding/", "/^(?!--).*gap$/"];

const SYSTEM_COLORS = [
  "AccentColor",
  "AccentColorText",
  "ActiveText",
  "ButtonBorder",
  "ButtonFace",
  "ButtonText",
  "Canvas",
  "CanvasText",
  "Field",
  "FieldText",
  "GrayText",
  "Highlight",
  "HighlightText",
  "LinkText",
  "Mark",
  "MarkText",
  "SelectedItem",
  "SelectedItemText",
  "VisitedText",
];

const KEYWORDS_ALLOWED_WITHOUT_TOKENS = [
  "0",
  "auto",
  "none",
  "inherit",
  "initial",
  "unset",
  "currentColor",
  "transparent",
  ...SYSTEM_COLORS,
];

const MAX_NESTING = 6;

function parenthesized(depth) {
  const inner = depth > 1 ? `[^()]|${parenthesized(depth - 1)}` : "[^()]";

  return String.raw`\((?:${inner})*\)`;
}

const PARENTHESIZED = parenthesized(MAX_NESTING);

const TOKEN = String.raw`-?var(?=\(\s*--)${PARENTHESIZED}`;

const FUNCTION = String.raw`(?!-?var\()[\w-]+${PARENTHESIZED}`;

const KEYWORD = KEYWORDS_ALLOWED_WITHOUT_TOKENS.join("|");

const NUMBER = String.raw`(?:\d*\.)?\d+`;

const REM = `-?${NUMBER}rem`;

const VW = String.raw`(?<![\w.-])${NUMBER}vw\b`;

const FONT_SIZE_LIMIT = `(?:${REM}|${TOKEN})`;

const FLUID_FONT_SIZE = String.raw`clamp\(\s*${FONT_SIZE_LIMIT}\s*,[^,]+,\s*${FONT_SIZE_LIMIT}\s*\)`;

const VW_OUTSIDE_FLUID_FONT_SIZE = new RegExp(`^(?!${FLUID_FONT_SIZE}$).*${VW}`, "is");

function allowOnly(properties, parts) {
  const part = `(?:${parts.join("|")})`;
  const value = new RegExp(String.raw`^${part}(?:\s+${part})*$`, "i");

  return Object.fromEntries(properties.map((property) => [property, [value]]));
}

export default {
  extends: ["stylelint-config-recommended"],
  rules: {
    "declaration-property-unit-allowed-list": {
      "font-size": ["rem", "vw"],
      "line-height": [],
    },
    "rule-selector-property-disallowed-list": {
      html: ["font-size"],
      ":root": ["font-size"],
    },
    "declaration-property-value-allowed-list": [
      {
        ...allowOnly(COLOR_PROPERTIES, [TOKEN, KEYWORD]),
        ...allowOnly(SPACING_PROPERTIES, [TOKEN, FUNCTION, KEYWORD]),
      },
      {
        message: (property, value) => `Expected a design token for "${property}", not "${value}"`,
      },
    ],
    "unit-disallowed-list": ["vh"],
    "declaration-property-value-disallowed-list": {
      transition: ["/\\ball\\b/i"],
      "transition-property": ["/^all$/i"],
      outline: ["/^none$/i", "0"],
      "font-size": [VW_OUTSIDE_FLUID_FONT_SIZE],
    },
    "property-disallowed-list": ["will-change"],
    "declaration-no-important": true,
    "comment-pattern": [
      "^\\s*(stylelint-(disable|enable)|prettier-ignore)",
      {
        message:
          "Don't write code comments. Record a decision the code can't show in DECISIONS.md, and a workaround in docs/todo.md.",
      },
    ],
    "selector-pseudo-class-no-unknown": [true, { ignorePseudoClasses: ["global"] }],
  },
};
