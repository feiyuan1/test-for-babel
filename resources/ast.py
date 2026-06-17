import ast

code = "def add(a, b): return a + b"
tree = ast.parse(code)

# Python AST节点类型：
# Module
#   └── FunctionDef(name='add')
#        ├── arguments(args=[arg('a'), arg('b')])
#        └── Return(value=BinOp(left=Name('a'), op=Add(), right=Name('b')))

print(ast.dump(tree, indent=2))
# 关键节点：FunctionDef, arguments, arg, Return, BinOp, Name, Add