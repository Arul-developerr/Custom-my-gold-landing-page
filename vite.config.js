export default {
  server: { proxy: { "/api/enquiry": "http://127.0.0.1:4173" } },
  build: {
    rolldownOptions: {
      onwarn(warn, defaultHandler) {
        if (warn.code !== "MODULE_LEVEL_DIRECTIVE") defaultHandler(warn);
      },
    },
  },
};
