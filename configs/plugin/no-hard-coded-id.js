const ID_LITERAL = [
  "JSXAttribute[name.name='id'] > Literal",
  "JSXAttribute[name.name='id'] > JSXExpressionContainer > Literal",
].join(", ");

export const noHardCodedId = {
  meta: {
    type: "suggestion",
    docs: { description: "Disallow hard-coded element ids" },
    messages: { id: "Generate element ids with useId." },
    schema: [],
  },

  create(context) {
    return {
      [ID_LITERAL](node) {
        context.report({ node, messageId: "id" });
      },
    };
  },
};
