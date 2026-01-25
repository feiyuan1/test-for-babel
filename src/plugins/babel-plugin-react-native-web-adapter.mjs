import { identifier } from "@babel/types";
import mapList from "./maplist.mjs";
import {
  replaceObjectPatternName,
  isBindingIdentifier,
  replaceNonMemberPropertyName,
  replaceComputedMemberPropertyName,
  replaceMemberPropertyName,
  replaceVariableDeclatorLeftName,
  replacePathObjectPropertyName,
  babelTypes,
  findFunctionPath,
  findFunctionIdentifier,
  replaceThenCallbackInner,
  findFunctionScopePath,
} from "./utils.mjs";
import { functionNodeType } from "./constants.mjs";

const originalModuleName = "react-native";
const webModuleName = "react-native-web";

const RNWebAdapter = ({ types: t }) => {
  return {
    visitor: {
      ImportDeclaration: (path) => {
        const node = path.node;
        if (node.source.value !== originalModuleName) {
          return;
        }
        // 1. rename imported moudle name
        node.source = t.StringLiteral(webModuleName);
        /**
         * 这里 specifier 的类型有：ImportSpecifier、ImportDefaultSpecifier、ImportNamespaceSpecifier
         * 后两者没有 imported
         */
        node.specifiers.forEach((specifier) => {
          if (specifier.type !== "ImportSpecifier") {
            return;
          }
          const { imported, local } = specifier;
          const originalImportedName = imported.name;
          if (!mapList.hasOwnProperty(originalImportedName)) {
            return;
          }
          const webImportedName = mapList[originalImportedName];
          // 2. rename imported component/api name
          imported.name = mapList[originalImportedName];
          if (local.name === originalImportedName) {
            // 3. rename imported component/api local name
            local.name = webImportedName;
            // 4. replace all scoped identifier name
            path.scope.rename(originalImportedName, webImportedName);
          }
        });
      },
      // 处理动态引入
      CallExpression(path) {
        const node = path.node;
        if (node.callee.type !== "Import") {
          return;
        }
        // 处理 import 方法中的第一位入参
        const [urlNode] = path.node.arguments;
        if (urlNode.type === "StringLiteral") {
          if (urlNode.value === originalModuleName) {
            const newUrlNode = t.StringLiteral(webModuleName);
            path.node.arguments.shift();
            path.node.arguments.unshift(newUrlNode);
          }
          // return;
        }
        if (urlNode.type === "ConditionalExpression") {
          const { consequent, alternate } = urlNode;
          if (consequent.type === "StringLiteral") {
            if (consequent.value === originalModuleName) {
              urlNode.consequent = t.StringLiteral(webModuleName);
            }
          }
          if (alternate.type === "StringLiteral") {
            if (alternate.value === originalModuleName) {
              urlNode.alternate = t.StringLiteral(webModuleName);
            }
          }
        }

        /**
         * 【path】import("")
         * 【path.parent/parent】import("").then
         * 【grandPath】import("").then()
         */
        const parent = path.parent;
        // TODO 这里是不是挪到 MemberExpression 好点
        // 处理 then 回调
        if (babelTypes.isMemberExpression(parent)) {
          if (parent.property.name === "then") {
            replaceThenCallbackInner(path.parentPath.parentPath);
          }
          return;
        }
        // TODO import("") 结果别名分析，找到其调用 then 回调位置
        /**
         * return 就是函数调用结果的消费，消费方式取决于调用方式，这又是别名分析，需要递归的处理
         * 那么出口在哪里？？
         * - 声明变量，赋值 return
         * - 。。。
         */
        if (babelTypes.isReturnStatement(parent)) {
          // 向上找到第一个带声明 Function node
          const functionPath = findFunctionPath(path.parentPath);
          if (!functionPath) {
            throw new Error(
              "怎么回事，returnstatement 找不到所在的 FunctionPath",
            );
          }
          const functionScopePath = findFunctionScopePath(functionPath);
          // 找到它的赋值语句
          const fcIdentifier = findFunctionIdentifier(functionScopePath);
          const fcBinding = functionPath.scope.getBinding(fcIdentifier.name);
          fcBinding.referencePaths.forEach((referencePath) => {
            console.log(
              "referrence path",
              referencePath.parentPath.node,
              referencePath.parentPath.parentPath.node,
            );
            const fcParentPath = referencePath.parentPath;
            const memberPath = fcParentPath.parentPath;
            if (!fcParentPath.isCallExpression()) {
              /**
               // TODO 说明函数没有被直接调用，别名分析
               * TODO 这里怎么找到正确的 scopePath
           */
              return;
            }
            if (memberPath.isMemberExpression()) {
              if (memberPath.node.property.name === "then") {
                replaceThenCallbackInner(memberPath.parentPath);
              }
              return;
            }
            // TODO 说明函数调用结果没有被直接使用，别名分析
          });
          // TODO 匿名函数
        }
        // TODO 如果是作为 Function.body 且 body 不是数组，那么也是 return
      },
      ExportNamedDeclaration(path) {
        const node = path.node;
        if (!node.source) {
          return;
        }
        // 处理引入路径
        if (node.source.value === originalModuleName) {
          node.source = t.StringLiteral(webModuleName);
        }
        path.node.specifiers.forEach((specifier) => {
          if (specifier.type !== "ExportSpecifier") {
            return;
          }
          // 修改 specifier.local
          const originalExportName = specifier.local.name;
          const webExportName = mapList[originalExportName];
          if (mapList.hasOwnProperty(originalExportName)) {
            specifier.local.name = webExportName;
          }
        });
      },
      FunctionExpression(path) {
        /**
         * TODO
         * - 找到某个 function （FunctionExpression、ArrowFunction）是否作为 import then 回调的入参
         *    - where is referenced
         *    - binding.referencePaths
         * - 替换 scope 中，module 对象中所有 mapList 定义的 key
         * ------
         * 1. 没有显示声明的函数是不会创建 binding 的
         */
      },
      ArrowFunctionExpression(path) {
        // console.log("bindings: ", path.parentPath.scope);
      },
      MemberExpression(path) {
        // console.log(path, path.node.property);
        // if (path.node.property.name === "View") {
        //   path.scope.rename("View", "TTESTVIEW");
        // }
      },
    },
  };
};

export default RNWebAdapter;
