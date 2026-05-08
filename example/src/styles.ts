import { StyleSheet } from "react-native";

const globalStyles = StyleSheet.create({
  // Container styles
  container: {
    flex: 1,
    paddingTop: 20,
    paddingHorizontal: 20,
    backgroundColor: "#FFFF",
  },

  // Title styles
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },

  sectionTitle: {
    marginRight: 10,
    fontSize: 20,
    marginBottom: 15,
    fontWeight: "bold",
    textAlign: "center",
  },

  // Row styles
  rowContainer: {
    fontSize: 14,
    alignItems: "center",
    marginBottom: 2,
  },

  rowContainerButton: {
    fontSize: 14,
    alignItems: "center",
    marginBottom: 10,
  },

  // Input styles
  input: {
    height: 40,
    borderColor: "gray",
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 10,
    marginBottom: 20,
  },

  editText: {
    flex: 1,
    marginRight: 10,
    borderWidth: 1,
    padding: 5,
  },

  // Button/Tab styles
  tab: {
    marginTop: 10,
  },

  // Switch styles
  switchContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  // Text styles
  counts: {
    marginTop: 5,
    marginBottom: 5,
  },

  rowTitle: {
    marginRight: 10,
    width: 80,
  },

  // Package section styles (App.tsx specific)
  packageSection: {
    marginTop: 16,
    width: "100%",
  },

  packageInputRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  packageClearButton: {
    marginLeft: 8,
  },

  packageInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },

  versionRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },

  versionInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },

  versionInputSpacing: {
    marginLeft: 8,
  },

  versionClearButton: {
    marginLeft: 8,
  },

  versionLabel: {
    marginTop: 12,
  },

  // EventTab specific styles
  eventRowContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },

  midButton: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
});

export default globalStyles;
