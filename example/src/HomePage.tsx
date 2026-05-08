import React, { useEffect, useState } from "react";
import { Platform } from "react-native";
import * as JustTrackSdk from "react-native-justtrack-sdk";
import { registerAdapter as registerFirebaseAdapter } from "justtrack-adapter-firebase";
import { registerAdapter as registerGoogleOdmAdapter } from "justtrack-adapter-google-odm";
import { requestTrackingPermission } from "react-native-tracking-transparency";
import Swiper from "react-native-swiper";
import { BackHandler } from "react-native";

import AttributionTab from "./AttributionTab";
import ThirdPartyTab from "./ThirdPartyTab";
import EventTab from "./EventTab";
import IAPTab from "./IAPTab";
import CrashTab from "./CrashTab";
import RemoteConfigTab from "./RemoteConfigTab";
import IronsourcePage from "./IronsourcePage";
// import IronsourceLegacyPage from './IronsourceLegacyPage';

import ApplovinPage from "./ApplovinPage";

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
  packageName: string | null;
  applicationVersionName: string | null;
  applicationVersionCode: string | null;
};

const HomePage: React.FC<Props> = ({
  isManual,
  isAutoIAPTracking,
  isLoggingEnabled,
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
    BackHandler.addEventListener("hardwareBackPress", onBackPress);
    return () =>
      BackHandler.removeEventListener("hardwareBackPress", onBackPress);
  }, [onBackPress]);

  switch (currentScreen) {
    case Screen.HomeScreen:
      return (
        <Swiper style={{}}>
          {!isLoading && <AttributionTab isManual={isManual} />}
          {!isLoading && <ThirdPartyTab setCurrentScreen={setCurrentScreen} />}
          {!isLoading && <IAPTab isAutoIAPTracking={isAutoIAPTracking} />}
          {!isLoading && <EventTab />}
          {!isLoading && <RemoteConfigTab />}
          {!isLoading && <CrashTab />}
        </Swiper>
      );
    case Screen.IronsourceScreen:
      return <IronsourcePage />;
    // Use ironsource legacy page when using ironsource 2.x and below.
    //      case Screen.IronsourceScreen:
    //       return <IronsourceLegacyPage />;
    case Screen.ApplovinScreen:
      return <ApplovinPage />;
    default:
      return (
        <Swiper style={{}}>
          {!isLoading && <AttributionTab isManual={isManual} />}
          {!isLoading && <ThirdPartyTab setCurrentScreen={setCurrentScreen} />}
          {!isLoading && <IAPTab isAutoIAPTracking={isAutoIAPTracking} />}
          {!isLoading && <EventTab />}
          {!isLoading && <RemoteConfigTab />}
          {!isLoading && <CrashTab />}
        </Swiper>
      );
  }
};

export default HomePage;
