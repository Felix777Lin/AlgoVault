---
title: 四、数论
createTime: 2026/06/06
permalink: /Algorithm/04-number-theory/
comment: true
---
## 四、数论

### 快速幂

**待补充**：快速幂 —— 二进制拆分、模意义下的幂（内容可与「十三、13」合并）

### 欧几里得（gcd）

**待补充**：欧几里得 （gcd） —— 辗转相除、STL \_\_gcd

### 扩展欧几里得（exgcd）

**待补充**：扩展欧几里得 （exgcd） —— 解 ax + by = gcd(a,b)、求逆元

### 筛质数-埃氏筛（朴素筛）

```C++
const int MAXN = 1000000;
bitset<MAXN> pri; // 0代表素数，1代表合数
// 埃氏筛函数
void era(int n)
{
    pri.reset();        // 全部置0，初始默认都是素数
    pri[0] = pri[1] = 1;// 0和1不是素数，标记合数
    for(int i = 2; i <= n / i; i++)
    {
        if(!pri[i]) // i是素数
        {
            // 从i*i开始，i的倍数全部标记为合数
            for(int j = i * i; j <= n; j += i)
            {
                pri[j] = 1;
            }
        }
    }
}
```

### 筛质数-欧拉筛（线性筛）

```C++
const int MXN = 1e8;
bitset<MXN> pri; // 标记某个数是否是合数 0代表素数 1代表合数
LL primes[MXN];  // 存素数集合
LL idx = 0;
inline void ola(LL x)
{
    pri.reset();
    for (LL i = 2; i <= x; ++i)
    {
        // 如果是素数
        if (!pri[i])
        {
            primes[++idx] = i;
        }
        for (LL j = 1; j <= idx; j++)
        {
            if (primes[j] > x / i)
                break;
            pri[i * primes[j]] = 1;
            if (i % primes[j] == 0)
                break;
        }
    }
}
```

### 逆元

**待补充**：逆元 —— 费马小定理、线性递推求逆元

### 中国剩余定理（CRT / exCRT）

**待补充**：中国剩余定理 （CRT/exCRT） —— 模数互质的 CRT 与合并式 exCRT

### 莫比乌斯反演

**待补充**：莫比乌斯反演 —— 线性筛求 μ、反演公式

### 大数取模

**待补充**：大数取模 —— 逐位取模、字符串读入

---
