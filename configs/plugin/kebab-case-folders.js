import path from "node:path";

const KEBAB_CASE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const RELATIVE_SEGMENTS = new Set([".", ".."]);

export const kebabCaseFolders = {
  meta: {
    type: "suggestion",
    docs: { description: "Require folder names in kebab case" },
    messages: { folder: 'Rename the folder "{{ folder }}" to kebab case.' },
    schema: [],
  },

  create(context) {
    return {
      Program() {
        const folders = path.dirname(path.relative(context.cwd, context.filename)).split(path.sep);

        for (const folder of folders) {
          if (!RELATIVE_SEGMENTS.has(folder) && !KEBAB_CASE.test(folder)) {
            context.report({ loc: { line: 1, column: 0 }, messageId: "folder", data: { folder } });
          }
        }
      },
    };
  },
};
