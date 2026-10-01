import React, { useEffect, useState } from "react";
import {
  Platform,
  SafeAreaView,
  ScrollView,
  View,
  Text,
  Button,
  Switch,
  TextInput,
  NativeModules,
} from "react-native";
import { requestTrackingPermission } from "react-native-tracking-transparency";
import HomePage from "./HomePage";
import globalStyles from "./styles";

enum Screen {
  InitScreen,
  PrivacySetup,
  HomeScreen,
}

/**
 * Shared wrapper for the setup screens: keeps content clear of the system bars and
 * scrollable, so nothing is stranded off-screen on smaller devices.
 */
const Screens: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <SafeAreaView style={globalStyles.tabsRoot}>
    <ScrollView
      contentContainerStyle={globalStyles.tabsScroll}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  </SafeAreaView>
);

export default function App() {
  const [currentScreen, setCurrentScreen] = useState(Screen.InitScreen);
  const [isManual, setIsManual] = useState<boolean>(false);
  const [isAutoIAPTracking, setIsAutoIAPTracking] = useState<boolean>(true);
  const [isLoggingEnabled, setIsLoggingEnabled] = useState<boolean>(true);
  const [isConnectionTrackingEnabled, setIsConnectionTrackingEnabled] =
    useState<boolean>(true);
  const [packageName, setPackageName] = useState<string>("");
  const [applicationVersionName, setApplicationVersionName] =
    useState<string>("");
  const [applicationVersionCode, setApplicationVersionCode] =
    useState<string>("");

  const logArchitecture = () => {
    const isTurbo = typeof (global as any).__turboModuleProxy === "function";
    const isFabric = !!(global as any).nativeFabricUIManager;
    const isNewArch = isTurbo && isFabric;

    console.log({ NewArch: isNewArch, Fabric: isFabric, Turbo: isTurbo });
  };

  const init = async () => {
    if (Platform.OS === "android") {
      setCurrentScreen(Screen.PrivacySetup);
    }
  };

  const start = async (requestATT: boolean) => {
    logArchitecture();

    const delay = (ms: number) =>
      new Promise((resolve) => setTimeout(resolve, ms));

    if (requestATT) {
      const trackingPromise = requestTrackingPermission().then(
        (trackingStatus) => {
          console.log("ATT tracking status " + trackingStatus);
          return true;
        },
      );

      // Create a promise for the delay
      const delayPromise = delay(5000);

      // Wait for whichever completes first
      await Promise.race([trackingPromise, delayPromise]);
    }

    // Set the current screen
    setCurrentScreen(Screen.PrivacySetup);
  };

  const requestWithDelay = async () => {
    const delay = (ms: number) =>
      new Promise((resolve) => setTimeout(resolve, ms));

    await delay(3000);

    await requestTrackingPermission();

    // Set the current screen
    setCurrentScreen(Screen.PrivacySetup);
  };

  const requestATTAndInitializedSDKSameTime = async () => {
    requestTrackingPermission();
    setCurrentScreen(Screen.PrivacySetup);
  };

  const runWithManualStart = async (manualStart: boolean) => {
    setIsManual(manualStart);
    setCurrentScreen(Screen.HomeScreen);
  };

  useEffect(() => {
    init();
    logArchitecture();
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadVersionInfo = async () => {
      type ExampleAppInfoModule = {
        getVersionInfo: () => Promise<{
          versionName?: string | null;
          versionCode?: string | null;
          packageName?: string | null;
        }>;
      };

      const module = (
        NativeModules as { ExampleAppInfo?: ExampleAppInfoModule }
      ).ExampleAppInfo;

      if (!module?.getVersionInfo) {
        if (isMounted) {
          setPackageName((current) => current || "io.justtrack.example");
          setApplicationVersionName((current) => current || "1.0");
          setApplicationVersionCode((current) => current || "1");
          console.error("ExampleAppInfo native module is not available");
        }
        return;
      }

      try {
        const info = await module.getVersionInfo();
        if (!isMounted) {
          return;
        }
        setPackageName((current) => current || (info.packageName ?? ""));
        setApplicationVersionName(
          (current) => current || (info.versionName ?? ""),
        );
        setApplicationVersionCode(
          (current) => current || (info.versionCode ?? ""),
        );
      } catch (error) {
        if (isMounted) {
          setPackageName((current) => current || "io.justtrack.example");
          setApplicationVersionName((current) => current || "1.0");
          setApplicationVersionCode((current) => current || "1");
        }
        console.error("Failed to load version info", error);
      }
    };

    loadVersionInfo();

    return () => {
      isMounted = false;
    };
  }, []);

  const renderInitScreen = () => (
    <Screens>
      <View style={globalStyles.container}>
        <Text style={globalStyles.title}>Initialize Application</Text>
        <View style={globalStyles.tab}>
          <Button title="Request ATT Before SDK" onPress={() => start(true)} />
        </View>
        <View style={globalStyles.tab}>
          <Button title="Request ATT After SDK" onPress={() => start(false)} />
        </View>
        <View style={globalStyles.tab}>
          <Button title="Request ATT Before SDK" onPress={() => start(true)} />
        </View>
        <View style={globalStyles.tab}>
          <Button title="Request ATT After SDK" onPress={() => start(false)} />
        </View>
        <View style={globalStyles.tab}>
          <Button
            title="Request ATT Same Time With SDK"
            onPress={() => requestATTAndInitializedSDKSameTime()}
          />
        </View>
        <View style={globalStyles.tab}>
          <Button
            title="Request ATT With Delay"
            onPress={() => requestWithDelay()}
          />
        </View>
      </View>
    </Screens>
  );

  const renderPrivacySetup = () => (
    <Screens>
      <View style={globalStyles.container}>
        <Text style={globalStyles.title}>Privacy Setup</Text>
        <View style={globalStyles.tab}>
          <Button
            title="Manual Start"
            onPress={() => runWithManualStart(true)}
          />
        </View>
        <View style={globalStyles.tab}>
          <Button
            title="Automatically Start"
            onPress={() => runWithManualStart(false)}
          />
        </View>
        <View style={globalStyles.packageSection}>
          <Text>Package name (optional)</Text>
          <View style={globalStyles.packageInputRow}>
            <TextInput
              style={globalStyles.packageInput}
              value={packageName}
              placeholder="package name"
              autoCapitalize="none"
              autoCorrect={false}
              onChangeText={(text) => setPackageName(text)}
            />
            <View style={globalStyles.packageClearButton}>
              <Button title="Clear" onPress={() => setPackageName("")} />
            </View>
          </View>
          <Text style={globalStyles.versionLabel}>
            Application version (optional)
          </Text>
          <View style={globalStyles.versionRow}>
            <TextInput
              style={globalStyles.versionInput}
              value={applicationVersionName}
              placeholder="Version name"
              autoCapitalize="none"
              autoCorrect={false}
              onChangeText={(text) => setApplicationVersionName(text)}
            />
            <View style={[globalStyles.versionInputSpacing, { flex: 1 }]}>
              <TextInput
                style={globalStyles.versionInput}
                value={applicationVersionCode}
                placeholder="Version code"
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="numeric"
                onChangeText={(text) => setApplicationVersionCode(text)}
              />
            </View>
            <View style={globalStyles.versionClearButton}>
              <Button
                title="Clear"
                onPress={() => {
                  setApplicationVersionName("");
                  setApplicationVersionCode("");
                }}
              />
            </View>
          </View>
        </View>
        <View style={globalStyles.switchContainer}>
          <Text>Enable Logging</Text>
          <Switch
            value={isLoggingEnabled}
            onValueChange={setIsLoggingEnabled}
          />
        </View>
        <View style={globalStyles.switchContainer}>
          <Text>Automatically IAP Tracking</Text>
          <Switch
            value={isAutoIAPTracking}
            onValueChange={setIsAutoIAPTracking}
          />
        </View>
        <View style={globalStyles.switchContainer}>
          <Text>Enable Connection Tracking</Text>
          <Switch
            value={isConnectionTrackingEnabled}
            onValueChange={setIsConnectionTrackingEnabled}
          />
        </View>
      </View>
    </Screens>
  );

  switch (currentScreen) {
    case Screen.InitScreen:
      return renderInitScreen();
    case Screen.PrivacySetup:
      return renderPrivacySetup();
    case Screen.HomeScreen:
      return (
        <HomePage
          isManual={isManual}
          isAutoIAPTracking={isAutoIAPTracking}
          isLoggingEnabled={isLoggingEnabled}
          isConnectionTrackingEnabled={isConnectionTrackingEnabled}
          packageName={
            packageName.trim().length > 0 ? packageName.trim() : null
          }
          applicationVersionName={
            applicationVersionName.trim().length > 0
              ? applicationVersionName.trim()
              : null
          }
          applicationVersionCode={
            applicationVersionCode.trim().length > 0
              ? applicationVersionCode.trim()
              : null
          }
        />
      );
    default:
      return renderInitScreen();
  }
}
