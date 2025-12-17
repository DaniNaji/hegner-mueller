module.exports = {
  plugins: {
    'tailwindcss/nesting': {},
    tailwindcss: {},
    autoprefixer: {
      overrideBrowserslist: [
        '>1%',
        'last 4 versions',
        'Firefox ESR',
        'not ie < 11',
        'not dead'
      ]
    },
    ...(process.env.NODE_ENV === 'production' ? { 
      'cssnano': {
        preset: ['default', {
          normalizeWhitespace: false,
          discardComments: { removeAll: true },
          cssDeclarationSorter: false,
          reduceIdents: false,
          mergeIdents: false,
          discardUnused: false,
          minifySelectors: false
        }]
      } 
    } : {})
  }
}
