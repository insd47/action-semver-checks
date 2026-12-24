import * as exec from '@actions/exec';

export async function latestReleaseTag(): Promise<string | null> {
  // Shallow clones omit tags and look the same as a repo with no releases.
  if ((await git('rev-parse', '--is-shallow-repository'))?.trim() === 'true') {
    throw new Error('Shallow clone detected; release tags may be missing. Check out with fetch-depth: 0.');
  }

  const tags = await git('tag', '--list', 'v*', '--sort=-v:refname', '--merged', 'HEAD');

  // Ignore floating tags (e.g. v1) and prereleases.
  return tags?.split('\n').find((tag) => /^v\d+\.\d+\.\d+$/.test(tag)) ?? null;
}

export async function fileAt(ref: string, path: string): Promise<string> {
  const content = await git('show', `${ref}:${path}`);
  if (content === null) throw new Error(`Could not read ${path} at ${ref}.`);

  return content;
}

async function git(...args: string[]): Promise<string | null> {
  const { exitCode, stdout } = await exec.getExecOutput('git', args, { silent: true, ignoreReturnCode: true });

  return exitCode === 0 ? stdout : null;
}
