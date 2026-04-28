export type AlgorithmKey = 'bubble' | 'selection' | 'insertion' | 'merge' | 'quick' | 'heap';

export type SortEventType =
  | 'compare'
  | 'swap'
  | 'overwrite'
  | 'markSorted'
  | 'pivot'
  | 'activeRange'
  | 'finish';

export interface SortEvent {
  type: SortEventType;
  indices: number[];
  values?: number[];
  description?: string;
}

export interface AlgorithmMeta {
  name: string;
  description: string;
  complexity: {
    best: string;
    average: string;
    worst: string;
    space: string;
    stability: string;
  };
  pseudocode: string[];
  accent: string;
  personality: string;
}

export const ALGORITHM_META: Record<AlgorithmKey, AlgorithmMeta> = {
  bubble: {
    name: 'Bubble Sort',
    description: 'A mellow pass-by-pass sorter that sweeps the largest values to the right with repeated comparisons.',
    complexity: {
      best: 'O(n)',
      average: 'O(n²)',
      worst: 'O(n²)',
      space: 'O(1)',
      stability: 'Stable',
    },
    pseudocode: [
      'for i from 0 to n - 1',
      '  for j from 0 to n - i - 2',
      '    compare array[j] and array[j + 1]',
      '    if array[j] > array[j + 1] then swap',
      'mark the last element as sorted',
    ],
    accent: 'cyan',
    personality: 'Steady, reflective, predictable progress.',
  },
  selection: {
    name: 'Selection Sort',
    description: 'A deliberate chooser that selects the smallest value and places it up front in each cycle.',
    complexity: {
      best: 'O(n²)',
      average: 'O(n²)',
      worst: 'O(n²)',
      space: 'O(1)',
      stability: 'Unstable',
    },
    pseudocode: [
      'for i from 0 to n - 2',
      '  min = i',
      '  for j from i + 1 to n - 1',
      '    compare array[j] with array[min]',
      '    if smaller, update min',
      '  swap array[i] with array[min]',
      'mark element i as sorted',
    ],
    accent: 'purple',
    personality: 'Architectural and precise, always hunting for the next minimum.',
  },
  insertion: {
    name: 'Insertion Sort',
    description: 'A flowing inserter that builds a sorted prefix by shifting values into place.',
    complexity: {
      best: 'O(n)',
      average: 'O(n²)',
      worst: 'O(n²)',
      space: 'O(1)',
      stability: 'Stable',
    },
    pseudocode: [
      'for i from 1 to n - 1',
      '  current = array[i]',
      '  j = i - 1',
      '  while j >= 0 and array[j] > current',
      '    shift array[j] to array[j + 1]',
      '    j = j - 1',
      '  insert current at array[j + 1]',
    ],
    accent: 'emerald',
    personality: 'Patient and adaptive, perfect for nearly sorted data.',
  },
  merge: {
    name: 'Merge Sort',
    description: 'A divide-and-conquer artist that splits arrays and merges them back in order.',
    complexity: {
      best: 'O(n log n)',
      average: 'O(n log n)',
      worst: 'O(n log n)',
      space: 'O(n)',
      stability: 'Stable',
    },
    pseudocode: [
      'if array length ≤ 1 return array',
      'split array into left and right halves',
      'sort left and right recursively',
      'merge sorted halves by comparing heads',
      'overwrite target array with merged values',
    ],
    accent: 'pink',
    personality: 'Elegant and methodical, optimized for consistent performance.',
  },
  quick: {
    name: 'Quick Sort',
    description: 'A reactive divider that chooses pivots and rearranges elements around them.',
    complexity: {
      best: 'O(n log n)',
      average: 'O(n log n)',
      worst: 'O(n²)',
      space: 'O(log n)',
      stability: 'Unstable',
    },
    pseudocode: [
      'if left ≥ right return',
      'select pivot at right',
      'partition array around pivot',
      'swap pivot into correct position',
      'recurse on left and right segments',
    ],
    accent: 'amber',
    personality: 'Fast and dramatic, with pivot points that shape each pass.',
  },
  heap: {
    name: 'Heap Sort',
    description: 'A structural performer that builds a heap and extracts maximums one by one.',
    complexity: {
      best: 'O(n log n)',
      average: 'O(n log n)',
      worst: 'O(n log n)',
      space: 'O(1)',
      stability: 'Unstable',
    },
    pseudocode: [
      'build max heap from array',
      'for end from n - 1 down to 1',
      '  swap root with array[end]',
      '  reduce heap size by one',
      '  sift down root to restore heap',
      'mark elements at end as sorted',
    ],
    accent: 'sky',
    personality: 'Disciplined and structural, every swap refines the heap.',
  },
};

const push = (events: SortEvent[], event: SortEvent) => events.push(event);

export const generateSortEvents = (algorithm: AlgorithmKey, source: number[]): SortEvent[] => {
  const values = [...source];
  const events: SortEvent[] = [];
  const n = values.length;

  const markSortedRange = (start: number, end: number) => {
    for (let i = start; i < end; i += 1) {
      push(events, { type: 'markSorted', indices: [i], description: 'Element is in final position' });
    }
  };

  switch (algorithm) {
    case 'bubble': {
      for (let i = 0; i < n; i += 1) {
        let swapped = false;
        for (let j = 0; j < n - i - 1; j += 1) {
          push(events, { type: 'activeRange', indices: [j, j + 1] });
          push(events, { type: 'compare', indices: [j, j + 1], description: 'Comparing adjacent bars' });
          if (values[j] > values[j + 1]) {
            push(events, { type: 'swap', indices: [j, j + 1], description: 'Swapping adjacent values' });
            [values[j], values[j + 1]] = [values[j + 1], values[j]];
            swapped = true;
          }
        }
        push(events, { type: 'markSorted', indices: [n - i - 1], description: 'Largest remaining element is sorted' });
        if (!swapped) break;
      }
      break;
    }
    case 'selection': {
      for (let i = 0; i < n - 1; i += 1) {
        let min = i;
        push(events, { type: 'pivot', indices: [min], description: 'Starting new selection from index ' + i });
        for (let j = i + 1; j < n; j += 1) {
          push(events, { type: 'compare', indices: [min, j], description: 'Comparing current minimum with candidate' });
          if (values[j] < values[min]) {
            min = j;
            push(events, { type: 'pivot', indices: [min], description: 'New minimum found' });
          }
        }
        if (min !== i) {
          push(events, { type: 'swap', indices: [i, min], description: 'Swapping selected minimum into place' });
          [values[i], values[min]] = [values[min], values[i]];
        }
        push(events, { type: 'markSorted', indices: [i], description: 'Position ' + i + ' is sorted' });
      }
      if (n > 0) push(events, { type: 'markSorted', indices: [n - 1], description: 'Final element is in place' });
      break;
    }
    case 'insertion': {
      for (let i = 1; i < n; i += 1) {
        let current = values[i];
        let j = i - 1;
        push(events, { type: 'pivot', indices: [i], description: 'Inserting value into sorted prefix' });
        while (j >= 0 && values[j] > current) {
          push(events, { type: 'compare', indices: [j, j + 1], description: 'Comparing for insertion' });
          push(events, { type: 'overwrite', indices: [j + 1], values: [values[j]], description: 'Shift value to the right' });
          values[j + 1] = values[j];
          j -= 1;
        }
        push(events, { type: 'overwrite', indices: [j + 1], values: [current], description: 'Insert current value' });
        values[j + 1] = current;
      }
      markSortedRange(0, n);
      break;
    }
    case 'merge': {
      const merge = (start: number, mid: number, end: number) => {
        const left = values.slice(start, mid);
        const right = values.slice(mid, end);
        let i = 0;
        let j = 0;
        let k = start;
        while (i < left.length || j < right.length) {
          if (i < left.length && j < right.length) {
            push(events, {
              type: 'compare',
              indices: [start + i, mid + j],
              description: 'Comparing left and right subarrays',
            });
            if (left[i] <= right[j]) {
              push(events, { type: 'overwrite', indices: [k], values: [left[i]], description: 'Take from left half' });
              values[k] = left[i];
              i += 1;
            } else {
              push(events, { type: 'overwrite', indices: [k], values: [right[j]], description: 'Take from right half' });
              values[k] = right[j];
              j += 1;
            }
          } else if (i < left.length) {
            push(events, { type: 'overwrite', indices: [k], values: [left[i]], description: 'Drain remaining left values' });
            values[k] = left[i];
            i += 1;
          } else {
            push(events, { type: 'overwrite', indices: [k], values: [right[j]], description: 'Drain remaining right values' });
            values[k] = right[j];
            j += 1;
          }
          k += 1;
        }
      };
      const mergeSort = (start: number, end: number) => {
        if (end - start <= 1) return;
        const mid = Math.floor((start + end) / 2);
        mergeSort(start, mid);
        mergeSort(mid, end);
        push(events, { type: 'activeRange', indices: [start, end - 1], description: 'Merging segments' });
        merge(start, mid, end);
      };
      mergeSort(0, n);
      markSortedRange(0, n);
      break;
    }
    case 'quick': {
      const partition = (left: number, right: number) => {
        const pivotValue = values[right];
        let pivotIndex = left;
        push(events, { type: 'pivot', indices: [right], description: 'Pivot selected' });
        for (let i = left; i < right; i += 1) {
          push(events, { type: 'compare', indices: [i, right], description: 'Comparing to pivot' });
          if (values[i] < pivotValue) {
            push(events, { type: 'swap', indices: [i, pivotIndex], description: 'Swapping smaller item left' });
            [values[i], values[pivotIndex]] = [values[pivotIndex], values[i]];
            pivotIndex += 1;
          }
        }
        push(events, { type: 'swap', indices: [pivotIndex, right], description: 'Placing pivot in correct position' });
        [values[pivotIndex], values[right]] = [values[right], values[pivotIndex]];
        return pivotIndex;
      };
      const quickSort = (left: number, right: number) => {
        if (left >= right) return;
        const pivot = partition(left, right);
        quickSort(left, pivot - 1);
        quickSort(pivot + 1, right);
      };
      quickSort(0, n - 1);
      markSortedRange(0, n);
      break;
    }
    case 'heap': {
      const siftDown = (start: number, end: number) => {
        let root = start;
        while (root * 2 + 1 <= end) {
          let child = root * 2 + 1;
          let swapIndex = root;
          push(events, { type: 'activeRange', indices: [root, end], description: 'Sifting down heap nodes' });
          if (values[swapIndex] < values[child]) {
            swapIndex = child;
          }
          if (child + 1 <= end && values[swapIndex] < values[child + 1]) {
            swapIndex = child + 1;
          }
          if (swapIndex === root) return;
          push(events, { type: 'swap', indices: [root, swapIndex], description: 'Swap heap root with larger child' });
          [values[root], values[swapIndex]] = [values[swapIndex], values[root]];
          root = swapIndex;
        }
      };
      for (let start = Math.floor((n - 2) / 2); start >= 0; start -= 1) {
        siftDown(start, n - 1);
      }
      for (let end = n - 1; end > 0; end -= 1) {
        push(events, { type: 'swap', indices: [0, end], description: 'Extract max to sorted tail' });
        [values[0], values[end]] = [values[end], values[0]];
        push(events, { type: 'markSorted', indices: [end], description: 'Mark heap tail as sorted' });
        siftDown(0, end - 1);
      }
      if (n > 0) push(events, { type: 'markSorted', indices: [0], description: 'Final element is sorted' });
      break;
    }
    default:
      break;
  }

  push(events, { type: 'finish', indices: [], description: 'Sorting complete' });
  return events;
};

export const generateRandomArray = (size: number) => {
  return Array.from({ length: size }, () => Math.floor(Math.random() * 84) + 12);
};

export const algorithmOptions: { key: AlgorithmKey; label: string }[] = [
  { key: 'bubble', label: 'Bubble' },
  { key: 'selection', label: 'Selection' },
  { key: 'insertion', label: 'Insertion' },
  { key: 'merge', label: 'Merge' },
  { key: 'quick', label: 'Quick' },
  { key: 'heap', label: 'Heap' },
];
