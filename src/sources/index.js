// import { Text, Image as ImportedImage } from "react-native";
// // TODO 命名空间导入的具名导出定义需要替换名称
// import * as ReactNative from "react-native";
// console.log("view from ReactNative should be replaced", ReactNative.View);
// import DefaultComponent from "react-native";
// export { View } from "react-native";
// export { View as ViewTest } from "react-native";
// // TODO 命名空间导入的具名导出定义需要替换名称
// export * as RN from "react-native";
// console.log("view from RN should be replaced", RN.View);

/**
 * 动态引入，因为支持表达式，所以形式多一些(但我记得 webpack 是不支持表达式的)
 * TODO loadRN promise result 中的具名导出(优先级高！！)
 */
// function initLoadRN() {
//   return import("react-native");
// }
// initLoadRN().then(function (module) {
//   const { View, ...rest } = module;
//   console.log("function callback", module.View, View, rest.Text);
// });
// initLoadRN().then(function ({ View, ...rest }) {
//   console.log("function callback", View, rest.Text);
// });

// const loadRN = function () {
//   return import("react-native");
// };
// loadRN().then(function (module) {
//   const { View, ...rest } = module;
//   console.log("function callback", module.View, View, rest.Text);
// });
// loadRN().then(function ({ View, ...rest }) {
//   console.log("function callback", View, rest.Text);
// });
// const loadRN = () => {
//   return import("react-native");
// };
let loadRN;
loadRN = () => {
  return import("react-native");
};
loadRN().then(function (module) {
  const { View, ...rest } = module;
  console.log("function callback", module.View, View, rest.Text);
});
loadRN().then(function ({ View, ...rest }) {
  console.log("function callback", View, rest.Text);
});
// const getModule = function (module) {
//   {
//   }
//   console.log(module.View);
// };
// loadRN.then(getModule);
// const loadRN2 = () => import(loadRN ? "react-native" : "");
// import("react-native").then((reactNativeModule) => {
//   console.log(
//     "reactNativeModule",
//     reactNativeModule.View,
//     reactNativeModule["View"],
//   );
//   function test() {
//     const reactNativeModule = {};
//     console.log(reactNativeModule.View);
//   }
// });
// function body ObjectPattern
// import("react-native").then((reactNativeModule) => {
//   const { View, Text: AliasText, ...rest } = reactNativeModule;
//   const { Image } = rest;
//   const aliasRest = rest;
//   const { Image: AliasImage } = aliasRest;
//   console.log("aliasRest", aliasRest.Image, AliasImage);
//   console.log("View", View, AliasText, rest.Image);
//   function test() {
//     const reactNativeModule = {};
//     const { View } = reactNativeModule;
//     console.log("View-inner", View);
//   }
// });
// function arg ObjectPattern
// import("react-native").then(({ View: AliasView, Text, ...rest }) => {
//   const { Image } = rest;
//   const aliasRest = rest;
//   const { Image: AliasImage } = aliasRest;
//   console.log("aliasRest", aliasRest.Image, AliasImage);
//   console.log("reactnative", AliasView, Text, rest.Image, Image);
// });
/**
 * 下面这几种情况处理不了
 * TODO 是否还有其他的情况？
 */
// const loadRN5 = () => import(`${123}react-native`);
// const loadRN3 = () => import("react-" + "native" + "");
// const path = "react-native";
// const loadRN1 = () => import(path);

/**
 * 间接引用
 */
// const obj = { view: View };
// const arr = [View];

// // 这里的 View 是 JSXIdentifier
// const CustomView = <View>123</View>;

// const MyComponent = () => (
//   <View>
//     <Text>Hello</Text>
//   </View>
// );
// function test() {
//   const View = "balabel";
//   console.log("View", View);
//   function testInner() {
//     console.log("view expect not replaced", View);
//   }
//   testInner();
// }
// const A = () => {
//   const AliasView = View;
//   return (
//     <View>
//       <Text>123</Text>
//     </View>
//   );
// };

// export const Image = () => {
//   return <img src="" />;
// };

// export { Text };

// export default MyComponent;
