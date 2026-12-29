// The whole integration: open the camera, load the engine, run a session.
import { createLiveness, checkSupport } from '@nyocha/verify-web';

const video = document.querySelector('#preview');
const status = document.querySelector('#status');
const button = document.querySelector('#verify');

// Gate the button on support rather than discovering it mid-flow. The engine
// needs WebAssembly SIMD; a browser without it should never get as far as a
// permission prompt.
//
// Not a top-level await: that forces every bundler target to es2022, and
// Vite's default target rejects it outright at build time.
checkSupport().then((support) => {
  if (!support.supported) {
    status.textContent = `Not supported: ${support.reasons.join(', ')}`;
    button.disabled = true;
  }
});

button.addEventListener('click', async () => {
  button.disabled = true;
  status.textContent = 'Starting the camera';

  // The SDK does not call getUserMedia. A permission prompt raised by a
  // library, mid-flow, is a conversion problem -- so the stream is yours to
  // open and yours to stop.
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: 'user', width: 1280, height: 720 },
  });
  video.srcObject = stream;
  await video.play();

  status.textContent = 'Loading the engine';

  // ~3 MB of models is fetched here, not at page load -- so keep this call
  // behind the user actually choosing to verify and it stays off your
  // initial load entirely.
  const liveness = await createLiveness({
    wasmUrl: '/nyocha/liveness.wasm',
    mode: 'hybrid',
    // Lenient while evaluating: balanced currently false-rejects real faces.
    strictness: 'lenient',
  });

  try {
    status.textContent = 'Follow the prompts';
    const result = await liveness.run(video);

    // result.proofToken -> verify on your backend. A token checked in the
    // browser proves nothing: the browser is what you are establishing
    // trust in.
    status.textContent = result.isLive
      ? 'Verified'
      : `Not verified (completion ${result.completion})`;
  } finally {
    liveness.dispose();
    stream.getTracks().forEach((track) => track.stop());
    button.disabled = false;
  }
});
