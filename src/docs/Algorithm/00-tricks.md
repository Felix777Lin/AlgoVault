---
title: 零、编程技巧相关操作
createTime: 2026/06/06
permalink: /Algorithm/00-tricks/
comment: true
---
## 零、编程技巧相关操作

### 输入输出优化

#### 快速读入整型数据

**描述**：高效读取整型输入，适用于大数据量场景。

**代码：123**
```cpp
int read() {
  int x = 0, w = 1;
  char ch = 0;
    // ch 不是数字时
  while (ch < '0' || ch > '9') {
    if (ch == '-') w = -1;        // 判断是否为负
    ch = getchar();
  }
    // ch 是数字时
  while (ch >= '0' && ch <= '9') {
    x = x * 10 + (ch - '0');
    // 此处也可以使用 (x<<3)+(x<<1) 的写法来代替 x*10
    ch = getchar();
  }
  return x * w;  // 数字 * 正负号
}

```

#### 快速输出

**描述**：高效输出整型数据，适用于大数据量场景。

**代码（递归实现）：**
```cpp
void write(int x){
    if(x<0){
        x=-x;
        putchar('-');
    }
    if(x>9) write(x/10);// 递归，将除最后一位外的其他部分放到递归中
    putchar(x%10+'0');// （递归）完 输出末位
}

```

**代码（栈实现）：**
```cpp
void write(int x) {
    static int st[35];
    int top = 0;
    if (x < 0) {
        putchar('-');
        x = -x;
    }
    if (x == 0) {
        putchar('0');
        return;
    }
    do {
        st[top++] = x % 10;
        x /= 10;
    } while (x);

    while (top) putchar(st[--top] + '0');
}

```

---

### 分段打表

#### 分段打表技巧

**描述**：适用于输入值域不大、可预处理所有可能输入的场景，将所有输入对应的答案预先计算并保存，查询时直接输出。
> 注意：此技巧只适用于输入的值域不大（如，输入只有一个数，且范围很小）的问题，否则可能导致代码过长、MLE、打表需要的时间过长等问题。

---

### 其他技巧

#### 常见技巧参考

**描述**：更多常用编程技巧可参考 OI Wiki。

[常见技巧 - OI Wiki](https://oi-wiki.org/contest/common-tricks/)

---
