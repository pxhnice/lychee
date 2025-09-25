import fs, { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { spawn } from 'child_process'

function build(target) {
  const packagePath = 'packages'
  const pkgDir = resolve(`${packagePath}/${target}`)

  if (existsSync(`${pkgDir}/dist`)) {
    fs.rmSync(`${pkgDir}/dist`, { recursive: true, force: true })
  }

  const pkg = JSON.parse(fs.readFileSync(`${pkgDir}/package.json`, 'utf-8'))
  const formats = pkg.buildOptions.formats

  const args = ['-c', '--environment']
  const env = 'production'

  const _spawn = spawn(
    `rollup`,
    [
      ...args,
      `TARGET:${target}`,
      `NODE_ENV:${env}`,
      formats ? `FORMATS:${formats}` : '',
    ],
    {
      stdio: 'inherit',
      shell: process.platform === 'win32',
    },
  )

  _spawn.stdout?.on('data', data => {
    // console.log('stdout:', data)
  })

  _spawn.stderr?.on('data', data => {
    // console.log('stderr:', data)
  })

  _spawn.on('exit', data => {
    // console.log('exit:', data)
  })

  _spawn.on('error', data => {
    // console.log('error:', data)
  })
}

build('core')
