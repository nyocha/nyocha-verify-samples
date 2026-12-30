package com.example.verifydemo

import android.Manifest
import android.content.pm.PackageManager
import android.os.Bundle
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import com.nyocha.verify.FrameResult
import com.nyocha.verify.LivenessConfig
import com.nyocha.verify.Mode
import com.nyocha.verify.NyochaVerify
import com.nyocha.verify.NyochaVerifyView
import com.nyocha.verify.Strictness

/**
 * The whole integration: add the view, ask for the camera, start a session.
 */
class MainActivity : AppCompatActivity() {

    private lateinit var verify: NyochaVerifyView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        verify = NyochaVerifyView(this)
        setContentView(verify)

        // The SDK checks camera permission and refuses without it. It never
        // asks: a permission dialog appearing mid-flow from a library is a
        // conversion problem, so when and how it is requested stays yours.
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA)
            == PackageManager.PERMISSION_GRANTED
        ) {
            startVerification()
        } else {
            ActivityCompat.requestPermissions(this, arrayOf(Manifest.permission.CAMERA), 1)
        }
    }

    override fun onRequestPermissionsResult(
        requestCode: Int,
        permissions: Array<out String>,
        grantResults: IntArray,
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (grantResults.firstOrNull() == PackageManager.PERMISSION_GRANTED) {
            // Start only now. Starting before the user has answered fails with
            // "not granted", which reads like a bug and is not one.
            startVerification()
        } else {
            Toast.makeText(this, "Camera access is required", Toast.LENGTH_LONG).show()
        }
    }

    private fun startVerification() {
        // No start button. The user is on this screen because your flow put
        // them here, so the session begins immediately.
        verify.start(
            LivenessConfig(
                // HYBRID runs the prompted challenges on top of passive
                // scoring. PASSIVE scores silently and asks for nothing.
                mode = Mode.HYBRID,
                // LENIENT while evaluating: BALANCED currently false-rejects
                // real faces. See the release notes.
                strictness = Strictness.LENIENT,
            ),
            object : NyochaVerify.Listener {
                override fun onFrame(result: FrameResult) {
                    // Called at camera rate. The view already draws guidance,
                    // the oval and the prompts, so there is nothing you must
                    // do here. Keep it cheap if you do anything at all.
                }

                override fun onComplete(outcome: NyochaVerify.Outcome) {
                    if (outcome.isLive) {
                        // outcome.proofToken    -> signed receipt of the capture
                        // outcome.bestFrameJpeg -> the captured face as JPEG
                        Toast.makeText(this@MainActivity, "Verified", Toast.LENGTH_SHORT)
                            .show()
                    } else {
                        Toast.makeText(
                            this@MainActivity,
                            "Not verified: ${outcome.completion}",
                            Toast.LENGTH_LONG,
                        ).show()
                    }
                }

                override fun onError(status: Int, detail: String) {
                    Toast.makeText(this@MainActivity, "Error $status: $detail", Toast.LENGTH_LONG)
                        .show()
                }
            },
        )
    }

    override fun onDestroy() {
        verify.close()
        super.onDestroy()
    }
}
