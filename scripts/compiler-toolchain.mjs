import { spawnSync } from 'node:child_process';

// WSL is optional. Paths passed to a Linux compiler must use its filesystem view.
export function createToolchain({ compiler = process.env.CXX || 'g++',
  distro = process.env.CXX_WSL_DISTRO } = {}) {
  if (distro && process.platform !== 'win32') throw new Error('WSL requires a Windows host.');
  const prefix = distro ? ['-d', distro, '--'] : [];
  function linuxPath(file) {
    if (!distro) return file;
    const result = spawnSync('wsl.exe', [...prefix, 'wslpath', '-a', '-u', file.replace(/\\/g, '/')],
      { encoding: 'utf8', timeout: 30000 });
    if (result.status !== 0) throw new Error('Cannot translate path: ' + file);
    return result.stdout.trim();
  }
  const options = opts => ({ encoding: 'utf8', timeout: 30000, maxBuffer: 2 * 1024 * 1024, ...opts });
  return {
    description: { compiler, distro: distro || null, targetOS: distro ? 'linux' : process.platform },
    run(args, opts = {}) {
      const translated = args.map((arg, i) => distro && i && args[i - 1] === '-o' ? linuxPath(arg) : arg);
      return distro
        ? spawnSync('wsl.exe', [...prefix, compiler, ...translated], options(opts))
        : spawnSync(compiler, translated, options(opts));
    },
    execute(file, opts = {}) {
      return distro
        ? spawnSync('wsl.exe', [...prefix, linuxPath(file)], options(opts))
        : spawnSync(file, [], options(opts));
    }
  };
}
