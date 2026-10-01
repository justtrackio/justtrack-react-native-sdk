import React, { useEffect, useState } from "react";
import { Platform, View } from "react-native";
import * as JustTrackSdk from "react-native-justtrack-sdk";
import { registerAdapter as registerFirebaseAdapter } from "justtrack-adapter-firebase";
import { registerAdapter as registerGoogleOdmAdapter } from "justtrack-adapter-google-odm";
import { requestTrackingPermission } from "react-native-tracking-transparency";
import { BackHandler } from "react-native";

import BottomTabs from "./BottomTabs";
import AttributionTab from "./AttributionTab";
import SdkTab from "./SdkTab";
import ThirdPartyTab from "./ThirdPartyTab";
import EventTab from "./EventTab";
import IAPTab from "./IAPTab";
import CrashTab from "./CrashTab";
import RemoteConfigTab from "./RemoteConfigTab";
import IronsourcePage from "./IronsourcePage";
// import IronsourceLegacyPage from './IronsourceLegacyPage';

import ApplovinPage from "./ApplovinPage";
import globalStyles from "./styles";

import {
  getLocalApiKeyForPlatform,
  getLocalServerUrl,
} from "./localConfig.generated";

export enum Screen {
  HomeScreen,
  IronsourceScreen,
  ApplovinScreen,
}

type Props = {
  isManual: boolean;
  isAutoIAPTracking: boolean;
  isLoggingEnabled: boolean;
  isConnectionTrackingEnabled: boolean;
  packageName: string | null;
  applicationVersionName: string | null;
  applicationVersionCode: string | null;
};

const HomePage: React.FC<Props> = ({
  isManual,
  isAutoIAPTracking,
  isLoggingEnabled,
  isConnectionTrackingEnabled,
  packageName,
  applicationVersionName,
  applicationVersionCode,
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [currentScreen, setCurrentScreen] = useState(Screen.HomeScreen);

  async function requestATT() {
    const trackingStatus = await requestTrackingPermission();
    console.log("ATT tracking status " + trackingStatus);
  }

  useEffect(() => {
    async function initializeSdk() {
      try {
        const apiKey = getLocalApiKeyForPlatform(Platform.OS);
        const serverUrl = getLocalServerUrl();

        if (!apiKey) {
          console.warn(
            `No API key configured for platform "${Platform.OS}". Please set androidApiKey and iosApiKey inside local.properties.`,
          );
          setIsLoading(false);
          return;
        }
        if (!serverUrl) {
          console.warn(
            "No serverUrl configured. Please set serverUrl inside local.properties.",
          );
          setIsLoading(false);
          return;
        }
        const builder = new JustTrackSdk.JusttrackSdkBuilder(apiKey)
          .withAutomaticInAppPurchaseTracking(isAutoIAPTracking)
          .withUserId("new_id")
          .withManualStart(isManual)
          .withLoggingEnabled(isLoggingEnabled)
          .withServerUrl(serverUrl);

        if (packageName) {
          builder.withApplicationId(packageName);
        }

        if (isConnectionTrackingEnabled) {
          builder.withEnableConnectionTracking(true);
        }

        if (applicationVersionName && applicationVersionCode) {
          builder.withApplicationVersion(
            applicationVersionName,
            applicationVersionCode,
          );
        }

        await builder.initialize();
        console.log("justtrack SDK initialized.");

        registerFirebaseAdapter().then((result) => {
          console.log("firebase integration result: " + result);
        });
        registerGoogleOdmAdapter().then((result) => {
          console.log("google odm integration result: " + result);
        });
      } catch (error) {
        console.error("Caught unexpected error:", error);
      }
      setIsLoading(false);
    }

    initializeSdk();

    requestATT();
  }, [
    isManual,
    isAutoIAPTracking,
    isLoggingEnabled,
    isConnectionTrackingEnabled,
    packageName,
    applicationVersionName,
    applicationVersionCode,
  ]);

  const onBackPress = React.useCallback(() => {
    if (currentScreen !== Screen.HomeScreen) {
      setCurrentScreen(Screen.HomeScreen);
      return true;
    }
    return false;
  }, [currentScreen, setCurrentScreen]);

  React.useEffect(() => {
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      onBackPress,
    );
    return () => subscription.remove();
  }, [onBackPress]);

  switch (currentScreen) {
    case Screen.IronsourceScreen:
      return <IronsourcePage />;
    // Use ironsource legacy page when using ironsource 2.x and below.
    //      case Screen.IronsourceScreen:
    //       return <IronsourceLegacyPage />;
    case Screen.ApplovinScreen:
      return <ApplovinPage />;
    case Screen.HomeScreen:
    default:
      if (isLoading) {
        return <View style={globalStyles.container} />;
      }

      return (
        <BottomTabs
          tabs={[
            {
              key: "attribution",
              label: "Attribution",
              render: () => <AttributionTab isManual={isManual} />,
            },
            {
              key: "sdk",
              label: "SDK",
              render: () => <SdkTab />,
            },
            {
              key: "events",
              label: "Events",
              render: () => <EventTab />,
            },
            {
              key: "iap",
              label: "IAP",
              render: () => <IAPTab isAutoIAPTracking={isAutoIAPTracking} />,
            },
            {
              key: "remoteConfig",
              label: "Remote Config",
              // RemoteConfigTab brings its own ScrollView.
              scrollable: false,
              render: () => <RemoteConfigTab />,
            },
            {
              key: "crashes",
              label: "Crashes",
              render: () => <CrashTab />,
            },
            {
              key: "thirdParty",
              label: "3rd Party",
              render: () => (
                <ThirdPartyTab setCurrentScreen={setCurrentScreen} />
              ),
            },
          ]}
        />
      );
  }
};

export default HomePage;
