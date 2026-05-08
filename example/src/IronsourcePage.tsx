import React, { useState } from "react";
import { View, Text, Button, TextInput } from "react-native";
import {
  LevelPlay,
  LevelPlayInitRequest,
  type LevelPlayInitListener,
} from "ironsource-mediation";
import { registerAdapter as registerIronsourceAdapter } from "justtrack-adapter-ironsource";
import globalStyles from "./styles";
import { getIronsourceAppKey } from "./localConfig.generated";

const IronsourcePage: React.FC = () => {
  const [inputCustomUserId, setInputCustomUserId] = useState<string>("");

  const init = async () => {
    LevelPlay.setMetaData("is_test_suite", ["enable"]);
    const customUserId =
      inputCustomUserId.trim() === "" ? null : inputCustomUserId;
    registerIronsourceAdapter(customUserId);
    const ironsourceAppKey = getIronsourceAppKey();

    if (!ironsourceAppKey) {
      console.warn(
        "No IronSource app key configured. Please set ironsourceAppKey inside local.properties.",
      );
      return;
    }
    const initListener: LevelPlayInitListener = {
      onInitSuccess: () => {
        console.log("Ironsource Initialized");
        LevelPlay.launchTestSuite();
      },
      onInitFailed: (err) => console.warn("LP init failed", err),
    };

    const req = LevelPlayInitRequest.builder(ironsourceAppKey).build();
    LevelPlay.init(req, initListener);
  };

  return (
    <View style={globalStyles.container}>
      <Text style={globalStyles.title}>Ironsource</Text>
      <TextInput
        style={globalStyles.input}
        placeholder="Custom User Id"
        value={inputCustomUserId}
        onChangeText={setInputCustomUserId}
      />
      <View style={globalStyles.tab}>
        <Button title="Initialize" onPress={() => init()} />
      </View>
    </View>
  );
};

export default IronsourcePage;
