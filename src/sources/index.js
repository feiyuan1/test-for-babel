// import("react-native").then((reactNativeModule) => {
//   console.log(
//     "reactNativeModule",
//     reactNativeModule.View,
//     reactNativeModule["View"],
//   )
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
// inner 要修改
// const MyComponent = () => (
//   <View>
//     <Text>Hello</Text>
//   </View>
// );
// 自定义同名变量 不要修改
// function test() {
//   const View = "balabel";
//   console.log("View", View);
//   function testInner() {
//     console.log("view expect not replaced", View);
//   }
//   testInner();
// }
// assign variable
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
