---
title: 十四、高精度专题
createTime: 2026/11/27
permalink: /Algorithm/14-big-integer/
comment: true
---
## 十四、高精度专题

### 完整模板

```C++
/*
-------------
高进度算法模板
-------------
高精度大数（十进制，低位优先存储）
  d      存储数字，d[0] 为个位
  len    有效位数，恒 >= 1（0 表示为 len=1, d[0]=0），不会有多余前导零
  neg    符号位，false 非负 / true 负；零的 neg 恒为 false
*/

#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

constexpr int LEN = 10004;

struct Big
{
    int d[LEN];
    int len;
    bool neg;
    Big()
    {
        len = 1;
        d[0] = 0;
        neg = false;
    }
};

// 零标准化 就是数字0
inline void zero(Big &x)
{
    x.len = 1;
    x.d[0] = 0;
    x.neg = false;
}

inline void trim(Big &x)
{
    while (x.len > 1 && x.d[x.len - 1] == 0)
        --x.len;
}

inline void read(Big &x, const char *s)
{
    zero(x);
    int p = 0;
    bool negt = false; // 符号位
    if (s[p] == '-')
    {
        negt = true;
        ++p;
    }
    // 跳过前导0
    while (s[p] == '0')
    {
        ++p;
    }
    if (s[p] == '\0')
    {
        zero(x);
        return;
    }
    int L = 0; // 有效数字的位数
    while (s[p + L])
        ++L;
    x.len = L;
    // 翻转存入
    for (int i = 0; i < L; ++i)
    {
        x.d[L - i - 1] = s[p + i] - '0';
    }
    x.neg = negt;
}

inline void print(const Big &x)
{
    // 如果是负数并且不是负0
    if (x.neg && !(x.len == 1 && x.d[0] == 0))
        putchar('-');
    for (int i = x.len - 1; i >= 0; --i)
    {
        putchar(x.d[i] + '0');
    }
    putchar('\n');
}

/* ---------- 比较 ---------- */
// 绝对值比较 1: |a|>|b|  0: 相等  -1: 小于
inline int absCmp(const Big &a, const Big &b)
{
    if (a.len != b.len)
        return a.len > b.len ? 1 : -1;
    for (int i = a.len - 1; i >= 0; --i)
        if (a.d[i] != b.d[i])
            return a.d[i] > b.d[i] ? 1 : -1;
    return 0;
}

// 带符号的比较
inline int cmp(const Big &a, const Big &b)
{
    if (a.neg != b.neg)
        return a.neg ? -1 : 1;
    int c = absCmp(a, b);
    return a.neg ? -c : c;
}

/* ---------- 绝对值加减法 ---------- */

inline void absAdd(const Big &a, const Big &b, Big &res)
{
    int carry = 0, i = 0;
    for (; i < a.len || i < b.len || carry; ++i)
    {
        if (i < a.len)
            carry += a.d[i];
        if (i < b.len)
            carry += b.d[i];
        res.d[i] = carry % 10;
        carry /= 10;
    }
    res.len = i;
    res.neg = false;
}

// 要求 |a| >= |b|；res 可与 a 同对象（每轮先读后写同一下标）
inline void absSub(const Big &a, const Big &b, Big &res)
{
    int borrow = 0, i = 0;
    for (; i < a.len; ++i)
    {
        int t = a.d[i] - borrow - (i < b.len ? b.d[i] : 0);
        // 如果需要借位
        if (t < 0)
        {
            borrow = 1;
            t += 10;
        }
        else
        {
            borrow = 0;
        }
        res.d[i] = t;
    }
    res.len = a.len;
    // 去除左侧高位的0 eg：1000-999 = 0001
    trim(res);
    res.neg = false;
}

/* ---------- 带符号加法 ---------- */
inline void add(const Big &a, const Big &b, Big &res)
{
    if (a.neg == b.neg)
    {
        absAdd(a, b, res);
        res.neg = a.neg;
    }
    else // 异号：本质是减法，谁大跟谁同号
    {
        int c = absCmp(a, b);
        if (c == 0)
        {
            zero(res);
            return;
        }
        if (c > 0)
        {
            absSub(a, b, res);
            res.neg = a.neg;
        }
        if (c < 0)
        {
            absSub(b, a, res);
            res.neg = b.neg;
        }
    }
    if (res.len == 1 && res.d[0] == 0)
        res.neg = false;
}

/* ---------- 带符号减法 ---------- */

inline void sub(const Big &a, const Big &b, Big &res)
{
    // 异号：a - b = |a| + |b|，符号同 a [重要结论]
    if (a.neg != b.neg)
    {
        absAdd(a, b, res);
        res.neg = a.neg;
    }
    else
    {
        int c = absCmp(a, b);
        if (c == 0)
        {
            zero(res);
            return;
        }
        if (c > 0)
        {
            absSub(a, b, res);
            res.neg = a.neg;
        }
        else
        {
            absSub(b, a, res);
            res.neg = !a.neg;
        }
    }
    if (res.len == 1 && res.d[0] == 0)
        res.neg = false;
}

/* ---------- 乘 ---------- */

// 绝对值 × 一位数 k（0 <= k <= 9）
inline void mulSmallAbs(const Big &a, int k, Big &res)
{
    if (k == 0)
    {
        zero(res);
        return;
    }
    int carry = 0, i = 0;
    for (; i < a.len || carry; ++i)
    {
        int cur = carry + (i < a.len ? a.d[i] : 0) * k;
        res.d[i] = cur % 10;
        carry = cur / 10;
    }
    res.len = i;
    trim(res);
    res.neg = false;
}

// |a| × |b|
inline void mulAbs(const Big &a, const Big &b, Big &res)
{
    int n = a.len + b.len;
    for (int i = 0; i < n; ++i)
        res.d[i] = 0;
    for (int i = 0; i < a.len; ++i)
    {
        if (a.d[i] == 0)
            continue;
        int carry = 0;
        for (int j = 0; j < b.len || carry; ++j)
        {
            int cur = res.d[i + j] + (j < b.len ? a.d[i] * b.d[j] : 0) + carry;
            res.d[i + j] = cur % 10;
            carry = cur / 10;
        }
    }
    res.len = n;
    trim(res);
    res.neg = false;
}

// res 不能与 a、b 为同一对象
inline void mul(const Big &a, const Big &b, Big &res)
{
    mulAbs(a, b, res);
    res.neg = (a.neg != b.neg) && !(res.len == 1 && res.d[0] == 0);
}

// 大数 × int（低精度）
inline void mulSmall(const Big &a, int k, Big &res)
{
    bool negt = a.neg != (k < 0);
    if (k < 0)
        k = -k;
    mulSmallAbs(a, k, res);
    res.neg = negt && !(res.len == 1 && res.d[0] == 0);
}

/* ---------- 除 / 取余 ---------- */

// |a| 除以 int k（k>0），返回 int 余数
inline int divSmall(const Big &a, int k, Big &res)
{
    ll r = 0;
    for (int i = a.len - 1; i >= 0; --i)
    {
        r = r * 10 + a.d[i];
        res.d[i] = (int)(r / k);
        r %= k;
    }
    res.len = a.len;
    trim(res);
    res.neg = false;
    return (int)r;
}

// 绝对值意义下的 除法：a = q*b + r，0 <= r < b；b 必须非零
inline void divmodAbs(const Big &a, const Big &b, Big &q, Big &r)
{
    zero(q);
    zero(r);
    q.len = a.len;
    for (int i = 0; i < a.len; ++i)
        q.d[i] = 0;

    for (int i = a.len - 1; i >= 0; --i)
    {
        if (!(r.len == 1 && r.d[0] == 0))
        {
            for (int k = r.len; k >= 1; --k)
                r.d[k] = r.d[k - 1];
            ++r.len;
        }
        r.d[0] = a.d[i];
        trim(r);

        int dig = 0;
        for (int k = 9; k >= 1; --k)
        {
            Big t;
            mulSmallAbs(b, k, t);
            if (absCmp(t, r) <= 0)
            {
                dig = k;
                break;
            }
        }
        q.d[i] = dig;
        if (dig)
        {
            Big t;
            mulSmallAbs(b, dig, t);
            absSub(r, t, r);
        }
    }
    trim(q);
    trim(r);
    q.neg = r.neg = false;
}

// 带符号：余数符号与被除数相同。除数 0 返回 false
inline bool divmod(const Big &a, const Big &b, Big &q, Big &r)
{
    if (b.len == 1 && b.d[0] == 0)
        return false;
    divmodAbs(a, b, q, r);
    q.neg = (a.neg != b.neg) && !(q.len == 1 && q.d[0] == 0);
    r.neg = a.neg && !(r.len == 1 && r.d[0] == 0);
    return true;
}

int main()
{
    ios::sync_with_stdio(false), cin.tie(nullptr);

    string sa, sb;
    cin >> sa >> sb;
    Big a, b, res;
    read(a, sa.c_str());
    read(b, sb.c_str());
    mul(a, b, res);
    print(res);
    return 0;
}
```

### 1、加法

```C++
inline void add(const Big &__restrict a, const Big &__restrict b, Big &__restrict res)
{
    int carry = 0;
    int i = 0;
    for (i = 0; i < a.len || i < b.len || carry; ++i)
    {
        if (i < a.len)
            carry += a.d[i];
        if (i < b.len)
            carry += b.d[i];
        res.d[i] = carry % 10;
        carry /= 10;
    }
    res.len = i;
}

int main()
{
    ios::sync_with_stdio(false), cin.tie(nullptr);
    Big a, b, c;
    read(a);
    read(b);
    add(a, b, c);
    print(c);
}
```

### 2、减法

```Plain Text

```
