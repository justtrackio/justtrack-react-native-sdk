# Contributing to justtrack SDK

Thank you for your interest in contributing to the justtrack SDK. This document provides guidelines and instructions for contributing to this project.

## Project Structure

- `packages/sdk/` - Main React Native SDK module
- `packages/integrations/` - Integration adapter modules (AppLovin, Firebase, IronSource, Google ODM)
- `packages/config/` - Shared configuration files (ESLint, Prettier, TypeScript)
- `example/` - Example React Native application
- `scripts/` - Helper scripts

## Prerequisites

- Node.js (see `.nvmrc` for the recommended version)
- Yarn 4.x (included via `packageManager` in `package.json`)
- Xcode (latest stable version recommended, for iOS)
- Android Studio (latest stable version recommended, for Android)
- CocoaPods (for iOS dependencies)

## Setup

1. Install dependencies:

   ```bash
   yarn install
   ```

2. Build all packages:

   ```bash
   yarn build
   ```

## Code Quality

Before submitting changes, make sure your code passes all quality checks:

### Linting and Formatting

```bash
yarn lint:fix
```

### Type Checking

```bash
yarn typecheck
```

### Running Tests

Unit tests with coverage:

```bash
yarn sdk test:coverage
```

### Switching to New/Old Architecture

For Android: Changing the newArchEnabled=boolean in gradle.properties
For iOS: Toggle ENV['RCT_NEW_ARCH_ENABLED'] to '1' in example app podfile and delete current podfile.lock

## How to Contribute

1. Fork the repository.
2. Create a feature branch from `main`:

   ```bash
   git checkout -b feature/your-feature-name
   ```

3. Make your changes.
4. Ensure all linting, formatting, type checking, and tests pass.
5. Commit your changes with a clear, descriptive commit message.
6. Push your branch and open a merge request.

## Reporting Issues

If you find a bug or have a feature request, please open an issue with:

- A clear and descriptive title
- Steps to reproduce the issue (for bugs)
- Expected vs actual behavior
- SDK version, React Native version, and platform (iOS/Android)

## License

By contributing to this project, you agree that your contributions will be licensed under the [MIT License](LICENSE).
