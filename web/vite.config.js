import { defineConfig } from 'vite';

export default defineConfig({
  worker: {
    // The SDK runs the engine in a Worker that imports the WASM glue, so the
    // bundle has to code-split -- and Vite's default worker format, 'iife',
    // cannot. Without this line the build fails with:
    //
    //   Invalid value "iife" for option "worker.format"
    //   UMD and IIFE output formats are not supported for code-splitting builds
    //
    // which names neither the SDK nor the Worker, so it is worth knowing in
    // advance. Dev server works either way; only `vite build` breaks.
    format: 'es',
  },
});
