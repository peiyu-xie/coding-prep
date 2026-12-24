# Python Classes

**A class groups data with the operations that use it.** Give each board its own object so one board's errors never change another board's count. For a quick review, read the first example and the FIFO.

## Class, object and self

```python
class Board:
    def __init__(self, name):
        self.name = name
        self.errors = 0

    def record_error(self):
        self.errors += 1

    def passed(self):
        return self.errors == 0


a = Board("board1")
b = Board("board2")
a.record_error()

print(a.name, a.errors)        # board1 1
print(a.passed(), b.passed())  # False True
```

| Code | What happens |
|---|---|
| `class Board:` | Defines a new type. |
| `a = Board("board1")` | Creates one instance. Python calls `__init__` to set its starting state. |
| `self.name = name` | Saves the argument on this object so other methods can read it later. |
| `a.record_error()` | Python passes `a` as `self`. This is equivalent to `Board.record_error(a)`. |
| `a.passed()` | Returns a Boolean. Without parentheses, `a.passed` is the method itself. |

**Interview answer.** “I use a class when several operations need to remember the same state across calls. For a one-time calculation, a function is usually enough.”

## Instance vs class attributes

```python
class TestRun:
    timeout = 5                  # shared default

    def __init__(self):
        self.failures = []       # fresh list for each run


r1 = TestRun()
r2 = TestRun()
r1.failures.append("ECC")
r1.timeout = 10                  # override for r1 only

print(r1.failures, r2.failures)  # ['ECC'] []
print(r1.timeout, r2.timeout)    # 10 5
```

Putting `failures = []` directly inside the class would share the list across runs. A mutable default such as `def __init__(self, failures=[]):` also reuses a single list. Create it inside `__init__`.

## Interview example — bounded FIFO

Implement `push`, `pop` and `len`. The oldest item comes out first. Ask whether a full queue should reject new data or overwrite old data. This version rejects it.

```python
from collections import deque

class Fifo:
    def __init__(self, depth):
        if depth <= 0:
            raise ValueError("depth must be positive")
        self.depth = depth
        self.q = deque()

    def push(self, value):
        if len(self.q) >= self.depth:
            raise OverflowError("FIFO full")
        self.q.append(value)

    def pop(self):
        if not self.q:
            raise IndexError("FIFO empty")
        return self.q.popleft()

    def __len__(self):
        return len(self.q)


fifo = Fifo(2)
fifo.push(10)
fifo.push(20)
print(len(fifo))  # 2
print(fifo.pop()) # 10
print(len(fifo))  # 1
```

- `__len__` lets Python call `len(fifo)`. The data lives in `self.q`.
- `deque.popleft()` removes the oldest item in O(1) time. A list's `pop(0)` shifts the remaining items.
- Push, pop and length take O(1) time. Storage is O(depth).
- Test an empty pop, a full push, and two separate queues. A failed push should preserve the previous contents.

## Interview example — register

Each object represents one register. Keep its reset value separate from its current value.

```python
class Register:
    def __init__(self, width=8, reset=0):
        if width <= 0:
            raise ValueError("width must be positive")
        self.mask = (1 << width) - 1
        self.reset_value = reset & self.mask
        self.reset()

    def write(self, value):
        self.value = value & self.mask

    def read(self):
        return self.value

    def reset(self):
        self.value = self.reset_value


reg = Register(width=8, reset=3)
reg.write(0x1AB)
print(hex(reg.read()))  # 0xab
reg.reset()
print(reg.read())       # 3
```

An 8-bit mask is `0xFF`. This model keeps the low 8 bits on overflow. Ask whether the interviewer wants truncation or an exception.

## Instance, class and static methods

```python
class Reading:
    def __init__(self, value):
        self.value = value

    def is_zero(self):
        return self.value == 0

    @classmethod
    def from_hex(cls, text):
        return cls(int(text, 16))

    @staticmethod
    def fits_byte(value):
        return 0 <= value <= 255


sample = Reading.from_hex("0xFF")
print(sample.value)            # 255
print(sample.is_zero())        # False
print(Reading.fits_byte(256))  # False
```

| Method | Automatic argument | Use |
|---|---|---|
| Instance | `self`, the object | Read or update this object's state |
| `@classmethod` | `cls`, the class | Construct an instance from another input format |
| `@staticmethod` | None | Group a related helper with the class |

## Inheritance and overriding

A subclass can reuse a parent method and add behavior with `super()`.

```python
class Test:
    def __init__(self, name):
        self.name = name

    def label(self):
        return self.name


class MemoryTest(Test):
    def label(self):
        return "HBM / " + super().label()


test = MemoryTest("readback")
print(test.label())  # HBM / readback
```

`MemoryTest` inherits `__init__` and overrides `label`. `super().label()` calls the parent implementation here. Calling `self.label()` inside that override would recurse.

## Mistakes to catch before finishing

- Include `self` as the first argument of each instance method. Python supplies it when you call the method on an object.
- Spell `__init__` with two underscores on each side. It initializes the object and must return `None`.
- Use `self.errors` for state that must survive the call. A local `errors` variable disappears when the method returns.
- Return the result from a getter or `pop`. Printing a value alone leaves the caller with `None`.
- `b = a` gives two names to one object. Call `Board("board2")` to create a separate board.
