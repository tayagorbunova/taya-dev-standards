export const noJsxTernary = {
  meta: {
    type: "suggestion",
    docs: { description: "Disallow ternaries inside JSX" },
    messages: { ternary: "Choose JSX content with if/else before return instead of a ternary." },
    schema: [],
  },

  create(context) {
    return {
      "JSXExpressionContainer > ConditionalExpression"(node) {
        context.report({ node, messageId: "ternary" });
      },
    };
  },
};
