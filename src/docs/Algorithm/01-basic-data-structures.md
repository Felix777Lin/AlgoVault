---
title: 基础数据结构
createTime: 2026/06/03
permalink: /Algorithm/01-basic-data-structures/
---
## 一、基础数据结构

### 链表
```cpp
...123

```

### 栈
```cpp
...

```

### 队列
```cpp
...

```

### 双端队列
```cpp
...

```

### 并查集
```cpp
...

```

### 堆（大根 / 小根堆）
```cpp
//c++的STL库中，优先队列默认是大根堆
priority_queue<int,vector<int>>q;

//小根堆
priority_queue<int,vector<int>,greater<int>>q;

//----自定义堆-------
// 自定义节点
struct Node {
    int key;
    // 其他数据...
};

// 自定义比较器
struct Cmp {
    bool operator()(const Node& a, const Node& b) {
        return a.key > b.key; // 小根堆
    }
};

// 自定义堆
priority_queue<Node, vector<Node>, Cmp> heap;
```

### 哈夫曼树&WPL（最短带权路径长度）
```cpp {wrap}
#include <bits/stdc++.h)
using namespace std;
// 哈夫曼 最小代价 模板（必背）
// 功能：传入数组，返回最小合并总代价
int huffman(vector<int>& nums) {
    // 必须小根堆，因为越小的树放在越下面，被加的次数才会多 
    priority_queue<int, vector<int>, greater<int>> heap;
    // 1. 全部入堆
    for (int x : nums) heap.push(x);
    int total = 0;
    // 2. 每次合并两个最小的
    while (heap.size() > 1) {
        // 取出两个最小
        int a = heap.top(); heap.pop();
        int b = heap.top(); heap.pop();
        // 合并代价累加
        int sum = a + b;
        total += sum;
        // 合并结果放回堆
        heap.push(sum);
    }
    return total;
}
```

### 单调栈
```cpp
...

```

### 单调队列
```cpp
...

```

### 图

注：（该模板可以适配大部分题目）
```java {wrap}
#include <bits/stdc++.h>
using namespace std;

// 提前声明
struct Node;
struct Edge;

// 图节点结构
struct Node
{
    int id;       // 节点编号（唯一标识，最佳命名）
    int out;      // 出度
    int in;       // 入度
    vector<Node *> nexts;   // 邻居节点
    vector<Edge *> edges;   // 所有出边
    Node(int x) : id(x), in(0), out(0) {}
};

// 图边结构
struct Edge
{
    int weight;   // 边权重
    Node *from;   // 起点
    Node *to;     // 终点

    Edge(Node *f, Node *t, int w) : from(f), to(t), weight(w) {}
};

// 图整体结构
struct Graph
{
    unordered_map<int, Node *> nodes;  // id -> 节点
    unordered_set<Edge *> edges;       // 所有边

    Graph() = default;
};

// 从二维数组建图：每行 {from, to, weight}
Graph *createGraph(const vector<vector<int>> &matrix)
{
    Graph *G = new Graph();

    for (auto &arr : matrix)
    {
        int from = arr[0];
        int to = arr[1];
        int weight = arr[2];

        // 节点不存在则新建
        if (!G->nodes.count(from))
            G->nodes[from] = new Node(from);

        if (!G->nodes.count(to))
            G->nodes[to] = new Node(to);

        Node *fromNode = G->nodes[from];
        Node *toNode = G->nodes[to];

        Edge *e = new Edge(fromNode, toNode, weight);

        // 更新节点信息
        fromNode->nexts.push_back(toNode);
        fromNode->edges.push_back(e);
        fromNode->out++;
        toNode->in++;

        G->edges.insert(e);//图中加入这条边
    }
    return G;
}
```

#### 图-BFS
```cpp {wrap}
// 图的 BFS：从指定节点 start 出发遍历
void bfs(Node* start) {
    if (!start) return;
    
    queue<Node*> q;           // 队列
    unordered_set<Node*> vis; // 去重
    
    q.push(start);
    vis.insert(start);
    
    while (!q.empty()) {
        Node* cur = q.front();
        q.pop();
        
        cout << cur->id << " "; // 遍历到当前节点
        
        // 遍历所有邻居
        for (Node* next : cur->nexts) {
            if (!vis.count(next)) {
                vis.insert(next);
                q.push(next);
            }
        }
    }
}
```

#### 图-DFS
```sql {wrap}
// 图的 DFS：从指定节点 start 出发遍历
void dfs(Node* start, unordered_set<Node*>& vis) {
    if (!start || vis.count(start)) return;
    
    vis.insert(start);
    cout << start->id << " "; // 遍历当前节点
    
    // 递归走所有邻居
    for (Node* next : start->nexts) {
        dfs(next, vis);
    }
}
```

---
