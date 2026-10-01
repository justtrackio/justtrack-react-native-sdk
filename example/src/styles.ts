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

  // BottomTabs styles
  tabsRoot: {
    flex: 1,
    backgroundColor: "#FFFF",
  },

  tabsContent: {
    flex: 1,
  },

  tabsScroll: {
    flexGrow: 1,
  },

  tabBar: {
    flexDirection: "row",
    alignItems: "stretch",
    borderTopWidth: 1,
    borderTopColor: "#DDD",
    backgroundColor: "#FAFAFA",
  },

  // Keeps the horizontal tab bar hugging its content instead of expanding to fill
  // the remaining vertical space of the column layout.
  tabBarScroll: {
    flexGrow: 0,
    flexShrink: 0,
  },

  tabBarItem: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    justifyContent: "center",
    borderTopWidth: 3,
    borderTopColor: "transparent",
  },

  tabBarItemActive: {
    borderTopColor: "#2196F3",
  },

  tabBarLabel: {
    fontSize: 12,
    color: "#666",
  },

  tabBarLabelActive: {
    color: "#2196F3",
    fontWeight: "bold",
  },

  // Identifier rows (SdkTab)
  identifierRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },

  identifierInput: {
    flex: 1,
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },

  resultText: {
    marginTop: 4,
    marginBottom: 12,
    fontSize: 12,
    color: "#444",
  },
});

export default globalStyles;
