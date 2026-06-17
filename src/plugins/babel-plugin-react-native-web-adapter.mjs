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
import { handleImportSpecifier } from "./utils/imported";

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
            replacePathObjectPropertyName(path.parentPath, specifier.local);
            return;
          }
          handleImportSpecifier(specifier);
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
        // import("") 被作为 function return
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
            const fcCalledPath = referencePath.parentPath;
            const fcCalledScopePath = fcCalledPath.parentPath;
            if (!fcCalledPath.isCallExpression()) {
              return;
            }
            // call immediately
            if (fcCalledScopePath.isMemberExpression()) {
              if (fcCalledScopePath.node.property.name === "then") {
                replaceThenCallbackInner(fcCalledScopePath.parentPath);
              }
              return;
            }
            // assign-variable
            if (fcCalledScopePath.isVariableDeclarator) {
              const vairableBinding = fcCalledScopePath.scope.getBinding(
                fcCalledScopePath.node.id.name,
              );
              vairableBinding.referencePaths.forEach((refPath) => {
                if (!refPath.parentPath.isMemberExpression()) {
                  return;
                }
                if (refPath.parentPath.node.property.name === "then") {
                  replaceThenCallbackInner(refPath.parentPath.parentPath);
                }
                return;
              });
              return;
            }
          });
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
