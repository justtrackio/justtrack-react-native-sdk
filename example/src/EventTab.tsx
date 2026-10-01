import React, { useState } from "react";
import { View, Text, TextInput, Button, NativeModules } from "react-native";
import {
  AppEvent,
  JtProgressionEvent,
  JtResourceEvent,
  JtPurchaseEvent,
  TimeUnitGroup,
  track,
  JtAdEvent,
  JtLoginEvent,
  Dimension,
  forwardAdImpression,
  AdImpression,
} from "react-native-justtrack-sdk";
import globalStyles from "./styles";

const { DebugBridge } = NativeModules;

const EventTab: React.FC = () => {
  const [eventSpamAmount, setEventSpamAmount] = useState("10");
  const [messageSpamAmount, setMessageSpamAmount] = useState("10");
  const [messageAmount, setMessageAmount] = useState<null | number>(null);
  const [eventAmount, setEventAmount] = useState<null | number>(null);

  const handleEventSpamPress = async () => {
    const spamAmount = parseInt(eventSpamAmount, 10);

    for (let i = 0; i < spamAmount; i++) {
      track(`spam_event_${i}`);
    }
  };

  const handleMessageSpamPress = async () => {
    const spamAmount = parseInt(messageSpamAmount, 10);

    for (let i = 0; i < spamAmount; i++) {
      DebugBridge.sendMessage(`spam_message_${i}`);
    }
    console.log(`spam message successful with ${spamAmount} messages.`);
  };

  const handleMessageTextChange = (text: string) => {
    setMessageSpamAmount(text);
  };

  const handleEventTextChange = (text: string) => {
    setEventSpamAmount(text);
  };

  const handleStoreInspection = async () => {
    const parsedMessageAmount = parseInt(
      await DebugBridge.getMessageAndMetricCount(),
      10,
    );
    const parsedEventAmount = parseInt(await DebugBridge.getEvenCount(), 10);
    setMessageAmount(parsedMessageAmount);
    setEventAmount(parsedEventAmount);
    console.log(
      `Current Store: message/metric[${parsedMessageAmount}], event[${parsedEventAmount}].`,
    );
  };

  const handleSendingAllEvent = async () => {
    track(
      new JtProgressionEvent("start", "progress1", "progress2", "progress3"),
    );
    track(
      new JtProgressionEvent(
        "start",
        "progress1",
        "progress2",
        "progress3",
        5.0,
        TimeUnitGroup.Seconds,
      ),
    );

    track("simple_event");
    track("event_with_dimensions", { key1: "value1", key2: "value2" });
    track(new AppEvent("event_object"));

    track(new JtResourceEvent("found", "weapon", "Black Sword", undefined, 1));
    track(new JtResourceEvent("found", undefined, "White Sword", "43", 1));

    track(new JtPurchaseEvent("clicked", "1", "token", "purchase", 1));
    track(new JtPurchaseEvent("click", "2", "token", "subscription", 2));
    track(new JtPurchaseEvent("view", "3", "token", "purchase", 1));

    track(
      new JtAdEvent(
        "clicked",
        "io.test",
        undefined,
        "justtrack",
        "bottom",
        undefined,
        undefined,
        "banner",
        "1",
        null,
        null,
      ),
    );
    track(
      new JtAdEvent(
        "display",
        "io.test",
        undefined,
        "justtrack",
        undefined,
        undefined,
        undefined,
        "reward",
        "1",
        3.0,
        TimeUnitGroup.Seconds,
      ),
    );

    track(new JtLoginEvent("success", "fb"));
    track(new AppEvent("attack"));

    const testEvent = new AppEvent("test_new_dimensions");

    testEvent.addDimension("jt_action", "act");

    testEvent.addDimension(Dimension.JT_CATEGORY, "test_category");
    testEvent.addDimension(Dimension.JT_CONTEXT, "test_context");
    testEvent.addDimension(Dimension.JT_LOCATION, "test_location");
    testEvent.addDimension(Dimension.JT_DETAIL, "test_detail");
    testEvent.addDimension(Dimension.JT_TRIGGER, "test_trigger");
    testEvent.addDimension(Dimension.JT_STATE, "test_state");
    track(testEvent);

    await forwardAdImpression(new AdImpression("banner", "test"));
  };

  return (
    <View style={globalStyles.container}>
      <Text style={globalStyles.title}>Event</Text>
      <Text style={globalStyles.sectionTitle}>Spam</Text>
      {renderRow(
        "EVENT",
        handleEventSpamPress,
        handleEventTextChange,
        eventSpamAmount,
      )}
      {renderRow(
        "MESSAGE",
        handleMessageSpamPress,
        handleMessageTextChange,
        messageSpamAmount,
      )}
      <Button title="Sending All Event Type" onPress={handleSendingAllEvent} />

      <Text style={globalStyles.counts}>
        Event counts:{" "}
        {eventAmount === null ? "unknown" : eventAmount.toString()}
      </Text>
      <Text style={globalStyles.counts}>
        Message counts:{" "}
        {messageAmount === null ? "unknown" : messageAmount.toString()}
      </Text>
      <Button title="Show database counts" onPress={handleStoreInspection} />
    </View>
  );
};

const renderRow = (
  rowTitle: String,
  onPress: () => void,
  onTextChange: (text: string) => void,
  textValues: string,
) => (
  <View style={globalStyles.eventRowContainer}>
    <Text style={globalStyles.rowTitle}>{rowTitle}</Text>
    <TextInput
      style={globalStyles.editText}
      value={textValues}
      onChangeText={onTextChange}
      keyboardType="numeric"
    />
    <Button title="Send" onPress={onPress} />
  </View>
);

export default EventTab;
