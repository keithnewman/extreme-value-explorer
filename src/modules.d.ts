// plotly.js-cartesian-dist-min is a smaller build of plotly.js (scatter,
// bar, histogram and box charts only) with the same API.
declare module 'plotly.js-cartesian-dist-min' {
  const Plotly: typeof import('plotly.js');
  export default Plotly;
}

// Open Props stylesheets, imported for their side effects in main.ts.
declare module 'open-props/style';
declare module 'open-props/normalize/light';
