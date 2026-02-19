import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import typescript from '@rollup/plugin-typescript';
import { dts } from 'rollup-plugin-dts';
import css from 'rollup-plugin-import-css';
import terser from '@rollup/plugin-terser';
import serve from 'rollup-plugin-serve';
import livereload from 'rollup-plugin-livereload';

// Get build environment
const BUILD = process.env.BUILD || 'production';
const isDev = BUILD === 'development';

export default [
  // Main bundle
  {
    input: 'src/index.ts',
    output: [
      {
        file: 'dist/index.js',
        format: 'cjs',
        sourcemap: true,
      },
      {
        file: 'dist/index.mjs',
        format: 'es',
        sourcemap: true,
      },
      {
        file: 'dist/index.min.mjs',
        format: 'es',
        sourcemap: true,
        plugins: [terser()]
      },
      {
        file: 'dist/index.umd.js',
        format: 'umd',
        name: 'TracebaseSDK',
        sourcemap: true,
        globals: {
          axios: 'axios',
          idb: 'idb'
        }
      },
      {
        file: 'dist/index.umd.min.js',
        format: 'umd',
        name: 'TracebaseSDK',
        sourcemap: true,
        globals: {
          axios: 'axios',
          idb: 'idb'
        },
        plugins: [terser()]
      }
    ],
    plugins: [
      resolve(),
      commonjs(),
      css({
        output: 'tracebase-sdk.css',
        minify: !isDev, // Only minify in production
      }),
      typescript({ tsconfig: './tsconfig.json' }),
      
      // Development server and livereload for examples
      isDev && serve({
        open: true,
        contentBase: ['dist', 'examples'],
        port: 10001,
        headers: {
          'Access-Control-Allow-Origin': '*'
        }
      }),
      isDev && livereload('dist')
    ].filter(Boolean),
    external: ['axios', 'idb'],
  },
  // Type definitions
  {
    input: 'src/index.ts',
    output: [{ file: 'dist/index.d.ts', format: 'es' }],
    plugins: [dts()],
    external: [/\.css$/],
  },
];