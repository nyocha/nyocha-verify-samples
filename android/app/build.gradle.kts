plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.example.verifydemo"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.example.verifydemo"
        // minSdk 24: below it Camera2's per-plane strides and the hardware
        // SENSOR_TIMESTAMP the engine fingerprints are both unreliable.
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "1.0"
    }

    kotlinOptions { jvmTarget = "17" }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    packaging {
        // x86_64 is the emulator slice. Keep it out of what you upload.
        // jniLibs { excludes += "**/x86_64/**" }
    }
}

dependencies {
    implementation("io.github.nyocha:nyocha-verify:0.1.0-alpha09")
    implementation("androidx.appcompat:appcompat:1.7.0")
}
