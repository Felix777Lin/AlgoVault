---
title: 二、高级数据结构
createTime: 2026/06/06
permalink: /Algorithm/02-advanced-data-structures/
comment: true
---
## 二、高级数据结构

### 线段树
```cpp
...


```

### 树状数组 （BIT）
```cpp
...


```

### 可持久化线段树
```cpp
...


```

### 平衡树
```cpp
...


```

### ST 表（RMQ）
```cpp


```

### 哈希表 （unordered_map）
```cpp


```

### 字典树 （Trie）（前缀树）
```cpp
#include <bits/stdc++.h>
using namespace std;

struct TrieNode
{
    int pass = 0;
    int end = 0;
    unordered_map<char, TrieNode *> nexts;
    TrieNode()
    {
        pass = 0;
        end = 0;
    }
};

class Trie
{
private:
    TrieNode *root;

public:
    Trie() { root = new TrieNode(); }

    int search(string word)
    {
        TrieNode *cur = root;
        for (auto &ch : word)
        {
            if (!cur->nexts.count(ch))
            {
                return 0;
            }
            cur = cur->nexts[ch];
        }
        return cur->end;
    }

    void insert(string word)
    {
        TrieNode *cur = root;
        cur->pass++;
        for (auto &ch : word)
        {
            if (!cur->nexts.count(ch))
            {
                cur->nexts[ch] = new TrieNode();
            }
            cur = cur->nexts[ch];
            cur->pass++;
        }
        cur->end++;
    }

    void del(string word)
    {
        if (!search(word))
            return;
        TrieNode *cur = root;
        // 任何结点都必经过根结点 因此都需要加1
        cur->pass--;
        for (auto &ch : word)
        {
            if (--cur->nexts[ch]->pass == 0)
            {
                delete cur->nexts[ch];
                cur->nexts[ch] = nullptr;
                return;
            }
            cur = cur->nexts[ch];
        }
        cur->end--;
    }
};


```

### 后缀数组
```cpp
...


```

### 块状分块
```cpp
...


```

---
