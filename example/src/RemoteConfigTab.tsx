import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import * as JustTrackSdk from "react-native-justtrack-sdk";

const RemoteConfigTab: React.FC = () => {
  const [assignments, setAssignments] = useState<
    JustTrackSdk.ExperimentAssignment[]
  >([]);
  const [fetchIntervalText, setFetchIntervalText] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [configKeyInput, setConfigKeyInput] = useState("");
  const [syncTestResults, setSyncTestResults] = useState<string[]>([]);

  const showStatus = (message: string, error: boolean) => {
    setStatusMessage(message);
    setIsError(error);
  };

  const setFetchInterval = () => {
    const interval = parseInt(fetchIntervalText, 10);
    if (isNaN(interval) || interval < 0) {
      showStatus("Invalid interval value", true);
      return;
    }
    JustTrackSdk.remoteConfig.setConfig({
      minFetchIntervalInSeconds: interval,
    });
    showStatus(`Fetch interval set to ${interval}s (sync)`, false);
    setFetchIntervalText("");
  };

  const fetchConfig = async () => {
    setIsLoading(true);
    try {
      await JustTrackSdk.remoteConfig.fetch();
      const fetchedAssignments = JustTrackSdk.remoteConfig.getAll();
      setAssignments(fetchedAssignments);
      showStatus(`Fetched ${fetchedAssignments.length} assignment(s)`, false);
    } catch (error) {
      showStatus(`Fetch failed: ${error}`, true);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAndActivate = async () => {
    setIsLoading(true);
    try {
      await JustTrackSdk.remoteConfig.fetchAndActivate();
      const fetchedAssignments = JustTrackSdk.remoteConfig.getAll();
      setAssignments(fetchedAssignments);
      showStatus("Fetched and activated successfully", false);
    } catch (error) {
      showStatus(`Fetch and activate failed: ${error}`, true);
    } finally {
      setIsLoading(false);
    }
  };

  const activateExperiment = async (
    assignment: JustTrackSdk.ExperimentAssignment,
  ) => {
    setIsLoading(true);
    try {
      await JustTrackSdk.remoteConfig.activate([assignment.experimentId]);
      const fetchedAssignments = JustTrackSdk.remoteConfig.getAll();
      setAssignments(fetchedAssignments);
      showStatus(`Activated experiment: ${assignment.configKey}`, false);
    } catch (error) {
      showStatus(`Activation failed: ${error}`, true);
    } finally {
      setIsLoading(false);
    }
  };

  const testSyncGetters = () => {
    const key = configKeyInput.trim();
    if (!key) {
      setSyncTestResults(["Please enter a config key"]);
      return;
    }

    const results: string[] = [];
    const startTime = Date.now();

    const assignment = JustTrackSdk.remoteConfig.get(key);
    results.push(
      `get("${key}"): ${assignment ? JSON.stringify(assignment) : "null"}`,
    );

    const strValue = JustTrackSdk.remoteConfig.getString(key);
    results.push(
      `getString("${key}"): ${strValue !== null ? `"${strValue}"` : "null"}`,
    );

    const boolValue = JustTrackSdk.remoteConfig.getBoolean(key);
    results.push(
      `getBoolean("${key}"): ${boolValue !== null ? boolValue : "null"}`,
    );

    const numValue = JustTrackSdk.remoteConfig.getNumber(key);
    results.push(
      `getNumber("${key}"): ${numValue !== null ? numValue : "null"}`,
    );

    const elapsed = Date.now() - startTime;
    results.push(`---`);
    results.push(`All 4 sync calls completed in ${elapsed}ms`);

    setSyncTestResults(results);
  };

  const testGetAllSync = () => {
    const startTime = Date.now();
    const allAssignments = JustTrackSdk.remoteConfig.getAll();
    const elapsed = Date.now() - startTime;

    const results: string[] = [
      `getAll() returned ${allAssignments.length} assignment(s) in ${elapsed}ms`,
      `---`,
      ...allAssignments.map(
        (a) =>
          `• ${a.configKey}: "${a.configValue}" (${a.isPending ? "pending" : "active"})`,
      ),
    ];

    setSyncTestResults(results);
  };

  const renderAssignmentCard = (
    assignment: JustTrackSdk.ExperimentAssignment,
  ) => (
    <View key={assignment.experimentId} style={styles.assignmentCard}>
      <View style={styles.assignmentHeader}>
        <Text style={styles.assignmentName}>{assignment.configKey}</Text>
        <View
          style={[
            styles.statusBadge,
            assignment.isPending ? styles.pendingBadge : styles.activeBadge,
          ]}
        >
          <Text
            style={[
              styles.statusText,
              assignment.isPending ? styles.pendingText : styles.activeText,
            ]}
          >
            {assignment.isPending ? "Pending" : "Active"}
          </Text>
        </View>
      </View>

      <View style={styles.assignmentDetails}>
        <Text style={styles.detailLabel}>
          Experiment ID:{" "}
          <Text style={styles.detailValue}>{assignment.experimentId}</Text>
        </Text>
        <Text style={styles.detailLabel}>
          Value:{" "}
          <Text style={styles.detailValue}>{assignment.configValue}</Text>
        </Text>
      </View>

      {assignment.isPending && (
        <View style={styles.activateButtonContainer}>
          <Button
            title="Activate"
            onPress={() => activateExperiment(assignment)}
            disabled={isLoading}
          />
        </View>
      )}
    </View>
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      <Text style={styles.title}>Remote Config</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Fetch Interval</Text>
        <View style={styles.rowContainer}>
          <TextInput
            style={styles.input}
            value={fetchIntervalText}
            onChangeText={setFetchIntervalText}
            placeholder="Seconds"
            keyboardType="numeric"
          />
          <View style={styles.buttonContainer}>
            <Button
              title="Set"
              onPress={setFetchInterval}
              disabled={isLoading}
            />
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Actions</Text>
        <View style={styles.actionsRow}>
          <View style={styles.actionButton}>
            <Button title="Fetch" onPress={fetchConfig} disabled={isLoading} />
          </View>
          <View style={styles.actionButton}>
            <Button
              title="Fetch & Activate"
              onPress={fetchAndActivate}
              disabled={isLoading}
            />
          </View>
        </View>
        {isLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color="#007AFF" />
          </View>
        )}
      </View>

      {statusMessage !== "" && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Status</Text>
          <View
            style={[
              styles.statusContainer,
              isError ? styles.errorStatus : styles.successStatus,
            ]}
          >
            <Text
              style={[
                styles.statusMessage,
                isError ? styles.errorText : styles.successText,
              ]}
            >
              {statusMessage}
            </Text>
          </View>
        </View>
      )}

      {assignments.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Assignments ({assignments.length})
          </Text>
          {assignments.map(renderAssignmentCard)}
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Test Sync Getters</Text>
        <Text style={styles.syncDescription}>
          These methods are synchronous - they read directly from the local
          cache without any async/await.
        </Text>

        <View style={styles.rowContainer}>
          <TextInput
            style={styles.input}
            value={configKeyInput}
            onChangeText={setConfigKeyInput}
            placeholder="Config key"
          />
          <View style={styles.buttonContainer}>
            <Button title="Test" onPress={testSyncGetters} />
          </View>
        </View>

        <View style={styles.syncButtonsRow}>
          <View style={styles.actionButton}>
            <Button title="Test getAll()" onPress={testGetAllSync} />
          </View>
        </View>

        {syncTestResults.length > 0 && (
          <View style={styles.syncResultsContainer}>
            <Text style={styles.syncResultsTitle}>Results:</Text>
            {syncTestResults.map((result, index) => (
              <Text key={index} style={styles.syncResultText}>
                {result}
              </Text>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF",
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  section: {
    marginBottom: 20,
    padding: 16,
    backgroundColor: "#F9F9F9",
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
  },
  rowContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#DDD",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 10,
    backgroundColor: "#FFF",
  },
  buttonContainer: {
    minWidth: 60,
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  loadingContainer: {
    marginTop: 12,
    alignItems: "center",
  },
  statusContainer: {
    padding: 12,
    borderRadius: 8,
  },
  errorStatus: {
    backgroundColor: "rgba(255, 59, 48, 0.1)",
  },
  successStatus: {
    backgroundColor: "rgba(52, 199, 89, 0.1)",
  },
  statusMessage: {
    fontSize: 14,
  },
  errorText: {
    color: "#FF3B30",
  },
  successText: {
    color: "#34C759",
  },
  assignmentCard: {
    backgroundColor: "#FFF",
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#EEE",
  },
  assignmentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  assignmentName: {
    fontSize: 14,
    fontWeight: "600",
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  pendingBadge: {
    backgroundColor: "rgba(255, 149, 0, 0.2)",
  },
  activeBadge: {
    backgroundColor: "rgba(52, 199, 89, 0.2)",
  },
  statusText: {
    fontSize: 11,
    fontWeight: "600",
  },
  pendingText: {
    color: "#FF9500",
  },
  activeText: {
    color: "#34C759",
  },
  assignmentDetails: {
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 2,
  },
  detailValue: {
    color: "#333",
  },
  activateButtonContainer: {
    marginTop: 8,
  },
  syncDescription: {
    fontSize: 12,
    color: "#666",
    marginBottom: 12,
    fontStyle: "italic",
  },
  syncButtonsRow: {
    flexDirection: "row",
    marginTop: 10,
  },
  syncResultsContainer: {
    marginTop: 12,
    padding: 10,
    backgroundColor: "#E8E8E8",
    borderRadius: 8,
  },
  syncResultsTitle: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 6,
    color: "#333",
  },
  syncResultText: {
    fontSize: 11,
    fontFamily: "monospace",
    color: "#444",
    marginBottom: 2,
  },
});

export default RemoteConfigTab;
