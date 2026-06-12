import mapList from "../maplist.mjs";
import { replaceVariableDeclatorLeftName } from "../utils.mjs";

export const handleImportSpecifier = (specifier) => {
  const { imported, local } = specifier;
  const originalImportedName = imported.name;
  if (!mapList.hasOwnProperty(originalImportedName)) {
    return;
  }
  const webImportedName = mapList[originalImportedName];
  // 2. rename imported component/api name
  imported.name = mapList[originalImportedName];
};
