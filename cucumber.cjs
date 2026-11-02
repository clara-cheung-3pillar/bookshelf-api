module.exports = {
  default: {
    requireModule: [],
    require: ['tests/behavior/steps/**/*.js'],
    format: ['progress', 'json:reports/behavior-test-evidence/story-1.1/behavior-test-report.json'],
    tags: 'not @skip',
  }
};
