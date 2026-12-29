# iOS sample

Add the package in Xcode — **File → Add Package Dependencies** — with:

```
https://github.com/nyocha/nyocha-verify-swift
```

Choose **Exact Version** `0.1.0-alpha03`. Not "Up to Next Major": that skips
prereleases and resolves nothing while every published version is an `-alpha`.

Then add `NSCameraUsageDescription` to your Info.plist and drop
[`Sources/VerifyViewController.swift`](Sources/VerifyViewController.swift)
into your target.

Device only — the xcframework carries no simulator slice.
