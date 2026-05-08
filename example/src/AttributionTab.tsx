import React, { useState, useEffect } from "react";
import { View, Text, Button } from "react-native";
import * as JustTrackSdk from "react-native-justtrack-sdk";
import { requestTrackingPermission } from "react-native-tracking-transparency";
import globalStyles from "./styles";

type Props = {
  isManual: boolean;
};

const AttributionTab: React.FC<Props> = (isManual) => {
  const [mInstallInstanceId, setInstallInstanceId] = useState<string>("");

  const [mAdvertiserId, setAdvertiserId] = useState<string>("");
  const [mAdvertiserIdLimit, setAdvertiserIdLimit] = useState<string>("");

  const [mTestGroupId, setTestGroupId] = useState<string>("");
  const [mPartner, setPartner] = useState<string>("");

  useEffect(() => {
    const initPage = async () => {
      fetchData();
    };
    if (!isManual) {
      initPage();
    }
  }, [isManual]);

  const fetchData = async () => {
    setInstallInstanceId(await JustTrackSdk.getInstallInstanceId());
    const advertiserInfo: JustTrackSdk.AdvertiserIdInfo =
      await JustTrackSdk.getAdvertiserIdInfo();
    setAdvertiserId(
      advertiserInfo.advertiserId !== null ? advertiserInfo.advertiserId : "",
    );
    setAdvertiserIdLimit(advertiserInfo.isLimitedAdTracking ? "true" : "false");

    const testGroupId: JustTrackSdk.TestGroupId | null =
      await JustTrackSdk.getTestGroupId();
    setTestGroupId(testGroupId !== null ? testGroupId + "" : "");
    const attribution = await JustTrackSdk.getAttribution();
    setPartner(attribution.partner.id + " " + attribution.partner.name);
  };

  const requestATT = async () => {
    try {
      const trackingStatus = await requestTrackingPermission();
      console.log("ATT tracking status " + trackingStatus);
    } catch (error) {
      console.log({ message: "requestATT", error });
    }
  };

  const start = async () => {
    try {
      await JustTrackSdk.start();
    } catch (error) {
      console.log({ message: "start error", error });
    }
  };

  const stop = async () => {
    try {
      await JustTrackSdk.stop();
    } catch (error) {
      console.log({ message: "stop error", error });
    }
  };

  const anonymize = async () => {
    try {
      const result = await JustTrackSdk.anonymize();
      console.log("anonymize: " + result);
    } catch (error) {
      console.log({ message: "anonymize error", error });
    }
  };

  const setExperimentVariant = async () => {
    try {
      const tags = ["tag1", "tag2"];
      const result = await JustTrackSdk.setExperimentVariant(
        "experiment",
        "variant",
        tags,
        null,
      );
      console.log("setExperimentVariant: " + result);
    } catch (error) {
      console.log({ message: "setExperimentVariant error", error });
    }
  };

  const isRunning = async () => {
    try {
      const result = await JustTrackSdk.isRunning();
      console.log("isRunning: " + result);
    } catch (error) {
      console.log({ message: "stop error", error });
    }
  };

  return (
    <View style={globalStyles.container}>
      <Text style={globalStyles.title}>Attribution</Text>
      <Text style={globalStyles.rowContainer}>
        Install Instance Id: {mInstallInstanceId}
      </Text>
      <Text style={globalStyles.rowContainer}>
        Advertiser Id: {mAdvertiserId}
      </Text>
      <Text style={globalStyles.rowContainer}>
        Advertiser Limited: {mAdvertiserIdLimit}
      </Text>
      <Text style={globalStyles.rowContainer}>Test Group: {mTestGroupId}</Text>
      <Text style={globalStyles.rowContainer}>Partner: {mPartner}</Text>
      <View style={globalStyles.rowContainerButton}>
        <Button title="Start" onPress={() => start()} />
      </View>
      <View style={globalStyles.rowContainerButton}>
        <Button title="Stop" onPress={() => stop()} />
      </View>
      <View style={globalStyles.rowContainerButton}>
        <Button title="is running?" onPress={() => isRunning()} />
      </View>
      <View style={globalStyles.rowContainerButton}>
        <Button title="Fetch" onPress={() => fetchData()} />
      </View>
      <View style={globalStyles.rowContainerButton}>
        <Button title="Anonymize" onPress={() => anonymize()} />
      </View>
      <View style={globalStyles.rowContainerButton}>
        <Button title="Request ATT" onPress={() => requestATT()} />
      </View>
      <View style={globalStyles.rowContainerButton}>
        <Button
          title="Set Experiment Variant"
          onPress={() => setExperimentVariant()}
        />
      </View>
    </View>
  );
};

export default AttributionTab;
