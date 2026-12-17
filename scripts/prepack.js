const { execFileSync } = require('node:child_process');

// Yarn 4 only runs prepack. npm runs prepare itself immediately afterwards.
if (process.env.npm_config_user_agent?.startsWith('yarn/')) {
  execFileSync(process.execPath, ['--run', 'prepare'], { stdio: 'inherit' });
}
