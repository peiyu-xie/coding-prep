# Python Data Structures

The containers that come up in interview-style Python: what each is for, the operations you'll actually type, and their cost. Every example's `# ->` result was checked by running it.

## Which one do I need?

| Need | Use | Why |
|---|---|---|
| Ordered items, index by position | `list` | O(1) index and append |
| A fixed record, or a dict key made of several values | `tuple` | Immutable, hashable |
| Look up a value by a key | `dict` | O(1) average lookup |
| "Have I seen this?" / remove duplicates | `set` | O(1) average membership |
| Count things | `collections.Counter` | Counting built in, `most_common()` |
| Group things by a key | `collections.defaultdict(list)` | No "is the key there yet?" check |
| The most recent item first (stack, LIFO) | `list` with `append` / `pop` | O(1) at the end |
| The oldest item first (queue, FIFO) | `collections.deque` with `append` / `popleft` | O(1) at both ends |
| Always get the smallest (or top k) | `heapq` on a list | O(log n) push and pop |
| A sorted list you search or insert into | `bisect` on a list | O(log n) search |
| Raw bits of a register | `int` | Unlimited width, bitwise operators |
| Raw bytes from hardware or a file | `bytes` / `bytearray` | Byte-level access, `int.from_bytes` |

## list

```python
a = [3, 1, 2]
a.append(5)          # add to the end
a                    # -> [3, 1, 2, 5]
a[0], a[-1]          # -> (3, 5)          -1 is the last item
a[1:3]               # -> [1, 2]          slice: start included, end excluded
a[::-1]              # -> [5, 2, 1, 3]    reversed copy
a.pop()              # -> 5               remove and return the last item
a.insert(0, 9)       # O(n): shifts everything right
a                    # -> [9, 3, 1, 2]
a.index(1)           # -> 2               first position of a value (ValueError if missing)
3 in a               # -> True            O(n) scan: use a set for many lookups
a.sort()             # sorts in place, returns None
a                    # -> [1, 2, 3, 9]
squares = [x * x for x in range(5) if x % 2 == 0]
squares              # -> [0, 4, 16]
```

| Operation | Cost |
|---|---|
| `a[i]`, `a[i] = x`, `append`, `pop()` | O(1) |
| `insert(0, x)`, `pop(0)`, `x in a`, `remove(x)` | O(n) |
| `sort()` | O(n log n) |

**Gotcha: a 2-D list.** `[[0] * 3] * 2` makes **two references to the same row**:

```python
bad = [[0] * 3] * 2
bad[0][0] = 1
bad                  # -> [[1, 0, 0], [1, 0, 0]]   both rows changed
good = [[0] * 3 for _ in range(2)]
good[0][0] = 1
good                 # -> [[1, 0, 0], [0, 0, 0]]
```

## tuple

```python
t = (2026, "board3")
year, board = t      # unpacking
board                # -> 'board3'
point = (1, 2)
seen = {point}       # tuples can go in a set or be a dict key; lists can't
(1, 2) in seen       # -> True
single = (5,)        # a one-item tuple needs the comma
```

## str

Strings are **immutable**: every method returns a new string.

```python
s = "  ERROR [board3] TIMEOUT  "
s.strip()                    # -> 'ERROR [board3] TIMEOUT'
s.split()                    # -> ['ERROR', '[board3]', 'TIMEOUT']   any whitespace
"a,b,,c".split(",")          # -> ['a', 'b', '', 'c']                 exact separator
"-".join(["a", "b", "c"])    # -> 'a-b-c'
"[board3]".strip("[]")       # -> 'board3'
"addr=0x00A0".partition("=") # -> ('addr', '=', '0x00A0')
"TIMEOUT".lower()            # -> 'timeout'
"ECC_UNC".startswith("ECC")  # -> True
"abc"[::-1]                  # -> 'cba'
```

Building a long string in a loop: collect pieces in a list and `"".join(pieces)` once. `s += x` in a loop can copy the whole string each time.

## dict

```python
d = {"board1": 2}
d["board3"] = 5              # add or overwrite
d["board1"]                  # -> 2
d.get("board9", 0)           # -> 0           default instead of KeyError
"board3" in d                # -> True        checks keys, O(1)
list(d.keys())               # -> ['board1', 'board3']
list(d.values())             # -> [2, 5]
list(d.items())              # -> [('board1', 2), ('board3', 5)]
d.setdefault("board2", [])   # -> []          insert a default if missing, return it
d.pop("board2")              # -> []          remove and return
max(d, key=d.get)            # -> 'board3'    key with the biggest value
{k: v for k, v in d.items() if v > 2}   # -> {'board3': 5}
```

- Dicts keep **insertion order** (Python 3.7+).
- Keys must be hashable: `str`, `int`, `tuple`, not `list` or `dict`.
- Don't add or remove keys while looping over the dict; loop over `list(d)` instead.

**Counting pattern** (no imports):

```python
counts = {}
for w in ["a", "b", "a"]:
    counts[w] = counts.get(w, 0) + 1
counts                       # -> {'a': 2, 'b': 1}
```

**Dict of dicts** (e.g. board → level → count):

```python
nested = {}
board, level = "board3", "ERROR"
if board not in nested:
    nested[board] = {}
nested[board][level] = nested[board].get(level, 0) + 1
nested                       # -> {'board3': {'ERROR': 1}}
```

## set

```python
s = {3, 1, 3, 2}
s                            # -> {1, 2, 3}     duplicates removed
s.add(5)
s.discard(9)                 # no error if missing (remove() would raise KeyError)
2 in s                       # -> True          O(1)
{1, 2, 3} & {2, 3, 4}        # -> {2, 3}        intersection
{1, 2, 3} | {3, 4}           # -> {1, 2, 3, 4}  union
{1, 2, 3} - {2}              # -> {1, 3}        difference
{1, 2} ^ {2, 3}              # -> {1, 3}        in exactly one
empty = set()                # {} is an empty DICT, not a set
sorted({"b", "a"})           # -> ['a', 'b']    sets have no order: sort for stable output
```

**Find duplicates** in one pass:

```python
seen, dups = set(), set()
for x in [4, 1, 4, 2, 1]:
    if x in seen:
        dups.add(x)
    seen.add(x)
sorted(dups)                 # -> [1, 4]
```

## collections.Counter

```python
from collections import Counter

c = Counter(["TIMEOUT", "ECC", "ECC", "PCIE"])
c["ECC"]                     # -> 2
c["NOPE"]                    # -> 0             missing keys count as 0, no KeyError
c["ECC"] += 1
c.most_common(1)             # -> [('ECC', 3)]
Counter("hello")["l"]        # -> 2
Counter("listen") == Counter("silent")   # -> True   anagram check
```

`most_common()` breaks ties by insertion order, not alphabetically. For "count high → low, then name A → Z", use `sorted(c.items(), key=lambda kv: (-kv[1], kv[0]))`.

## collections.defaultdict

A dict that creates a missing key's value automatically.

```python
from collections import defaultdict

by_board = defaultdict(list)
for board, err in [("b3", "ECC"), ("b1", "PCIE"), ("b3", "TIMEOUT")]:
    by_board[board].append(err)
dict(by_board)               # -> {'b3': ['ECC', 'TIMEOUT'], 'b1': ['PCIE']}

per_board = defaultdict(Counter)        # board -> Counter of levels
per_board["b3"]["ERROR"] += 1
per_board["b3"]["ERROR"]     # -> 1
```

`defaultdict(int)` starts at 0, `defaultdict(list)` at `[]`, `defaultdict(set)` at `set()`.
Careful: just *reading* `d[missing]` inserts that key. Use `key in d` to check without inserting.

## collections.deque

A double-ended queue: O(1) at both ends (a list's `pop(0)` is O(n)).

```python
from collections import deque

q = deque([1, 2])
q.append(3)                  # add on the right
q.appendleft(0)              # add on the left
q.popleft()                  # -> 0             take from the left: FIFO queue
list(q)                      # -> [1, 2, 3]
last3 = deque(maxlen=3)      # keeps only the newest 3: a sliding window
for x in range(5):
    last3.append(x)
list(last3)                  # -> [2, 3, 4]
```

Use it for breadth-first search, a FIFO model, or "the last N log lines".

## Stack (LIFO)

**Last in, first out.** Python has no stack type: use a plain `list` and only touch its **end**. Every operation is O(1).

| Operation | Code |
|---|---|
| Create | `stack = []` |
| Push | `stack.append(x)` |
| Pop: remove and return the top | `stack.pop()` |
| Peek: look without removing | `stack[-1]` |
| Is it empty? | `not stack` |

```python
stack = []
stack.append("a")
stack.append("b")
stack.append("c")
stack[-1]                    # -> 'c'           peek: still on the stack
stack.pop()                  # -> 'c'
stack.pop()                  # -> 'b'
stack                        # -> ['a']
len(stack)                   # -> 1
```

**Gotcha: an empty stack.** `stack.pop()` and `stack[-1]` both raise `IndexError`. Check first; `and` stops before the second part runs:

```python
stack = []
bool(stack and stack[-1] == "a")   # -> False    no crash
```

**Pattern: undo.** It always removes the most recent action:

```python
history = []
for action in ["type A", "type B", "undo", "type C"]:
    if action != "undo":
        history.append(action)
    elif history:
        history.pop()
history                      # -> ['type A', 'type C']
```

Use it for matching brackets, undo, depth-first search, and nested begin/end pairs. When the input ends, ask what a **non-empty** stack means: usually something was opened and never closed.

## Queue (FIFO)

**First in, first out.** Use `collections.deque`: add on the right, take from the left. Both are O(1).

| Operation | Code |
|---|---|
| Create | `q = deque()` |
| Push | `q.append(x)` |
| Pop: remove and return the oldest | `q.popleft()` |
| Peek at the oldest | `q[0]` |
| Is it empty? | `not q` |

```python
from collections import deque

q = deque()
q.append("a")
q.append("b")
q.append("c")
q[0]                         # -> 'a'           oldest, still in the queue
q.popleft()                  # -> 'a'
q.popleft()                  # -> 'b'
list(q)                      # -> ['c']
```

**Gotchas**
- `q.pop()` takes from the **right**, which makes it a stack. A FIFO needs `popleft()`.
- `popleft()` on an empty deque raises `IndexError`.
- Don't use a list with `pop(0)`: every remaining item shifts, so it's O(n).
- `deque(maxlen=n)` **drops the oldest item silently** when full. A hardware FIFO refuses the write instead.

**A FIFO that behaves like hardware**, with a fixed depth and full/empty flags:

```python
class Fifo:
    def __init__(self, depth):
        self.depth = depth
        self.items = deque()

    def full(self):
        return len(self.items) == self.depth

    def empty(self):
        return not self.items

    def push(self, x):
        if self.full():
            return False         # overflow: refuse the write
        self.items.append(x)
        return True

    def pop(self):
        if self.empty():
            return None          # underflow: nothing to read
        return self.items.popleft()

f = Fifo(depth=2)
f.push(10), f.push(20), f.push(30)   # -> (True, True, False)    third write refused
f.full()                     # -> True
f.pop(), f.pop(), f.pop()    # -> (10, 20, None)
f.empty()                    # -> True
```

**Pattern: checking a FIFO.** Push each value you send into a reference queue, and compare every output with the oldest one:

```python
expected = deque([1, 2, 3])          # what was sent, in order
errors = []
for got in [1, 9, 3]:                # what came out
    want = expected.popleft()
    if got != want:
        errors.append((want, got))
errors                       # -> [(2, 9)]
len(expected)                # -> 0             leftovers would be missing outputs
```

| | Stack | Queue |
|---|---|---|
| Order | last in, first out | first in, first out |
| Type | `list` | `collections.deque` |
| Add | `append(x)` | `append(x)` |
| Remove | `pop()` | `popleft()` |
| Next out | `stack[-1]` | `q[0]` |
| Typical use | brackets, undo, depth-first search | buffers, scoreboards, breadth-first search |

## heapq

A **min-heap** stored in a plain list: the smallest item is always at index 0.

```python
import heapq

h = []
for x in [5, 1, 4]:
    heapq.heappush(h, x)     # O(log n)
h[0]                         # -> 1             peek at the smallest
heapq.heappop(h)             # -> 1             O(log n)
heapq.nsmallest(2, [7, 3, 9, 1])   # -> [1, 3]
heapq.nlargest(2, [7, 3, 9, 1])    # -> [9, 7]
```

- **Max-heap:** push `-x`, and negate again when you pop.
- **Tuples** sort by the first item, then the second: `heappush(h, (priority, name))`.
- **Top k of n items:** keep a heap of size k. O(n log k).

## bisect (binary search on a sorted list)

```python
import bisect

a = [10, 20, 30]
bisect.bisect_left(a, 20)    # -> 1             first index where 20 could go
bisect.bisect_right(a, 20)   # -> 2             after any equal items
bisect.insort(a, 25)         # insert and keep it sorted
a                            # -> [10, 20, 25, 30]
```

## int as a bit vector

Python ints have unlimited width, so a register is just an int.

```python
reg = 0b1011
(reg >> 1) & 1               # -> 1             read bit 1
reg | (1 << 2)               # -> 15            set bit 2
reg & ~(1 << 0)              # -> 10            clear bit 0
reg ^ (1 << 3)               # -> 3             toggle bit 3
(0x2104 >> 4) & 0x3F         # -> 16            field [9:4]: shift, then mask 6 bits
bin(reg)                     # -> '0b1011'
reg.bit_length()             # -> 4
bin(0xF0).count("1")         # -> 4             popcount
```

**Gotcha:** `~x` is `-x - 1` because ints are unbounded. To invert a 32-bit register, mask it: `~x & 0xFFFFFFFF`.

The full list of bit and field operations is on the [Functions page](#/notes/functions/bits).

## bytes and bytearray

```python
b = bytes([0x12, 0x34])
b[0]                                     # -> 18            indexing gives an int
b.hex()                                  # -> '1234'
bytes.fromhex("dead")                    # -> b'\xde\xad'
int.from_bytes(b"\x12\x34", "big")       # -> 4660           0x1234
int.from_bytes(b"\x12\x34", "little")    # -> 13330          0x3412
(0x1234).to_bytes(2, "little")           # -> b'4\x12'
ba = bytearray(2)                        # mutable version
ba[0] = 0xFF
ba                                       # -> bytearray(b'\xff\x00')
```

Endianness matters whenever you read a register dump or a binary file: say which one you're assuming.

## Copying and mutability

```python
a = [[1], [2]]
b = a                        # same list: changing b changes a
c = a[:]                     # shallow copy: new outer list, same inner lists
import copy
d = copy.deepcopy(a)         # fully independent
a[0].append(9)
c[0]                         # -> [1, 9]        shallow copy shares inner lists
d[0]                         # -> [1]
```

**Mutable default argument:** `def f(x, acc=[])` reuses the *same* list on every call. Use `acc=None`, then `if acc is None: acc = []`.

## Cost cheat sheet

| | Index / lookup | Membership `in` | Add | Remove |
|---|---|---|---|---|
| `list` | O(1) | O(n) | O(1) at end | O(1) at end, O(n) elsewhere |
| `dict` | O(1) by key | O(1) | O(1) | O(1) |
| `set` | — | O(1) | O(1) | O(1) |
| `deque` | O(n) in the middle | O(n) | O(1) both ends | O(1) both ends |
| `heapq` | O(1) min only | O(n) | O(log n) | O(log n) min |
| sorted `list` + `bisect` | O(log n) search | O(log n) | O(n) insert | O(n) |

Dict and set costs are averages; they assume a reasonable hash.
