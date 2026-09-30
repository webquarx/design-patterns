/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
    preset: 'ts-jest',
    testEnvironment: 'node',

    collectCoverage: true,
    coverageDirectory: 'coverage',
    coveragePathIgnorePatterns: ['/node_modules/', '/scripts/'],
    // Node 22 v8 coverage drops hits on executed lines; Coveralls averages those misses with branches.
    coverageProvider: 'babel',
};
