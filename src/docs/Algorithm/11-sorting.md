---
title: 十一、排序专题
createTime: 2026/06/06
permalink: /Algorithm/11-sorting/
comment: true
---
## 十一、排序专题

本节所有排序均为递增排序。对照表如下（K = 关键字取值范围，d = 位数）：

| 算法 | 平均 | 最好 | 最坏 | 空间 | 稳定性 |
|-|-|-|-|-|-|
| 直接插入排序 | O(n²) | O(n) | O(n²) | O(1) | 稳定 |
| 折半插入排序 | O(n²) | O(n²) | O(n²) | O(1) | 稳定 |
| 希尔排序 | O(n^1.3) | — | O(n²) | O(1) | 不稳定 |
| 冒泡排序 | O(n²) | O(n) | O(n²) | O(1) | 稳定 |
| 快速排序 | O(n log n) | O(n log n) | O(n²) | O(log n) | 不稳定 |
| 简单选择排序 | O(n²) | O(n²) | O(n²) | O(1) | 不稳定 |
| 堆排序 | O(n log n) | O(n log n) | O(n log n) | O(1) | 不稳定 |
| 归并排序 | O(n log n) | O(n log n) | O(n log n) | O(n) | 稳定 |
| 计数排序 | O(n + K) | O(n + K) | O(n + K) | O(K) | 稳定 |
| 基数排序 | O(d(n + K)) | O(d(n + K)) | O(d(n + K)) | O(n + K) | 稳定 |

> 下标约定：直接插入、冒泡、快速、简单选择、归并、计数使用 0-based 下标；折半插入、希尔、堆排序使用 1-based 下标（`A[0]` 作暂存 / 哨兵），调用时请传入 `A[1..n]`。

### 直接插入排序

```C++
// 插入排序函数实现
void InsertSort(int a[], int n) {
    // 从第二个元素开始进行排序
    for (int i = 1; i < n; ++i) {
        int tmp = a[i]; // 将当前元素赋值给临时变量tmp
        // 将比tmp大的元素向后移动一位，直到找到比tmp小的元素或到达数组开头
        int j=i-1;  // 在外部定义j，以便在循环结束后仍能访问
        while (j >= 0 && tmp < a[j]) {
            a[j + 1] = a[j]; // 向后移动元素
            --j;
        }
        a[j + 1] = tmp; // 插入tmp到正确位置
    }
}
```

### 折半插入排序

```C++
// 折半插入排序函数
void InsertSort(int A[], int n) {
    int i, j, low, high, mid;
    // 依次将第2个到第n个元素插入到前面已排序的序列中
    for (i = 2; i <= n; i++) {
        A[0] = A[i];  // 将待插入元素暂存到A[0]
        low = 1;       // 起始
        high = i - 1;  // 结束位置
        // 折半查找：寻找待插入元素的合适位置
        while (low <= high) {
            mid = (low + high) / 2;
            if (A[mid] > A[0])       // 中间元素大于待插入元素
                high = mid - 1;      // 缩小查找范围到左半部分
            else                     // 中间元素小于或等于待插入元素
                low = mid + 1;       // 缩小查找范围到右半部分
        }
        // 将high+1到i-1位置的元素依次后移一位，为待插入元素腾出位置
        for (j = i - 1; j >= low; --j){
            A[j + 1] = A[j];
        }
        A[low] = A[0];
    }
}
```

### 希尔排序

```C++
// 希尔排序
void ShellSort(int A[], int n) {
    int d, i, j;
    // A[0] 只是暂存单元，不是哨兵，当 j <= 0 时，插入位置已到
    // 步长变化：初始为 n/2，每次折半，直到步长为 1
    for (d = n / 2; d >= 1; d = d / 2) {
        // 遍历分组，对每个分组进行直接插入排序逻辑处理
        for (i = d + 1; i <= n; ++i) {
            // 若当前元素小于其同组前驱元素，需插入到有序子表
            if (A[i] < A[i - d]) {
                A[0] = A[i];  // 暂存当前元素到 A[0]
                // 组内向前找插入位置（步长为 d ）
                for (j = i - d; j > 0 && A[0] < A[j]; j -= d) {
                    A[j + d] = A[j];  // 元素后移，空出插入位
                }
                A[j + d] = A[0];  // 将暂存元素插入到找到的位置
            }
        }
    }
}
```

### 冒泡排序

```C++
// 冒泡排序
void BubbleSort(int A[], int n) {
    for (int i = 0; i < n - 1; i++) {
        bool flag = false;  // 表示本趟冒泡是否发生交换的标志
        // 一趟冒泡过程（从后往前对比相邻元素）
        for (int j = n - 1; j > i; j--) {
            if (A[j - 1] > A[j]) {  // 若为逆序
                swap(A[j - 1], A[j]);  // 交换
                flag = true;
            }
        }
        if (!flag)  // 本趟遍历后没有发生交换，说明表已经有序
            return;
    }
}
```

### 快速排序

```C++
// 用第一个元素将待排序序列划分成左右两个部分
int Partition(int A[], int low, int high) {
    int pivot = A[low];  // 第一个元素作为枢轴(划分点)
    while (low < high) { // 用 low、high 搜索枢轴的最终位置
        while (low < high && A[high] >= pivot) --high;
        A[low] = A[high];  // 比枢轴小的元素移动到左端
        while (low < high && A[low] <= pivot) ++low;
        A[high] = A[low];  // 比枢轴大的元素移动到右端
    }
    A[low] = pivot;  // 枢轴元素存放到最终位置
    return low;      // 返回存放枢轴的最终位置
}

// 快速排序(递归实现)
void QuickSort(int A[], int low, int high) {
    if (low < high) { // 递归跳出的条件
        int pivotpos = Partition(A, low, high); // 划分
        QuickSort(A, low, pivotpos - 1);  // 划分左子表
        QuickSort(A, pivotpos + 1, high); // 划分右子表
    }
}
```

### 简单选择排序

```C++
//简单选择排序
void SelectSort(int A[], int n) {
    for (int i = 0; i < n - 1; i++) {  //一共进行 n - 1 趟
        int min = i;  //记录最小元素位置
        for (int j = i + 1; j < n; j++)  //选择最小的元素
            if (A[j] < A[min]) min = j;  //更新最小元素位置
        if (min != i) swap(A[i], A[min]);
    }
}
```

### 堆排序

```C++
// 建立大根堆
void BuildMaxHeap(int A[], int len) {
    for (int i = len / 2; i > 0; i--)  // 从后往前调整所有非终端结点
        HeadAdjust(A, i, len);
}

// 将以 k 为根的子树调整为大根堆
void HeadAdjust(int A[], int k, int len) {
    A[0] = A[k];  // A[0]暂存子树的根结点
    for (int i = 2 * k; i <= len; i *= 2) {  // 沿 key 较大的子结点向下筛选
        if (i < len && A[i] < A[i + 1])
            i++;  // 取 key 较大的子结点的下标
        if (A[0] >= A[i])
            break;  // 筛选结束
        else {
            A[k] = A[i];  // 将 A[i]调整到双亲结点上
            k = i;  // 修改 k 值，以便继续向下筛选
        }
    }
    A[k] = A[0];  // 被筛选结点的值放入最终位置
}

// 堆排序
void HeapSort(int A[], int len) {
    BuildMaxHeap(A, len);  // 初始建堆
    for (int i = len; i > 1; i--) {  // n - 1 趟的交换和建堆过程
        swap(A[i], A[1]);  // 堆顶元素和堆底元素交换（需实现 swap 函数）
        HeadAdjust(A, 1, i - 1);  // 把剩余的待排序元素整理成堆
    }
}
```

### 归并排序

```C++
// 归并操作：将A[low...mid]和A[mid+1...high]归并（合并）
void Merge(int A[], int low, int mid, int high, int B[]) {
    int i, j, k;
    // 将A中元素全部复制到辅助数组B
    for (k = low; k <= high; k++) B[k] = A[k];
    // 归并过程-选择较小的元素合并
    for (i = low, j = mid + 1, k = low; i <= mid && j <= high; k++) {
        if (B[i] <= B[j]) {
            A[k] = B[i++];  // 左半部分更小
        } else {
            A[k] = B[j++];  // 右半部分更小
        }
    }
    // 处理剩余元素
    while (i <= mid) A[k++] = B[i++];
    while (j <= high) A[k++] = B[j++];
}

// 归并排序主函数
void MergeSort(int A[], int low, int high, int B[]) {
    if (low < high) {
        int mid = (low + high) / 2;       // 划分中间点
        MergeSort(A, low, mid, B);        // 递归排序左半部分
        MergeSort(A, mid + 1, high, B);   // 递归排序右半部分
        Merge(A, low, mid, high, B);      // 归并操作
    }
}
```

### 计数排序

```C++
// 计数排序算法实现
// A[]: 待排序的原始数组
// B[]: 排序后输出的数组
// n: 表示待排序数组A[]中的元素个数（即数组A的长度）
// k: 表示待排序数组A[]中所有元素的取值范围上限（通常为数组中最大值+1），用于确定计数数组C的长度
void CountSort(ElemType A[], ElemType B[], int n, int k) {
    int i, C[k];
    for (i = 0; i < k; i++)
        C[i] = 0;              // 初始化计数数组
    for (i = 0; i < n; i++)    // 遍历输入数组，统计每个元素出现的次数
        C[A[i]]++;             // C[A[i]]保存的是等于A[i]的元素个数
    for (i = 1; i < k; i++)
        C[i] = C[i] + C[i - 1];// C[x]保存的是小于或等于x的元素个数
    for (i = n - 1; i >= 0; i--) { // 从后往前遍历输入数组
        B[C[A[i] - 1]] = A[i];     // 将元素A[i]放在输出数组B[]的正确位置上
        C[A[i]] = C[A[i]] - 1;
    }
}
```

### 基数排序

**待补充**：基数排序 —— 按位稳定分配、LSD 从低位到高位

### 多路归并排序

**待补充**：多路归并排序 —— k 路归并、败者树优化

### 败者树

**待补充**：败者树 —— k 路归并的 O(log k) 比较

### 置换-选择排序

**待补充**：置换-选择排序 —— 外部排序、初始归并段生成

### 最佳归并树

**待补充**：最佳归并树 —— 哈夫曼思想、虚段补齐

---
