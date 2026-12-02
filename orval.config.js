module.exports = {
  petstore: {
    input: {
      target: 'https://booking-dev-api.namlongvn.com/swagger/v1/swagger.json',
      filters: {
        mode: 'include',
        tags: ['Commission', 'CommmissionRequest'],
      },
    },
    output: {
      mode: 'tags-split',
      httpClient: 'axios',
      target: './src/api',
      client: 'react-query',
      schemas: './src/api/model',
      override: {
        mutator: {
          path: './src/services/httpService.ts',
          name: 'customAxiosInstance',
        },
      },
    },
    hooks: {
      afterAllFilesWrite: 'prettier --write',
    },
  },
};
