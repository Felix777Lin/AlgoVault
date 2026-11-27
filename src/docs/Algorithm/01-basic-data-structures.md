---
title: 一、基础数据结构
createTime: 2026/06/06
permalink: /Algorithm/01-basic-data-structures/
comment: true
---
## 一、基础数据结构

### 链表

```C++
//单链表太基础了，不作编码
//双链表
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

template <typename E>
class MyLinkedList
{
    // 虚拟头尾节点
    struct Node
    {
        E val;
        Node *next;
        Node *prev;

        Node(E value) : val(value), next(nullptr), prev(nullptr) {}
    };

    Node *head;
    Node *tail;
    int size;

public:
    // 构造函数初始化虚拟头尾节点
    MyLinkedList()
    {
        head = new Node(E());
        tail = new Node(E());
        head->next = tail;
        tail->prev = head;
        size = 0;
    }

    ~MyLinkedList()
    {
        while (size > 0)
        {
            removeFirst();
        }
        delete head;
        delete tail;
    }

    // ***** 增 *****

    void addLast(E e)
    {
        Node *x = new Node(e);
        Node *temp = tail->prev;

        temp->next = x;
        x->prev = temp;
        // temp <-> x

        x->next = tail;
        tail->prev = x;
        // temp <-> x <-> tail
        size++;
    }

    void addFirst(E e)
    {
        Node *x = new Node(e);
        Node *temp = head->next;
        // head <-> temp
        temp->prev = x;
        x->next = temp;

        head->next = x;
        x->prev = head;
        // head <-> x <-> temp
        size++;
    }

    void add(int index, E element)
    {
        checkPositionIndex(index);
        if (index == size)
        {
            addLast(element);
            return;
        }

        // 找到 index 对应的 Node
        Node *p = getNode(index);
        Node *temp = p->prev;
        // temp <-> p

        // 新要插入的 Node
        Node *x = new Node(element);

        p->prev = x;
        temp->next = x;

        x->prev = temp;
        x->next = p;

        // temp <-> x <-> p

        size++;
    }

    // ***** 删 *****

    E removeFirst()
    {
        if (size < 1)
        {
            throw out_of_range("No elements to remove");
        }
        // 虚拟节点的存在是我们不用考虑空指针的问题
        Node *x = head->next;
        Node *temp = x->next;
        // head <-> x <-> temp
        head->next = temp;
        temp->prev = head;

        E val = x->val;
        x->prev = nullptr;
        x->next = nullptr;
        delete x;
        // head <-> temp

        size--;
        return val;
    }

    E removeLast()
    {
        if (size < 1)
        {
            throw out_of_range("No elements to remove");
        }
        Node *x = tail->prev;
        Node *temp = tail->prev->prev;
        // temp <-> x <-> tail

        tail->prev = temp;
        temp->next = tail;

        E val = x->val;
        x->prev = nullptr;
        x->next = nullptr;
        delete x;
        // temp <-> tail

        size--;
        return val;
    }

    E remove(int index)
    {
        checkElementIndex(index);
        // 找到 index 对应的 Node
        Node *x = getNode(index);
        Node *prev = x->prev;
        Node *next = x->next;
        // prev <-> x <-> next
        prev->next = next;
        next->prev = prev;

        E val = x->val;
        x->prev = nullptr;
        x->next = nullptr;
        delete x;
        // prev <-> next

        size--;
        return val;
    }

    // ***** 查 *****

    E get(int index)
    {
        checkElementIndex(index);
        // 找到 index 对应的 Node
        Node *p = getNode(index);

        return p->val;
    }

    E getFirst()
    {
        if (size < 1)
        {
            throw out_of_range("No elements in the list");
        }

        return head->next->val;
    }

    E getLast()
    {
        if (size < 1)
        {
            throw out_of_range("No elements in the list");
        }

        return tail->prev->val;
    }

    // ***** 改 *****

    E set(int index, E val)
    {
        checkElementIndex(index);
        // 找到 index 对应的 Node
        Node *p = getNode(index);

        E oldVal = p->val;
        p->val = val;

        return oldVal;
    }

    // ***** 其他工具函数 *****

    int getSize() const
    {
        return size;
    }

    bool isEmpty() const
    {
        return size == 0;
    }

    void display()
    {
        cout << "size = " << size << endl;
        for (Node *p = head->next; p != tail; p = p->next)
        {
            cout << p->val << " <-> ";
        }
        cout << "nullptr" << endl;
        cout << endl;
    }

private:
    Node *getNode(int index)
    {
        checkElementIndex(index);
        Node *p = head->next;
        // TODO: 可以优化，通过 index 判断从 head 还是 tail 开始遍历
        for (int i = 0; i < index; i++)
        {
            p = p->next;
        }
        return p;
    }

    bool isElementIndex(int index) const
    {
        return index >= 0 && index < size;
    }

    bool isPositionIndex(int index) const
    {
        return index >= 0 && index <= size;
    }

    // 检查 index 索引位置是否可以存在元素
    void checkElementIndex(int index) const
    {
        if (!isElementIndex(index))
            throw out_of_range("Index: " + to_string(index) + ", Size: " + to_string(size));
    }

    // 检查 index 索引位置是否可以添加元素
    void checkPositionIndex(int index) const
    {
        if (!isPositionIndex(index))
            throw out_of_range("Index: " + to_string(index) + ", Size: " + to_string(size));
    }
};

int main()
{
    MyLinkedList<int> list;
    list.addLast(1);
    list.addLast(2);
    list.addLast(3);
    list.addFirst(0);
    list.add(2, 100);

    list.display();
    // size = 5
    // 0 <-> 1 <-> 100 <-> 2 <-> 3 <-> null

    return 0;
}
```

### 栈

**待补充**：栈 —— 数组/STL 两种实现、括号匹配与表达式求值

### 队列

**待补充**：队列 —— STL queue 用法、循环队列、BFS 场景

### 双端队列

**待补充**：双端队列 —— deque 用法、滑动窗口 / 01BFS 场景

### 二叉树

```C++
struct TreeNode
{
    int val;
    TreeNode *left, *right;
    TreeNode() : val(0), left(nullptr), right(nullptr) {}
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

// 递归返回信息结构体，根据题目自行增删成员
struct Info
{
    // 在此处添加题目所需变量
    Info() {}
    // 自定义构造函数
    // Info(...) : 变量初始化 {}
};

// 核心递归函数
Info dfs(TreeNode* u)
{
    // 边界：空节点
    if (!u) return Info();

    // 递归左右子树
    Info l = dfs(u->left);
    Info r = dfs(u->right);

    // 核心逻辑：用 l、r 推导当前节点 u 的 Info
    Info cur;
    // 在此编写合并、计算逻辑

    return cur;
}

// 对外调用入口
int solve(TreeNode* root)
{
    Info res = dfs(root);
    // 从 res 中取出答案返回
    return 0;
}
```

### Morris 遍历（O(1) 空间的二叉树遍历）

```C++
Morris 遍历细节
假设来到当前节点 cur，开始时 cur 来到头节点位置
1）如果 cur 没有左孩子，cur 向右移动 (cur = cur.right)
2）如果 cur 有左孩子，找到左子树上最右的节点mostRight：
a. 如果mostRight的右指针指向空，让其指向 cur，然后 cur 向左移动 (cur = cur.left)
b. 如果mostRight的右指针指向 cur，让其指向null，然后 cur 向右移动 (cur = cur.right)
3）cur 为空时遍历停止
```

### 并查集

```C++
// 并查集模板
// ------------------- 使用示例 -------------------
/*
            1. 用 unordered_map 存储（默认哈希版）
            DSU<int, unordered_map> dsu1;
            // 2. 用 map 存储（有序版）
            DSU<int, map> dsu2;
            // 3. 支持 long long（超大编号）
            DSU<ll, unordered_map> dsu3;
*/

#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

template <typename T = int, template <typename...> class Container = unordered_map>
struct DSU
{
    Container<T, T> father; // 自动变成 unordered_map<int, int>
    Container<T, int> sz;   // 自动变成 unordered_map<int, int>

    T find(T x)
    {
        if (father.find(x) == father.end())
        {
            father[x] = x;
            sz[x] = 1;
        }
        return father[x] == x ? x : (father[x] = find(father[x]));
    }

    bool isSame(T u, T v)
    {
        return find(u) == find(v);
    }

    void unite(T x, T y)
    {
        x = find(x);
        y = find(y);
        if (x == y)
            return;

        if (sz[x] < sz[y])
            swap(x, y);
        father[y] = x;
        sz[x] += sz[y];
    }
};
```

### 堆（大根 / 小根堆）

```C++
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

### 哈夫曼树与 WPL（带权路径长度）

```C++
#include <bits/stdc++.h>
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

**待补充**：单调栈 —— 下一个更大元素、直方图最大矩形

### 单调队列

**待补充**：单调队列 —— 滑动窗口最值、DP 优化

### 图

注：（该模板可以适配大部分题目）

```C++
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

#### 图的 BFS

```C++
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

#### 图的 DFS

```C++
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
