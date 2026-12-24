import type { Input, Metadata } from './metadata.js';

export function compareMetadata(base: Metadata, head: Metadata): Change[] {
  const changes: Change[] = [];
  const found = (kind: Kind, name: string) => changes.push({ kind, name, level: rules[kind].level });

  for (const name of new Set([...Object.keys(base.inputs), ...Object.keys(head.inputs)])) {
    const kind = inputChange(base.inputs[name], head.inputs[name]);
    if (kind) found(kind, name);
  }

  for (const name of base.outputs) {
    if (!head.outputs.includes(name)) found('output-removed', name);
  }

  for (const name of head.outputs) {
    if (!base.outputs.includes(name)) found('output-added', name);
  }

  if (base.using !== head.using) found('runtime', head.using);

  return changes;
}

export function requiredBump(changes: Change[]): Level | 'none' {
  if (changes.some((change) => change.level === 'major')) return 'major';

  return changes.length > 0 ? 'minor' : 'none';
}

export function describeChange({ kind, name }: Change): string {
  return rules[kind].describe(name);
}

function inputChange(before: Input | undefined, after: Input | undefined): Kind | null {
  if (!after) return 'input-removed';
  if (demands(after)) return before && demands(before) ? null : 'input-required';
  if (!before) return 'input-added';
  if (!demands(before) && before.default !== after.default) return 'input-default';

  return null;
}

function demands(input: Input): boolean {
  return input.required && input.default === '';
}

const rules = {
  'input-removed': { level: 'major', describe: (name) => `Input '${name}' was removed.` },
  'input-required': { level: 'major', describe: (name) => `Input '${name}' is required and has no default.` },
  'input-default': { level: 'major', describe: (name) => `Default value of input '${name}' changed.` },
  'input-added': { level: 'minor', describe: (name) => `Input '${name}' was added.` },
  'output-removed': { level: 'major', describe: (name) => `Output '${name}' was removed.` },
  'output-added': { level: 'minor', describe: (name) => `Output '${name}' was added.` },
  runtime: { level: 'major', describe: (name) => `Runtime changed to '${name}'.` },
} satisfies Record<string, { level: Level; describe: (name: string) => string }>;

export interface Change {
  kind: Kind;
  /** Name of the input or output, or the new runtime for `runtime`. */
  name: string;
  level: Level;
}

type Kind = keyof typeof rules;
type Level = 'major' | 'minor';
