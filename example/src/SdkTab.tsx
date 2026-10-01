import React, { useState } from "react";
import { View, Text, Button, TextInput } from "react-native";
import * as JustTrackSdk from "react-native-justtrack-sdk";
import { requestTrackingPermission } from "react-native-tracking-transparency";
import globalStyles from "./styles";

/**
 * SDK lifecycle controls plus the identifier APIs. These used to sit on the
 * attribution screen, which kept it from being a focused view of the attribution
 * result.
 */
const SdkTab: React.FC = () => {
  const [userId, setUserId] = useState<string>("");
  const [firebaseAppInstanceId, setFirebaseAppInstanceId] =
    useState<string>("");
  const [result, setResult] = useState<string>("");

  const report = async (label: string, action: () => Promise<unknown>) => {
    try {
      const value = await action();
      // Void-returning bridge calls resolve with null rather than undefined.
      const suffix =
        value === undefined || value === null ? "ok" : String(value);
      setResult(`${label}: ${suffix}`);
      console.log(`${label}: ${suffix}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setResult(`${label} failed: ${message}`);
      console.log({ message: `${label} error`, error });
    }
  };

  return (
    <View style={globalStyles.container}>
      <Text style={globalStyles.title}>SDK</Text>

      <Text style={globalStyles.sectionTitle}>Identifiers</Text>
      <View style={globalStyles.identifierRow}>
        <TextInput
          style={globalStyles.identifierInput}
          value={userId}
          placeholder="custom user id"
          autoCapitalize="none"
          autoCorrect={false}
          onChangeText={setUserId}
        />
        <Button
          title="Set"
          disabled={userId.length === 0}
          onPress={() =>
            report("setUserId", () => JustTrackSdk.setUserId(userId))
          }
        />
      </View>
      <View style={globalStyles.identifierRow}>
        <TextInput
          style={globalStyles.identifierInput}
          value={firebaseAppInstanceId}
          placeholder="firebase app instance id"
          autoCapitalize="none"
          autoCorrect={false}
          onChangeText={setFirebaseAppInstanceId}
        />
        <Button
          title="Set"
          disabled={firebaseAppInstanceId.length === 0}
          onPress={() =>
            report("setFirebaseAppInstanceId", () =>
              JustTrackSdk.setFirebaseAppInstanceId(firebaseAppInstanceId),
            )
          }
        />
      </View>

      <Text style={globalStyles.sectionTitle}>Lifecycle</Text>
      <View style={globalStyles.rowContainerButton}>
        <Button
          title="Start"
          onPress={() => report("start", () => JustTrackSdk.start())}
        />
      </View>
      <View style={globalStyles.rowContainerButton}>
        <Button
          title="Stop"
          onPress={() => report("stop", () => JustTrackSdk.stop())}
        />
      </View>
      <View style={globalStyles.rowContainerButton}>
        <Button
          title="is running?"
          onPress={() => report("isRunning", () => JustTrackSdk.isRunning())}
        />
      </View>
      <View style={globalStyles.rowContainerButton}>
        <Button
          title="Anonymize"
          onPress={() => report("anonymize", () => JustTrackSdk.anonymize())}
        />
      </View>
      <View style={globalStyles.rowContainerButton}>
        <Button
          title="Request ATT"
          onPress={() =>
            report("requestTrackingPermission", () =>
              requestTrackingPermission(),
            )
          }
        />
      </View>
      <View style={globalStyles.rowContainerButton}>
        <Button
          title="Set Experiment Variant"
          onPress={() =>
            report("setExperimentVariant", () =>
              JustTrackSdk.setExperimentVariant(
                "experiment",
                "variant",
                ["tag1", "tag2"],
                null,
              ),
            )
          }
        />
      </View>

      {result.length > 0 && (
        <Text style={globalStyles.resultText}>{result}</Text>
      )}
    </View>
  );
};

export default SdkTab;
