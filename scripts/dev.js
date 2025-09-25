import esbuild from 'esbuild'
import { dirname, resolve, relative } from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const __dirname = dirname(fileURLToPath(import.meta.url))

const format = 'iife'
const targets = ['core', 'expansions']

for (const target of targets) {
  const packagePath = `../packages/${target}`
  const pkg = require(`${packagePath}/package.json`)

  const outfile = resolve(__dirname, `${packagePath}/dist/${target}.prod.js`)
  const relativeOutfile = relative(process.cwd(), outfile)

  const external = []

  const plugins = [
    {
      name: 'log-build',
      setup(build) {
        build.onEnd(() => {
          console.log(`✅ built: ${relativeOutfile}`)
        })
      },
    },
  ]

  let { name: globalName } = pkg.buildOptions || {}

  esbuild
    .context({
      entryPoints: [resolve(__dirname, `${packagePath}/src/index.ts`)],
      globalName: globalName,
      format,
      external,
      platform: 'browser',
      sourcemap: true,
      bundle: true,
      outfile,
      plugins,
      define: {
        __DEV__: `true`,
        __GLOBAL__: 'global',
        __VERSION__: `"${pkg.version}"`,
      },
    })
    .then(ctx => ctx.watch())
}
