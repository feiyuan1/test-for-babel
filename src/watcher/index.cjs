const { watch } = require("fs");
const path = require("path");
const chidlProcess = require("node:child_process");
const srcPath = path.resolve(__dirname, "../");

const debounce = (cb, delay) => {
  let timer;
  const debouncedCb = (...args) => {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }

    timer = setTimeout(() => {
      cb(...args);
      timer = null;
    }, delay);
  };
  return debouncedCb;
};

// 1. 指定监听的文件
const fileUrls = [
  path.resolve(srcPath, "./plugins"),
  path.resolve(srcPath, "./sources"),
];

/**
 * 加防抖原因：
 * 1. 考虑频繁变更导致的调用频率过高
 * 2. windows os 上修改文件会触发两次事件：清空文件内容 + 填入新的内容
 */
const debouncedCb = debounce((_, fileName) => {
  console.log("trigger", _, fileName);
  if (!fileName) {
    return;
  }
  // 2. 回调中执行命令，需要注意命令中的文件路径
  chidlProcess.spawn("npm run build", {
    shell: true,
    stdio: "inherit",
  });
}, 3000);

fileUrls.map((url) =>
  watch(
    url,
    {
      recursive: true,
    },
    debouncedCb
  )
);
