import * as ReactNative from "react-native";
function test() {
  console.log(
    "inner scope should be replaced",
    "member expression dot",
    ReactNative.View,
    "member expression square brackets",
    ReactNative["View"],
  );
}
