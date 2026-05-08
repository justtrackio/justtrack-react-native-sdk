import React from "react";
import { View, Text, Button } from "react-native";
import { Screen } from "./HomePage";
import globalStyles from "./styles";

const ThirdPartyTab: React.FC<{
  setCurrentScreen: React.Dispatch<React.SetStateAction<Screen>>;
}> = ({ setCurrentScreen }) => {
  return (
    <View style={globalStyles.container}>
      <Text style={globalStyles.title}>Third Party</Text>
      <View style={globalStyles.rowContainerButton}>
        <Button
          title="Ironsource"
          onPress={() => setCurrentScreen(Screen.IronsourceScreen)}
        />
      </View>
      <View style={globalStyles.rowContainerButton}>
        <Button
          title="Applovin"
          onPress={() => setCurrentScreen(Screen.ApplovinScreen)}
        />
      </View>
    </View>
  );
};

export default ThirdPartyTab;
