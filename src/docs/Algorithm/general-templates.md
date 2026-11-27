---
title: 通用算法模板
createTime: 2026/11/27
permalink: /Algorithm/general-templates/
comment: true
---
## 通用算法模板

### 1、多组数据

```C++
/*算法模板（1）*/
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
int main()
{
    ios::sync_with_stdio(false), cin.tie(nullptr);
    int t;
    cin >> t;
    while (t--)
    {
    }
    return 0;
}
```

### 2、带耗时统计的调试框架

> 取消注释 `//#define DEBUG` 后，程序结束会把运行耗时输出到 stderr，不影响标准输出；提交前记得重新注释掉。

```C++
/*算法模板（2）*/
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
//#define DEBUG
int main()
{
    auto start_clock = chrono::high_resolution_clock::now();
    ios::sync_with_stdio(false), cin.tie(nullptr);
    int t;
    cin >> t;
    while (t--)
    {
    }

#ifdef DEBUG
    cerr << "\nTime consumed: "
         << chrono::duration_cast<chrono::milliseconds>(chrono::high_resolution_clock::now() - start_clock).count()
         << " ms" << endl;
#endif
    return 0;
}
```
