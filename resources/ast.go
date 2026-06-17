package main

import (
    "go/ast"
    "go/parser"
    "go/token"
)

code := `func add(a int, b int) int { return a + b }`
fset := token.NewFileSet()
node, _ := parser.ParseFile(fset, "", code, 0)

// Go AST节点类型：
// File
//   └── Decls: [FuncDecl]
//        ├── Name: *Ident (add)
//        ├── Type: *FuncType
//        │    ├── Params: *FieldList
//        │    │    ├── List: [*Field (a int), *Field (b int)]
//        └── Body: *BlockStmt
//             └── List: [*ReturnStmt]
//                  └── Results: [*BinaryExpr]
//                       ├── X: *Ident (a)
//                       ├── Op: + 
//                       └── Y: *Ident (b)

// 关键节点：File, FuncDecl, Ident, FuncType, FieldList, Field,
//         BlockStmt, ReturnStmt, BinaryExpr