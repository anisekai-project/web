// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt(
  [
    {
      rules: {
        '@typescript-eslint/consistent-type-imports': ['error', {
          prefer:   'type-imports',
          fixStyle: 'inline-type-imports'
        }]
      }
    },
    {
      files: [
        'app/pages/**/*.vue',
        'app/layouts/**/*.vue'
      ],
      rules: {
        'vue/no-multiple-template-root': 'off'
      }
    }]
)
