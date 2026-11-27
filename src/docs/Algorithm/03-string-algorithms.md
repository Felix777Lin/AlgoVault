---
title: 三、字符串算法
createTime: 2026/06/06
permalink: /Algorithm/03-string-algorithms/
comment: true
---
## 三、字符串算法

### KMP

```C++
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

void getNextVal(string t, vector<int> &nextval)
{
    int n = t.size();
    nextval.resize(n, 0);
    int j = 0;

    for (int i = 1; i < n; ++i)
    {
        while (j && t[i] != t[j])
            j = nextval[j - 1];
        j++;
        if (t[i] == t[j])
            nextval[i] = nextval[j - 1];
        else
            nextval[i] = j;
    }
}

vector<int> KMP(string s, string t)
{
    vector<int> res;
    int n = s.size(), m = t.size();
    if (m == 0 || n < m)
        return res;
    vector<int> nextval;
    getNextVal(t, nextval);
    int j = 0;
    for (int i = 0; i < n; ++i)
    {
        while (j && s[i] != t[j])
            j = nextval[j - 1];
        j++;
        if (j == m)
        {
            res.push_back(i - m + 1);
            j = nextval[j - 1];
        }
    }
    return res;
}

bool KMP_match(string s, string t)
{
    return !KMP(s, t).empty();
}

// int main()
// {
//     string s = "ABABABAABCABABAB";
//     string t = "ABAB";
//     vector<int> positions = KMP(s, t);
//     cout << "匹配位置：";
//     for (int pos : positions)
//         cout << pos << " ";
//     cout << endl;
//     cout << "是否存在：" << KMP_match(s, t) << endl;
//     return 0;
// }
```

### Manacher（回文串）

```C++
string process(const string &s)
{
    int n = s.size();
    string res;
    res.reserve(2 * n + 1);
    for (int i = 0; i < 2 * n + 1; ++i)
    {
        res += (i & 1) ? s[i >> 1] : '#';
    }
    return res;
}

// Manacher 求最长回文子串长度
int manacher(const string &s)
{
    if (s.empty())
        return 0;
    string t = process(s);
    int m = t.size();
    vector<int> r(m, 0);
    int C = -1;   // 当前最右回文的中心
    int R = -1;   // 当前最右回文的右边界的下一个位置
    int maxR = 0; // 最大的回文半径

    for (int i = 0; i < m; ++i)
    {
        // 利用对称性初始化回文半径
        r[i] = (R > i) ? min(r[2 * C - i], R - i) : 1;

        // 2. 尝试向两边扩展，更新 r[i]
        while (i + r[i] < m && i - r[i] >= 0 && t[i + r[i]] == t[i - r[i]])
        {
            r[i]++;
        }

        // 更新最右边界
        if (i + r[i] > R)
        {
            R = i + r[i];
            C = i;
        }
        maxR = max(maxR, r[i]);
    }
    return maxR - 1;
}
```

### Z 函数

**待补充**：Z 函数 —— z 数组构造、字符串匹配

### AC 自动机

**待补充**：AC 自动机 —— Trie + fail 指针、多模式串匹配

### 字符串哈希

**待补充**：字符串哈希 —— 双模数、子串哈希、判重 / 回文

### 后缀自动机（SAM）

**待补充**：后缀自动机 （SAM） —— 状态转移、本质不同子串计数

---
