package io.justtrack.reactnative;

class SdkNotInitialized extends Exception {
  SdkNotInitialized() {
     super("SDK has not yet been initialized.");
  }
}
