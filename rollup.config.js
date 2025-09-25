import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))

const packagePath = 'packages'

export default [
  {
    input: `${__dirname}/${packagePath}/core/src/index.ts`,
    plugins: [],
  },
]
