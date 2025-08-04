import fs from 'fast-glob'
import { execSync } from 'child_process'

const getPackages = path => {
  return fs.sync('*', { cwd: path, onlyDirectories: true })
}

const scopes = [
  ...getPackages('packages'),
  'project',
  'docs',
  'play',
  'ci',
  'core',
  'types',
  'config',
  'dev',
  'ssr',
  'deps',
  'other',
]

const getSatatus = execSync('git status --porcelain', { encoding: 'utf8' })
  .toString()
  .trim()
  .split('\n')

const scopePrompt = getSatatus
  .find(r => ~r.indexOf('M packages'))
  ?.replace(/\//g, '%%')
  ?.match(/packages%%((\w|-)*)/)?.[1]

const subjectPrompt = getSatatus
  .find(r => ~r.indexOf('M packages/expansions'))
  ?.replace(/\//g, '%%')
  ?.match(/packages%%expansions%%((\w|-)*)/)?.[1]

/**
 * <type>[optional scope]: <description>
 * [optional body]?
 * [optional footer(s)]?
 */

export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'scope-enum': [2, 'always', scopes],
    'type-case': [2, 'always', 'lower-case'],
    'type-empty': [2, 'never'],
    'scope-case': [2, 'always', 'lower-case'],
    'subject-empty': [2, 'never'],
    'subject-case': [
      1,
      'never',
      ['sentence-case', 'start-case', 'pascal-case', 'upper-case'],
    ],
    'header-max-length': [2, 'always', 72],
    'body-leading-blank': [1, 'always'],
    'footer-leading-blank': [1, 'always'],
  },
  'type-enum': [
    2,
    'always',
    [
      'feat',
      'fix',
      'docs',
      'style',
      'refactor',
      'perf',
      'test',
      'build',
      'ci',
      'chore',
      'revert',
    ],
  ],
  prompt: {
    defaultScope: scopePrompt,
    defaultSubject: subjectPrompt,
    allowCustomIssuePrefixs: false,
    allowEmptyIssuePrefixs: false,
  },
}
