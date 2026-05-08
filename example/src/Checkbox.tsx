import React, { useState } from "react";
import { TouchableOpacity, View, Text, StyleSheet } from "react-native";

interface CheckboxProps {
  label?: string;
  initialValue?: boolean;
  onValueChange?: (value: boolean) => void;
}

const Checkbox: React.FC<CheckboxProps> = ({
  label,
  initialValue = false,
  onValueChange,
}) => {
  const [isChecked, setIsChecked] = useState(initialValue);

  const handlePress = () => {
    const newValue = !isChecked;
    setIsChecked(newValue);
    if (onValueChange) {
      onValueChange(newValue);
    }
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      style={styles.container}
      activeOpacity={0.7}
    >
      <View style={[styles.checkbox, isChecked && styles.checked]}>
        {isChecked && <View style={styles.checkmark} />}
      </View>
      {label && <Text style={styles.label}>{label}</Text>}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 5,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderWidth: 2,
    borderColor: "#007AFF",
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
  },
  checked: {
    backgroundColor: "#007AFF",
  },
  checkmark: {
    width: 8,
    height: 8,
    backgroundColor: "white",
    borderRadius: 4,
  },
  label: {
    marginLeft: 8,
    fontSize: 16,
  },
});

export default Checkbox;
