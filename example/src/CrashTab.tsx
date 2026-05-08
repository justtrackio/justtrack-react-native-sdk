import React from "react";

import { Text, View, Button, NativeModules } from "react-native";
import globalStyles from "./styles";

type DebugBridgeModule = {
  triggerAnr: () => void;
};

const debugBridge = NativeModules.DebugBridge as DebugBridgeModule | undefined;

const CrashTab: React.FC = () => {
  const javascriptANR = () => {
    const start = performance.now();
    // Tight loop simulating heavy sync work
    while (performance.now() - start < 5000) {
      // do nothing
    }
  };

  const nativeANR = () => {
    if (debugBridge?.triggerAnr) {
      debugBridge.triggerAnr();
    } else {
      console.warn("DebugBridge.triggerAnr is not available.");
    }
  };

  return (
    <View style={globalStyles.container}>
      <Text style={globalStyles.title}>Crash</Text>
      <View>
        <View style={globalStyles.tab}>
          <Button title="Javascript ANR" onPress={() => javascriptANR()} />
        </View>
        <View style={globalStyles.tab}>
          <Button title="Native ANR" onPress={() => nativeANR()} />
        </View>
      </View>
    </View>
  );
};

export default CrashTab;
