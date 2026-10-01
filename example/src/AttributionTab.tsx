import React, { useState, useEffect, useCallback } from "react";
import { View, Text, Button } from "react-native";
import * as JustTrackSdk from "react-native-justtrack-sdk";
import globalStyles from "./styles";

type Props = {
  isManual: boolean;
};

const AttributionTab: React.FC<Props> = ({ isManual }) => {
  const [mInstallInstanceId, setInstallInstanceId] = useState<string>("");

  const [mAdvertiserId, setAdvertiserId] = useState<string>("");
  const [mAdvertiserIdLimit, setAdvertiserIdLimit] = useState<string>("");

  const [mPartner, setPartner] = useState<string>("");
  const [mCampaign, setCampaign] = useState<string>("");
  const [mError, setError] = useState<string>("");

  const fetchData = useCallback(async () => {
    try {
      setError("");
      setInstallInstanceId(await JustTrackSdk.getInstallInstanceId());
      const advertiserInfo: JustTrackSdk.AdvertiserIdInfo =
        await JustTrackSdk.getAdvertiserIdInfo();
      setAdvertiserId(
        advertiserInfo.advertiserId !== null ? advertiserInfo.advertiserId : "",
      );
      setAdvertiserIdLimit(
        advertiserInfo.isLimitedAdTracking ? "true" : "false",
      );

      const attribution = await JustTrackSdk.getAttribution();
      setPartner(attribution.partner.id + " " + attribution.partner.name);
      setCampaign(attribution.campaign.id + " " + attribution.campaign.name);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setError(message);
      console.log({ message: "fetch attribution error", error });
    }
  }, []);

  // Request attribution as soon as the screen is shown. With manual start the SDK
  // is not running yet, so wait for the user to start it and press Fetch.
  useEffect(() => {
    if (!isManual) {
      fetchData();
    }
  }, [isManual, fetchData]);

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
      <Text style={globalStyles.rowContainer}>Partner: {mPartner}</Text>
      <Text style={globalStyles.rowContainer}>Campaign: {mCampaign}</Text>
      {mError.length > 0 && (
        <Text style={globalStyles.resultText}>Error: {mError}</Text>
      )}
      <View style={globalStyles.rowContainerButton}>
        <Button title="Fetch" onPress={() => fetchData()} />
      </View>
    </View>
  );
};

export default AttributionTab;
