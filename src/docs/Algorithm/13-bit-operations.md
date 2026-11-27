---
title: 十三、位运算专题
createTime: 2026/11/27
permalink: /Algorithm/13-bit-operations/
comment: true
---
## 十三、位运算专题

本章节介绍常用位运算（与、或、异或、取反、位移）        

位运算通过直接操作二进制位实现高效计算，在算法、底层开发中非常实用。以下是 基础操作、实用技巧 和 典型场景 的代码示例：

### 1、交换两个数

功能：不使用临时变量交换两个整数的值  
作用：节省内存空间，利用异或的特性实现

```C++
 void Swap(int &a, int &b) {
     a ^= b;  
     b ^= a;  
     a ^= b;  
 }
```

---

### 2、求绝对值

功能：计算整数的绝对值  
作用：比数学库函数更高效，利用符号位和补码特性

```C++
 int absValue(int x) {
     int mask = x >> 31;  // 正数 mask 为 0，负数 mask 为 -1（全 1）
     return (x + mask) ^ mask;  // 负数时等价于～（x-1）
 }
```

---

### 3、统计二进制中 1 的个数

方法一：

功能：计算一个整数的二进制表示中 1 的数量  
作用：用于位计数场景，如判断数字的奇偶性、状态压缩等

```C++
 int Count(int x) {
     int cnt = 0;
     while (x) {
         x &= (x - 1);  // 清除最低位的 1
         cnt++;
     }
     return cnt;
 }
```

---

方法二：

逐位检查法

```C++
 int cnt(int x) {
     int cnt = 0;
     for(int i = 0; i < 32; i++) {
         if(x & (1 << i)) cnt++;
     }
     return cnt;
 }
```

---

方法三：

\_\_builtin_popcount 是 GCC 和 Clang 编译器提供的内置函数（intrinsic），用于高效计算一个整数中二进制位为 1 的个数

```C++
 int cnt = __builtin_popcount(num);
```

---

### 4、提取最低位的 1（lowbit 操作）

功能：保留二进制中最低位的 1，其他位清零  
作用：用于树状数组、二进制分解等算法中

```C++
 int lowbit(int x) { return x & -x; }// 利用补码特性，保留最低位 1
```

---

### 5、判断是否是 2、4 的幂

功能：判断一个数是否是 2 的整数次幂  
作用：用于判断数字是否为纯二进制位（如 1，2，4，8，16，32，64...) 

```C++
 bool isPowerOfTwo(int x) { return x > 0 && (x & (x - 1)) == 0;} // 2 的幂的二进制只有一个 1，减 1 后与原数&运算结果为 0
 
bool isPowerOfFour(int x) {
    // 先判断是2的幂，再判断唯一的1在偶数位
    return x > 0 && (x & (x - 1)) == 0 && (x & 0x55555555) != 0;
}
```

---

### 6、二进制反转

功能：翻转一个整数的二进制位（如 32 位整数）最高位与最低位交换、次高位与次低位交换  
作用：用于数据加密、哈希计算等场景

```C++
 uint32_t reverseBits(uint32_t x) {
     uint32_t res = 0;
     for (int i = 0; i < 32; i++) {
         res <<= 1;       // 结果左移一位
         res |= x & 1;    // 取 x 的最低位加入结果
         x >>= 1;            // x 右移一位
     }
     return res;
 }
```

---

### 7、有关 2 的幂的应用

#### 7.1 将一个数乘以（除以）2 的非负整数幂

```C++
 nt mulPowerOfTwo(int n, int m) {  // 计算 n*（2^m）
   return n << m;
 }
 int divPowerOfTwo(int n, int m) {  // 计算 n/（2^m）
   return n >> m;
 }
```

注意：我们平常写的除法是向 0 取整，而这里的右移是向下取整（注意这里的区别），即当数大于等于 0 时两种方法等价，当数小于 0 时会有区别，如： `-1 / 2` 的值为 0，而 `-1 >> 1` 的值为 -1

---

### 8、取绝对值

在某些机器上，效率比`n >0 ? n : -n`高。

```C++
 int Abs(int n) {
   return (n ^ (n >> 31)) - (n >> 31);
   /* n>>31 取得 n 的符号，若 n 为正数，n>>31 等于 0，若 n 为负数，n>>31 等于 -1
     若 n 为正数 n^0=n， 数不变，若 n 为负数有 n^（-1）
     需要计算 n 和 -1 的补码，然后进行异或运算，
     结果 n 变号并且为 n 的绝对值减 1，再减去 -1 就是绝对值 */
 }
```

---

### 9、取两个数的最大 / 最小值

在某些机器上，效率比 `a > b ? a : b` 高。

```C++
 // 如果 a >= b， （a - b） >> 31 为 0，否则为 -1
 int max(int a, int b) { return (b & ((a - b) >> 31)) | (a & (～(a - b) >> 31)); }
 int min(int a, int b) { return (a & ((a - b) >> 31)) | (b & (~(a - b) >> 31)); }
```

---

### 10、判断两非零数符号是否相同

```C++
 bool isSameSign(int x, int y) {  // 有 0 的情况例外
   return (x ^ y) >= 0;
 }
```

---

### 11、操作一个数的二进制位

#### 11.1 获取二进制数的某一位

```C++
 // 获取 a 的第 b 位，最低位编号为 0
 int getBit(int a, int b) { return (a >> b) & 1; }
```

---

#### 11.2 将一个数二进制的某一位设置为 0

```C++
 // 将 a 的第 b 位设置为 0 ，最低位编号为 0
 int SetBit(int a, int b) { return a & ～(1 << b); }
```

---

#### 11.3 将一个数二进制的某一位设置为 1

```C++
 // 将 a 的第 b 位设置为 1 ，最低位编号为 0
 int setBit(int a, int b) { return a | (1 << b); }
```

---

#### 11.4 将一个数二进制的某一位取反

```C++
 // 将 a 的第 b 位取反 ，最低位编号为 0
 int flapBit(int a, int b) { return a ^ (1 << b); }
```

---

### 12、子集遍历

遍历一个二进制数表示的集合的全部子集，等价于枚举二进制数对应掩码的所有子掩码。掩码是一串二进制码，用于和源码进行与运算，得到屏蔽源码的若干输入位后的新操作数。掩码对于源码可以起到遮罩的作用，掩码中的 1 位意味着源码的相应位得到保留，掩码中的 0 位意味着源码的相应位进行置 0 操作。将掩码的若干 1 位改为 0 位可以得到掩码的子掩码，掩码本身也是自己的子掩码。给定一个掩码 m，希望有效迭代 m 的所有子掩码 s，可以考虑基于位运算技巧的实现

```C++
 // 降序遍历 m 的非空子集
 int s = m;
 while (s > 0) {
   // s 是 m 的一个非空子集
   s = (s - 1) & m;
 }
```

或者使用更紧凑的 for 语句：

```C++
 // 降序遍历 m 的非空子集
 for (int s = m; s; s = (s - 1) & m)
 // s 是 m 的一个非空子集
```

这两段代码都不会处理等于 0 的子掩码，要想处理等于 0 的子掩码可以使用其他办法，例如：

```C++
 // 降序遍历 m 的子集
 for (int s = m;; s = (s - 1) & m) {
   // s 是 m 的一个子集
   if (s == 0) break;
 }
```

#### 遍历所有掩码的子掩码

在使用状压 DP 的问题中，有时会希望对于每个掩码，遍历掩码的所有子掩码：

```C++
 for (int m = 0; m < (1 << n); ++m)
   // 降序遍历 m 的非空子集
   for (int s = m; s; s = (s - 1) & m)
 // s 是 m 的一个非空子集
```

时间复杂度：O(3^n)，n 为掩码的位数（集合中元素的总数）

---

### 13、快速幂

快速幂，二进制取幂（Binary Exponentiation，也称平方法），是一个在 O（logn） 的时间内计算 a^n 的小技巧，而暴力的计算需要 O（n） 的时间。

这个技巧也常常用在非计算的场景，因为它可以应用在任何具有结合律的运算中。其中显然的是它可以应用于模意义下取幂、矩阵幂等运算，我们接下来会讨论。

首先我们将 n 表示为 2 进制，举一个例子： 3^13 = 3^(1101₂)  （其中 1101 是 13 的二进制表示） = 3（8） \* 3（4） \* 3（1）

因为 n 有  log₂ n 向下取整 后 +1  个二进制位，因此我们只用计算 O（logn）次乘法就可以计算出 a

方法一：递归法

```C++
 long long binpow(long long a, long long b) {
   if (b == 0) return 1;
   long long res = binpow(a, b / 2);//b/2 相对于右移 1 位
     //如果 b 是奇数
   if (b & 1)
     return res * res * a;
   else
     return res * res;
 }
```

---

方法二：非递归法（普遍做法）

```C++
 long long binpow(long long a, long long b, long long m) {
   a %= m;
   long long res = 1;
   while (b > 0) {
     if (b & 1) res = res * a % m;
     a = a * a % m;
     b >>= 1;
   }
   return res;
 }
```

注意：根据费马小定理，如果 m 是一个质数，我们可以计算 x^（n mod （m-1））来加速算法过程。

尽管两者的理论复杂度是相同的，都是 logn 但第二种在实践过程中的速度是比第一种更快的，因为递归会花费一定的开销。

---

### 14、内建函数

GCC 中还有一些用于位运算的内建函数：

1. `int __builtin_ffs(int x)`：返回 `x` 的二进制末尾最后一个 1 的位置，位置的编号从 1 开始（最低位编号为 1）。当 `x` 为 0 时返回 0。
2. `int __builtin_clz(unsigned int x)`：返回 `x` 的二进制的前导 0 的个数。当 `x` 为 0 时，结果未定义。
3. `int __builtin_ctz(unsigned int x)`：返回 `x` 的二进制末尾连续 0 的个数。当 `x` 为 0 时，结果未定义。
4. `int __builtin_clrsb(int x)`：当 `x` 的符号位为 0 时返回 `x` 的二进制的前导 0 的个数减一，否则返回 `x` 的二进制的前导 1 的个数减一。
5. `int __builtin_popcount(unsigned int x)`：返回 `x` 的二进制中 1 的个数。
6. `int __builtin_parity(unsigned int x)`：判断 `x` 的二进制中 1 的个数的奇偶性。

这些函数都可以在函数名末尾添加 `l` 或 `ll`（如 `__builtin_popcountll`）来使参数类型变为 `(unsigned) long` 或 `(unsigned) long long`（返回值仍然是 `int` 类型）。例如，我们有时候希望求出一个数以二为底的对数，如果不考虑 0 的特殊情况，就相当于这个数二进制的位数 -1 ，而一个数 `n` 的二进制表示的位数可以使用 `32 - __builtin_clz(n)` 表示，因此 `31 - __builtin_clz(n)` 就可以求出 `n` 以二为底的对数。

由于这些函数是内建函数，经过了编译器的高度优化，运行速度十分快（有些甚至只需要一条指令）。

---

### 15、利用位运算实现四则运算

注：不能使用运算符来实现四则运算

```C++
#include <iostream>
using namespace std;

// 位运算加法 a + b
int add(int a, int b)
{
    int sum = a;
    while (b != 0){
        sum = a ^ b;
        b = (a & b) << 1;
        a = sum;
    }
    return sum;
}

// 求相反数 -n
int negNum(int n){return add(~n, 1);}

// 减法 a - b（就是a加上b的取反）
int minus(int a, int b){return add(a, negNum(b));}

// 乘法 a * b
int multi(int a, int b)
{
    int res = 0;
    while (b != 0)
    {
        if ((b & 1) != 0)
        {
            res = add(res, a);
        }
        a <<= 1;
        b >>= 1;
    }
    return res;
}

// 无符号除法核心：只处理正数 a / b，返回商
unsigned int divCore(unsigned int a, unsigned int b)
{
    unsigned int res = 0;
    // 从最高位31向下遍历
    for (int i = 31; i >= 0; i = minus(i, 1))
    {
        if ((a >> i) >= b)
        {
            res |= (1U << i);
            a = minus(a, (b << i));
        }
    }
    return res;
}

// 带符号完整除法 a / b（兼容正负）
int div(int a, int b)
{
    if (b == 0)
    {
        cout << "除数不能为0！" << endl;
        return 0;
    }
    // 判断结果正负
    bool neg = false;
    if ((a < 0) ^ (b < 0))
        neg = true;

    // 转为无符号正数计算
    unsigned int ua = (a < 0) ? (unsigned int)negNum(a) : (unsigned int)a;
    unsigned int ub = (b < 0) ? (unsigned int)negNum(b) : (unsigned int)b;

    unsigned int ans = divCore(ua, ub);
    // 结果负数则取反
    return neg ? (int)negNum((int)ans) : (int)ans;
}

// 测试
int main()
{
    cout << add(3, 5) << endl;        // 8
    cout << minus(10, 4) << endl;     // 6
    cout << multi(-4, 7) << endl;     // -28
    cout << div(10, 3) << endl;       // 3
    cout << div(-10, 3) << endl;      // -3
    cout << div(-10, -3) << endl;     // 3
    cout << div(12, -4) << endl;      // -3
    return 0;
}
```

### 更多位数

如果需要操作的集合非常大，可以使用 [bitset](https://oi-wiki.org/lang/csl/bitset/) 

---
