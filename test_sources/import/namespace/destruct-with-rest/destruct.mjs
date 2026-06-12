import * as ReactNative from "react-native";
const { View, ...rest } = ReactNative;
const { Text, Image: AliasImage } = rest;

console.log(
  "desctruct",
  "rest destruct",
  Text,
  "rest destruct rename",
  AliasImage,
);
