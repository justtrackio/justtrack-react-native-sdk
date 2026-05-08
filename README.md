# justtrack SDK

The [justtrack SDK](https://justtrack.io/) is a marketing SDK with full MMP (Mobile Measurement Partner) capabilities for your React Native application. It provides attribution, event tracking, ad revenue forwarding, in-app purchase tracking, retargeting, remote config, and more.

You can find the complete documentation at <https://docs.justtrack.io/sdk/overview/>.

## Requirements

| Property | Version |
|---|---|
| React Native | 0.71+ |
| iOS | 12.0+ |
| Android | API 21+ (Android 5.0) |
| Node.js | 18+ |

## Installation

You can install the justtrack SDK for React Native from npm using:

```bash
npm install react-native-justtrack-sdk --save
```

## Usage

```typescript
import * as JustTrackSdk from 'react-native-justtrack-sdk';

await new JustTrackSdk.JusttrackSdkBuilder(apiToken).initialize();
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for details on the project structure, prerequisites, quality checks, and contribution workflow.

## Support

If you have any problems or issues with the SDK, feel free to reach out directly via [support@justtrack.io](mailto:support@justtrack.io).

## License

This project is licensed under the MIT License. See the [LICENSE](packages/sdk/LICENSE) file for details.
