/** Chromium arguments for WebGL: the real graphics chip on a Mac, a software renderer elsewhere, such as in CI. */
export const GPU = process.platform === 'darwin' ? ['--use-angle=metal', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
