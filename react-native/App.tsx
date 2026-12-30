// The whole integration: mount the preview, start a session.
import React, {useEffect, useState} from 'react';
import {PermissionsAndroid, Platform, SafeAreaView, StyleSheet, Text} from 'react-native';
import {
  NyochaPreview,
  start,
  isLive,
  Mode,
  Strictness,
  type Outcome,
} from '@nyocha/verify-react-native';

/**
 * The SDK checks camera permission and refuses without it. It never asks --
 * a permission dialog appearing mid-flow from a library is a conversion
 * problem -- so the host app requests it and waits for the answer.
 *
 * On iOS the Info.plist NSCameraUsageDescription prompt is raised by the
 * system the first time the capture session opens.
 */
async function ensureCamera(): Promise<boolean> {
  if (Platform.OS !== 'android') {
    return true;
  }
  const granted = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.CAMERA,
  );
  return granted === PermissionsAndroid.RESULTS.GRANTED;
}

export default function App(): React.JSX.Element {
  const [status, setStatus] = useState('starting');

  useEffect(() => {
    let cancelled = false;

    (async () => {
      if (!(await ensureCamera())) {
        setStatus('camera access is required');
        return;
      }
      if (cancelled) {
        return;
      }

      // No start button: this screen exists because your flow sent the user
      // here, so the session begins as soon as permission is in hand.
      await start(
        {
          // HYBRID runs the prompted challenges on top of passive scoring.
          // LENIENT while evaluating -- BALANCED currently false-rejects
          // real faces.
          mode: Mode.HYBRID,
          strictness: Strictness.LENIENT,
        },
        {
          onFrame: () => {
            // Called at camera rate. The preview already draws the oval,
            // the prompts and the progress, so there is nothing you must do.
          },
          onComplete: (outcome: Outcome) => {
            if (cancelled) {
              return;
            }
            // outcome.proofToken          -> signed receipt of the capture
            // outcome.bestFrameJpegBase64 -> the captured face
            // isLive(), not a comparison. Completion is a frozen const
            // object of numbers with no reverse mapping, so both
            // `=== 'LIVE'` and `Completion[outcome.completion]` fail
            // silently rather than loudly.
            setStatus(
              isLive(outcome.completion)
                ? 'Verified'
                : `Not verified (completion ${outcome.completion})`,
            );
          },
          onError: (code: number, detail: string) =>
            !cancelled && setStatus(`error ${code}: ${detail}`),
        },
      );
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <SafeAreaView style={styles.root}>
      <NyochaPreview style={styles.preview} />
      <Text style={styles.status}>{status}</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: '#000'},
  preview: {flex: 1},
  status: {color: '#fff', textAlign: 'center', padding: 12},
});
