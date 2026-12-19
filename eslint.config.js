import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['node_modules/**/*', 'dist/**/*', 'assets/**/*']
  },
  firebaseRulesPlugin.configs['flat/recommended']
];
