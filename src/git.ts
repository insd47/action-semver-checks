import * as exec from '@actions/exec';

async function git(...args: string[]): Promise<string | null> {
  const { exitCode, stdout } = await exec.getExecOutput('git', args, { silent: true, ignoreReturnCode: true });

  return exitCode === 0 ? stdout : null;
}

export async function shallowClone(): Promise<boolean> {
  return (await git('rev-parse', '--is-shallow-repository'))?.trim() === 'true';
}

export async function latestReleaseTag(): Promise<string | null> {
  const tags = await git('tag', '--list', 'v*', '--sort=-v:refname', '--merged', 'HEAD');

  // Ignore floating tags (e.g. v1) and prereleases.
  return tags?.split('\n').find((tag) => /^v\d+\.\d+\.\d+$/.test(tag)) ?? null;
}

export function fileAt(ref: string, path: string): Promise<string | null> {
  return git('show', `${ref}:${path}`);
}
