import AVFoundation
import NyochaVerify
import UIKit

/// The whole integration: add the preview, ask for the camera, start a session.
final class VerifyViewController: UIViewController {

    private let preview = NyochaPreviewView()

    override func viewDidLoad() {
        super.viewDidLoad()

        preview.frame = view.bounds
        preview.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        view.addSubview(preview)

        // The SDK checks camera authorization and refuses without it. It never
        // asks: a permission dialog appearing mid-flow from a library is a
        // conversion problem, so when it is requested stays yours.
        switch AVCaptureDevice.authorizationStatus(for: .video) {
        case .authorized:
            startVerification()
        case .notDetermined:
            AVCaptureDevice.requestAccess(for: .video) { [weak self] granted in
                // Start only once the user has answered. Starting before that
                // fails with "not granted", which reads like a bug and is not.
                DispatchQueue.main.async {
                    granted ? self?.startVerification() : self?.show("Camera access is required")
                }
            }
        default:
            show("Camera access is required")
        }
    }

    private func startVerification() {
        // No start button. The user is on this screen because your flow put
        // them here, so the session begins immediately.
        do {
            try Nyocha.start(
                config: LivenessConfig(
                    // HYBRID runs the prompted challenges on top of passive
                    // scoring. LENIENT while evaluating -- BALANCED currently
                    // false-rejects real faces.
                    mode: .hybrid,
                    strictness: .lenient
                ),
                delegate: self
            )
            // Nothing to wire: the preview finds the capture session itself
            // once start() opens the camera.
        } catch {
            show("Could not start: \(error)")
        }
    }

    private func show(_ message: String) {
        preview.finish(passed: false, message: message)
    }
}

extension VerifyViewController: Nyocha.Delegate {

    func nyochaVerify(didObserve result: FrameResult) {
        // Called at camera rate. Hand it to the preview and it draws the oval,
        // the prompts and the progress for you.
        preview.update(with: result)
    }

    func nyochaVerify(didComplete outcome: Outcome) {
        // outcome.proofToken    -> signed receipt of the capture
        // outcome.bestFrameJpeg -> the captured face, as JPEG data
        let passed = outcome.completion == .live
        preview.finish(
            passed: passed,
            message: passed ? "Verified" : "Not verified"
        )
    }

    func nyochaVerify(didFailWith error: NyochaError) {
        show("Error: \(error)")
    }
}
