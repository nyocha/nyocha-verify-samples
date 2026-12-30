// The whole integration: show the preview, start a session, await the outcome.
import 'package:flutter/material.dart';
import 'package:nyocha_verify/nyocha_verify.dart';
import 'package:permission_handler/permission_handler.dart';

void main() => runApp(const MaterialApp(home: VerifyPage()));

class VerifyPage extends StatefulWidget {
  const VerifyPage({super.key});

  @override
  State<VerifyPage> createState() => _VerifyPageState();
}

class _VerifyPageState extends State<VerifyPage> {
  NyochaSession? _session;
  String _status = 'starting';

  @override
  void initState() {
    super.initState();
    _run();
  }

  Future<void> _run() async {
    // The SDK checks camera permission and refuses without it. It never asks:
    // a permission dialog appearing mid-flow from a library is a conversion
    // problem, so requesting it stays yours. Await the answer before start --
    // starting first fails with "not granted", which reads like a bug.
    if (!await Permission.camera.request().isGranted) {
      setState(() => _status = 'camera access is required');
      return;
    }

    try {
      // No start button. This page exists because your flow sent the user
      // here, so the session begins as soon as permission is in hand.
      final session = await NyochaVerify.start(
        const LivenessConfig(
          // hybrid runs the prompted challenges on top of passive scoring.
          // lenient while evaluating -- balanced currently false-rejects
          // real faces.
          mode: Mode.hybrid,
          strictness: Strictness.lenient,
        ),
      );
      setState(() => _session = session);

      final outcome = await session.outcome;
      // outcome.proofToken    -> signed receipt of the capture
      // outcome.bestFrameJpeg -> the captured face, as JPEG bytes
      setState(() {
        _status = outcome.completion == Completion.live
            ? 'Verified'
            : 'Not verified: ${outcome.completion.name}';
      });
    } on NyochaException catch (e) {
      setState(() => _status = 'error: ${e.detail}');
    }
  }

  @override
  void dispose() {
    // Not closing holds the front camera for the life of the process.
    _session?.close();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black,
      body: Column(
        children: [
          // The preview draws the camera, the oval, the prompts and the
          // progress. Nothing else to wire.
          const Expanded(child: NyochaPreview()),
          Padding(
            padding: const EdgeInsets.all(12),
            child: Text(
              _status,
              style: const TextStyle(color: Colors.white),
            ),
          ),
        ],
      ),
    );
  }
}
