pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()

        // The SDK is served from a static Maven repository rather than Maven
        // Central. This one line is the whole difference.
        maven { url = uri("https://nyocha.github.io/maven") }
    }
}

rootProject.name = "nyocha-verify-android-sample"
include(":app")
