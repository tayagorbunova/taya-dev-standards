const TOOL_DIRECTIVE =
  /^\s*((eslint|oxlint)-(disable|enable)\b|@ts-|prettier-ignore\b)|^\/\s*<reference\b/;

export const noComments = {
  meta: {
    type: "suggestion",
    docs: { description: "Disallow code comments, except tool directives" },
    messages: {
      comment:
        "Don't write code comments. Record a decision the code can't show in DECISIONS.md, and a workaround in docs/todo.md.",
    },
    schema: [],
  },

  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          if (comment.type !== "Shebang" && !TOOL_DIRECTIVE.test(comment.value)) {
            context.report({ loc: comment.loc, messageId: "comment" });
          }
        }
      },
    };
  },
};
