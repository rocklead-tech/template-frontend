// Karma + Jasmine do frontend-template.
// TRAVA OBRIGATÓRIA: 90% de cobertura global nas quatro medidas (`npm run test:ci` falha abaixo disso). Nunca baixe a
// trava nem exclua arquivo para passar. O karma só mede o que os specs importam: quem garante que arquivo sem spec
// também conta é o `src/app/testing/cobertura-total.spec.ts`, que importa todos os módulos da aplicação.
module.exports = function (config) {
  config.set({
    basePath: '',
    frameworks: ['jasmine', '@angular-devkit/build-angular'],
    plugins: [
      require('karma-jasmine'),
      require('karma-chrome-launcher'),
      require('karma-jasmine-html-reporter'),
      require('karma-coverage'),
      require('@angular-devkit/build-angular/plugins/karma'),
    ],
    client: {
      jasmine: { random: true },
      clearContext: false,
    },
    jasmineHtmlReporter: { suppressAll: true },
    coverageReporter: {
      dir: require('path').join(__dirname, './coverage/frontend-template'),
      subdir: '.',
      reporters: [{ type: 'html' }, { type: 'text-summary' }],
      check: { global: { statements: 90, branches: 90, functions: 90, lines: 90 } },
    },
    reporters: ['dots', 'kjhtml'],
    browsers: ['Chrome'],
    customLaunchers: {
      ChromeHeadlessCI: {
        base: 'ChromeHeadless',
        flags: ['--no-sandbox'],
      },
    },
    restartOnFileChange: true,
  });
};
