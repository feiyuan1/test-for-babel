import * as ReactNative from "react-native";
const { View, ...rest } = ReactNative;

const obj = { view: rest.View };
const obj1 = { view: rest["View"] };
const arr = [rest.View];
const arr1 = [rest["View"]];
const AliasView = rest.View;
const AliasView1 = rest["View"];
const test = () => {};
test(rest.View);
test(rest["View"]);
