---
title: 七、动态规划 DP
createTime: 2026/06/06
permalink: /Algorithm/07-dynamic-programming/
comment: true
---
## 七、动态规划 DP

### 线性 DP

**待补充**：线性 DP —— 状态定义与转移、LIS / LCS 示例

### 区间 DP

**待补充**：区间 DP —— 枚举断点、按长度从小到大递推

### 树形 DP

树形 DP 通用四步套路：

1. 第一步：分析答案的可能性 以某个节点 `x` 为头节点的子树中，分析答案的所有可能性，并且这种分析要从「左子树、右子树、整棵树」的角度来考虑。
2. 第二步：列出所有需要的信息 根据第一步的可能性分析，列出求解这些可能性所需要的信息。
3. 第三步：合并信息，定义统一结构 把第二步的信息合并，对左子树和右子树提出同样的要求，定义统一的信息结构体（Info）。
4. 第四步：设计递归函数 递归函数 `process(x)` 处理以 `x` 为头节点的子树：

   - 设计 base case（空节点的 Info）
   - 递归获取左、右子树的 Info
   - 整合所有可能性，计算当前节点的 Info
   - 返回定义好的 Info 结构

```C++
#include <iostream>
#include <algorithm>
using namespace std;
// 1. 二叉树节点定义（通用）
struct TreeNode {
    int val;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {}
};

// 2. 【核心】Info 结构（根据题目需求修改成员变量）
struct Info {
    // 构造函数：根据你添加的字段调整参数列表
    Info(/* 这里写你的参数 */) {
        // 初始化你的字段
    }
};

//输入：以 x 为根的子树，输出：该子树的 Info 信息
Info process(TreeNode* x) {
    if (x == nullptr) {
        return Info(/* 空节点的默认值 */);
    }
    // 1. 递归获取左右子树的信息
    Info leftInfo = process(x->left);
    Info rightInfo = process(x->right);
    // 2. 【业务逻辑区】整合左右信息，计算当前节点的 Info
    // 3. 返回当前节点的 Info
    return Info(/* 传入你计算好的新值 */);
}

// 4. 对外接口，调用 process 并返回最终答案
int solve(TreeNode* root) {
    // 根据题目，从返回的 Info 中提取你需要的结果
    return process(root);
}
```

### 状压 DP

**待补充**：状压 DP —— 二进制状态表示、子集枚举

### 数位 DP

**待补充**：数位 DP —— 记忆化搜索、上下界处理

### 斜率优化 DP

**待补充**：斜率优化 DP —— 凸包维护、决策单调

### 四边形优化 DP

**待补充**：四边形优化 DP —— 决策单调性、区间划分型 DP

---
