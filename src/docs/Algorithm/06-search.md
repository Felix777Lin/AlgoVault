---
title: 六、搜索
createTime: 2026/06/06
permalink: /Algorithm/06-search/
comment: true
---
## 六、搜索

### DFS 深搜

```C++
// ===================== DFS 模板（递归版）=====================
vector<bool> vis;
void dfs(const vector<vector<int>>& g, int u) {
    vis[u] = true;
    // 处理当前节点 u
    
    for (int v : g[u]) {
        if (!vis[v]) {
            dfs(g, v);
            // 回溯位置（如需）
        }
    }
}
```

### BFS 广搜

```C++
// ===================== BFS 模板（最短路径专用）=====================
vector<int> bfs(const vector<vector<int>>& g, int start) {
    int n = g.size();
    vector<int> dist(n, -1);
    queue<int> q;
    
    dist[start] = 0;
    q.push(start);
    
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        // 处理当前节点 u
        
        for (int v : g[u]) {
            if (dist[v] == -1) {
                dist[v] = dist[u] + 1;
                q.push(v);
            }
        }
    }
    return dist;
}
```

### 双向 BFS

**待补充**：双向 BFS —— 两端同时扩展、状态去重

### 迭代加深 IDA\*

**待补充**：迭代加深 IDA\* —— 迭代加深 + 启发式剪枝

### A\* 启发式搜索

**待补充**：A\* 启发式搜索 —— 优先队列 + 估价函数

### 剪枝优化

**待补充**：剪枝优化 —— 可行性 / 最优性剪枝、记忆化

---
