---
title: 八、图论
createTime: 2026/06/06
permalink: /Algorithm/08-graph-theory/
comment: true
---
## 八、图论

### 最短路

#### Dijkstra

```C++
vector<ll> dijkstra(int st, int n, vector<vector<pair<int, ll>>> &g)
{
    vector<ll> dist(n, INF);
    priority_queue<pair<ll, int>, vector<pair<ll, int>>, greater<>> pq;

    dist[st] = 0;
    pq.emplace(0, st);

    while (!pq.empty())
    {
        auto [d, u] = pq.top();
        pq.pop();

        if (d > dist[u])
            continue;

        for (auto [v, w] : g[u])
        {
            if (dist[v] > dist[u] + w)
            {
                dist[v] = dist[u] + w;
                pq.emplace(dist[v], v);
            }
        }
    }
    return dist;
}
```

#### SPFA

**待补充**：最短路 · SPFA —— 队列松弛、判负环

#### Floyd

**待补充**：最短路 · Floyd —— 三重循环、最小环

#### 01BFS

**待补充**：最短路 · 01BFS —— deque 两端入队、边权 0/1

### 生成树（MST）

#### Kruskal

```C++
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
const ll INF = 0x3f3f3f3f3f3f3f3f;

// ===================== Kruskal 算法（稀疏图最优）=====================
struct Edge
{
    int u, v;
    ll w;
    Edge(int u = 0, int v = 0, ll w = 0) : u(u), v(v), w(w) {}
    bool operator<(const Edge &e) const { return w < e.w; }
};

struct DSU
{
    vector<int> fa, sz;
    DSU(int n) : fa(n), sz(n, 1) { iota(fa.begin(), fa.end(), 0); }

    int find(int x)
    {
        return fa[x] == x ? x : fa[x] = find(fa[x]);
    }

    bool unite(int x, int y)
    {
        x = find(x), y = find(y);
        if (x == y)
            return false;
        if (sz[x] < sz[y])
            swap(x, y);
        fa[y] = x;
        sz[x] += sz[y];
        return true;
    }
};

ll kruskal(int n, vector<Edge> &edges)
{
    sort(edges.begin(), edges.end());
    DSU dsu(n);
    ll res = 0;
    int cnt = 0;

    for (auto &e : edges)
    {
        if (dsu.unite(e.u, e.v))
        {
            res += e.w;
            if (++cnt == n - 1)
                break;
        }
    }

    return cnt == n - 1 ? res : -1;
}
```

#### Prim

```C++
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
const ll INF = 0x3f3f3f3f3f3f3f3f;

// ===================== Prim 算法（稠密图最优，堆优化版）=====================
ll prim(int n, vector<vector<pair<int, ll>>> &g)
{
    vector<ll> dist(n, INF);
    vector<bool> vis(n, false);
    priority_queue<pair<ll, int>, vector<pair<ll, int>>, greater<>> pq;

    dist[0] = 0;
    pq.emplace(0, 0);
    ll res = 0;
    int cnt = 0;

    while (!pq.empty())
    {
        auto [d, u] = pq.top();
        pq.pop();

        if (vis[u])
            continue;
        vis[u] = true;
        res += d;
        cnt++;

        for (auto [v, w] : g[u])
        {
            if (!vis[v] && w < dist[v])
            {
                dist[v] = w;
                pq.emplace(w, v);
            }
        }
    }

    return cnt == n ? res : -1;
}

// ===================== 朴素 Prim 算法（极稠密图最优，O(n²)）=====================
ll prim_dense(int n, vector<vector<ll>> &g)
{
    vector<ll> dist(n, INF);
    vector<bool> vis(n, false);

    dist[0] = 0;
    ll res = 0;
    for (int i = 0; i < n; i++)
    {
        int u = -1;
        for (int j = 0; j < n; j++)
        {
            if (!vis[j] && (u == -1 || dist[j] < dist[u]))
            {
                u = j;
            }
        }

        if (dist[u] == INF)
            return -1; // 不连通
        vis[u] = true;
        res += dist[u];

        for (int v = 0; v < n; v++)
        {
            if (!vis[v] && g[u][v] < dist[v])
            {
                dist[v] = g[u][v];
            }
        }
    }
    return res;
}
```

### 连通分量

#### Tarjan（强连通 / 缩点）

**待补充**：连通分量 · Tarjan （强连通 / 缩点） —— dfn / low、栈维护 SCC、缩点

#### 割点割边

**待补充**：连通分量 · 割点割边 —— Tarjan 判定条件、low 值比较

#### 双连通分量

**待补充**：连通分量 · 双连通分量 —— 点双 / 边双、圆方树

### 二分图

#### 匈牙利算法（二分匹配）

**待补充**：二分图 · 匈牙利算法（二分匹配） —— 增广路、最大匹配

#### 二分图最大权匹配

**待补充**：二分图 · 二分图最大权匹配 —— KM 算法，或转为最小费用流

### 网络流

#### Dinic

**待补充**：网络流 · Dinic —— 分层图 + 当前弧优化

#### EK

**待补充**：网络流 · EK —— BFS 找增广路

#### 费用流

**待补充**：网络流 · 费用流 —— SPFA + 增广、最小费用最大流

---
