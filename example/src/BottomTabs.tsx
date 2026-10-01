import React, { useState } from "react";
import { Pressable, SafeAreaView, ScrollView, Text, View } from "react-native";
import globalStyles from "./styles";

export type TabDefinition = {
  key: string;
  label: string;
  render: () => React.ReactNode;
  /**
   * Set to false for screens that bring their own ScrollView, to avoid nesting
   * two vertical scroll views.
   */
  scrollable?: boolean;
};

type Props = {
  tabs: TabDefinition[];
};

/**
 * Renders one screen at a time with a labelled tab bar pinned to the bottom.
 * Replaces the previous horizontal Swiper, where screens had no labels and could
 * only be reached by swiping through every page in between.
 *
 * The tab bar scrolls horizontally so labels stay readable no matter how many
 * tabs are registered.
 */
const BottomTabs: React.FC<Props> = ({ tabs }) => {
  const [activeKey, setActiveKey] = useState<string | undefined>(tabs[0]?.key);
  const activeTab = tabs.find((tab) => tab.key === activeKey) ?? tabs[0];

  if (!activeTab) {
    return null;
  }

  const content = activeTab.render();

  return (
    <SafeAreaView style={globalStyles.tabsRoot}>
      {activeTab.scrollable === false ? (
        <View style={globalStyles.tabsContent}>{content}</View>
      ) : (
        <ScrollView
          style={globalStyles.tabsContent}
          contentContainerStyle={globalStyles.tabsScroll}
          keyboardShouldPersistTaps="handled"
        >
          {content}
        </ScrollView>
      )}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={globalStyles.tabBarScroll}
        contentContainerStyle={globalStyles.tabBar}
      >
        {tabs.map((tab) => {
          const isActive = tab.key === activeTab.key;

          return (
            <Pressable
              key={tab.key}
              onPress={() => setActiveKey(tab.key)}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: isActive }}
              style={[
                globalStyles.tabBarItem,
                isActive && globalStyles.tabBarItemActive,
              ]}
            >
              <Text
                numberOfLines={1}
                style={[
                  globalStyles.tabBarLabel,
                  isActive && globalStyles.tabBarLabelActive,
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
};

export default BottomTabs;
