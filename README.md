# development

## module type

默认为 esm

# test

提供两种自测方式：

1. 自动化测试（使用 jest）
   1. npm test
2. manual
   1. add src/source/\\\*
   2. npm run build or npm run watch

# directories

\_\_tests\_\_ // 测试用例
test_sources // 用于测试的转换前的源码
test_code // 源码模板
src // plugin source code
resources // 其他语言的 ast 结构
