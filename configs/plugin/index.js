import { kebabCaseFolders } from "./kebab-case-folders.js";
import { noComments } from "./no-comments.js";
import { noHardCodedId } from "./no-hard-coded-id.js";
import { noJsxTernary } from "./no-jsx-ternary.js";

export default {
  meta: { name: "standards" },
  rules: {
    "kebab-case-folders": kebabCaseFolders,
    "no-comments": noComments,
    "no-hard-coded-id": noHardCodedId,
    "no-jsx-ternary": noJsxTernary,
  },
};
