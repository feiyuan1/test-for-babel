import { identifier } from "@babel/types";
import mapList from "./maplist.mjs";
import {
  replacePathObjectPropertyName,
  replaceThenCallbackInner,
} from "./utils.mjs";
import { originalModuleName, webModuleName } from "./constants.mjs";
import { handleImportSpecifier } from "./utils/imported";
import {
  handleImportFunctionArg,
  transformReturnedImportPromise,
  isImportCalled,
  isImportCalledWithThen,
} from "./utils/dynamic-import";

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
        if (!isImportCalled(path.node)) {
          return;
        }
        const newModuleNameNode = t.StringLiteral(webModuleName);
        handleImportFunctionArg(path, newModuleNameNode);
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
      FunctionExpression: transformReturnedImportPromise,
      ArrowFunctionExpression: transformReturnedImportPromise,
      FunctionDeclaration: transformReturnedImportPromise,
      MemberExpression(path) {
        /**
         * 处理 then 回调
         * import("") call immediately
         */
        const { object } = path.node;
        if (!isImportCalledWithThen(path.node)) {
          return;
        }
        const thenCallingPath = path.parentPath;
        // import().then()
        replaceThenCallbackInner(thenCallingPath);
      },
    },
  };
};

export default RNWebAdapter;
