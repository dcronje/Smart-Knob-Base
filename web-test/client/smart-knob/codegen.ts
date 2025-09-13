import { CodegenConfig } from '@graphql-codegen/cli'

const config: CodegenConfig = {
  schema: ['../../api/schema.graphql'],
  documents: ['src/api/*.graphql'],
  generates: {
    'src/hooks/api/index.ts': {
      plugins: [
        'typescript',
        'typescript-operations',
        'typescript-react-apollo',
      ],
      config: {
        withHooks: true,
        withComponent: false,
        withHOC: false,
        dedupeFragments: true,
        apolloReactHooksImportFrom: '@apollo/client/react',
      },
    },
  },
}

export default config
