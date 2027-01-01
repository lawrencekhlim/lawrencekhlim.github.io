const fs = require('node:fs');
const path = require('node:path');
const babel = require('@babel/core');
const React = require('react');
const { renderToString } = require('react-dom/server');

// Render the same components used by the browser, without a separate content copy.
const sourceDirectory = path.resolve(__dirname, '../src') + path.sep;
const loadJavaScript = require.extensions['.js'];
const loadCss = require.extensions['.css'];
let markup;
try {
  require.extensions['.css'] = () => {};
  require.extensions['.js'] = (module, filename) => {
    if (!filename.startsWith(sourceDirectory)) return loadJavaScript(module, filename);
    const { code } = babel.transformSync(fs.readFileSync(filename, 'utf8'), {
      filename,
      babelrc: false,
      configFile: false,
      presets: [
        [require.resolve('@babel/preset-env'), { targets: { node: 'current' } }],
        [require.resolve('@babel/preset-react'), { runtime: 'automatic' }],
      ],
    });
    module._compile(code, filename);
  };
  const App = require('../src/App').default;
  markup = renderToString(React.createElement(React.StrictMode, null, React.createElement(App)));
} finally {
  require.extensions['.js'] = loadJavaScript;
  if (loadCss) require.extensions['.css'] = loadCss;
  else delete require.extensions['.css'];
}

const output = path.resolve(__dirname, '../build/index.html');
const template = fs.readFileSync(output, 'utf8');
const placeholder = '<div id="root"></div>';
if (!template.includes(placeholder)) throw new Error('Missing empty homepage root; run the production build first.');
fs.writeFileSync(output, template.replace(placeholder, () => `<div id="root">${markup}</div>`));
console.log('Prerendered homepage using the React application components.');
