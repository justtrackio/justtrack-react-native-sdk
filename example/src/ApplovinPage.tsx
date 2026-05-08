import React, { useState } from "react";
import { View, Text, Button, TextInput } from "react-native";
import AppLovinMAX, { type Configuration } from "react-native-applovin-max";
import { registerAdapter as registerApplovinAdapter } from "justtrack-adapter-applovin";
import globalStyles from "./styles";
import { getApplovinSdkKey } from "./localConfig.generated";

const ApplovinPage: React.FC = () => {
  const [isInitialized, setInitialized] = useState(false);
  const [inputCustomUserId, setInputCustomUserId] = useState<string>("");

  const init = async () => {
    const customUserId =
      inputCustomUserId.trim() === "" ? null : inputCustomUserId;
    const applovinSdkKey = getApplovinSdkKey();

    if (!applovinSdkKey) {
      console.warn(
        "No AppLovin SDK key configured. Please set applovinSdkKey inside local.properties.",
      );
      return;
    }

    AppLovinMAX.initialize(applovinSdkKey)
      .then((_: Configuration) => {
        // JustTrackSdk.integrateWithAppLovin(customUserId);
        setInitialized(true);
        registerApplovinAdapter(customUserId);
        console.log("Applovin Initialized");
      })
      .catch((error) => {
        console.log("Applovin unable to initialize", error);
      });
    setInitialized(true);
  };

  const startDebugMode = async () => {
    if (isInitialized) {
      AppLovinMAX.showMediationDebugger();
    } else {
      console.log("Need to successfully initialized first");
    }
  };

  return (
    <View style={globalStyles.container}>
      <Text style={globalStyles.title}>AppLovin</Text>
      <TextInput
        style={globalStyles.input}
        placeholder="Custom User Id"
        value={inputCustomUserId}
        onChangeText={setInputCustomUserId}
      />
      <View style={globalStyles.tab}>
        <Button title="Initialize" onPress={() => init()} />
      </View>
      <View style={globalStyles.tab}>
        <Button title="Show Debug" onPress={() => startDebugMode()} />
      </View>
    </View>
  );
};

export default ApplovinPage;
