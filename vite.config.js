export default {
  build: {
    rolldownOptions: {
      onwarn(warn, defaultHandler) {
        if (warn.code !== "MODULE_LEVEL_DIRECTIVE") defaultHandler(warn);
      },
    },
  },
};
