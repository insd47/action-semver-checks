import * as core from '@actions/core';
import { readFile } from 'node:fs/promises';
import { compareMetadata, describeChange, requiredBump } from './compare.js';
import { fileAt, latestReleaseTag, shallowClone } from './git.js';
import { parseMetadata } from './metadata.js';

async function baseRef(): Promise<string | null> {
  const base = core.getInput('base');
  if (base) return base;

  // Shallow clones omit tags and look the same as a repo with no releases.
  if (await shallowClone()) {
    throw new Error('Shallow clone detected; release tags may be missing. Check out with fetch-depth: 0.');
  }

  return latestReleaseTag();
}

async function main(): Promise<void> {
  const path = core.getInput('path');
  const head = parseMetadata(await readFile(path, 'utf8'), path);

  const ref = await baseRef();
  if (!ref) core.info('No vX.Y.Z tag found; treating as the first release.');

  const source = ref && (await fileAt(ref, path));
  if (ref && source === null) throw new Error(`Could not read ${path} at ${ref}.`);

  const changes = source ? compareMetadata(parseMetadata(source, `${path} at ${ref}`), head) : [];
  const bump = requiredBump(changes);

  for (const change of changes) {
    if (change.level === 'major') core.warning(describeChange(change), { file: path, title: 'Breaking change' });
    else core.info(describeChange(change));
  }

  if (ref) core.info(`Compared against ${ref}: ${bump === 'none' ? 'no interface changes' : `${bump} changes`}.`);

  core.setOutput('bump', bump);
  core.setOutput('changes', JSON.stringify(changes));
}

main().catch((error: unknown) => core.setFailed(error instanceof Error ? error : String(error)));
