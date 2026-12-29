# Nyocha Verify — samples

Minimal, working integrations for every platform the SDK ships on. Each one
installs the SDK the way you would, from the public registry — no local paths,
no checked-out engine.

The SDK itself is documented at
[nyocha-verify-releases](https://github.com/nyocha/nyocha-verify-releases).

| Sample | Install | Verified |
|---|---|---|
| [android](android) | `io.github.nyocha:nyocha-verify:0.1.0-alpha09` | Builds; APK carries the natives and model weights |
| [ios](ios) | SwiftPM, `nyocha-verify-swift` at `0.1.0-alpha03` | Type-checks against the published xcframework |
| [react-native](react-native) | `@nyocha/verify-react-native@0.1.0-alpha.5` | Type-checks against the published package |
| [web](web) | `@nyocha/verify-web@0.1.0-alpha.5` | — |
| [flutter](flutter) | **Plugin not published yet** | Analyzes against the plugin |

## The shape of every integration

Three steps on all five platforms:

1. **Add the view.** Android `NyochaVerifyView`, iOS `NyochaPreviewView`,
   React Native `<NyochaPreview>`, Flutter `NyochaPreview`. It draws the
   camera, the framing oval, the prompts and the result.
2. **Ask for the camera yourself, and wait for the answer.** The SDK checks
   permission and refuses without it, but never asks — a permission dialog
   raised mid-flow by a library is a conversion problem. Starting before the
   user has answered fails with "not granted", which reads like a bug.
3. **Start.** There is no start button anywhere in the SDK: the user is on
   that screen because your flow put them there.

Web is the exception to step 1 — you supply the `<video>` element and the
`MediaStream`, and the SDK reads frames from it.

## Two things that will bite you

**Use `lenient` while evaluating.** `balanced` currently false-rejects real
faces. Every sample here sets it.

**Verify the proof token on your backend, never on the device.** A token
checked on the device proves nothing: the device is the thing you are
establishing trust in. Reference verifiers for Node, Python, Go and PHP ship
with the SDK.

## Licence

These samples are published so you can copy them. The SDK is proprietary and
runs unlicensed on any device or domain, indefinitely — but unlicensed builds
carry a `TEST MODE` watermark and stamp every proof receipt `sandbox`, which a
production verifier refuses.

Going to production needs a lease: **nyochalens@gmail.com**
