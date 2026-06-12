import * as ReactNative from "react-native";
const { View, ...rest } = ReactNative;

console.log(
  "desctruct",
  "rest member dot",
  rest.Text,
  "rest member square brackets",
  rest["Image"],
);
