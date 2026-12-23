# Common Python Functions

The built-ins and standard-library calls that come up again and again in short coding questions: logs, registers, counting, sorting. Every example's `# ->` result was checked by running it.

## Looping

```python
names = ["b1", "b2", "b3"]
list(range(3))                   # -> [0, 1, 2]
list(range(2, 10, 3))            # -> [2, 5, 8]          start, stop (excluded), step
list(range(3, 0, -1))            # -> [3, 2, 1]
list(enumerate(names))           # -> [(0, 'b1'), (1, 'b2'), (2, 'b3')]
list(enumerate(names, start=1))  # -> [(1, 'b1'), (2, 'b2'), (3, 'b3')]
list(zip(names, [5, 0, 2]))      # -> [('b1', 5), ('b2', 0), ('b3', 2)]
list(reversed([1, 2, 3]))        # -> [3, 2, 1]
dict(zip(["a", "b"], [1, 2]))    # -> {'a': 1, 'b': 2}
```

- Use `for i, x in enumerate(items)` instead of `for i in range(len(items))`.
- `zip` stops at the shortest input.

## len, sum, min, max, any, all

```python
len([4, 5, 6])                   # -> 3
sum([4, 5, 6])                   # -> 15
sum(x * x for x in range(4))     # -> 14                 no list needed
min(4, 1, 7), max([4, 1, 7])     # -> (1, 7)
max(["aa", "b", "ccc"], key=len) # -> 'ccc'              compare by a key
scores = {"amy": 5, "bob": 3}
max(scores, key=scores.get)      # -> 'amy'              dict key with the biggest value
max([], default=0)               # -> 0                  avoids ValueError on empty
any(x > 4 for x in [1, 5])       # -> True               at least one
all(x > 0 for x in [1, 5])       # -> True               every one
all([])                          # -> True               careful: vacuously true
```

## sorted and .sort

```python
sorted([3, 1, 2])                        # -> [1, 2, 3]       new list
sorted([3, 1, 2], reverse=True)          # -> [3, 2, 1]
sorted(["b", "A", "c"])                  # -> ['A', 'b', 'c']  uppercase sorts first
sorted(["b", "A", "c"], key=str.lower)   # -> ['A', 'b', 'c']
pairs = [("bob", 3), ("amy", 5), ("cat", 3)]
sorted(pairs, key=lambda kv: kv[1])               # -> [('bob', 3), ('cat', 3), ('amy', 5)]
sorted(pairs, key=lambda kv: (-kv[1], kv[0]))     # -> [('amy', 5), ('bob', 3), ('cat', 3)]
```

- `sorted(x)` returns a new list; `x.sort()` changes `x` and returns `None`. So `x = x.sort()` sets `x` to `None`.
- A **tuple key** sorts by the first item, then breaks ties with the second.
- Negate a number to flip just that part of the order (high → low) while the rest stays A → Z.
- Sorting is **stable**: equal items keep their original order.

## lambda

A one-line function, usually passed as `key=`.

```python
square = lambda x: x * x
square(4)                                # -> 16
(lambda a, b: a + b)(2, 3)               # -> 5
```

Form: `lambda parameters: expression`. The colon is required, and there's no `return`.

## Comprehensions

```python
[x * 2 for x in range(4)]                # -> [0, 2, 4, 6]
[x for x in range(10) if x % 3 == 0]     # -> [0, 3, 6, 9]
{w: len(w) for w in ["ab", "c"]}         # -> {'ab': 2, 'c': 1}
{x % 3 for x in range(10)}               # -> {0, 1, 2}
["odd" if x % 2 else "even" for x in range(3)]   # -> ['even', 'odd', 'even']
[(r, c) for r in range(2) for c in range(2)]     # -> [(0, 0), (0, 1), (1, 0), (1, 1)]
```

Condition **after** the `for` filters items; `a if cond else b` **before** the `for` picks a value.

## String methods

```python
line = "2026-12-20 10:00:05 ERROR [board3] ECC addr=0x00A0"
parts = line.split()
parts[2], parts[3]               # -> ('ERROR', '[board3]')
parts[3].strip("[]")             # -> 'board3'
line.split(maxsplit=2)[2]        # -> 'ERROR [board3] ECC addr=0x00A0'
"k=v".split("=", 1)              # -> ['k', 'v']
"  x \n".strip()                 # -> 'x'
"ERROR".lower(), "err".upper()   # -> ('error', 'ERR')
"addr=0x10".startswith("addr")   # -> True
"abcabc".find("c"), "abc".find("z")   # -> (2, -1)        -1 if not found
"a-b-c".replace("-", "")         # -> 'abc'
"123".isdigit(), "12a".isdigit() # -> (True, False)
"aab".count("a")                 # -> 2
", ".join(["x", "y"])            # -> 'x, y'
```

`str.split()` with no argument splits on any run of spaces, tabs or newlines and drops empty pieces. `split(" ")` does not: `"a  b".split(" ")` gives `['a', '', 'b']`.

## Numbers and conversions

```python
int("42"), int("0x1A", 16), int("1010", 2)   # -> (42, 26, 10)
int("0x1A", 0)                   # -> 26                 base 0: reads the 0x / 0b prefix
hex(255), bin(5), oct(8)         # -> ('0xff', '0b101', '0o10')
float("3.5"), str(7)             # -> (3.5, '7')
7 // 2, 7 % 2, -7 // 2           # -> (3, 1, -4)         // rounds DOWN, toward -infinity
divmod(17, 5)                    # -> (3, 2)
abs(-3), pow(2, 10), 2 ** 10     # -> (3, 1024, 1024)
round(2.5), round(3.5)           # -> (2, 4)             rounds halves to even
ord("A"), chr(66)                # -> (65, 'B')
isinstance(5, int)               # -> True
```

## Formatting with f-strings

```python
x = 0x2A
f"{x}"                           # -> '42'
f"{x:#x}"                        # -> '0x2a'
f"{x:#06x}"                      # -> '0x002a'           width 6 includes the 0x
f"0x{x:04X}"                     # -> '0x002A'           uppercase hex
f"{x:08b}"                       # -> '00101010'         8-bit binary
f"{3.14159:.2f}"                 # -> '3.14'
f"{'ab':>5}|{'ab':<5}|"          # -> '   ab|ab   |'     right / left align
f"{1234567:,}"                   # -> '1,234,567'
name, n = "TIMEOUT", 1
f"{name} {n}"                    # -> 'TIMEOUT 1'
```

## Bits

`n` is the bit position, counted from 0 at the right. None of these change `reg` unless you assign the result: `reg |= 1 << n`.

### One bit

| Operation | Code | Why it works |
|---|---|---|
| Read | `(reg >> n) & 1` | move the bit to position 0, keep only it |
| Set to 1 | `reg \| (1 << n)` | OR with 1 gives 1 |
| Clear to 0 | `reg & ~(1 << n)` | AND with 0 gives 0 |
| Toggle | `reg ^ (1 << n)` | XOR with 1 flips |
| Write a value `v` (0 or 1) | `(reg & ~(1 << n)) \| (v << n)` | clear first, then OR in `v` |
| Is it set? | `bool(reg & (1 << n))` | non-zero means set |

```python
reg = 0b1010
(reg >> 3) & 1                   # -> 1                  read bit 3
(reg >> 2) & 1                   # -> 0                  read bit 2
bin(reg | (1 << 0))              # -> '0b1011'           set bit 0
bin(reg & ~(1 << 1))             # -> '0b1000'           clear bit 1
bin(reg ^ (1 << 3))              # -> '0b10'             toggle bit 3
bin((reg & ~(1 << 2)) | (1 << 2))   # -> '0b1110'        write 1 to bit 2
```

### A field of several bits

A field `[msb:lsb]` has width `msb - lsb + 1`, and the mask for `w` bits is `(1 << w) - 1`.

```python
def get_field(reg, msb, lsb):
    mask = (1 << (msb - lsb + 1)) - 1
    return (reg >> lsb) & mask

def set_field(reg, msb, lsb, value):
    mask = (1 << (msb - lsb + 1)) - 1
    return (reg & ~(mask << lsb)) | ((value & mask) << lsb)

get_field(0x2104, 9, 4)          # -> 16                 bits [9:4]
hex(set_field(0x2104, 9, 4, 4))  # -> '0x2044'           only that field changes
hex(set_field(0xFFFF, 7, 4, 0))  # -> '0xff0f'
```

This is a **read-modify-write**: read the register, change one field, write it all back. `value & mask` stops an oversized value from spilling into the next field.

### Several bits at once with a mask

```python
reg, mask = 0b11001010, 0b00001111
bin(reg & mask)                  # -> '0b1010'           keep only the masked bits
bin(reg | mask)                  # -> '0b11001111'       set them all
bin(reg & ~mask)                 # -> '0b11000000'       clear them all
bin(reg ^ mask)                  # -> '0b11000101'       toggle them all
(reg & mask) == mask             # -> False              are ALL of them set?
(reg & mask) != 0                # -> True               is ANY of them set?
```

### Compare, count and find

```python
expected, actual = 0b1100, 0b1010
diff = expected ^ actual         # XOR: 1 wherever the two differ
bin(diff)                        # -> '0b110'
[n for n in range(4) if (diff >> n) & 1]   # -> [1, 2]   which bits differ

bin(0xF0).count("1")             # -> 4                  count set bits (int.bit_count() in 3.10+)
bin(0b1011).count("1") % 2       # -> 1                  parity: 1 means an odd number of 1s
(0b1011).bit_length()            # -> 4                  highest set bit is bit_length() - 1
x = 0b10100
x & -x                           # -> 4                  keep only the lowest set bit
bin(x & (x - 1))                 # -> '0b10000'          clear the lowest set bit
x = 64
x > 0 and x & (x - 1) == 0       # -> True               is it a power of 2?
```

### Fixed width: invert, shift, rotate, sign

Python ints never overflow, so mask the result to get 32-bit behaviour.

```python
M32 = 0xFFFFFFFF
~0x0F                            # -> -16                probably not what you want
hex(~0x0F & M32)                 # -> '0xfffffff0'       32-bit invert
hex((0x80000001 << 1) & M32)     # -> '0x2'              the top bit falls off

def rotate_left(x, n, width=32):
    n %= width
    return ((x << n) | (x >> (width - n))) & ((1 << width) - 1)

hex(rotate_left(0x80000001, 1))  # -> '0x3'              the top bit comes back in

def to_signed(x, width):
    return x - (1 << width) if (x >> (width - 1)) & 1 else x

to_signed(0xFF, 8), to_signed(0x7F, 8)   # -> (-1, 127)

x = 0x12345678
hex(int.from_bytes(x.to_bytes(4, "little"), "big"))   # -> '0x78563412'   byte swap
```

### Traps

- **Comparisons:** in Python `x & (x - 1) == 0` means `(x & (x - 1)) == 0`. In **C** it means `x & ((x - 1) == 0)`, so always add the parentheses there.
- **`1 << n + 1`** means `1 << (n + 1)`: `+` and `-` are done before shifts. A mask needs its parentheses: `(1 << w) - 1`.
- **`and` is not `&`:** `and` / `or` / `not` work on truth values, `&` / `|` / `~` on bits.

## Files

```python
with open("log.txt", "w") as f:  # "w" overwrites, "a" appends
    f.write("line one\nline two\n")

with open("log.txt") as f:       # closes automatically
    for line in f:               # one line at a time: works on huge files
        print(line.rstrip("\n"))

with open("log.txt") as f:
    lines = f.read().splitlines()    # whole file: fine only when it's small
lines                            # -> ['line one', 'line two']
```

`f.read()` and `f.readlines()` load the **whole** file into memory; `for line in f` doesn't.

## Regular expressions (re)

```python
import re

line = "ERROR [board3] ECC addr=0x00A0 bank=2"
m = re.search(r"\[(\w+)\]", line)        # search: anywhere in the string
m.group(1)                       # -> 'board3'
re.match(r"ERROR", line) is not None     # -> True     match: only at the start
re.findall(r"(\w+)=(\w+)", line)         # -> [('addr', '0x00A0'), ('bank', '2')]
re.sub(r"\d", "#", "a1b22")              # -> 'a#b##'
re.split(r"[,;]\s*", "a, b;c")           # -> ['a', 'b', 'c']
```

- `\d` digit, `\w` letter/digit/underscore, `\s` whitespace, `+` one or more, `*` zero or more, `?` optional, `( )` capture.
- Always write patterns as raw strings: `r"..."`.
- `re.search` returns `None` when nothing matches: check before calling `.group()`.
- For simple, fixed formats, `split()` is easier to get right live than a regex.

## Dates and times

```python
from datetime import datetime, timedelta

fmt = "%Y-%m-%d %H:%M:%S"
a = datetime.strptime("2026-12-20 10:00:05", fmt)    # text -> datetime
b = datetime.strptime("2026-12-21 10:00:20", fmt)
(b - a).total_seconds()          # -> 86415.0
(b - a).seconds                  # -> 15                 drops whole days!
a + timedelta(minutes=5)         # -> datetime.datetime(2026, 12, 20, 10, 5, 5)
a.strftime("%H:%M")              # -> '10:00'            datetime -> text
```

Use `.total_seconds()`, never `.seconds`, for a time difference.

## itertools and functools

```python
from itertools import combinations, permutations, product, accumulate, groupby
from functools import lru_cache

list(combinations([1, 2, 3], 2))         # -> [(1, 2), (1, 3), (2, 3)]
len(list(permutations([1, 2, 3])))       # -> 6
list(product([0, 1], repeat=2))          # -> [(0, 0), (0, 1), (1, 0), (1, 1)]   all 2-bit patterns
list(accumulate([1, 2, 3]))              # -> [1, 3, 6]      running sum
[(k, len(list(g))) for k, g in groupby("aabccc")]   # -> [('a', 2), ('b', 1), ('c', 3)]

@lru_cache(maxsize=None)                 # remembers results: easy memoization
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)
fib(50)                                  # -> 12586269025
```

`groupby` only groups **adjacent** equal items: sort first if they aren't together.

## Errors

```python
def parse_int(text):
    try:
        return int(text, 0)
    except ValueError:
        return None
parse_int("0x10"), parse_int("zz")       # -> (16, None)
```

Catch the **specific** exception (`ValueError`, `KeyError`, `IndexError`, `FileNotFoundError`), not a bare `except:`.

## Common traps

| Trap | Instead |
|---|---|
| `if x is "ERROR":` | `if x == "ERROR":` (`is` only for `None`) |
| `parts.len()` | `len(parts)` |
| `x = x.sort()` | `x.sort()` or `x = sorted(x)` |
| Naming a variable `id`, `list`, `max`, `sum` | `dev_id`, `items`, `biggest`, `total` |
| `range(len(a))` with `a[i]` | `for i, x in enumerate(a)` |
| `delta.seconds` | `delta.total_seconds()` |
| `{}` for an empty set | `set()` |
| `[[0] * n] * m` | `[[0] * n for _ in range(m)]` |
| Indexing `split()` output from 1 | Number the pieces from 0 in a comment first |
