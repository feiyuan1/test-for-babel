import * as ReactNative from "react-native";
const { View, ...rest } = ReactNative;
function test() {
  console.log(
    "inner scope should be replaced",
    "member expression dot",
    rest.View,
    "member expression square brackets",
    rest["View"],
  );
}
