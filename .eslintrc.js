module.exports = {
    extends: [
        'eslint:recommended',
        'airbnb-base',
    ],
    rules: {
        'no-plusplus': 'off',
        'quotes': ['error', 'single'],
    },
    overrides: [
        {
            files: ['src/**/*.ts'],
            parser: '@typescript-eslint/parser',
            plugins: ['@typescript-eslint'],
            parserOptions: {
                project: './tsconfig.json',
            },
            extends: [
                'plugin:@typescript-eslint/recommended',
                'airbnb',
                'airbnb-typescript',
            ],
            rules: {
                '@typescript-eslint/no-unused-vars': 'error',
                '@typescript-eslint/explicit-module-boundary-types': 'warn',
                '@typescript-eslint/no-explicit-any': 'warn',
                '@typescript-eslint/no-non-null-assertion': 'error',
                '@typescript-eslint/no-empty-function': 'warn',
                '@typescript-eslint/indent': ['error', 4],
                '@typescript-eslint/return-await': ['error', 'always'],
                'no-plusplus': 'off',
            },
        },
        {
            files: 'src/**/test/**',
            rules: {
                'max-classes-per-file': 'off',
            },
        },
        {
            files: ['scripts/**/*.js', 'scripts/**/*.mjs'],
            parser: 'espree',
            parserOptions: {
                ecmaVersion: 'latest',
                sourceType: 'module',
            },
            env: {
                node: true,
            },
            rules: {
                indent: ['error', 4, { SwitchCase: 1 }],
                'import/no-extraneous-dependencies': 'off',
                'no-await-in-loop': 'off',
                'no-restricted-syntax': 'off',
                'no-use-before-define': ['error', { functions: false }],
            },
        },
        {
            files: 'scripts/**/*.test.js',
            env: {
                jest: true,
            },
        },
        {
            files: 'scripts/fixtures/**/*.ts',
            extends: ['airbnb-base'],
            parser: '@typescript-eslint/parser',
            parserOptions: {
                ecmaVersion: 'latest',
                project: null,
                sourceType: 'module',
            },
            rules: {
                indent: ['error', 4, { SwitchCase: 1 }],
                'import/extensions': 'off',
                'import/prefer-default-export': 'off',
                'import/no-unresolved': 'off',
            },
        },
    ],
};
