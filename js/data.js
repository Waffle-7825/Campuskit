/* CampusKit — hardcoded question bank, explanations, doubt library and badges. */
(function () {
  'use strict';

  function Q(q, opts, correct) {
    return { q: q, options: opts.map(function (o) { return { t: o[0], e: o[1] }; }), correct: correct };
  }

  var WORLDS = [
    {
      id: 'python', name: 'Python', icon: '🐍', blurb: 'From variables to boss-level tricks',
      levels: [
        {
          id: 'py-variables', name: 'Variables', topic: 'Python Variables', boss: false,
          questions: [
            Q('How do you store the integer 92 in a variable named marks?', [
              ['marks = 92', 'Correct: Python assigns with a single = and needs no declaration keyword or type.'],
              ['int marks = 92', 'This is C/Java syntax; Python does not declare a type before the name.'],
              ['var marks = 92', 'var is used in JavaScript, not Python.'],
              ['let marks = 92', 'let is used in JavaScript, not Python.']
            ], 0),
            Q('What does type(3.0) return in Python?', [
              ['int', '3.0 has a decimal point, so it is not an int.'],
              ['float', 'Correct: numbers written with a decimal point are float objects.'],
              ['str', 'A string needs quotes, such as "3.0".'],
              ['double', 'Python has no separate double type; floating point is called float.']
            ], 1),
            Q('After x = 7 followed by x = x + 1, what is the value of x?', [
              ['7', 'The right-hand side is evaluated first (7 + 1 = 8), then assigned back to x.'],
              ['8', 'Correct: the old value 7 is used to compute 8, which replaces x.'],
              ['"71"', 'x holds an integer; no string conversion happens here.'],
              ['Error', 'Reassigning an existing variable is completely legal in Python.']
            ], 1),
            Q('Which of these is a valid Python variable name?', [
              ['2nd_place', 'Identifiers cannot start with a digit.'],
              ['class', 'class is a reserved keyword and cannot be used as a name.'],
              ['total_marks', 'Correct: starts with a letter, uses only letters, digits and underscores, and is not a keyword.'],
              ['my-var', 'A hyphen is subtraction in Python, not allowed inside an identifier.']
            ], 2),
            Q('What is the output of print("5" + "3")?', [
              ['8', 'Both operands are strings, so + joins them instead of adding numerically.'],
              ['53', 'Correct: + concatenates two strings, giving "53".'],
              ['"5" + "3"', 'print evaluates the expression before showing the result.'],
              ['TypeError', 'Adding two strings is valid; adding a string and an int would raise TypeError.']
            ], 1)
          ]
        },
        {
          id: 'py-conditionals', name: 'Conditionals', topic: 'Python Conditionals', boss: false,
          questions: [
            Q('Which keyword introduces an alternative branch after if in Python?', [
              ['else if', 'That is JavaScript/C syntax; Python uses elif.'],
              ['elif', 'Correct: elif means "else if" and can be repeated after if.'],
              ['otherwise', 'Python has no otherwise keyword.'],
              ['switch', 'Python has no switch keyword (match/case is different and does not replace elif).']
            ], 1),
            Q('What is printed by: if 10 > 20: print("A") else: print("B") (with correct indentation)?', [
              ['A', '10 > 20 is False, so the if body is skipped.'],
              ['B', 'Correct: the condition is False, so the else branch runs.'],
              ['Nothing', 'An else branch is guaranteed to run when the if condition is False.'],
              ['An error', 'Comparing two integers with > is valid; only the indentation must be correct.']
            ], 1),
            Q('Which operator combines two conditions so that BOTH must be true?', [
              ['and', 'Correct: A and B is True only when both A and B are True.'],
              ['or', 'or is True when at least one of the two conditions is True.'],
              ['&&', '&& is JavaScript/C syntax, not Python.'],
              ['xor', 'Python uses the word "or" or the ^ operator for bitwise XOR, not a xor keyword.']
            ], 0),
            Q('In if x:, which value of x makes the condition False?', [
              ['1', 'Non-zero numbers are truthy.'],
              ['"0"', 'Any non-empty string is truthy, even the string "0".'],
              ['0', 'Correct: 0 is falsy, along with False, None, empty strings, lists and dicts.'],
              ['[1]', 'A non-empty list is truthy.']
            ], 2),
            Q('What happens if the indented body of an if statement is missing?', [
              ['The block still runs', 'Python uses indentation, not braces, to define blocks.'],
              ['It becomes a comment', 'Only # starts a comment in Python.'],
              ['IndentationError', 'Correct: Python expects an indented suite after a colon-terminated header.'],
              ['NameError', 'NameError is for undefined names, not missing blocks.']
            ], 2)
          ]
        },
        {
          id: 'py-loops', name: 'Loops', topic: 'Python Loops', boss: false,
          questions: [
            Q('Which values does range(5) produce?', [
              ['1, 2, 3, 4, 5', 'range starts at 0 by default.'],
              ['0, 1, 2, 3, 4', 'Correct: the stop value 5 is excluded, giving five values from 0 to 4.'],
              ['0, 1, 2, 3, 4, 5', 'The stop argument is exclusive, not inclusive.'],
              ['5, 5, 5, 5, 5', 'With one argument, range counts upward from 0 by step 1.']
            ], 1),
            Q('What values does i take in for i in range(2, 6):?', [
              ['2, 3, 4, 5', 'Correct: start 2 is included, stop 6 is excluded.'],
              ['2, 3, 4, 5, 6', 'The stop value 6 is excluded.'],
              ['1, 2, 3, 4, 5', 'When two arguments are given, the first is the start, not 1.'],
              ['2, 4, 6', 'Step defaults to 1, not 2.']
            ], 0),
            Q('Which keyword exits the enclosing loop immediately?', [
              ['continue', 'continue skips only the rest of the current iteration and moves to the next one.'],
              ['pass', 'pass is a no-op placeholder that does not affect the loop.'],
              ['break', 'Correct: break terminates the loop at once.'],
              ['exit', 'exit() is an interactive helper, not a loop control keyword.']
            ], 2),
            Q('What is the sum of all values produced by range(1, 5)?', [
              ['4', 'That is the count of terms minus one; the values are 1, 2, 3, 4.'],
              ['10', 'Correct: range(1, 5) yields 1, 2, 3, 4 and 1+2+3+4 = 10.'],
              ['15', '15 would include 5, but range(1, 5) stops before 5.'],
              ['0', 'range(1, 5) is non-empty and its values are positive.']
            ], 1),
            Q('How many times does the body run for i = 0; while i < 3: i += 1?', [
              ['2', 'After 2 iterations i is 2, which is still less than 3.'],
              ['3', 'Correct: i takes 0, 1, 2 inside the body, then becomes 3 and the condition fails.'],
              ['4', 'When i becomes 3 the loop stops before the body runs again.'],
              ['Infinitely', 'i increases by 1 each time, so the condition eventually becomes False.']
            ], 1)
          ]
        },
        {
          id: 'py-functions', name: 'Functions', topic: 'Python Functions', boss: false,
          questions: [
            Q('Which keyword defines a function in Python?', [
              ['function', 'function is used in JavaScript, not Python.'],
              ['def', 'Correct: def name(params): starts a function definition.'],
              ['define', 'Python has no define keyword.'],
              ['fun', 'fun is used in Kotlin, not Python.']
            ], 1),
            Q('What does the return statement do?', [
              ['Prints the value to the screen', 'print() displays output; return does not display anything.'],
              ['Ends the function and sends back a value', 'Correct: return exits the function immediately and hands the value to the caller.'],
              ['Restarts the function', 'Restarting requires a loop or recursion, not return.'],
              ['Declares a global variable', 'global is a separate keyword; return passes a value to the call site.']
            ], 1),
            Q('For def greet(name="Student"): return "Hi " + name, what does greet() return?', [
              ['"Hi "', 'The default argument supplies a value when name is omitted.'],
              ['"Hi Student"', 'Correct: name defaults to "Student", so the result is "Hi Student".'],
              ['None', 'The function has a return statement, so it does not return None.'],
              ['TypeError', 'Calling a function with all default parameters is valid.']
            ], 1),
            Q('What does a Python function return when it has no return statement?', [
              ['0', 'Python does not invent a zero return value.'],
              ['""', 'An empty string is only returned if you explicitly return "".'],
              ['None', 'Correct: reaching the end of a function implicitly returns None.'],
              ['Nothing at all (no value)', 'Every Python function returns an object; here that object is None.']
            ], 2),
            Q('For def sub(a, b): return a - b, what does sub(b=3, a=10) return?', [
              ['-7', 'Keyword arguments match by name, so a=10 and b=3, not the reverse.'],
              ['7', 'Correct: keyword arguments bind a=10 and b=3, so 10 - 3 = 7.'],
              ['13', 'That would be addition, not subtraction.'],
              ['TypeError', 'Passing arguments by keyword is valid in Python.']
            ], 1)
          ]
        },
        {
          id: 'py-lists-dicts', name: 'Lists and Dictionaries', topic: 'Python Lists and Dictionaries', boss: false,
          questions: [
            Q('For marks = [10, 20, 30], what is marks[1]?', [
              ['10', 'Index 0 holds 10; indices start at 0.'],
              ['20', 'Correct: index 1 is the second element, 20.'],
              ['30', 'That is marks[2].'],
              ['1', 'The subscript returns the element at that position, not the index.']
            ], 1),
            Q('Which method adds a single item to the end of a list?', [
              ['append()', 'Correct: lst.append(x) adds x as the last element in place.'],
              ['insert()', 'insert(i, x) requires an index and inserts before that index.'],
              ['push()', 'push() is JavaScript; Python uses append().'],
              ['add()', 'add() belongs to Python sets, not lists.']
            ], 0),
            Q('Given d = {"roll": 42, "name": "Asha"}, how do you get the value for "roll"?', [
              ['d.roll()', 'Dictionary keys are not methods; roll is not callable.'],
              ['d["roll"]', 'Correct: square brackets with the key return its value, 42.'],
              ['d[0]', 'Dictionaries are keyed, not indexed by integer position.'],
              ['d.get(42)', 'get() takes a key, so d.get("roll") would be correct, not d.get(42).']
            ], 1),
            Q('What is len({"a": 1, "b": 2, "c": 3})?', [
              ['3', 'Correct: len() of a dict counts key-value pairs.'],
              ['6', 'It counts pairs, not keys plus values separately.'],
              ['1', 'Only one dict is present, but len measures its contents.'],
              ['TypeError', 'len() works on dictionaries.']
            ], 0),
            Q('For nums = [1, 2, 3, 4], what is nums[1:3]?', [
              ['[1, 2, 3]', 'Slice start is inclusive at index 1, so index 0 (1) is not included.'],
              ['[2, 3]', 'Correct: slicing takes indices 1 and 2, stopping before index 3.'],
              ['[2, 3, 4]', 'The stop index 3 is excluded, so 4 is not included.'],
              ['[1, 2]', 'That would be nums[0:2].']
            ], 1)
          ]
        },
        {
          id: 'py-boss', name: 'Python Boss', topic: 'Python Boss', boss: true,
          questions: [
            Q('What does print(2 ** 3 ** 2) output?', [
              ['64', 'That assumes (2 ** 3) ** 2, but exponentiation associates right to left.'],
              ['512', 'Correct: ** is right-associative, so it is 2 ** (3 ** 2) = 2 ** 9 = 512.'],
              ['18', 'Exponentiation is not multiplication by the exponent.'],
              ['12', '2*3*2 = 12 uses multiplication, not **.']
            ], 1),
            Q('After x = [1, 2, 3]; x.append(4); x.pop(0), what is x?', [
              ['[1, 2, 3]', 'append(4) and pop(0) both mutate x, so it cannot stay unchanged.'],
              ['[2, 3, 4]', 'Correct: append adds 4 at the end, pop(0) removes the first item 1.'],
              ['[1, 2, 3, 4]', 'pop(0) removes index 0, so 1 is gone.'],
              ['[2, 3]', 'pop(0) removes 1, not the appended 4.']
            ], 1),
            Q('What is the output of: if 5 in [1, 2, 5]: print("yes") else: print("no")?', [
              ['yes', 'Correct: the in operator checks membership and 5 is in the list.'],
              ['no', '5 is present at index 2, so the condition is True.'],
              ['True', 'The code prints the string "yes", not the boolean True.'],
              ['An error', 'in works on lists of comparable values.']
            ], 0),
            Q('What does this print? def f(lst=[]): lst.append(1); return lst  |  f(); f()', [
              ['[1] then [1]', 'Default arguments are evaluated once, not on each call, so the same list is reused.'],
              ['[1] then [1, 1]', 'Correct: the default mutable list persists between calls, so the second call appends to [1].'],
              ['[1] then []', 'The list is never reset between calls.'],
              ['TypeError', 'Appending to a list default is legal, though usually a bug.']
            ], 1),
            Q('What is sum(i for i in range(1, 6) if i % 2 == 1)?', [
              ['6', 'That is the sum of even numbers 2 + 4.'],
              ['9', 'Correct: odd values in 1..5 are 1, 3, 5 and 1+3+5 = 9.'],
              ['15', '15 includes the even numbers 2 and 4.'],
              ['3', 'That is the count of odd terms, not their sum.']
            ], 1),
            Q('For d = {"a": 1}, what does d.get("b", 0) return?', [
              ['KeyError', 'get() never raises KeyError for a missing key.'],
              ['None', 'None is returned only when no default is supplied.'],
              ['0', 'Correct: "b" is absent, so get() returns the supplied default 0.'],
              ['"b"', 'get() returns the value or default, never the key itself.']
            ], 2),
            Q('In Python, when does the else block attached to a for loop execute?', [
              ['On every iteration', 'That is the loop body, not the else suite.'],
              ['Only when break is executed', 'It is the opposite: break skips the else block.'],
              ['When the loop finishes without break', 'Correct: for/else runs after normal exhaustion, not after break.'],
              ['Only for empty loops', 'It runs for both empty and non-empty loops as long as break did not occur.']
            ], 2),
            Q('After a, b = 5, 10 followed by a, b = b, a, what are a and b?', [
              ['a=5, b=10', 'Tuple unpacking evaluates the right side before assigning, so the values swap.'],
              ['a=10, b=5', 'Correct: the right-hand tuple (b, a) is (10, 5), assigned to (a, b).'],
              ['a=5, b=5', 'Both variables get the same value only with chained assignment a = b = 5.'],
              ['a=10, b=10', 'a changes to 10, but b receives the original a (5).']
            ], 1),
            Q('What is the difference between == and is in Python?', [
              ['They are identical', 'They test different things: value equality vs object identity.'],
              ['== compares values; is compares object identity', 'Correct: == calls __eq__, while is checks whether both names point to the same object.'],
              ['is compares values; == compares identity', 'This reverses the two operators.'],
              ['is only works on numbers', 'is works on any two objects, including None and strings.']
            ], 1),
            Q('What does sorted([3, 1, 2], reverse=True) return?', [
              ['[1, 2, 3]', 'reverse=True sorts descending, not ascending.'],
              ['[3, 2, 1]', 'Correct: descending order gives 3, 2, 1.'],
              ['[3, 1, 2]', 'sorted() always returns a new sorted list; the original order is not preserved.'],
              ['None', 'sorted() returns a list; list.sort() returns None.']
            ], 1)
          ]
        }
      ]
    },
    {
      id: 'dsa', name: 'DSA', icon: '🧩', blurb: 'Arrays, stacks, queues and the rest',
      levels: [
        {
          id: 'dsa-arrays', name: 'Arrays', topic: 'DSA Arrays', boss: false,
          questions: [
            Q('What is the time complexity of accessing arr[i] in an array?', [
              ['O(1)', 'Correct: elements are contiguous in memory, so index i is reached by a direct address calculation.'],
              ['O(n)', 'O(n) is linear search, not direct indexing.'],
              ['O(log n)', 'O(log n) comes from halving, as in binary search.'],
              ['O(n log n)', 'That is typical of comparison-based sorting, not indexing.']
            ], 0),
            Q('Why is inserting an element at the beginning of an array O(n)?', [
              ['Because the array must be sorted', 'Sorting is not required for insertion at the front.'],
              ['Because all existing elements must shift one position', 'Correct: contiguous storage forces shifting n elements to free index 0.'],
              ['Because arrays cannot be resized', 'Arrays can be resized by allocating new storage; the cost is the shifting.'],
              ['Because index 0 is read-only', 'Index 0 is writable like any other position.']
            ], 1),
            Q('What is the maximum element in arr = [4, 2, 7, 1]?', [
              ['4', '4 is the first element, not the largest.'],
              ['7', 'Correct: comparing all values, 7 is the largest.'],
              ['1', '1 is the smallest element.'],
              ['14', '14 is the sum of all elements, not the maximum.']
            ], 1),
            Q('In a 0-indexed 2D array a[2][3], which position does it refer to?', [
              ['2nd row, 3rd column', 'With 0-based indexing, index 2 is the 3rd row and index 3 is the 4th column.'],
              ['3rd row, 4th column', 'Correct: add 1 to each 0-based index to get the human position.'],
              ['2nd row, 4th column', 'The row index 2 also means the 3rd row.'],
              ['3rd row, 3rd column', 'The column index 3 means the 4th column.']
            ], 1),
            Q('Worst-case time complexity of linear search on an unsorted array of n elements?', [
              ['O(1)', 'Only if the target is the first element.'],
              ['O(log n)', 'Binary search needs sorted data, which we do not have.'],
              ['O(n)', 'Correct: in the worst case the target is last or absent, so all n elements are checked.'],
              ['O(n²)', 'Only one pass over the array is made, not nested passes.']
            ], 2)
          ]
        },
        {
          id: 'dsa-stacks', name: 'Stacks', topic: 'DSA Stacks', boss: false,
          questions: [
            Q('Which ordering principle does a stack follow?', [
              ['FIFO (First In, First Out)', 'That describes a queue.'],
              ['LIFO (Last In, First Out)', 'Correct: the most recently pushed element is the first to be popped.'],
              ['Random access', 'Stacks restrict access to the top element only.'],
              ['Priority order', 'Priority queues use priority order, not plain stacks.']
            ], 1),
            Q('From which position are elements pushed and popped in a stack?', [
              ['Front', 'Front and rear are queue terminology.'],
              ['Bottom', 'The bottom is only exposed after everything above it is removed.'],
              ['Top', 'Correct: both push and pop operate at the top of the stack.'],
              ['Middle', 'Inserting or removing in the middle violates the stack abstraction.']
            ], 2),
            Q('Push 1, then 2, then 3 onto an empty stack. What does pop() return?', [
              ['1', '1 is at the bottom and can only come out after 3 and 2.'],
              ['2', '3 is still above 2 on the stack.'],
              ['3', 'Correct: 3 was pushed last, so it is on top.'],
              ['[1, 2, 3]', 'pop() removes and returns one element, not the whole stack.']
            ], 2),
            Q('Which task is a classic use of a stack?', [
              ['Breadth-first traversal of a graph', 'BFS uses a queue to visit nodes level by level.'],
              ['Checking balanced parentheses', 'Correct: push opening brackets and match each closing bracket with the top.'],
              ['Finding the average of numbers', 'A running sum needs no stack.'],
              ['Sorting a linked list in O(n log n)', 'Merge sort is the usual choice; stacks do not give that directly.']
            ], 1),
            Q('What is it called when you try to pop from an empty stack?', [
              ['Overflow', 'Overflow happens when pushing into a full fixed-size stack.'],
              ['Underflow', 'Correct: removing from an empty stack is stack underflow.'],
              ['Segmentation fault', 'That is a memory access error in low-level languages, not the abstract stack term.'],
              ['Deadlock', 'Deadlock involves processes waiting on resources, not empty stacks.']
            ], 1)
          ]
        },
        {
          id: 'dsa-queues', name: 'Queues', topic: 'DSA Queues', boss: false,
          questions: [
            Q('Which ordering principle does a queue follow?', [
              ['LIFO (Last In, First Out)', 'That is a stack.'],
              ['FIFO (First In, First Out)', 'Correct: the earliest enqueued item is the first to be dequeued.'],
              ['Shortest job first', 'That is a scheduling policy, not a basic queue.'],
              ['Alphabetical', 'Basic queues preserve insertion order, not sorted order.']
            ], 1),
            Q('In a queue, where are items inserted and removed?', [
              ['Insert at front, remove at rear', 'This reverses the standard queue convention.'],
              ['Insert at rear, remove at front', 'Correct: enqueue happens at the rear (back), dequeue at the front.'],
              ['Both at the front', 'That would behave like a stack.'],
              ['Both at the rear', 'That would also behave like a stack.']
            ], 1),
            Q('Enqueue 10, 20, 30 into an empty queue, then dequeue once. What is returned?', [
              ['10', 'Correct: 10 was inserted first, so it is at the front.'],
              ['20', '20 is behind 10 in the queue.'],
              ['30', '30 is at the rear, the last to leave.'],
              ['[10, 20, 30]', 'dequeue() removes and returns a single front element.']
            ], 0),
            Q('What problem does a circular queue solve compared with a simple array queue?', [
              ['It makes the queue sorted', 'Circular queues still preserve FIFO order, not sorted order.'],
              ['It reuses space freed by dequeues', 'Correct: wrapping indices around avoids the "shifted" empty space at the front of the array.'],
              ['It allows random access to the middle', 'Access is still restricted to front and rear.'],
              ['It changes FIFO into LIFO', 'A circular queue remains FIFO.']
            ], 1),
            Q('Which data structure does Breadth-First Search (BFS) use?', [
              ['Stack', 'Stacks are used for depth-first traversal.'],
              ['Queue', 'Correct: BFS enqueues neighbours and processes vertices in discovery order.'],
              ['Priority queue only', 'A plain queue suffices for unweighted BFS.'],
              ['Hash set only', 'A visited set is used alongside, but traversal order needs a queue.']
            ], 1)
          ]
        },
        {
          id: 'dsa-searching', name: 'Searching', topic: 'DSA Searching', boss: false,
          questions: [
            Q('What is a prerequisite for binary search?', [
              ['The array must be sorted', 'Correct: binary search discards half the range using order, so the data must be sorted.'],
              ['The array must have even length', 'Binary search works on any sorted length, including 1.'],
              ['The array must contain unique values', 'Duplicates are fine; binary search still finds a matching index.'],
              ['The array must be circular', 'Circular layout is unrelated to binary search.']
            ], 0),
            Q('What is the worst-case time complexity of binary search?', [
              ['O(1)', 'Only if the midpoint hits the target immediately.'],
              ['O(log n)', 'Correct: the search space is halved each step, needing at most about log2(n) steps.'],
              ['O(n)', 'That is linear search.'],
              ['O(n log n)', 'That is sorting cost, not a single binary search.']
            ], 1),
            Q('In [2, 5, 8, 12, 16, 23, 38], at which index is 23 located?', [
              ['4', 'Index 4 holds 16.'],
              ['5', 'Correct: counting from 0, 23 is at index 5 (2→0, 5→1, 8→2, 12→3, 16→4, 23→5).'],
              ['6', 'Index 6 holds 38.'],
              ['23', 'The question asks for the index, not the value.']
            ], 1),
            Q('Why is mid = low + (high - low) // 2 preferred over (low + high) // 2?', [
              ['It avoids integer overflow in languages with fixed-size ints', 'Correct: adding low + high can exceed the integer limit; subtracting first cannot.'],
              ['It makes binary search O(1)', 'Both formulas are O(1) arithmetic; the number of iterations is unchanged.'],
              ['It works only on unsorted arrays', 'Binary search still requires sorted data.'],
              ['It guarantees the left half is chosen', 'Both formulas compute the same midpoint value mathematically.']
            ], 0),
            Q('Worst-case comparisons for linear search on an array of n elements?', [
              ['1', 'That is only the best case when the first element matches.'],
              ['log2(n)', 'That is binary search, which needs sorted data.'],
              ['n', 'Correct: the target may be the last element or absent, requiring all n comparisons.'],
              ['n²', 'Linear search makes a single pass, not n passes.']
            ], 2)
          ]
        },
        {
          id: 'dsa-sorting', name: 'Sorting', topic: 'DSA Sorting', boss: false,
          questions: [
            Q('What is the worst-case time complexity of bubble sort?', [
              ['O(n)', 'O(n) is bubble sort\'s best case when the array is already sorted and optimized.'],
              ['O(n log n)', 'Bubble sort never achieves O(n log n) in the worst case.'],
              ['O(n²)', 'Correct: reversed input needs about n²/2 swaps and comparisons.'],
              ['O(log n)', 'No comparison sort can run in O(log n) in the worst case.']
            ], 2),
            Q('What is the worst-case time complexity of merge sort?', [
              ['O(n)', 'Merge sort always splits and merges, even on sorted input.'],
              ['O(n log n)', 'Correct: merging costs O(n) per level and there are log2(n) levels.'],
              ['O(n²)', 'That is bubble/insertion/selection sort worst case.'],
              ['O(log n)', 'The recursion depth is log n, but total merging work is O(n log n).']
            ], 1),
            Q('What does a "stable" sorting algorithm guarantee?', [
              ['It never uses extra memory', 'That is the definition of in-place, not stable.'],
              ['Equal keys keep their original relative order', 'Correct: stability preserves the input order of records with equal sort keys.'],
              ['It always runs in O(n log n)', 'Stability is about order of equal elements, not speed.'],
              ['It sorts in descending order', 'Descending order is a sorting direction, not stability.']
            ], 1),
            Q('What is the best-case time complexity of insertion sort on an already sorted array?', [
              ['O(1)', 'It must still inspect each element once.'],
              ['O(n)', 'Correct: each element is compared once with its predecessor and no shifts are needed.'],
              ['O(n log n)', 'That is merge sort, not optimized insertion sort on sorted data.'],
              ['O(n²)', 'O(n²) is insertion sort\'s worst case for reverse-sorted input.']
            ], 1),
            Q('With the last element as pivot, what is quicksort\'s worst case on an already sorted array?', [
              ['O(n)', 'Every partition is unbalanced here, so the work is quadratic.'],
              ['O(n log n)', 'That is quicksort\'s average/balanced case, not this unbalanced worst case.'],
              ['O(n²)', 'Correct: the pivot is always the largest element, giving partitions of size 0 and n-1 recursively.'],
              ['O(log n)', 'That is only the recursion depth of balanced quicksort.']
            ], 2)
          ]
        },
        {
          id: 'dsa-boss', name: 'DSA Boss', topic: 'DSA Boss', boss: true,
          questions: [
            Q('Which data structure is used to evaluate postfix expressions?', [
              ['Queue', 'Queues process FIFO, which does not match operand-then-operator evaluation.'],
              ['Stack', 'Correct: push operands; on an operator, pop two operands, compute, and push the result.'],
              ['Binary search tree', 'A BST is for ordered lookup, not postfix evaluation.'],
              ['Hash table', 'A hash table maps keys to values but does not manage operand order.']
            ], 1),
            Q('A deque allows insertion and deletion at:', [
              ['Front only', 'That is a stack-like restriction.'],
              ['Rear only', 'That is also a one-ended restriction.'],
              ['Both ends', 'Correct: deque stands for double-ended queue.'],
              ['The middle', 'Middle operations are not part of the deque abstraction.']
            ], 2),
            Q('Which of these sorting algorithms is stable?', [
              ['Merge sort', 'Correct: merge sort takes from the left half first when keys are equal, preserving order.'],
              ['Quick sort', 'Standard in-place quicksort is not stable because partitioning swaps distant elements.'],
              ['Selection sort', 'Swapping the minimum into position can jump over equal keys, so it is unstable.'],
              ['Heap sort', 'Heap rebuilds reorder equal elements, so it is unstable.']
            ], 0),
            Q('Using mid = floor((low + high)/2), how many comparisons does binary search need to find 9 in [1, 3, 5, 7, 9, 11, 13]?', [
              ['1', 'The first midpoint is index 3 (value 7), not 9.'],
              ['2', 'Second midpoint is index 5 (value 11), still not 9.'],
              ['3', 'Correct: mid=3 (7), then mid=5 (11), then mid=4 (9) — three comparisons.'],
              ['4', 'The third comparison already finds 9.']
            ], 2),
            Q('Push 1, 2, 3, 4 onto a stack, then pop four times. What is the pop order?', [
              ['1, 2, 3, 4', 'That would be FIFO (queue) order.'],
              ['4, 3, 2, 1', 'Correct: LIFO reverses the push order.'],
              ['4, 1, 2, 3', 'No element below the top can be popped before the ones above it.'],
              ['1, 2, 4, 3', 'Only arbitrary popping with intermediate pushes could produce this.']
            ], 1),
            Q('Enqueue A, B, C, then dequeue once and enqueue D. What is now at the front?', [
              ['A', 'A was dequeued and is no longer in the queue.'],
              ['B', 'Correct: after removing A, the queue is B, C; appending D puts it at the rear, so front is B.'],
              ['C', 'C is behind B.'],
              ['D', 'D was enqueued last, so it is at the rear.']
            ], 1),
            Q('What is the auxiliary space complexity of standard recursive merge sort?', [
              ['O(1)', 'Merging requires a temporary array proportional to n, and recursion adds stack space.'],
              ['O(log n)', 'O(log n) is only the recursion stack depth; the temporary arrays dominate.'],
              ['O(n)', 'Correct: merging needs an O(n) temporary array overall, which dominates the O(log n) stack.'],
              ['O(n log n)', 'That is time complexity, not space.']
            ], 2),
            Q('In a circular array queue of capacity n, what is the time complexity of enqueue when not full?', [
              ['O(1)', 'Correct: advance the rear pointer using modulo arithmetic and place the item.'],
              ['O(n)', 'No shifting is needed in a circular queue, unlike a naive array queue.'],
              ['O(log n)', 'No searching or halving is performed.'],
              ['O(n log n)', 'Insertion at an index needs no sorting.']
            ], 0),
            Q('What is the average-case time complexity of a successful search in a hash table with a good hash function?', [
              ['O(1)', 'Correct: the hash maps the key directly to a bucket, giving constant expected time.'],
              ['O(log n)', 'That is binary search on sorted data.'],
              ['O(n)', 'That is the worst case when many keys collide in one bucket.'],
              ['O(n log n)', 'That is sorting complexity.']
            ], 0),
            Q('Which sorting algorithm is in-place with O(n log n) average time and O(log n) average stack space?', [
              ['Merge sort', 'Standard merge sort needs O(n) extra array space.'],
              ['Quick sort', 'Correct: it partitions in place, runs in O(n log n) on average, and uses O(log n) recursion stack on average.'],
              ['Bubble sort', 'Bubble sort is in-place but O(n²) on average.'],
              ['Counting sort', 'Counting sort is O(n + k) but uses O(k) extra space, not O(log n) stack.']
            ], 1)
          ]
        }
      ]
    },
    {
      id: 'maths', name: 'Maths', icon: '📐', blurb: 'Matrices, calculus, probability and vectors',
      levels: [
        {
          id: 'ma-matrices', name: 'Matrices', topic: 'Maths Matrices', boss: false,
          questions: [
            Q('If A has order m × n and B has order n × p, what is the order of AB?', [
              ['m × p', 'Correct: the inner dimensions n match, and the product takes the outer dimensions m × p.'],
              ['m × n', 'That is the order of A, not the product.'],
              ['n × n', 'The product has rows of A and columns of B.'],
              ['Undefined', 'AB is defined precisely because A\'s columns (n) equal B\'s rows (n).']
            ], 0),
            Q('Which statement about matrix multiplication is true in general?', [
              ['AB = BA always', 'Matrix multiplication is generally non-commutative; BA may not even be defined.'],
              ['AB ≠ BA in general', 'Correct: order matters, so AB and BA can differ even when both exist.'],
              ['AB is always symmetric', 'Only special matrices produce symmetric products.'],
              ['AB = 0 implies A = 0 or B = 0', 'Non-zero matrices can multiply to the zero matrix (zero divisors).']
            ], 1),
            Q('For any conformable matrix A, what is AI (where I is the identity matrix)?', [
              ['A', 'Correct: the identity matrix leaves A unchanged, so AI = IA = A.'],
              ['I', 'Multiplying by identity does not collapse A to I.'],
              ['Aᵀ', 'Transpose is a different operation.'],
              ['0', 'Zero matrix results from multiplying by the zero matrix, not identity.']
            ], 0),
            Q('What is the determinant of [[2, 3], [4, 5]]?', [
              ['-2', 'Correct: ad − bc = (2)(5) − (3)(4) = 10 − 12 = −2.'],
              ['2', 'That reverses the subtraction (12 − 10).'],
              ['22', 'That is the trace-like sum of all products, not the determinant.'],
              ['10', 'That is only the product of the main diagonal ad.']
            ], 0),
            Q('What is the order of the transpose of a 2 × 3 matrix?', [
              ['2 × 3', 'Transpose swaps rows and columns, so the order changes unless the matrix is square.'],
              ['3 × 2', 'Correct: rows become columns and vice versa, turning 2 × 3 into 3 × 2.'],
              ['3 × 3', 'Only the count of rows and columns is swapped, not added.'],
              ['2 × 2', 'Transpose preserves the total number of elements (6), so 2 × 2 is impossible.']
            ], 1)
          ]
        },
        {
          id: 'ma-differentiation', name: 'Differentiation', topic: 'Maths Differentiation', boss: false,
          questions: [
            Q('What is d/dx (xⁿ) for any real n?', [
              ['n xⁿ', 'The exponent decreases by 1, so this is incorrect.'],
              ['xⁿ⁻¹', 'The original exponent n must multiply the result.'],
              ['n xⁿ⁻¹', 'Correct: the power rule gives n·x^(n−1).'],
              ['n xⁿ⁺¹', 'That increases the exponent, which is the opposite of differentiation.']
            ], 2),
            Q('What is d/dx (sin x)?', [
              ['cos x', 'Correct: the derivative of sin x is cos x.'],
              ['−cos x', 'That is the derivative of cos x with a sign error.'],
              ['−sin x', 'That is the derivative of cos x.'],
              ['tan x', 'tan x is sin x / cos x, not its derivative.']
            ], 0),
            Q('What is d/dx (eˣ)?', [
              ['x eˣ⁻¹', 'That misapplies the power rule to an exponential function.'],
              ['eˣ', 'Correct: eˣ is its own derivative.'],
              ['1/x', 'That is the derivative of ln x.'],
              ['ln x', 'That is the integral of 1/x, not the derivative of eˣ.']
            ], 1),
            Q('What is d/dx (ln x) for x > 0?', [
              ['1/x', 'Correct: the derivative of ln x is 1/x.'],
              ['eˣ', 'That is the derivative of eˣ.'],
              ['−1/x²', 'That is the derivative of 1/x.'],
              ['ln x / x', 'That is not a standard derivative here.']
            ], 0),
            Q('What is the product rule for d/dx (u·v)?', [
              ['u′v′', 'Multiplying the derivatives is not the product rule.'],
              ['u′v − uv′', 'The sign is wrong; that resembles part of the quotient rule.'],
              ['u′v + uv′', 'Correct: derivative of first times second, plus first times derivative of second.'],
              ['(u + v)′ / (u + v)', 'That is unrelated to differentiating a product.']
            ], 2)
          ]
        },
        {
          id: 'ma-integration', name: 'Integration', topic: 'Maths Integration', boss: false,
          questions: [
            Q('What is ∫ xⁿ dx for n ≠ −1?', [
              ['n xⁿ⁻¹ + C', 'That is the power rule for differentiation, not integration.'],
              ['xⁿ⁺¹/(n+1) + C', 'Correct: raise the power by 1 and divide by the new power, adding constant C.'],
              ['xⁿ⁺¹ + C', 'You must divide by n + 1 to reverse the power rule.'],
              ['(n+1) xⁿ + C', 'This multiplies instead of dividing.']
            ], 1),
            Q('What is ∫ (1/x) dx?', [
              ['ln|x| + C', 'Correct: d/dx ln|x| = 1/x for x ≠ 0.'],
              ['eˣ + C', 'eˣ differentiates to eˣ, not 1/x.'],
              ['−1/x² + C', 'That is the derivative of 1/x, not its integral.'],
              ['x⁰/0 + C', 'Division by zero is undefined; the power rule excludes n = −1.']
            ], 0),
            Q('What is ∫ eˣ dx?', [
              ['eˣ + C', 'Correct: eˣ is its own antiderivative.'],
              ['x eˣ + C', 'That is the integral of x eˣ, found by parts.'],
              ['eˣ/x + C', 'Its derivative is not eˣ.'],
              ['ln|eˣ| + C', 'That differentiates to 1, not eˣ.']
            ], 0),
            Q('What is the definite integral ∫₀^π sin x dx?', [
              ['0', 'sin x is positive on (0, π), so the signed area cannot be 0.'],
              ['1', 'That is ∫₀^(π/2) sin x dx, only half the interval.'],
              ['2', 'Correct: [−cos x]₀^π = (−cos π) − (−cos 0) = 1 + 1 = 2.'],
              ['π', 'That would be the area of a rectangle of height 1 and width π, not under sin x.']
            ], 2),
            Q('What is ∫₀³ 2x dx?', [
              ['3', 'That is ∫₀³ 1 dx, ignoring the 2x integrand.'],
              ['6', 'That is 2×3 without integrating.'],
              ['9', 'Correct: [x²]₀³ = 9 − 0 = 9 (the integral of 2x is x²).'],
              ['18', 'That doubles the result a second time.']
            ], 2)
          ]
        },
        {
          id: 'ma-probability', name: 'Probability', topic: 'Maths Probability', boss: false,
          questions: [
            Q('For any event E, which range contains P(E)?', [
              ['0 ≤ P(E) ≤ 1', 'Correct: probability is a fraction between impossible (0) and certain (1).'],
              ['1 ≤ P(E) ≤ 100', 'Probabilities are not expressed from 1 to 100 as raw values.'],
              ['−1 ≤ P(E) ≤ 1', 'Probabilities can never be negative.'],
              ['0 < P(E) < 1', 'Excluding 0 and 1 would rule out impossible and certain events.']
            ], 0),
            Q('A fair die is rolled once. What is P(even number)?', [
              ['1/3', 'There are three even outcomes (2, 4, 6) out of 6, not two.'],
              ['1/2', 'Correct: even outcomes are {2, 4, 6}, so 3/6 = 1/2.'],
              ['2/3', 'That would require 4 even outcomes out of 6.'],
              ['1/6', 'That is the probability of one specific face.']
            ], 1),
            Q('If A and B are independent events, what is P(A ∩ B)?', [
              ['P(A) + P(B)', 'Addition is for mutually exclusive unions, not independent intersections.'],
              ['P(A) × P(B)', 'Correct: independence means P(A ∩ B) = P(A)P(B).'],
              ['P(A) − P(B)', 'Subtraction is used for complements, not intersections.'],
              ['P(A) / P(B)', 'Conditional probability divides, but independence gives a product.']
            ], 1),
            Q('What is P(not E) in terms of P(E)?', [
              ['1 − P(E)', 'Correct: an event and its complement partition the sample space, so their probabilities sum to 1.'],
              ['P(E) − 1', 'This is negative for any valid probability.'],
              ['1 / P(E)', 'Reciprocal is unrelated to complements.'],
              ['P(E)²', 'That applies to intersections of independent identical events.']
            ], 0),
            Q('One card is drawn from a standard 52-card deck. What is P(Ace)?', [
              ['1/52', 'That is the probability of one specific card, such as Ace of Spades.'],
              ['1/26', 'That is the probability of a red Ace only.'],
              ['1/13', 'Correct: there are 4 Aces in 52 cards, so 4/52 = 1/13.'],
              ['1/4', 'That is the probability of drawing a suit, not a rank.']
            ], 2)
          ]
        },
        {
          id: 'ma-vectors', name: 'Vectors', topic: 'Maths Vectors', boss: false,
          questions: [
            Q('What is the dot product a · b?', [
              ['|a||b| sin θ', 'That is the magnitude of the cross product.'],
              ['|a||b| cos θ', 'Correct: the dot product equals the product of magnitudes times cosine of the angle between them.'],
              ['|a| + |b|', 'Dot product is not the sum of magnitudes.'],
              ['|a||b| tan θ', 'tan θ does not appear in the dot product formula.']
            ], 1),
            Q('What is true about the direction of the cross product a × b?', [
              ['Parallel to a', 'The cross product is perpendicular to both a and b.'],
              ['Perpendicular to both a and b', 'Correct: a × b is orthogonal to the plane containing a and b (right-hand rule).'],
              ['Always along the x-axis', 'Direction depends on a and b, following the right-hand rule.'],
              ['Opposite to a + b', 'a + b lies in the plane of a and b, while a × b is normal to it.']
            ], 1),
            Q('What is the dot product of two non-zero perpendicular vectors?', [
              ['1', 'Perpendicular vectors do not have dot product 1.'],
              ['−1', '−1 corresponds to opposite unit vectors (angle π), not perpendicular ones.'],
              ['0', 'Correct: cos 90° = 0, so a · b = |a||b| cos 90° = 0.'],
              ['|a||b|', 'That is for parallel vectors (θ = 0°).']
            ], 2),
            Q('What is the magnitude of the vector (3, 4)?', [
              ['5', 'Correct: sqrt(3² + 4²) = sqrt(25) = 5 (a 3-4-5 triangle).'],
              ['7', 'That is 3 + 4, not the Euclidean magnitude.'],
              ['12', 'That is 3 × 4.'],
              ['25', 'That is the squared magnitude, before taking the square root.']
            ], 0),
            Q('How do you obtain the unit vector in the direction of a non-zero vector v?', [
              ['v × v', 'v × v is always the zero vector.'],
              ['v / |v|', 'Correct: dividing by its magnitude scales v to length 1 while keeping direction.'],
              ['|v| · v', 'This scales v up by its magnitude, not down to 1.'],
              ['v + |v|', 'Adding a scalar to a vector is not defined in this way.']
            ], 1)
          ]
        },
        {
          id: 'ma-boss', name: 'Maths Boss', topic: 'Maths Boss', boss: true,
          questions: [
            Q('What is the determinant of [[1, 2], [3, 4]]?', [
              ['-2', 'Correct: (1)(4) − (2)(3) = 4 − 6 = −2.'],
              ['2', 'That reverses the subtraction.'],
              ['10', 'That is the sum of all four entries.'],
              ['-10', 'That is the negative of the sum, not the determinant.']
            ], 0),
            Q('What is d/dx (cos x)?', [
              ['sin x', 'That is missing the minus sign.'],
              ['−sin x', 'Correct: the derivative of cos x is −sin x.'],
              ['cos x', 'cos x is its own second derivative\'s negative, not its own derivative.'],
              ['−cos x', 'That is the derivative of −cos x, i.e. sin x, with a sign error.']
            ], 1),
            Q('What is ∫₀² 3x² dx?', [
              ['6', 'That is 3 × 2, ignoring the integration.'],
              ['8', 'Correct: ∫3x² dx = x³, so [x³]₀² = 8 − 0 = 8.'],
              ['12', 'That multiplies by 3 a second time.'],
              ['24', 'That evaluates 3x³ at 2 instead of x³.']
            ], 1),
            Q('If A is 2 × 3 and B is 3 × 4, what is the order of AB?', [
              ['2 × 4', 'Correct: inner dimensions 3 match, outer dimensions give 2 × 4.'],
              ['2 × 3', 'That is A\'s order.'],
              ['3 × 3', 'The product takes rows of A and columns of B.'],
              ['Undefined', 'AB is defined because columns of A = rows of B = 3.']
            ], 0),
            Q('Two fair coins are tossed. What is P(at least one head)?', [
              ['1/4', 'That is P(two heads), not at least one head.'],
              ['1/2', 'That is P(exactly one head).'],
              ['3/4', 'Correct: outcomes are HH, HT, TH, TT; three of the four have at least one head.'],
              ['1', 'TT has no head, so the event is not certain.']
            ], 2),
            Q('What is the magnitude of the vector (1, 2, 2)?', [
              ['3', 'Correct: sqrt(1² + 2² + 2²) = sqrt(9) = 3.'],
              ['5', 'That is 1 + 2 + 2 without squaring.'],
              ['9', 'That is the squared magnitude.'],
              ['sqrt(5)', 'That omits the third component 2² = 4.']
            ], 0),
            Q('What is d/dx (x ln x) for x > 0?', [
              ['1/x', 'That differentiates ln x but ignores the product with x.'],
              ['ln x + 1', 'Correct: by the product rule, (1)(ln x) + x(1/x) = ln x + 1.'],
              ['ln x', 'That forgets the x · (1/x) = 1 term.'],
              ['1 + 1/x', 'That is the derivative of x + ln x.']
            ], 1),
            Q('What is the trace (sum of main diagonal) of [[1, 2], [3, 4]]?', [
              ['5', 'Correct: 1 + 4 = 5.'],
              ['6', 'That is 2 + 4 or 1 + 2 + 3, not the main diagonal (1 and 4).'],
              ['10', 'That is the sum of all entries.'],
              ['-2', 'That is the determinant.']
            ], 0),
            Q('What is the cross product a × a for any vector a?', [
              ['a', 'The cross product of a vector with itself is not the vector itself.'],
              ['The zero vector', 'Correct: the angle between a and a is 0°, so |a|² sin 0° = 0.'],
              ['|a|²', 'That is a · a (the dot product), not the cross product.'],
              ['Undefined', 'Cross product of identical vectors is defined and equals zero.']
            ], 1),
            Q('What is ∫₀¹ eˣ dx?', [
              ['e', 'That is the antiderivative evaluated only at the upper limit, ignoring 1 at the lower limit.'],
              ['e − 1', 'Correct: [eˣ]₀¹ = e¹ − e⁰ = e − 1.'],
              ['1', 'That would be the result for ∫₀¹ 1 dx.'],
              ['e + 1', 'That adds instead of subtracting the lower-limit value.']
            ], 1)
          ]
        }
      ]
    }
  ];

  /* Step-by-step doubt library — one entry for every quest topic. */
  var DOUBTS = [
    {
      id: 'py-variables', title: 'Python Variables and Types', world: 'python', levelId: 'py-variables',
      keywords: ['variable', 'assign', 'assignment', 'type', 'int', 'float', 'str', 'identifier', 'input', 'python'],
      steps: [
        'Write the variable name, a single equals sign (=), then the value: marks = 92.',
        'Python infers the type from the value: 92 is int, 92.0 is float, "92" is str.',
        'Names must start with a letter or underscore, may contain letters, digits and underscores, and cannot be reserved keywords like class or if.',
        'Variables are reassigned simply by writing name = new_value; the old value is replaced.'
      ],
      example: 'marks = 92\nname = "Asha"\ncgpa = 8.4\nprint(type(marks), type(cgpa))  # <class \'int\'> <class \'float\'>\nmarks = marks + 1  # 93',
      related: ['py-conditionals', 'py-loops', 'py-functions']
    },
    {
      id: 'py-conditionals', title: 'Python Conditionals (if / elif / else)', world: 'python', levelId: 'py-conditionals',
      keywords: ['if', 'elif', 'else', 'condition', 'indentation', 'and', 'or', 'not', 'truthy', 'falsy', 'python'],
      steps: [
        'Start with if expression: followed by an indented block (usually 4 spaces).',
        'Add zero or more elif expression: branches to test alternatives in order; only the first True branch runs.',
        'Add an optional else: block that runs when no earlier condition was True.',
        'Combine tests with and, or, not. Remember falsy values: False, None, 0, "", [], {}.'
      ],
      example: 'marks = 78\nif marks >= 90:\n    grade = "O"\nelif marks >= 75:\n    grade = "A"\nelse:\n    grade = "B"\nprint(grade)  # A',
      related: ['py-variables', 'py-loops', 'codehelper']
    },
    {
      id: 'py-loops', title: 'Python Loops (for and while)', world: 'python', levelId: 'py-loops',
      keywords: ['loop', 'for', 'while', 'range', 'break', 'continue', 'iteration', 'python'],
      steps: [
        'Use for x in iterable: to go through every item of a list, string, dict or range().',
        'range(stop) gives 0..stop−1; range(start, stop) includes start but excludes stop; range(start, stop, step) adds a step.',
        'Use while condition: when you do not know the number of iterations in advance; make sure something changes so it terminates.',
        'break exits the whole loop; continue skips to the next iteration; for/else runs the else block only if break never happened.'
      ],
      example: 'total = 0\nfor i in range(1, 6):      # 1, 2, 3, 4, 5\n    if i % 2 == 0:\n        continue           # skip evens\n    total += i\nprint(total)               # 9',
      related: ['py-conditionals', 'py-lists-dicts', 'py-boss']
    },
    {
      id: 'py-functions', title: 'Python Functions and Return Values', world: 'python', levelId: 'py-functions',
      keywords: ['function', 'def', 'return', 'parameter', 'argument', 'default', 'none', 'scope', 'python'],
      steps: [
        'Define with def name(params): followed by an indented body.',
        'Values passed in are arguments; names in the definition are parameters. Python matches keyword arguments by name.',
        'return expr ends the function and hands expr back to the caller; without return, the function returns None.',
        'Default parameters (def f(x=5):) are used only when that argument is omitted; avoid mutable defaults like [] because they persist across calls.'
      ],
      example: 'def sgpa(marks, credits):\n    return sum(m * c for m, c in zip(marks, credits)) / sum(credits)\n\nprint(sgpa([9, 8], [4, 3]))  # 8.5714...',
      related: ['py-variables', 'py-lists-dicts', 'py-boss']
    },
    {
      id: 'py-lists-dicts', title: 'Python Lists and Dictionaries', world: 'python', levelId: 'py-lists-dicts',
      keywords: ['list', 'dict', 'dictionary', 'index', 'slice', 'append', 'pop', 'key', 'value', 'get', 'python'],
      steps: [
        'Lists are ordered, mutable sequences with 0-based indexing: marks[0] is the first item.',
        'Slicing seq[start:stop] includes start and excludes stop; negative indices count from the end.',
        'Use append(x) to add at the end, pop(i) to remove by index, and len(seq) to count items.',
        'Dictionaries store key-value pairs: d["key"] reads a value (KeyError if missing), while d.get("key", default) is safer.'
      ],
      example: 'marks = [10, 20, 30]\nmarks.append(40)\nprint(marks[1:3])        # [20, 30]\n\nstudent = {"roll": 42, "name": "Asha"}\nprint(student.get("roll"), student.get("dept", "CSE"))  # 42 CSE',
      related: ['py-functions', 'py-loops', 'py-boss']
    },
    {
      id: 'py-boss', title: 'Python Boss: Putting It Together', world: 'python', levelId: 'py-boss',
      keywords: ['python', 'boss', 'mutable default', 'is', 'identity', 'exponent', 'comprehension', 'sorted', 'unpacking'],
      steps: [
        '** is right-associative: 2 ** 3 ** 2 means 2 ** (3 ** 2) = 512. Use parentheses to force (2 ** 3) ** 2.',
        'Tuple unpacking a, b = b, a swaps in one step because the right side is evaluated before assignment.',
        '== checks value equality; is checks whether two names reference the exact same object (use is None).',
        'Avoid mutable default arguments (lst=[]); create the list inside the function with lst=None then if lst is None: lst = [].',
        'Generator expressions like sum(i for i in range(1, 6) if i % 2 == 1) combine filtering and aggregation concisely.'
      ],
      example: 'def add_item(item, lst=None):\n    if lst is None:\n        lst = []          # fresh list each call\n    lst.append(item)\n    return lst\n\na, b = 5, 10\na, b = b, a               # a = 10, b = 5',
      related: ['py-functions', 'py-lists-dicts', 'py-loops']
    },
    {
      id: 'dsa-arrays', title: 'DSA: Arrays and Indexing', world: 'dsa', levelId: 'dsa-arrays',
      keywords: ['array', 'index', 'contiguous', 'shift', 'complexity', 'linear search', '2d'],
      steps: [
        'An array stores elements contiguously, so the address of index i is base + i × element_size: O(1) random access.',
        'Inserting or deleting at the front forces shifting the remaining elements: O(n). Appending at the end is O(1) if capacity allows.',
        'A 2D array a[r][c] with 0-based indexing is the (r+1)-th row and (c+1)-th column.',
        'Searching an unsorted array requires checking elements one by one: O(n) worst case.'
      ],
      example: 'arr = [4, 2, 7, 1]\n# arr[0] = 4, arr[2] = 7\n# Insert 9 at index 0 -> [9, 4, 2, 7, 1]\n# Shift all 4 existing elements right: O(n) work',
      related: ['dsa-searching', 'dsa-sorting', 'ma-matrices']
    },
    {
      id: 'dsa-stacks', title: 'DSA: Stacks (LIFO)', world: 'dsa', levelId: 'dsa-stacks',
      keywords: ['stack', 'lifo', 'push', 'pop', 'top', 'underflow', 'overflow', 'parentheses', 'recursion'],
      steps: [
        'A stack allows push (insert) and pop (remove) only at the top: Last In, First Out.',
        'With a fixed capacity, pushing when full is overflow; popping when empty is underflow.',
        'Track push and pop order explicitly: pushing 1, 2, 3 makes 3 the top, so the first pop returns 3.',
        'Use stacks for balanced brackets, expression evaluation, undo history, and function call (recursion) management.'
      ],
      example: 'Push: 1 -> 2 -> 3        (top = 3)\nPop()  -> 3\nPop()  -> 2\n\n# Balanced brackets: "([)]"\n# ( push, [ push, ) expects top ( but sees [ -> unbalanced',
      related: ['dsa-queues', 'dsa-boss', 'dsa-arrays']
    },
    {
      id: 'dsa-queues', title: 'DSA: Queues (FIFO)', world: 'dsa', levelId: 'dsa-queues',
      keywords: ['queue', 'fifo', 'enqueue', 'dequeue', 'front', 'rear', 'circular', 'bfs'],
      steps: [
        'A queue inserts at the rear (enqueue) and removes at the front (dequeue): First In, First Out.',
        'Simulating operations in order tells you the front: enqueue A, B, C then dequeue removes A, leaving B at the front.',
        'A naive array queue wastes freed front slots; a circular queue wraps indices with modulo to reuse that space.',
        'Breadth-First Search uses a queue to explore vertices in increasing distance from the start.'
      ],
      example: 'Enqueue 10 -> [10]      front = 10, rear = 10\nEnqueue 20 -> [10, 20]\nDequeue() -> 10         queue = [20]\nEnqueue 30 -> [20, 30]  front = 20, rear = 30',
      related: ['dsa-stacks', 'dsa-boss', 'dsa-searching']
    },
    {
      id: 'dsa-searching', title: 'DSA: Linear and Binary Search', world: 'dsa', levelId: 'dsa-searching',
      keywords: ['search', 'binary search', 'linear search', 'sorted', 'mid', 'log', 'comparison'],
      steps: [
        'Linear scan checks each element in order: O(n) worst case, works on unsorted data.',
        'Binary search requires sorted data: compare the target with the middle element, then keep only the relevant half.',
        'Compute mid carefully as low + floor((high − low) / 2) to avoid overflow in fixed-width integer languages.',
        'Each step halves the search space, so worst-case comparisons are about log2(n).'
      ],
      example: 'Target 9 in [1, 3, 5, 7, 9, 11, 13]\n1) low=0 high=6 -> mid=3, value 7  (9 > 7 -> go right)\n2) low=4 high=6 -> mid=5, value 11 (9 < 11 -> go left)\n3) low=4 high=4 -> mid=4, value 9  (found in 3 comparisons)',
      related: ['dsa-arrays', 'dsa-sorting', 'dsa-boss']
    },
    {
      id: 'dsa-sorting', title: 'DSA: Sorting Algorithms', world: 'dsa', levelId: 'dsa-sorting',
      keywords: ['sort', 'bubble', 'merge', 'quick', 'insertion', 'stable', 'in-place', 'complexity'],
      steps: [
        'Bubble and insertion sort are O(n²) worst case; insertion sort is O(n) when the input is already sorted.',
        'Merge sort always splits and merges: O(n log n) time, O(n) extra space, and stable.',
        'Quick sort partitions in place: O(n log n) average, O(n²) worst case with poor pivots (e.g. last-element pivot on sorted input).',
        'A stable sort preserves the relative order of records with equal keys.'
      ],
      example: 'Bubble sort pass on [4, 2, 7, 1]:\n  compare 4,2 -> swap: [2, 4, 7, 1]\n  compare 4,7 -> keep:  [2, 4, 7, 1]\n  compare 7,1 -> swap:  [2, 4, 1, 7]  (largest 7 now at end)',
      related: ['dsa-searching', 'dsa-arrays', 'dsa-boss']
    },
    {
      id: 'dsa-boss', title: 'DSA Boss: Data Structure Choices', world: 'dsa', levelId: 'dsa-boss',
      keywords: ['boss', 'deque', 'postfix', 'hash', 'space', 'stable', 'circular', 'dsa'],
      steps: [
        'Postfix evaluation needs a stack: push numbers, and on an operator pop the top two operands and push the result.',
        'A deque supports insertion/removal at both ends; a circular queue reuses array slots with O(1) enqueue when not full.',
        'Merge sort is stable and uses O(n) auxiliary space; quick sort is in-place with O(n log n) average and O(log n) average recursion stack.',
        'A hash table gives O(1) average lookup with a good hash function, but O(n) worst case under heavy collisions.'
      ],
      example: 'Postfix "3 4 + 2 *":\n  push 3, push 4\n  "+" -> pop 4 and 3, push 7\n  push 2\n  "*" -> pop 2 and 7, push 14  => 14',
      related: ['dsa-stacks', 'dsa-queues', 'dsa-sorting']
    },
    {
      id: 'ma-matrices', title: 'Maths: Matrices', world: 'maths', levelId: 'ma-matrices',
      keywords: ['matrix', 'matrices', 'determinant', 'identity', 'transpose', 'order', 'trace', 'product'],
      steps: [
        'Check compatibility before multiplying: A (m × n) times B (n × p) is defined only when A\'s columns equal B\'s rows, giving order m × p.',
        'Multiply entry (i, j) of AB by taking the dot product of row i of A with column j of B.',
        'Matrix multiplication is generally not commutative: AB need not equal BA.',
        'For 2×2 [[a, b], [c, d]], determinant = ad − bc; transpose swaps rows and columns; identity I satisfies AI = IA = A.'
      ],
      example: 'A = [[2, 3], [4, 5]]\ndet(A) = 2×5 − 3×4 = −2\nAᵀ = [[2, 4], [3, 5]]   (2×3 becomes 3×2)\ntrace(A) = 2 + 5 = 7',
      related: ['ma-vectors', 'ma-boss', 'dsa-arrays']
    },
    {
      id: 'ma-differentiation', title: 'Maths: Differentiation Rules', world: 'maths', levelId: 'ma-differentiation',
      keywords: ['derivative', 'differentiation', 'power rule', 'product rule', 'sin', 'cos', 'exp', 'ln'],
      steps: [
        'Power rule: d/dx (xⁿ) = n xⁿ⁻¹ for any real n.',
        'Standard derivatives: d/dx (sin x) = cos x, d/dx (cos x) = −sin x, d/dx (eˣ) = eˣ, d/dx (ln x) = 1/x (x > 0).',
        'Product rule: d/dx (u·v) = u′v + uv′. Quotient rule: (u′v − uv′)/v².',
        'Chain rule: d/dx f(g(x)) = f′(g(x)) · g′(x) for composite functions.'
      ],
      example: 'd/dx (x·ln x) = (1)(ln x) + x(1/x) = ln x + 1\nd/dx (sin(3x)) = cos(3x) × 3 = 3 cos(3x)',
      related: ['ma-integration', 'ma-boss', 'ma-matrices']
    },
    {
      id: 'ma-integration', title: 'Maths: Integration Basics', world: 'maths', levelId: 'ma-integration',
      keywords: ['integral', 'integration', 'antiderivative', 'definite', 'indefinite', 'area', 'constant'],
      steps: [
        'Reverse the power rule: ∫ xⁿ dx = xⁿ⁺¹/(n+1) + C for n ≠ −1 (add the constant C for indefinite integrals).',
        'Special cases: ∫ (1/x) dx = ln|x| + C and ∫ eˣ dx = eˣ + C.',
        'For definite integrals, find an antiderivative F, then compute F(upper) − F(lower).',
        'Check by differentiating your answer: you should recover the original integrand.'
      ],
      example: '∫₀² 3x² dx = [x³]₀² = 8 − 0 = 8\n∫₀^π sin x dx = [−cos x]₀^π = 1 − (−1) = 2',
      related: ['ma-differentiation', 'ma-boss', 'ma-probability']
    },
    {
      id: 'ma-probability', title: 'Maths: Probability', world: 'maths', levelId: 'ma-probability',
      keywords: ['probability', 'event', 'independent', 'complement', 'die', 'dice', 'cards', 'coin'],
      steps: [
        'For a finite sample space with equally likely outcomes, P(E) = (favourable outcomes) / (total outcomes).',
        'Probabilities always satisfy 0 ≤ P(E) ≤ 1, and P(not E) = 1 − P(E).',
        'For mutually exclusive events, P(A or B) = P(A) + P(B); in general subtract P(A and B) to avoid double counting.',
        'If A and B are independent, P(A and B) = P(A) × P(B).'
      ],
      example: 'Fair die: P(even) = |{2, 4, 6}| / 6 = 3/6 = 1/2\nTwo fair coins: P(at least one head) = 3/4 (HH, HT, TH)',
      related: ['ma-vectors', 'ma-boss', 'ma-integration']
    },
    {
      id: 'ma-vectors', title: 'Maths: Vectors', world: 'maths', levelId: 'ma-vectors',
      keywords: ['vector', 'dot product', 'cross product', 'magnitude', 'unit vector', 'perpendicular', 'scalar'],
      steps: [
        'Magnitude of v = (v₁, v₂, ..., vₙ) is |v| = sqrt(v₁² + v₂² + ... + vₙ²).',
        'Dot product a · b = |a||b| cos θ = Σ aᵢbᵢ; it is a scalar and equals 0 for perpendicular non-zero vectors.',
        'Cross product a × b is a vector perpendicular to both a and b with magnitude |a||b| sin θ (defined in 3D).',
        'A unit vector in the direction of v is v / |v|; note a × a = 0.'
      ],
      example: 'v = (3, 4): |v| = sqrt(9 + 16) = 5, unit vector = (3/5, 4/5)\n(1, 0) · (0, 1) = 0  -> perpendicular',
      related: ['ma-matrices', 'ma-probability', 'ma-boss']
    },
    {
      id: 'ma-boss', title: 'Maths Boss: Mixed Revision', world: 'maths', levelId: 'ma-boss',
      keywords: ['boss', 'maths', 'matrices', 'calculus', 'probability', 'vectors', 'revision'],
      steps: [
        'Matrices: multiply orders as (m×n)(n×p) = m×p; determinant of 2×2 is ad − bc; trace is the diagonal sum.',
        'Calculus: know d/dx (xⁿ), d/dx (sin x), d/dx (cos x), d/dx (eˣ), d/dx (ln x), product rule, and reverse them for integrals.',
        'Definite integrals: always evaluate F(upper) − F(lower), e.g. ∫₀¹ eˣ dx = e − 1.',
        'Probability and vectors: count outcomes carefully; use a·b = |a||b| cos θ and |a| = sqrt(Σ aᵢ²).'
      ],
      example: 'Quick checks:\n  det([[1,2],[3,4]]) = 4 − 6 = −2\n  ∫₀¹ eˣ dx = e − 1\n  |(1,2,2)| = 3\n  P(at least one head in 2 tosses) = 3/4',
      related: ['ma-matrices', 'ma-differentiation', 'ma-integration']
    },
    {
      id: 'codehelper', title: 'Debugging Basics: Python vs JavaScript', world: 'python', levelId: null,
      keywords: ['debug', 'syntax', 'python', 'javascript', 'error', 'indentation', 'semicolon', 'equals'],
      steps: [
        'Read the first error line and its caret position; most errors are near where the parser first got confused.',
        'In Python, use = for assignment, == for equality, and consistent 4-space indentation after a colon.',
        'In JavaScript, use === for strict equality and let/const instead of var; arrays use .length (a property), strings use .length too.',
        'Compare your code with a five-line minimal example that isolates the failing expression.'
      ],
      example: '# Python\nif marks >= 40:   # colon + indentation required\n    print("Pass")\n\n// JavaScript\nif (marks >= 40) { // parentheses + braces\n  console.log("Pass");\n}',
      related: ['py-conditionals', 'py-loops', 'py-functions']
    }
  ];

  var BADGES = [
    { id: 'first-quest', name: 'First Quest', icon: '🎯', desc: 'Pass your first quest level', check: function (s) { return Object.keys(s.progress).some(function (k) { return s.progress[k].stars > 0; }); } },
    { id: 'loop-master', name: 'Loop Master', icon: '🔁', desc: 'Earn 3 stars in Python Loops', check: function (s) { return s.progress['py-loops'] && s.progress['py-loops'].stars >= 3; } },
    { id: 'bug-slayer', name: 'Bug Slayer', icon: '⚔️', desc: 'Defeat any Boss level', check: function (s) { return Object.keys(s.progress).some(function (k) { return k.indexOf('-boss') !== -1 && s.progress[k].stars > 0; }); } },
    { id: 'perfect-run', name: 'Perfect Run', icon: '💯', desc: 'Score 100% on any level', check: function (s) { return Object.keys(s.progress).some(function (k) { return s.progress[k].bestScore === 100; }); } },
    { id: 'all-rounder', name: 'All-Rounder', icon: '🌈', desc: 'Pass a level in Python, DSA and Maths', check: function (s) { return ['python', 'dsa', 'maths'].every(function (w) { return Object.keys(s.progress).some(function (k) { return s.progress[k].world === w && s.progress[k].stars > 0; }); }); } },
    { id: 'streak-3', name: 'On a Roll', icon: '🔥', desc: 'Reach a 3-day study streak', check: function (s) { return s.streak.count >= 3; } },
    { id: 'focus-4', name: 'Deep Work', icon: '⏱️', desc: 'Finish 4 focus sessions', check: function (s) { return s.focus.sessions >= 4; } },
    { id: 'planner', name: 'Exam Strategist', icon: '🗓️', desc: 'Add a subject to the Exam Planner', check: function (s) { return s.planner.subjects.length > 0; } },
    { id: 'note-taker', name: 'Note Taker', icon: '📝', desc: 'Generate your first study pack', check: function (s) { return s.notes.packsGenerated > 0; } }
  ];

  window.CK_DATA = { worlds: WORLDS, doubts: DOUBTS, badges: BADGES };
})();
