# justtrack React Native SDK Changelog

## Version 8.0.0 (Sep 15, 2026)

- Promoted 8.0.0-rc1 to stable, with no additional changes.

## Version 8.0.0-rc1 (Aug 06, 2026)

- Added global dimensions via `setGlobalDimension0()`, `setGlobalDimension1()` and
  `setGlobalDimension2()`. Values persist across app launches and are automatically attached to
  every event as `jt_global_0`, `jt_global_1` and `jt_global_2`. Pass `null` to clear a dimension.
- Added `.withEnableConnectionTracking()` to the SDK builder. When enabled, every tracked event
  carries a `jt_connection_type` dimension with the value `online` or `offline`. Disabled by default.
- Added a `JtPurchaseAction` type (`'click' | 'view'`) and a typed `JtPurchaseEvent` constructor
  overload that accepts it, so the supported actions are discoverable from the types.
- Updated Android native SDK to 8.0.0-rc1.
- Updated iOS native SDK to 8.0.0-rc1.
- `AttributionCampaign.id` is now a `string` and carries the campaign's external ID.
  It previously inherited a numeric `id` from `AttributionNamed`.
- Event values are now classified by their shape instead of with `instanceof`. A `Money` or `Value`
  that did not come from this exact copy of the package — a plain object, a value restored from
  JSON, or an instance from a second copy of the package in the bundle — is now recognised instead
  of being published without its value.
- Android: added support for Google Play Billing Library 8.x.
- Removed `getTestGroupId()`. Use remote config or `setExperimentVariant()` for
  experiment handling.
- Removed `type` from the attribution data.

## Version 7.1.2 (Jul 24, 2026)

### Android
- Updated Android native SDK to 7.1.3.
- Fixed background service reporting an incorrect SDK version.

## Version 7.1.1 (Jun 09, 2026)

### Android
- Updated Android native SDK to 7.1.1.
- Added background syncing of events.
- The SDK now removes stale assignments after .fetch() completes.

### iOS
- Updated iOS native SDK to 7.1.1.
- Bumped the version to keep it aligned with the Android SDK version. No functional changes included in this release.

## Version 7.1.0 (Mar 06, 2026)

### Added

- Added `.track()` method for publishing events. `.publishEvent()` is now deprecated.
- Added remote config support with experiment assignments via `.getRemoteConfig()`.
- Added `.withServerUrl()` to the SDK builder to configure a custom backend URL.
- Added new dimensions for event tracking.
- Added `.withLoggingEnabled()` to the SDK builder.
- Added jt_action type for JtProgressionEvent.
- Added view and click action types for JtPurchaseEvent.
- Added integration adapters for Meta and Google ODM.
- Added `.withApplicationId()` and `.withApplicationVersion()` to the SDK builder for custom package name and version

### Changed

- Updated Android native SDK to 7.1.0.
- Updated iOS native SDK to 7.1.0.
- Updated Firebase adapter to 1.0.3.
- Updated Meta adapter to 1.0.0.
- Updated AppLovin adapter to 2.0.3.

### Bug-Fixes

- Fixed missing spec adapter file for iOS new architecture.
- Fixed forwardAdImpression issue.
- Fixed log output not displaying correctly.

## Version 6.0.0 (Jan 23, 2026)

### Added

- Support adapter for Applovin: https://www.npmjs.com/package/justtrack-adapter-applovin
- Support adapter for Ironsource: https://www.npmjs.com/package/justtrack-adapter-ironsource
- Support adapter for Firebase: https://www.npmjs.com/package/justtrack-adapter-firebase

### Changed

- Updated Android SDK to 6.0.0.
- Updated iOS SDK to 6.0.0.

### Removed

- Removed automatic support for third-party integrations. Third-party SDKs (e.g. AppLovin, ironSource, Firebase) are no longer integrated automatically. Developers must explicitly install and configure the required adapter packages.

## Version 5.0.1 (Jun 10, 2025)

### Changed

- Updated Android SDK to 5.0.1.
- Updated iOS SDK to 5.0.1.

## Version 5.0.0 (May 13, 2025)

### Added

- Extended support for user data privacy by introducing new methods.
- Enabled verbatimModuleSyntax and fixed type-only imports.

### Removed

- Removed `Recruiter` from `getAttribution()`.
- Removed playtime calculation.
- Removed multiple predefined events.

### Changed

- All predefined event classes have been renamed, some have been removed or merged. See the latest predefined event page for more information.
- Deprecated `createAffiliateLink()`.
- Renamed `getUserId()` to `getJusttrackUserId()` and deprecated it.
- Renamed `setCustomUserId()` to `setUserId()`.
- Renamed `installId` to `installInstanceId`.
- Renamed `Attribution.getNetwork()` to `Attribution.getPartner()`.
- Renamed `AdImpression.format` to `AdImpression.unit`.
- Firebase integration no longer enabled by default.

## Version 4.8.0 (Mar 19, 2025)

### Changed

- Updated Android SDK to 4.8.0.
- Updated iOS SDK to 4.8.0.

## Version 4.7.0 (January 22, 2025)

### Fixed

- Fixed `createAffiliateLink` for iOS.

### Added

- Add support for iOS's StoreKit 2.

## Version 4.6.1 (November 5, 2024)

### Changed

- Updated Android SDK to 4.6.1.
- Updated iOS SDK to 4.6.1.

## Version 4.6.0 (October 22, 2024)

### Changed

- Updated Android SDK to 4.6.0.
- Updated iOS SDK to 4.6.0.
- Fix namespace for Android native module `to io.justtrack.reactnative`.
- Updated UpdateCode.sh to support semantic versioning.

### Fixed

- Fixed codegenConfig type to `all` instead of `modules`.

## Version 4.5.6 (22th July 2024)

### Changed

- Updated Android SDK to 4.5.6.
- Updated iOS SDK to 4.5.6.

## Version 4.5.5 (13th June 2024)

### Changed

- Updated Android SDK to 4.5.5.
- Updated iOS SDK to 4.5.5.

## Version 4.5.4 (3rd June 2024)

### Changed

- Updated Android SDK to 4.5.4.
- Updated iOS SDK to 4.5.4.
- Increase React Native version to 0.74.

## Version 4.5.3 (3rd May 2024)

### Changed

- Updated Android SDK to 4.5.3.
- Updated iOS SDK to 4.5.3.

## Version 4.5.2 (9th April 2024)

### Added

- Added SDK builder `JusttrackSdkBuilder` for initializing the SDK.

### Changed

- Updated Android SDK to 4.5.2.
- Updated iOS SDK to 4.5.2.

## Version 4.5.1 (5th February 2024)

### Changed

- Updated Android SDK to 4.5.1.
- Updated iOS SDK to 4.5.1.

## Version 4.5.0 (21st December 2023)

### Added

- Added iOS SDK at version 4.5.0. The package now supports both Android and iOS.

### Changed

- Updated Android SDK to 4.5.0.
- The `UserEvent` classes have been changed such that you can now submit named custom dimensions instead of dimensions custom1/2/3.
- All predefined event classes have been renamed, some have been removed or merged. See the migration guide you received for more details.
- `forwardAdImpression` now requires you to construct an `AdImpression` object instead of passing individual parameters.
- The new React Native architecture is now supported as well.

## Version 4.4.1 (30th August 2023)

### Changed

- Updated Android SDK to 4.4.1.
- `IronSourceUserIdSource` has been renamed to `UserIdSource`.

## Version 4.4.0 (14th July 2023)

### Added

- Added `getUserId` to provide the justtrack user id directly.

### Changed

- Updated Android SDK to 4.4.0.
- Renamed `attributeUser` to `getAttribution`.
- Renamed `getAffiliateLink` to `createAffiliateLink`.
- Renamed `publishFirebaseAppInstanceId` to `setFirebaseAppInstanceId`.

### Removed

- Removed the exception classes `AffiliateLinkFailed` and `AttributeUserFailed`.
- Removed `getCachedAttribution`. Use `getUserId` or `getAttribution` instead.

## Version 4.3.8 (29th March 2023)

### Added

- You can now provide a custom user id to the backend.
- The SDK can now automatically track in-app purchases. This is enabled by default.

### Changed

- Updated Android SDK to 4.3.8.
- You can now attach a currency to the events you are sending.
- If you are forwarding ad impressions, you now have to specify the currency for the revenue of the event.
- The integration with IronSource was changed to allow specifying the user id source.
- `AdUnit` was renamed to `AdFormat`.

### Removed

- `getSdk` was removed from `JustTrackSdkModule`. Use `JustTrack.getInstance` instead.

## Version 4.3.2 (4th August 2022)

### Changed

- Updated Android SDK to 4.3.2.

## Version 4.3.1 (7th July 2022)

### Changed

- Updated Android SDK to 4.3.1.

## Version 4.3.0 (6th May 2022)

### Changed

- Updated Android SDK to 4.3.0.

## Version 4.2.9 (1st April 2022)

### Added

- The SDK now provides methods to integrate with Firebase.

### Changed

- Updated Android SDK to 4.2.9.
- Renamed all occurrences of the Firebase instance id to Firebase app instance id. For example, `publishFirebaseInstanceId` is now called `publishFirebaseAppInstanceId`.

## Version 4.2.4 (12th November 2021)

### Added

- The SDK now provides methods to get the advertiser id of the user and the test group id of the user.

### Changed

- Updated Android SDK to 4.2.4.

## Version 4.2.3 (26th August 2021)

### Changed

- Updated Android SDK to 4.2.3.

## Version 4.2.2 (2nd August 2021)

### Changed

- Updated Android SDK to 4.2.2.

## Version 4.2.1 (28th July 2021)

### Changed

- Updated Android SDK to 4.2.1.

## Version 4.2.0 (25th June 2021)

### Changed

- Updated Android SDK to 4.2.0.
- When supplying a tracking id, you now also have to provide the source of that id.

### Removed

- Removed ability to publish events in real time again.

## Version 4.1.1 (18th May 2021)

### Added

- Added ability to send events in real time.

### Changed

- Updated Android SDK to 4.1.1.

## Version 4.1.0 (18th May 2021)

### Changed

- Updated Android SDK to 4.1.0.

## Version 4.0.1 (30th April 2021)

### Changed

- Updated Android SDK to 4.0.1.

### Bug-Fixes

- Fixed predefined events to publish their custom parameters with the correct dimensions.

## Version 4.0.0 (26th April 2021)

### Changed

- The implementation for standard events changed significantly. Each standard event now has an associated class
  and should be created via an instance of this class. Events can still be published from a single string, though.
- Standard events now carry built-in dimensions next to the three custom dimensions.
- `publishEvent` was simplified and now accepts any user event instance instead of creating it with multiple methods
  for the different cases.
- The justtrack SDK is now licensed under the MIT license.
- There is now a short delay before sending user events to batch them.
- Added the current version name (if available) to the app version send to the backend.

### Added

- Added `JustTrackError` class on JavaScript side to better represent errors. All promises returned by the SDK
  should throw that error in case of an error.
- Added `UserEvent` class to collect all details of a user event.
- Added the `EventDetails` class to group event name, category, element, and action. Only the event name is mandatory.

### Removed

- Removed units for level, currency, and average count.
- Removed `publishRichEvent` and `publishUnitEvent` functions.

## Version 3.2.0 (6th April 2021)

### Changed

- Added campaign type and incent flag on channel to attribution response.
- Changed retargeting parameters to carry an URI instead of an URL (i.e., renamed the property).

### Added

- Added support for a preliminary retargeting result. This allows you to already display some welcome
  screen while the SDK is still waiting for the retargeting attribution to be confirmed by the justtrack
  backend (as this can take a few seconds). Added therefore `getPreliminaryRetargetingParameters` and
  `registerPreliminaryRetargetingParametersListener` as well as the corresponding result types.

### Bug-Fixes

- `registerAttributionListener` no longer calls the listener with `AttributionData` objects whose `createdAt`
  field is a `number` instead of a `Date`.

## Version 3.1.0 (17th March 2021)

### Changed

- The SDK now fetches the attribution again after 5 seconds (default, can be changed) after a
  re-attribution opportunity was detected.

### Added

- Added `reFetchReAttributionDelaySeconds` to the SDK options.

## Version 3.0.1 (23rd February 2021)

### Bug-Fixes

- Converted reference held by the RN module to a strong one to avoid the SDK getting deallocated too early.

## Version 3.0.0 (22nd February 2021)

### Changed

- The SDK now waits for some time before retrying requests.
- Allow the advertiser id to be missing if we have a tracking id.
- Renamed various parts of the attribution response:
  - `uuid` -> `userId`
  - `subId` -> `sourceId`
  - `subAppId` -> `sourceBundleId`
  - `adSetId` -> `adsetId` (small S)
- Added recruiter.userId, recruiter.platform, installId, userType, sourcePlacement to the attribution response
- Updated okhttp dependency to 3.14.9 and play-services-ads dependency to 19.7.0
- Starting with this version, you have to implement `Activity#onNewIntent(Intent)` to allow the SDK
  to detect receiving intents while the app is already running. There is an `IntentHandlingReactActivity` which
  implements this and extends `ReactActivity` available to use.
- The `JustTrackSdkModule` has been rewritten from Kotlin to Java.

### Added

- Initializing the SDK now can take an options object instead of the tracking id.
  There you can set (besides the tracking id) the `inactivityTimeFrame` and `reAttributionTimeFrame`.
- Added `getRetargetingParameters` to the `JustTrackSdk` interface. It provides the retargeting parameters
  the app was started with (if any, otherwise `null`).
- Added `registerAttributionListener` and `registerRetargetingParametersListener` to the SDK.

### Bug-Fixes

- Fixed wrong ad unit names in IronSource integration.

## Version 2.4.0 (8th December 2020)

### Added

- Added `integrateWithIronSource()`.

### Changed

- `init()` now takes an optional second argument specifying the tracking id of the user (e.g., the Appsflyer id).

## Version 2.3.3 (22th October 2020)

### Changed

- The Logger interface was changed and supports additional fields now.
- The SDK now automatically sends logs to the justtrack backend.
- The SDK now sends additional information about the install referrer to the backend.

### Bug-Fixes

- The SDK now correctly reports the Version of the app upon install.
- Fixed a problem with `publishFirebaseInstanceId` not resolving (RN only).

## Version 2.3.2 (8th October 2020)

### Added

- Added setFirebaseInstanceId and publishFirebaseInstanceId methods to forward a firebase id to the
  justtrack backend.

## Version 2.3.1 (17th September 2020)

### Changed

- The SDK now automatically publishes SESSION_APP_OPEN events each time the SDK detects an app launch.

## Version 2.3.0 (7th September 2020)

### Added

- Added getCachedAttribution method.

### Changed

- Updated native SDK to 2.3.0
- An attribution now includes the campaign name, subId, subAppId, adSetId, recruiter, and createdAt fields.
