import { describe, expect, it } from 'vitest';
import { compareMetadata, requiredBump } from '../src/compare.js';
import { parseMetadata } from '../src/metadata.js';

function metadata(body: string) {
  return parseMetadata(`${body}\nruns:\n  using: node24\n`, 'action.yml');
}

function compare(base: string, head: string) {
  return compareMetadata(metadata(base), metadata(head));
}

describe('compareMetadata', () => {
  it('reports no changes for identical metadata', () => {
    const body = 'inputs:\n  token:\n    required: true\noutputs:\n  url:\n    description: URL';

    expect(compare(body, body)).toEqual([]);
  });

  it('reports removed inputs and outputs as major', () => {
    expect(compare('inputs:\n  token:\n  path:', 'inputs:\n  path:')).toEqual([
      { kind: 'input-removed', name: 'token', level: 'major' },
    ]);

    expect(compare('outputs:\n  url:\n  id:', 'outputs:\n  id:')).toEqual([
      { kind: 'output-removed', name: 'url', level: 'major' },
    ]);
  });

  it('reports added optional inputs and outputs as minor', () => {
    expect(compare('', 'inputs:\n  path:\n    default: .\noutputs:\n  id:')).toEqual([
      { kind: 'input-added', name: 'path', level: 'minor' },
      { kind: 'output-added', name: 'id', level: 'minor' },
    ]);
  });

  it('reports a newly added required input as major only without a default', () => {
    expect(compare('', 'inputs:\n  token:\n    required: true')).toEqual([
      { kind: 'input-required', name: 'token', level: 'major' },
    ]);

    expect(compare('', 'inputs:\n  token:\n    required: true\n    default: abc')).toEqual([
      { kind: 'input-added', name: 'token', level: 'minor' },
    ]);
  });

  it('reports an input becoming required as major', () => {
    expect(compare('inputs:\n  token:', 'inputs:\n  token:\n    required: true')).toEqual([
      { kind: 'input-required', name: 'token', level: 'major' },
    ]);

    expect(compare('inputs:\n  token:\n    default: abc', 'inputs:\n  token:\n    required: true')).toEqual([
      { kind: 'input-required', name: 'token', level: 'major' },
    ]);
  });

  it('ignores relaxing a required input', () => {
    const required = 'inputs:\n  token:\n    required: true';

    expect(compare(required, 'inputs:\n  token:')).toEqual([]);
    expect(compare(required, 'inputs:\n  token:\n    default: abc')).toEqual([]);
  });

  it('reports changed, added, or removed defaults as major', () => {
    const changed = [{ kind: 'input-default', name: 'path', level: 'major' }];

    expect(compare('inputs:\n  path:\n    default: a', 'inputs:\n  path:\n    default: b')).toEqual(changed);
    expect(compare('inputs:\n  path:', 'inputs:\n  path:\n    default: b')).toEqual(changed);
    expect(compare('inputs:\n  path:\n    default: a', 'inputs:\n  path:')).toEqual(changed);
  });

  it('normalizes YAML scalars to strings', () => {
    expect(
      compare(
        'inputs:\n  cache:\n    required: true\n    default: true\n  depth:\n    default: 1',
        "inputs:\n  cache:\n    required: 'true'\n    default: 'true'\n  depth:\n    default: '1'",
      ),
    ).toEqual([]);
  });

  it('treats missing, null, and empty defaults as equal', () => {
    const blank = 'inputs:\n  path:\n    required:\n    default:';

    expect(compare('inputs:\n  path:', blank)).toEqual([]);
    expect(compare(blank, "inputs:\n  path:\n    default: ''")).toEqual([]);
  });

  it('reports runtime changes as major', () => {
    const head = parseMetadata('runs:\n  using: node20\n', 'action.yml');

    expect(compareMetadata(head, metadata(''))).toEqual([{ kind: 'runtime', name: 'node24', level: 'major' }]);
  });
});

describe('requiredBump', () => {
  it('returns the highest bump level', () => {
    expect(requiredBump([])).toBe('none');
    expect(requiredBump(compare('', 'outputs:\n  id:'))).toBe('minor');
    expect(requiredBump(compare('inputs:\n  token:', 'outputs:\n  id:'))).toBe('major');
  });
});

describe('parseMetadata', () => {
  it('includes the origin in invalid metadata errors', () => {
    expect(() => parseMetadata('name: Broken\n', 'action.yml at v1.0.0')).toThrow(/action\.yml at v1\.0\.0/);
    expect(() => parseMetadata('', 'action.yml')).toThrow(/action\.yml/);
  });
});
