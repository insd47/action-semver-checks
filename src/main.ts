import * as core from '@actions/core';
import { readFile } from 'node:fs/promises';
import { compareMetadata, describeChange, requiredBump } from './compare.js';
import { fileAt, latestReleaseTag } from './git.js';
import { parseMetadata } from './metadata.js';

async function main(): Promise<void> {
  const path = core.getInput('path');
  const ref = core.getInput('base') || (await latestReleaseTag());

  const head = parseMetadata(await readFile(path, 'utf8'), path);
  const base = ref ? parseMetadata(await fileAt(ref, path), `${path} at ${ref}`) : null;

  const changes = base ? compareMetadata(base, head) : [];
  const bump = requiredBump(changes);

  for (const change of changes) {
    if (change.level === 'major') core.warning(describeChange(change), { file: path, title: 'Breaking change' });
    else core.info(describeChange(change));
  }

  if (!ref) core.info('No vX.Y.Z tag found; treating as the first release.');
  else core.info(`Compared against ${ref}: ${bump === 'none' ? 'no interface changes' : `${bump} changes`}.`);

  core.setOutput('bump', bump);
  core.setOutput('changes', JSON.stringify(changes));
}

main().catch((error: unknown) => core.setFailed(error instanceof Error ? error : String(error)));
