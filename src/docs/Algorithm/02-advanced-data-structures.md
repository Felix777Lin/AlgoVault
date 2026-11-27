---
title: 二、高级数据结构
createTime: 2026/06/06
permalink: /Algorithm/02-advanced-data-structures/
comment: true
---
## 二、高级数据结构

### 线段树

**待补充**：线段树 —— 建树、单点/区间修改、懒标记、区间查询

### 树状数组（BIT）

**待补充**：树状数组（BIT） —— lowbit、单点加 + 前缀和、区间加 + 区间和

### 可持久化线段树

**待补充**：可持久化线段树 —— 主席树、区间第 k 小

### 平衡树

**待补充**：平衡树 —— FHQ Treap（分裂 / 合并）、按排名查值

### ST 表（RMQ）

**待补充**：ST 表（RMQ） —— 倍增预处理、O(1) 区间最值

### 哈希表（unordered_map）

**待补充**：哈希表（unordered_map） —— unordered_map 用法、防卡哈希的自定义哈希

### 字典树（Trie，前缀树）

```C++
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

### 01 Trie（二进制字典树）

```C++
struct TrieNode
{
    int pass, end;
    TrieNode *child[2]; // 0 和 1

    TrieNode()
    {
        pass = 0;
        end = 0;
        child[0] = child[1] = nullptr;
    }
};

class Trie
{
private:
    TrieNode *root;

public:
    Trie()
    {
        root = new TrieNode();
    }

    void insert(int num)
    {
        TrieNode *cur = root;
        cur->pass++;
        for (int i = 30; i >= 0; --i)
        {
            int bit = (num >> i) & 1;
            if (!cur->child[bit])
                cur->child[bit] = new TrieNode();
            cur = cur->child[bit];
            cur->pass++;
        }
        cur->end++;
    }

    // 查询与 num 异或最大的值
    int query(int num)
    {
        TrieNode *cur = root;
        int max_xor = 0;
        for (int i = 30; i >= 0; --i)
        {
            int bit = (num >> i) & 1;
            int want = 1 - bit;

            if (cur->child[want])
            {
                max_xor |= (1 << i);
                cur = cur->child[want];
            }
            else
            {
                cur = cur->child[bit];
            }
        }
        return max_xor;
    }
};
```

### 后缀数组

**待补充**：后缀数组 —— 倍增构造 sa、height 数组、LCP 应用

### 分块（Sqrt Decomposition）

**待补充**：分块（Sqrt Decomposition） —— 块大小取 ⌊√n⌋、整块标记 + 零散暴力

---
