export type Level = "foundation" | "intermediate" | "advanced";

export interface Exercise {
  id: string;
  title: string;
  description: string;
  starterCode: string;
  solution: string;
  hint: string;
  expectedOutput?: string;
}

export interface Lesson {
  id: string;
  topicId: string;
  title: string;
  theory: string;
  codeExample: string;
  exercise: Exercise;
}

export interface Topic {
  id: string;
  level: Level;
  order: number;
  title: string;
  description: string;
  icon: string;
  lessons: Lesson[];
}

export interface Quiz {
  id: string;
  topicId: string;
  title: string;
  questions: QuizQuestion[];
}

export interface QuizQuestion {
  id: string;
  type: "multiple_choice" | "code_output";
  question: string;
  code?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface OCRExamQuestion {
  id: string;
  topicId: string;
  difficulty: "easy" | "medium" | "hard";
  type: "short_answer" | "code_trace" | "code_write" | "multiple_choice";
  question: string;
  code?: string;
  context?: string;
  expectedAnswer?: string;
  options?: string[];
  correctIndex?: number;
  markScheme: string;
  marks: number;
  examBoard: "OCR";
  year?: number;
}

export interface OCRExamPaper {
  id: string;
  title: string;
  difficulty: "easy" | "medium" | "hard";
  totalMarks: number;
  questions: OCRExamQuestion[];
  estimatedTime: number;
}

export const CURRICULUM: Topic[] = [
  // ─── FOUNDATION ──────────────────────────────────────────────────────────
  {
    id: "topic-1",
    level: "foundation",
    order: 1,
    title: "Introduction to Programming",
    description: "Discover what programming is and write your very first Python program.",
    icon: "🐍",
    lessons: [
      {
        id: "lesson-1-1",
        topicId: "topic-1",
        title: "What is Programming?",
        theory: `## What is Programming?

A **program** is a set of instructions that tells a computer what to do. Think of it like a recipe — you follow the steps in order and get a result.

**Python** is one of the most popular programming languages in the world. It is used in:
- Websites and apps
- Artificial Intelligence
- Data Science
- Games

Python is perfect for beginners because it reads almost like plain English.

### Your First Program

The most famous first program is printing "Hello, World!" to the screen. In Python, this is just one line:

\`\`\`python
print("Hello, World!")
\`\`\`

The \`print()\` function displays text on the screen. The text must be inside **quotation marks**.`,
        codeExample: `# This is my first Python program
print("Hello, World!")
print("I am learning Python!")
print("Python is awesome!")`,
        exercise: {
          id: "ex-1-1",
          title: "Say Hello",
          description: "Write a program that prints your name and your favourite subject on two separate lines.",
          starterCode: `# Write your program below
# Line 1: print your name
# Line 2: print your favourite subject
`,
          solution: `print("My name is Alex")
print("My favourite subject is Computer Science")`,
          hint: "Use print() twice — once for each line. Put your text inside speech marks.",
          expectedOutput: "Your name\nYour favourite subject",
        },
      },
    ],
  },
  {
    id: "topic-2",
    level: "foundation",
    order: 2,
    title: "Variables and Data Types",
    description: "Learn how to store information in variables and understand different types of data.",
    icon: "📦",
    lessons: [
      {
        id: "lesson-2-1",
        topicId: "topic-2",
        title: "Variables and Data Types",
        theory: `## Variables and Data Types

A **variable** is like a labelled box that stores a value. You give it a name and assign a value using \`=\`.

### The Four Main Data Types

| Type | Description | Example |
|------|-------------|---------|
| \`int\` | Whole numbers | \`age = 15\` |
| \`float\` | Decimal numbers | \`height = 1.75\` |
| \`str\` | Text (string) | \`name = "Alice"\` |
| \`bool\` | True or False | \`is_student = True\` |

### Naming Variables

- Use lowercase letters and underscores: \`my_name\`, \`student_age\`
- No spaces allowed
- Cannot start with a number

### Checking the Type

Use \`type()\` to find out what type a variable is:

\`\`\`python
age = 15
print(type(age))  # <class 'int'>
\`\`\``,
        codeExample: `# Variables and Data Types
name = "Alice"
age = 15
height = 1.65
is_student = True

print("Name:", name)
print("Age:", age)
print("Height:", height)
print("Is a student:", is_student)
print("Type of age:", type(age))`,
        exercise: {
          id: "ex-2-1",
          title: "Student Profile",
          description: "Create variables to store your name (string), age (integer), and favourite number (float). Then print them all out in a sentence.",
          starterCode: `# Create your variables here
name = 
age = 
favourite_number = 

# Print them out
print("My name is", name)
print("I am", age, "years old")
print("My favourite number is", favourite_number)`,
          solution: `name = "Alex"
age = 14
favourite_number = 3.14

print("My name is", name)
print("I am", age, "years old")
print("My favourite number is", favourite_number)`,
          hint: "Strings need speech marks. Integers are whole numbers. Floats have a decimal point.",
        },
      },
    ],
  },
  {
    id: "topic-3",
    level: "foundation",
    order: 3,
    title: "Input and Output",
    description: "Make your programs interactive by asking users for information.",
    icon: "💬",
    lessons: [
      {
        id: "lesson-3-1",
        topicId: "topic-3",
        title: "Getting Input from Users",
        theory: `## Input and Output

So far our programs only show information. Now we will make them **interactive** — they can ask the user for input!

### The \`input()\` Function

\`\`\`python
name = input("What is your name? ")
print("Hello,", name)
\`\`\`

The text inside \`input()\` is the **prompt** — it tells the user what to type.

### Important: input() always returns a String

If you need a number, you must **convert** it:

\`\`\`python
age = int(input("How old are you? "))
print("Next year you will be", age + 1)
\`\`\`

### String Formatting with f-strings

F-strings make it easy to include variables in text:

\`\`\`python
name = "Alice"
age = 15
print(f"My name is {name} and I am {age} years old.")
\`\`\``,
        codeExample: `# Interactive greeting program
name = input("Enter your name: ")
age = int(input("Enter your age: "))

print(f"Hello, {name}!")
print(f"You are {age} years old.")
print(f"Next year you will be {age + 1}.")`,
        exercise: {
          id: "ex-3-1",
          title: "Age Calculator",
          description: "Write a program that asks the user for their name and birth year, then calculates and prints how old they are (use 2025 as the current year).",
          starterCode: `# Ask for name and birth year
name = input("What is your name? ")
birth_year = int(input("What year were you born? "))

# Calculate age
age = 

# Print the result
print(f"Hello {name}, you are {age} years old!")`,
          solution: `name = input("What is your name? ")
birth_year = int(input("What year were you born? "))

age = 2025 - birth_year

print(f"Hello {name}, you are {age} years old!")`,
          hint: "Subtract the birth year from 2025 to get the age. Remember to convert input to int!",
        },
      },
    ],
  },
  {
    id: "topic-4",
    level: "foundation",
    order: 4,
    title: "Selection (If Statements)",
    description: "Teach your programs to make decisions using if, elif, and else.",
    icon: "🔀",
    lessons: [
      {
        id: "lesson-4-1",
        topicId: "topic-4",
        title: "Making Decisions with If Statements",
        theory: `## Selection — If Statements

**Selection** allows a program to make decisions. This is a key GCSE concept.

### Basic If Statement

\`\`\`python
age = 18
if age >= 18:
    print("You are an adult")
\`\`\`

Note the **colon** \`:\` after the condition and the **indentation** (4 spaces) for the code inside.

### If / Else

\`\`\`python
age = 15
if age >= 18:
    print("You are an adult")
else:
    print("You are a minor")
\`\`\`

### If / Elif / Else

\`\`\`python
score = 75
if score >= 90:
    print("Grade A")
elif score >= 70:
    print("Grade B")
elif score >= 50:
    print("Grade C")
else:
    print("Below pass mark")
\`\`\`

### Comparison Operators

| Operator | Meaning |
|----------|---------|
| \`==\` | Equal to |
| \`!=\` | Not equal to |
| \`>\` | Greater than |
| \`<\` | Less than |
| \`>=\` | Greater than or equal to |
| \`<=\` | Less than or equal to |`,
        codeExample: `# Grade calculator
score = int(input("Enter your score (0-100): "))

if score >= 90:
    grade = "A*"
elif score >= 80:
    grade = "A"
elif score >= 70:
    grade = "B"
elif score >= 60:
    grade = "C"
elif score >= 50:
    grade = "D"
else:
    grade = "U"

print(f"Your grade is: {grade}")`,
        exercise: {
          id: "ex-4-1",
          title: "Positive or Negative?",
          description: "Write a program that asks the user to enter a number and tells them whether it is positive, negative, or zero.",
          starterCode: `number = int(input("Enter a number: "))

# Write your if/elif/else here
`,
          solution: `number = int(input("Enter a number: "))

if number > 0:
    print("The number is positive")
elif number < 0:
    print("The number is negative")
else:
    print("The number is zero")`,
          hint: "You need three conditions: greater than 0, less than 0, and equal to 0.",
        },
      },
    ],
  },
  {
    id: "topic-5",
    level: "foundation",
    order: 5,
    title: "Iteration (Loops)",
    description: "Repeat actions efficiently using for loops and while loops.",
    icon: "🔄",
    lessons: [
      {
        id: "lesson-5-1",
        topicId: "topic-5",
        title: "For Loops and While Loops",
        theory: `## Iteration — Loops

**Iteration** means repeating a block of code. This is another key GCSE concept.

### For Loop

Use a \`for\` loop when you know how many times to repeat:

\`\`\`python
for i in range(5):
    print(i)
# Prints: 0, 1, 2, 3, 4
\`\`\`

\`range(1, 11)\` gives numbers from 1 to 10:
\`\`\`python
for i in range(1, 11):
    print(i)
\`\`\`

### While Loop

Use a \`while\` loop when you repeat until a condition becomes False:

\`\`\`python
count = 1
while count <= 5:
    print(count)
    count += 1
\`\`\`

### Looping Through a String

\`\`\`python
word = "Python"
for letter in word:
    print(letter)
\`\`\`

### Break and Continue

- \`break\` — exits the loop immediately
- \`continue\` — skips to the next iteration`,
        codeExample: `# Times table generator
number = int(input("Which times table? "))

print(f"\\n--- {number} times table ---")
for i in range(1, 13):
    result = number * i
    print(f"{number} x {i} = {result}")`,
        exercise: {
          id: "ex-5-1",
          title: "Count to Ten",
          description: "Write a program that prints the numbers 1 to 10, each on a new line. Then add a second loop that counts down from 10 to 1.",
          starterCode: `# Count up from 1 to 10
print("Counting up:")
for i in range(1, 11):
    print(i)

# Count down from 10 to 1
print("\\nCounting down:")
# Write your loop here
`,
          solution: `print("Counting up:")
for i in range(1, 11):
    print(i)

print("\\nCounting down:")
for i in range(10, 0, -1):
    print(i)`,
          hint: "For counting down, use range(10, 0, -1) — start at 10, stop before 0, step by -1.",
        },
      },
    ],
  },

  // ─── INTERMEDIATE ─────────────────────────────────────────────────────────
  {
    id: "topic-6",
    level: "intermediate",
    order: 6,
    title: "Lists",
    description: "Store and manage collections of data using Python lists.",
    icon: "📋",
    lessons: [
      {
        id: "lesson-6-1",
        topicId: "topic-6",
        title: "Working with Lists",
        theory: `## Lists

A **list** stores multiple values in a single variable. Lists are ordered and can be changed.

\`\`\`python
scores = [85, 92, 78, 95, 88]
names = ["Alice", "Bob", "Charlie"]
\`\`\`

### Accessing Items (Indexing)

Lists start at index **0**:
\`\`\`python
print(scores[0])   # 85 (first item)
print(scores[-1])  # 88 (last item)
\`\`\`

### Common List Methods

| Method | Description |
|--------|-------------|
| \`append(x)\` | Add item to end |
| \`remove(x)\` | Remove first occurrence |
| \`len(list)\` | Number of items |
| \`sort()\` | Sort the list |
| \`sum(list)\` | Sum of all numbers |

### Looping Through a List

\`\`\`python
for score in scores:
    print(score)
\`\`\``,
        codeExample: `# Student scores manager
scores = [85, 92, 78, 95, 88, 76, 91]

print("All scores:", scores)
print("Highest score:", max(scores))
print("Lowest score:", min(scores))
print("Average score:", sum(scores) / len(scores))
print("Number of students:", len(scores))

# Find scores above 90
print("\\nScores above 90:")
for score in scores:
    if score > 90:
        print(score)`,
        exercise: {
          id: "ex-6-1",
          title: "Test Score Tracker",
          description: "Create a list of 5 test scores. Calculate and print the highest, lowest, and average score. Also print how many scores are above 80.",
          starterCode: `# Create a list of 5 test scores
scores = [72, 88, 95, 61, 84]

# Print highest score
print("Highest:", )

# Print lowest score
print("Lowest:", )

# Print average (sum divided by count)
average = 
print("Average:", average)

# Count scores above 80
count = 0
for score in scores:
    # Add your condition here
    pass

print("Scores above 80:", count)`,
          solution: `scores = [72, 88, 95, 61, 84]

print("Highest:", max(scores))
print("Lowest:", min(scores))

average = sum(scores) / len(scores)
print("Average:", average)

count = 0
for score in scores:
    if score > 80:
        count += 1

print("Scores above 80:", count)`,
          hint: "Use max(), min(), sum(), and len() for the calculations. Use a for loop with an if statement to count.",
        },
      },
    ],
  },
  {
    id: "topic-7",
    level: "intermediate",
    order: 7,
    title: "Functions",
    description: "Write reusable blocks of code using functions to make programs cleaner.",
    icon: "⚙️",
    lessons: [
      {
        id: "lesson-7-1",
        topicId: "topic-7",
        title: "Defining and Using Functions",
        theory: `## Functions

A **function** is a named block of code that performs a specific task. Functions help you avoid repeating code.

### Defining a Function

\`\`\`python
def greet():
    print("Welcome, student!")
\`\`\`

### Calling a Function

\`\`\`python
greet()  # Calls the function
\`\`\`

### Functions with Parameters

\`\`\`python
def greet(name):
    print(f"Welcome, {name}!")

greet("Alice")
greet("Bob")
\`\`\`

### Functions that Return Values

\`\`\`python
def square(number):
    return number * number

result = square(5)
print(result)  # 25
\`\`\`

### Why Use Functions?

- **Reusability** — write once, use many times
- **Readability** — code is easier to understand
- **Debugging** — easier to find and fix errors`,
        codeExample: `# Function examples
def calculate_area(length, width):
    area = length * width
    return area

def is_pass(score):
    if score >= 50:
        return True
    else:
        return False

# Using the functions
room_area = calculate_area(5, 3)
print(f"Room area: {room_area} m²")

test_score = 72
if is_pass(test_score):
    print(f"{test_score} — Pass!")
else:
    print(f"{test_score} — Fail")`,
        exercise: {
          id: "ex-7-1",
          title: "Square Calculator",
          description: "Write a function called `square` that takes a number as a parameter and returns its square (number × number). Test it with the numbers 3, 7, and 12.",
          starterCode: `# Define your function here
def square(number):
    # Return the square of number
    

# Test your function
print(square(3))   # Should print 9
print(square(7))   # Should print 49
print(square(12))  # Should print 144`,
          solution: `def square(number):
    return number * number

print(square(3))
print(square(7))
print(square(12))`,
          hint: "Use the return keyword to send back the result. Multiply number by itself: number * number",
        },
      },
    ],
  },
  {
    id: "topic-8",
    level: "intermediate",
    order: 8,
    title: "String Handling",
    description: "Manipulate and process text data using Python's powerful string methods.",
    icon: "🔤",
    lessons: [
      {
        id: "lesson-8-1",
        topicId: "topic-8",
        title: "String Methods and Manipulation",
        theory: `## String Handling

Strings are sequences of characters. Python has many built-in methods to work with them.

### Common String Methods

| Method | Description | Example |
|--------|-------------|---------|
| \`.upper()\` | All uppercase | \`"hello".upper()\` → \`"HELLO"\` |
| \`.lower()\` | All lowercase | \`"HELLO".lower()\` → \`"hello"\` |
| \`.len()\` | Length | \`len("hello")\` → \`5\` |
| \`.replace()\` | Replace text | \`"cat".replace("c","b")\` → \`"bat"\` |
| \`.split()\` | Split into list | \`"a,b,c".split(",")\` → \`["a","b","c"]\` |
| \`.strip()\` | Remove whitespace | \`" hi ".strip()\` → \`"hi"\` |

### String Indexing and Slicing

\`\`\`python
word = "Python"
print(word[0])    # P
print(word[-1])   # n
print(word[0:3])  # Pyt
print(word[::-1]) # nohtyP  (reversed!)
\`\`\`

### Checking String Content

\`\`\`python
text = "Hello World"
print("Hello" in text)       # True
print(text.startswith("He")) # True
print(text.count("l"))       # 3
\`\`\``,
        codeExample: `# String manipulation examples
sentence = "The quick brown fox jumps over the lazy dog"

print("Original:", sentence)
print("Uppercase:", sentence.upper())
print("Word count:", len(sentence.split()))
print("Contains 'fox':", "fox" in sentence)
print("Reversed:", sentence[::-1])

# Count vowels
vowels = 0
for char in sentence.lower():
    if char in "aeiou":
        vowels += 1
print("Number of vowels:", vowels)`,
        exercise: {
          id: "ex-8-1",
          title: "Word Reverser",
          description: "Write a program that asks the user to enter a word, then prints: the word in uppercase, the length of the word, and the word reversed.",
          starterCode: `word = input("Enter a word: ")

# Print the word in uppercase
print("Uppercase:", )

# Print the length
print("Length:", )

# Print the word reversed
print("Reversed:", )`,
          solution: `word = input("Enter a word: ")

print("Uppercase:", word.upper())
print("Length:", len(word))
print("Reversed:", word[::-1])`,
          hint: "Use .upper() for uppercase, len() for length, and [::-1] slicing to reverse.",
        },
      },
    ],
  },
  {
    id: "topic-9",
    level: "intermediate",
    order: 9,
    title: "Algorithms and Logic",
    description: "Solve real-world problems by designing and implementing algorithms.",
    icon: "🧠",
    lessons: [
      {
        id: "lesson-9-1",
        topicId: "topic-9",
        title: "Designing Algorithms",
        theory: `## Algorithms and Logic

An **algorithm** is a step-by-step set of instructions to solve a problem. Good algorithms are:
- **Clear** — each step is unambiguous
- **Efficient** — they solve the problem quickly
- **Correct** — they produce the right answer

### Finding the Largest Number

\`\`\`python
numbers = [34, 12, 78, 45, 23]
largest = numbers[0]

for num in numbers:
    if num > largest:
        largest = num

print("Largest:", largest)
\`\`\`

### Linear Search

Search through a list one item at a time:

\`\`\`python
def linear_search(items, target):
    for i in range(len(items)):
        if items[i] == target:
            return i  # Found at index i
    return -1  # Not found

result = linear_search([10, 25, 7, 42], 25)
print(result)  # 1
\`\`\`

### Bubble Sort (Basic)

\`\`\`python
numbers = [64, 34, 25, 12, 22]
n = len(numbers)
for i in range(n):
    for j in range(0, n-i-1):
        if numbers[j] > numbers[j+1]:
            numbers[j], numbers[j+1] = numbers[j+1], numbers[j]
print(numbers)
\`\`\``,
        codeExample: `# Calculate class average
def calculate_average(scores):
    if len(scores) == 0:
        return 0
    total = sum(scores)
    return total / len(scores)

def find_highest(scores):
    return max(scores)

def count_passes(scores, pass_mark=50):
    passes = 0
    for score in scores:
        if score >= pass_mark:
            passes += 1
    return passes

class_scores = [72, 88, 45, 95, 61, 84, 53, 77, 92, 68]

print(f"Class average: {calculate_average(class_scores):.1f}")
print(f"Highest score: {find_highest(class_scores)}")
print(f"Students who passed: {count_passes(class_scores)}")`,
        exercise: {
          id: "ex-9-1",
          title: "Find the Largest",
          description: "Write a function called `find_largest` that takes a list of numbers and returns the largest number WITHOUT using the built-in max() function. Test it with [3, 17, 8, 42, 5, 29].",
          starterCode: `def find_largest(numbers):
    # Start by assuming the first number is largest
    largest = numbers[0]
    
    # Loop through the rest of the list
    for num in numbers:
        # Check if this number is bigger than largest
        
    
    return largest

# Test your function
test_list = [3, 17, 8, 42, 5, 29]
print("Largest number:", find_largest(test_list))  # Should print 42`,
          solution: `def find_largest(numbers):
    largest = numbers[0]
    
    for num in numbers:
        if num > largest:
            largest = num
    
    return largest

test_list = [3, 17, 8, 42, 5, 29]
print("Largest number:", find_largest(test_list))`,
          hint: "Keep track of the largest number seen so far. If you find a bigger one, update your largest variable.",
        },
      },
    ],
  },
  {
    id: "topic-10",
    level: "intermediate",
    order: 10,
    title: "Debugging Programs",
    description: "Learn to identify and fix common programming errors like a real developer.",
    icon: "🐛",
    lessons: [
      {
        id: "lesson-10-1",
        topicId: "topic-10",
        title: "Finding and Fixing Bugs",
        theory: `## Debugging Programs

**Debugging** is the process of finding and fixing errors (bugs) in your code. All programmers debug!

### Types of Errors

| Error Type | Description | Example |
|-----------|-------------|---------|
| **Syntax Error** | Code breaks Python's grammar rules | Missing colon, wrong indentation |
| **Runtime Error** | Code crashes while running | Dividing by zero |
| **Logic Error** | Code runs but gives wrong answer | Using + instead of * |

### Common Syntax Errors

\`\`\`python
# ❌ Missing colon
for i in range(5)
    print(i)

# ✅ Fixed
for i in range(5):
    print(i)
\`\`\`

\`\`\`python
# ❌ Wrong indentation
def greet():
print("Hello")  # Should be indented!

# ✅ Fixed
def greet():
    print("Hello")
\`\`\`

### Debugging Tips

1. Read the error message carefully — it tells you the line number
2. Check for missing colons after \`if\`, \`for\`, \`while\`, \`def\`
3. Check indentation is consistent (4 spaces)
4. Print variables to check their values
5. Test small pieces of code at a time`,
        codeExample: `# Debugging example - spot the errors!
# This code has 3 bugs. Can you find them?

# Bug 1: Missing colon
for i in range(5):
    print(i)

# Bug 2: Wrong variable name
name = "Alice"
print("Hello,", name)  # Was: print("Hello,", Name)

# Bug 3: Logic error - should multiply not add
def area(length, width):
    return length * width  # Was: return length + width

print(area(4, 5))  # Should print 20`,
        exercise: {
          id: "ex-10-1",
          title: "Fix the Broken Code",
          description: "The code below has several bugs. Find and fix all of them so the program correctly prints the numbers 1 to 5 and their squares.",
          starterCode: `# This code has bugs - fix them all!
for i in range(1, 6)
    square = i * i
    print(f"{i} squared = {square}
`,
          solution: `for i in range(1, 6):
    square = i * i
    print(f"{i} squared = {square}")`,
          hint: "Look for: a missing colon after range(1, 6), and a missing closing speech mark in the f-string.",
        },
      },
    ],
  },

  // ─── ADVANCED ─────────────────────────────────────────────────────────────
  {
    id: "topic-11",
    level: "advanced",
    order: 11,
    title: "File Handling",
    description: "Read from and write to files to make your programs store data permanently.",
    icon: "📁",
    lessons: [
      {
        id: "lesson-11-1",
        topicId: "topic-11",
        title: "Reading and Writing Files",
        theory: `## File Handling

File handling allows programs to **save data permanently** and **read it back** later.

### Opening a File

\`\`\`python
file = open("data.txt", "r")  # Open for reading
content = file.read()
file.close()
\`\`\`

### File Modes

| Mode | Description |
|------|-------------|
| \`"r"\` | Read (file must exist) |
| \`"w"\` | Write (creates or overwrites) |
| \`"a"\` | Append (adds to end) |

### Using \`with\` (Best Practice)

The \`with\` statement automatically closes the file:

\`\`\`python
with open("scores.txt", "w") as file:
    file.write("Alice: 95\\n")
    file.write("Bob: 87\\n")

with open("scores.txt", "r") as file:
    for line in file:
        print(line.strip())
\`\`\`

### Reading Lines into a List

\`\`\`python
with open("names.txt", "r") as file:
    names = file.readlines()
    
for name in names:
    print(name.strip())
\`\`\`

> **Note:** In this browser environment, file operations are simulated. In real Python, files are saved to your computer's storage.`,
        codeExample: `# Simulated file handling (browser environment)
import io

# Simulate writing to a file
file_content = ""
file_content += "Alice: 95\\n"
file_content += "Bob: 87\\n"
file_content += "Charlie: 72\\n"

print("File contents:")
print(file_content)

# Simulate reading and processing
lines = file_content.strip().split("\\n")
for line in lines:
    name, score = line.split(": ")
    score = int(score)
    if score >= 90:
        print(f"{name} achieved an A grade!")`,
        exercise: {
          id: "ex-11-1",
          title: "Score Logger",
          description: "Simulate a file-based score logger. Create a string variable to act as your 'file'. Add 4 student names and scores to it, then read it back and print only the students who scored above 80.",
          starterCode: `# Simulate a file as a string
file_content = ""

# Add 4 students (format: "Name: Score\\n")
file_content += "Emma: 92\\n"
# Add 3 more students here...

print("All students:")
print(file_content)

# Process the data
print("Students scoring above 80:")
lines = file_content.strip().split("\\n")
for line in lines:
    name, score_str = line.split(": ")
    score = int(score_str)
    # Print only if score > 80
`,
          solution: `file_content = ""
file_content += "Emma: 92\\n"
file_content += "James: 75\\n"
file_content += "Sophie: 88\\n"
file_content += "Liam: 63\\n"

print("All students:")
print(file_content)

print("Students scoring above 80:")
lines = file_content.strip().split("\\n")
for line in lines:
    name, score_str = line.split(": ")
    score = int(score_str)
    if score > 80:
        print(f"{name}: {score}")`,
          hint: "Split each line by ': ' to get name and score. Convert score to int before comparing.",
        },
      },
    ],
  },
  {
    id: "topic-12",
    level: "advanced",
    order: 12,
    title: "Dictionaries",
    description: "Use key-value pairs to organise and retrieve data efficiently.",
    icon: "🗂️",
    lessons: [
      {
        id: "lesson-12-1",
        topicId: "topic-12",
        title: "Python Dictionaries",
        theory: `## Dictionaries

A **dictionary** stores data as **key-value pairs**. Unlike lists (which use index numbers), dictionaries use meaningful keys.

\`\`\`python
student = {
    "name": "Alice",
    "age": 15,
    "grade": "Year 10"
}
\`\`\`

### Accessing Values

\`\`\`python
print(student["name"])   # Alice
print(student.get("age"))  # 15 (safer method)
\`\`\`

### Adding and Updating

\`\`\`python
student["score"] = 92      # Add new key
student["age"] = 16        # Update existing key
\`\`\`

### Looping Through a Dictionary

\`\`\`python
for key, value in student.items():
    print(f"{key}: {value}")
\`\`\`

### Useful Dictionary Methods

| Method | Description |
|--------|-------------|
| \`.keys()\` | All keys |
| \`.values()\` | All values |
| \`.items()\` | All key-value pairs |
| \`.get(key)\` | Get value safely |
| \`key in dict\` | Check if key exists |`,
        codeExample: `# Student database using dictionaries
students = {
    "Alice": {"age": 15, "score": 92, "grade": "A"},
    "Bob": {"age": 14, "score": 78, "grade": "B"},
    "Charlie": {"age": 15, "score": 65, "grade": "C"},
}

# Display all students
for name, info in students.items():
    print(f"{name}: Age {info['age']}, Score {info['score']}, Grade {info['grade']}")

# Find the top student
top_student = max(students, key=lambda s: students[s]["score"])
print(f"\\nTop student: {top_student} with {students[top_student]['score']}")`,
        exercise: {
          id: "ex-12-1",
          title: "Contact Book",
          description: "Create a dictionary called `contacts` with 3 people. Each person should have a 'phone' and 'email' key. Print all contacts neatly, then add a 4th contact and print the total number of contacts.",
          starterCode: `# Create your contacts dictionary
contacts = {
    "Alice": {"phone": "07700 900001", "email": "alice@email.com"},
    # Add Bob and Charlie here
}

# Print all contacts
print("=== Contact Book ===")
for name, details in contacts.items():
    print(f"{name}:")
    print(f"  Phone: {details['phone']}")
    print(f"  Email: {details['email']}")

# Add a 4th contact
contacts["David"] = 

print(f"\\nTotal contacts: {len(contacts)}")`,
          solution: `contacts = {
    "Alice": {"phone": "07700 900001", "email": "alice@email.com"},
    "Bob": {"phone": "07700 900002", "email": "bob@email.com"},
    "Charlie": {"phone": "07700 900003", "email": "charlie@email.com"},
}

print("=== Contact Book ===")
for name, details in contacts.items():
    print(f"{name}:")
    print(f"  Phone: {details['phone']}")
    print(f"  Email: {details['email']}")

contacts["David"] = {"phone": "07700 900004", "email": "david@email.com"}

print(f"\\nTotal contacts: {len(contacts)}")`,
          hint: "Each contact is a dictionary inside the main dictionary. Use the same format as Alice for the others.",
        },
      },
    ],
  },
  {
    id: "topic-13",
    level: "advanced",
    order: 13,
    title: "Error Handling",
    description: "Write robust programs that handle unexpected errors gracefully.",
    icon: "🛡️",
    lessons: [
      {
        id: "lesson-13-1",
        topicId: "topic-13",
        title: "Try, Except, and Error Handling",
        theory: `## Error Handling

**Error handling** makes your programs more robust — they can deal with unexpected situations without crashing.

### Try / Except

\`\`\`python
try:
    x = int(input("Enter a number: "))
    print(10 / x)
except ValueError:
    print("That's not a valid number!")
except ZeroDivisionError:
    print("Cannot divide by zero!")
\`\`\`

### Common Exception Types

| Exception | When it occurs |
|-----------|---------------|
| \`ValueError\` | Wrong type of value |
| \`ZeroDivisionError\` | Division by zero |
| \`IndexError\` | List index out of range |
| \`KeyError\` | Dictionary key not found |
| \`TypeError\` | Wrong data type used |

### Finally Block

Code in \`finally\` always runs, even if there's an error:

\`\`\`python
try:
    file = open("data.txt")
    data = file.read()
except FileNotFoundError:
    print("File not found!")
finally:
    print("Program finished.")
\`\`\`

### Raising Your Own Errors

\`\`\`python
def check_age(age):
    if age < 0:
        raise ValueError("Age cannot be negative!")
    return age
\`\`\``,
        codeExample: `# Robust number input with error handling
def get_valid_number(prompt, min_val=None, max_val=None):
    while True:
        try:
            value = int(input(prompt))
            if min_val is not None and value < min_val:
                print(f"Please enter a number >= {min_val}")
                continue
            if max_val is not None and value > max_val:
                print(f"Please enter a number <= {max_val}")
                continue
            return value
        except ValueError:
            print("Invalid input! Please enter a whole number.")

score = get_valid_number("Enter your score (0-100): ", 0, 100)
print(f"Your score: {score}")`,
        exercise: {
          id: "ex-13-1",
          title: "Safe Division",
          description: "Write a function called `safe_divide` that takes two numbers and divides them. Use try/except to handle: division by zero (print a friendly message) and invalid input. Test it with (10, 2), (5, 0), and (8, 4).",
          starterCode: `def safe_divide(a, b):
    try:
        result = a / b
        return result
    except ZeroDivisionError:
        print("Error: Cannot divide by zero!")
        return None

# Test cases
print(safe_divide(10, 2))   # Should print 5.0
print(safe_divide(5, 0))    # Should print error message
print(safe_divide(8, 4))    # Should print 2.0`,
          solution: `def safe_divide(a, b):
    try:
        result = a / b
        return result
    except ZeroDivisionError:
        print("Error: Cannot divide by zero!")
        return None

print(safe_divide(10, 2))
print(safe_divide(5, 0))
print(safe_divide(8, 4))`,
          hint: "Wrap the division in a try block. Catch ZeroDivisionError and print a helpful message.",
        },
      },
    ],
  },
  {
    id: "topic-14",
    level: "advanced",
    order: 14,
    title: "Object-Oriented Programming",
    description: "Model real-world objects using classes and objects — the foundation of modern software.",
    icon: "🏗️",
    lessons: [
      {
        id: "lesson-14-1",
        topicId: "topic-14",
        title: "Classes and Objects",
        theory: `## Object-Oriented Programming (OOP)

**OOP** is a way of organising code around **objects** — things that have properties (attributes) and behaviours (methods).

### Defining a Class

\`\`\`python
class Student:
    def __init__(self, name, age):
        self.name = name
        self.age = age
    
    def greet(self):
        print(f"Hi, I'm {self.name} and I'm {self.age} years old.")
\`\`\`

- \`__init__\` is the **constructor** — it runs when you create an object
- \`self\` refers to the current object

### Creating Objects

\`\`\`python
student1 = Student("Alice", 15)
student2 = Student("Bob", 14)

student1.greet()  # Hi, I'm Alice and I'm 15 years old.
print(student2.name)  # Bob
\`\`\`

### Key OOP Concepts

| Concept | Description |
|---------|-------------|
| **Class** | Blueprint for creating objects |
| **Object** | An instance of a class |
| **Attribute** | Data stored in an object |
| **Method** | Function that belongs to a class |`,
        codeExample: `# Student class with methods
class Student:
    def __init__(self, name, year_group):
        self.name = name
        self.year_group = year_group
        self.scores = []
    
    def add_score(self, score):
        self.scores.append(score)
    
    def get_average(self):
        if len(self.scores) == 0:
            return 0
        return sum(self.scores) / len(self.scores)
    
    def get_grade(self):
        avg = self.get_average()
        if avg >= 90: return "A*"
        elif avg >= 80: return "A"
        elif avg >= 70: return "B"
        elif avg >= 60: return "C"
        else: return "U"
    
    def report(self):
        print(f"Student: {self.name} (Year {self.year_group})")
        print(f"Average: {self.get_average():.1f} — Grade: {self.get_grade()}")

# Create and use students
alice = Student("Alice", 10)
alice.add_score(88)
alice.add_score(92)
alice.add_score(85)
alice.report()`,
        exercise: {
          id: "ex-14-1",
          title: "Animal Class",
          description: "Create a class called `Animal` with attributes: name, species, and sound. Add a method called `speak()` that prints '{name} says {sound}!'. Create 3 different animals and call speak() on each.",
          starterCode: `class Animal:
    def __init__(self, name, species, sound):
        self.name = name
        self.species = species
        self.sound = sound
    
    def speak(self):
        # Print: "{name} says {sound}!"
        

# Create 3 animals
dog = Animal("Rex", "Dog", "Woof")
cat = Animal("Whiskers", "Cat", "Meow")
# Create a third animal

# Call speak() on each
dog.speak()
cat.speak()
# Call speak on your third animal`,
          solution: `class Animal:
    def __init__(self, name, species, sound):
        self.name = name
        self.species = species
        self.sound = sound
    
    def speak(self):
        print(f"{self.name} says {self.sound}!")

dog = Animal("Rex", "Dog", "Woof")
cat = Animal("Whiskers", "Cat", "Meow")
bird = Animal("Tweety", "Bird", "Tweet")

dog.speak()
cat.speak()
bird.speak()`,
          hint: "Use self.name and self.sound inside the speak() method. Use an f-string to format the output.",
        },
      },
    ],
  },
  {
    id: "topic-15",
    level: "advanced",
    order: 15,
    title: "Mini Projects",
    description: "Apply everything you have learned to build four complete Python programs.",
    icon: "🚀",
    lessons: [
      {
        id: "lesson-15-1",
        topicId: "topic-15",
        title: "Build a Number Guessing Game",
        theory: `## Mini Project: Number Guessing Game

You will now combine everything you have learned to build a complete program!

### Project: Guess the Number

The computer picks a random number between 1 and 100. The player has 7 attempts to guess it. After each guess, the program says "Too high", "Too low", or "Correct!".

### Skills Used

- **Variables** — store the secret number and attempts
- **Loops** — keep asking until correct or out of attempts
- **Selection** — compare guess to secret number
- **Functions** — organise the code
- **Input/Output** — interact with the player

### The \`random\` Module

\`\`\`python
import random
secret = random.randint(1, 100)  # Random number 1-100
\`\`\`

### Planning the Algorithm

1. Generate a random number (1–100)
2. Set attempts to 0, max attempts to 7
3. Loop while attempts < 7:
   - Ask for a guess
   - Increment attempts
   - If correct → congratulate and stop
   - If too high → say "Too high"
   - If too low → say "Too low"
4. If not guessed → reveal the answer`,
        codeExample: `import random

def play_guessing_game():
    secret = random.randint(1, 100)
    max_attempts = 7
    attempts = 0
    
    print("=== Number Guessing Game ===")
    print(f"I'm thinking of a number between 1 and 100.")
    print(f"You have {max_attempts} attempts. Good luck!\\n")
    
    while attempts < max_attempts:
        try:
            guess = int(input(f"Attempt {attempts + 1}/{max_attempts}: "))
        except ValueError:
            print("Please enter a valid number!")
            continue
        
        attempts += 1
        
        if guess == secret:
            print(f"🎉 Correct! You got it in {attempts} attempts!")
            return True
        elif guess < secret:
            print("Too low! Try higher.")
        else:
            print("Too high! Try lower.")
    
    print(f"\\nGame over! The number was {secret}.")
    return False

play_guessing_game()`,
        exercise: {
          id: "ex-15-1",
          title: "Build a Quiz Game",
          description: "Create a simple quiz game with 3 questions. Store questions and answers in a list of dictionaries. Keep track of the score and print the final result at the end.",
          starterCode: `# Quiz Game
questions = [
    {"question": "What is 7 x 8?", "answer": "56"},
    {"question": "What is the capital of France?", "answer": "Paris"},
    {"question": "What does CPU stand for?", "answer": "Central Processing Unit"},
]

score = 0
print("=== Python Quiz ===\\n")

for i, q in enumerate(questions):
    print(f"Question {i+1}: {q['question']}")
    answer = input("Your answer: ")
    
    # Check if answer is correct (case-insensitive)
    if answer.lower() == q['answer'].lower():
        print("✓ Correct!\\n")
        score += 1
    else:
        print(f"✗ Wrong. The answer was: {q['answer']}\\n")

# Print final score
print(f"Quiz complete! You scored {score}/{len(questions)}")
if score == len(questions):
    print("Perfect score! Excellent work!")
elif score >= 2:
    print("Well done!")
else:
    print("Keep practising!")`,
          solution: `questions = [
    {"question": "What is 7 x 8?", "answer": "56"},
    {"question": "What is the capital of France?", "answer": "Paris"},
    {"question": "What does CPU stand for?", "answer": "Central Processing Unit"},
]

score = 0
print("=== Python Quiz ===\\n")

for i, q in enumerate(questions):
    print(f"Question {i+1}: {q['question']}")
    answer = input("Your answer: ")
    
    if answer.lower() == q['answer'].lower():
        print("✓ Correct!\\n")
        score += 1
    else:
        print(f"✗ Wrong. The answer was: {q['answer']}\\n")

print(f"Quiz complete! You scored {score}/{len(questions)}")
if score == len(questions):
    print("Perfect score! Excellent work!")
elif score >= 2:
    print("Well done!")
else:
    print("Keep practising!")`,
          hint: "The starter code is almost complete! Run it and see what happens. Try modifying the questions.",
        },
      },
    ],
  },
];

export const QUIZZES: Quiz[] = [
  {
    id: "quiz-foundation",
    topicId: "foundation",
    title: "Foundation Level Quiz",
    questions: [
      {
        id: "q1",
        type: "multiple_choice",
        question: "Which function is used to display output in Python?",
        options: ["display()", "print()", "output()", "show()"],
        correctIndex: 1,
        explanation: "print() is the built-in Python function for displaying output to the screen.",
      },
      {
        id: "q2",
        type: "code_output",
        question: "What will this code output?",
        code: "x = 5\ny = 3\nprint(x + y)",
        options: ["53", "8", "xy", "Error"],
        correctIndex: 1,
        explanation: "x + y adds the integers 5 and 3, giving 8.",
      },
      {
        id: "q3",
        type: "multiple_choice",
        question: "What data type is the value True in Python?",
        options: ["string", "integer", "boolean", "float"],
        correctIndex: 2,
        explanation: "True and False are boolean values in Python.",
      },
      {
        id: "q4",
        type: "code_output",
        question: "What will this code output?",
        code: 'name = "Alice"\nprint("Hello,", name)',
        options: ["Hello, name", "Hello, Alice", "Hello Alice", "Error"],
        correctIndex: 1,
        explanation: "The print() function with a comma prints each argument separated by a space.",
      },
      {
        id: "q5",
        type: "multiple_choice",
        question: "Which of these is the correct way to get user input in Python?",
        options: ["get()", "input()", "read()", "scan()"],
        correctIndex: 1,
        explanation: "input() is Python's built-in function for reading user input from the keyboard.",
      },
      {
        id: "q6",
        type: "code_output",
        question: "What will this code output?",
        code: "for i in range(3):\n    print(i)",
        options: ["1 2 3", "0 1 2 3", "0 1 2", "1 2"],
        correctIndex: 2,
        explanation: "range(3) generates 0, 1, 2 — it starts at 0 and stops before 3.",
      },
    ],
  },
  {
    id: "quiz-intermediate",
    topicId: "intermediate",
    title: "Intermediate Level Quiz",
    questions: [
      {
        id: "q7",
        type: "code_output",
        question: "What will this code output?",
        code: "numbers = [10, 20, 30]\nprint(numbers[1])",
        options: ["10", "20", "30", "Error"],
        correctIndex: 1,
        explanation: "List indexing starts at 0, so index 1 is the second element: 20.",
      },
      {
        id: "q8",
        type: "multiple_choice",
        question: "What keyword is used to define a function in Python?",
        options: ["function", "define", "def", "func"],
        correctIndex: 2,
        explanation: "def is the keyword used to define a function in Python.",
      },
      {
        id: "q9",
        type: "code_output",
        question: "What will this code output?",
        code: 'word = "Python"\nprint(word[::-1])',
        options: ["Python", "nohtyP", "P", "Error"],
        correctIndex: 1,
        explanation: "[::-1] is a slice that reverses the string.",
      },
      {
        id: "q10",
        type: "multiple_choice",
        question: "Which method adds an item to the end of a list?",
        options: ["add()", "insert()", "append()", "push()"],
        correctIndex: 2,
        explanation: "append() adds an item to the end of a list in Python.",
      },
      {
        id: "q11",
        type: "code_output",
        question: "What will this code output?",
        code: "def double(x):\n    return x * 2\n\nprint(double(7))",
        options: ["7", "14", "72", "Error"],
        correctIndex: 1,
        explanation: "The function multiplies x by 2, so double(7) returns 14.",
      },
      {
        id: "q12",
        type: "multiple_choice",
        question: "What does the len() function return for a list?",
        options: ["The last item", "The sum of items", "The number of items", "The first item"],
        correctIndex: 2,
        explanation: "len() returns the number of items in a list (or characters in a string).",
      },
    ],
  },
  {
    id: "quiz-advanced",
    topicId: "advanced",
    title: "Advanced Level Quiz",
    questions: [
      {
        id: "q13",
        type: "multiple_choice",
        question: "What is the correct syntax to handle an error in Python?",
        options: ["try/catch", "try/except", "error/handle", "check/fix"],
        correctIndex: 1,
        explanation: "Python uses try/except (not try/catch like Java or JavaScript).",
      },
      {
        id: "q14",
        type: "code_output",
        question: "What will this code output?",
        code: 'student = {"name": "Alice", "age": 15}\nprint(student["name"])',
        options: ["Alice", "name", "15", "Error"],
        correctIndex: 0,
        explanation: "student['name'] accesses the value associated with the key 'name', which is 'Alice'.",
      },
      {
        id: "q15",
        type: "multiple_choice",
        question: "In OOP, what is __init__ called?",
        options: ["A destructor", "A constructor", "A method", "An attribute"],
        correctIndex: 1,
        explanation: "__init__ is the constructor method — it runs automatically when a new object is created.",
      },
      {
        id: "q16",
        type: "code_output",
        question: "What will this code output?",
        code: "try:\n    x = 10 / 0\nexcept ZeroDivisionError:\n    print('Cannot divide by zero')",
        options: ["0", "Error", "Cannot divide by zero", "10"],
        correctIndex: 2,
        explanation: "Dividing by zero raises ZeroDivisionError, which is caught by the except block.",
      },
      {
        id: "q17",
        type: "multiple_choice",
        question: "Which file mode opens a file for appending (adding to the end)?",
        options: ['"r"', '"w"', '"a"', '"x"'],
        correctIndex: 2,
        explanation: '"a" mode opens a file for appending — new content is added to the end without deleting existing content.',
      },
      {
        id: "q18",
        type: "code_output",
        question: "What will this code output?",
        code: "class Dog:\n    def __init__(self, name):\n        self.name = name\n    def bark(self):\n        print(self.name + ' says Woof!')\n\nd = Dog('Rex')\nd.bark()",
        options: ["Dog says Woof!", "Rex says Woof!", "name says Woof!", "Error"],
        correctIndex: 1,
        explanation: "self.name is 'Rex' (set in __init__), so the output is 'Rex says Woof!'",
      },
    ],
  },
];

export const BADGES = [
  { id: "first-lesson", title: "First Steps", description: "Complete your first lesson", icon: "🌱", color: "green" },
  { id: "foundation-complete", title: "Foundation Graduate", description: "Complete all Foundation topics", icon: "🎓", color: "blue" },
  { id: "intermediate-complete", title: "Intermediate Coder", description: "Complete all Intermediate topics", icon: "⭐", color: "yellow" },
  { id: "advanced-complete", title: "Advanced Programmer", description: "Complete all Advanced topics", icon: "🏆", color: "purple" },
  { id: "first-quiz", title: "Quiz Taker", description: "Complete your first quiz", icon: "📝", color: "orange" },
  { id: "perfect-quiz", title: "Perfect Score", description: "Score 100% on a quiz", icon: "💯", color: "red" },
  { id: "debugger", title: "Bug Hunter", description: "Complete the Debugging topic", icon: "🐛", color: "brown" },
  { id: "oop-master", title: "OOP Master", description: "Complete the OOP topic", icon: "🏗️", color: "indigo" },
  { id: "five-lessons", title: "Halfway There", description: "Complete 5 lessons", icon: "🔥", color: "orange" },
  { id: "all-complete", title: "Python Champion", description: "Complete all 15 topics", icon: "🐍", color: "gold" },
];

export const OCR_EXAM_QUESTIONS: OCRExamQuestion[] = [
  // Foundation Level Questions
  {
    id: "ocr-q-1",
    topicId: "topic-1",
    difficulty: "easy",
    type: "short_answer",
    question: "What is a program? Give one example of how programs are used in everyday life.",
    markScheme: "A program is a set of instructions that tells a computer what to do. Examples: online banking, social media, GPS navigation, etc. (1 mark for definition, 1 mark for valid example)",
    marks: 2,
    examBoard: "OCR",
  },
  {
    id: "ocr-q-2",
    topicId: "topic-2",
    difficulty: "easy",
    type: "code_trace",
    question: "What is the output of the following code?",
    code: `x = 5\ny = 10\nprint(x + y)\nprint(y - x)`,
    markScheme: "Line 1: 15\nLine 2: 5\n(1 mark each)",
    marks: 2,
    examBoard: "OCR",
  },
  {
    id: "ocr-q-3",
    topicId: "topic-3",
    difficulty: "medium",
    type: "code_write",
    question: "Write a program that asks the user for their age and prints a message saying whether they are a teenager (13-19) or not.",
    markScheme: "Must use input() to get age, convert to int, use if/else to check range, print appropriate message. (1 mark input, 1 mark conversion, 1 mark condition, 1 mark output)",
    marks: 4,
    examBoard: "OCR",
  },
  {
    id: "ocr-q-4",
    topicId: "topic-4",
    difficulty: "medium",
    type: "code_trace",
    question: "Trace the output of this loop:",
    code: `for i in range(1, 4):\n    print(i * 2)`,
    markScheme: "Output:\n2\n4\n6\n(1 mark each line)",
    marks: 3,
    examBoard: "OCR",
  },
  {
    id: "ocr-q-5",
    topicId: "topic-5",
    difficulty: "medium",
    type: "code_write",
    question: "Write a function that takes a list of numbers and returns the sum of all numbers greater than 5.",
    markScheme: "Must define function, iterate through list, check condition, accumulate sum, return result. (1 mark function definition, 1 mark loop, 1 mark condition, 1 mark return)",
    marks: 4,
    examBoard: "OCR",
  },
  {
    id: "ocr-q-6",
    topicId: "topic-6",
    difficulty: "hard",
    type: "code_trace",
    question: "What does this code output?",
    code: `def mystery(n):\n    if n <= 1:\n        return 1\n    else:\n        return n * mystery(n-1)\n\nprint(mystery(5))`,
    markScheme: "This is the factorial function. mystery(5) = 5! = 120. (2 marks for correct answer with explanation)",
    marks: 2,
    examBoard: "OCR",
  },
  {
    id: "ocr-q-7",
    topicId: "topic-7",
    difficulty: "hard",
    type: "code_write",
    question: "Write a program that reads a string and counts how many vowels (a, e, i, o, u) it contains.",
    markScheme: "Must get string input, iterate through characters, check if vowel, count occurrences, display result. (1 mark input, 1 mark iteration, 1 mark condition, 1 mark counting, 1 mark output)",
    marks: 5,
    examBoard: "OCR",
  },
  {
    id: "ocr-q-8",
    topicId: "topic-8",
    difficulty: "medium",
    type: "multiple_choice",
    question: "Which of the following is a valid variable name in Python?",
    options: ["2myvar", "my-var", "my_var", "my var"],
    correctIndex: 2,
    markScheme: "Variable names cannot start with a number, cannot contain hyphens or spaces. Only my_var is valid.",
    marks: 1,
    examBoard: "OCR",
  },
  {
    id: "ocr-q-9",
    topicId: "topic-9",
    difficulty: "hard",
    type: "code_write",
    question: "Write a program that creates a dictionary of student names and their scores, then finds and displays the student with the highest score.",
    markScheme: "Must create dictionary, iterate through it, compare values, track maximum, display result. (1 mark dict creation, 1 mark iteration, 1 mark comparison, 1 mark tracking max, 1 mark output)",
    marks: 5,
    examBoard: "OCR",
  },
  {
    id: "ocr-q-10",
    topicId: "topic-10",
    difficulty: "hard",
    type: "code_trace",
    question: "What is the output of this code?",
    code: `class Animal:\n    def __init__(self, name):\n        self.name = name\n    def speak(self):\n        return self.name + \" makes a sound\"\n\ndog = Animal(\"Dog\")\nprint(dog.speak())`,
    markScheme: "Output: Dog makes a sound\n(2 marks for correct output)",
    marks: 2,
    examBoard: "OCR",
  },
  // Intermediate Level Questions
  {
    id: "ocr-q-11",
    topicId: "topic-6",
    difficulty: "hard",
    type: "code_write",
    question: "Write a recursive function that calculates the nth Fibonacci number.",
    markScheme: "Must define recursive function with base case, recursive case, and correct return. (2 marks base case, 2 marks recursive case, 1 mark return)",
    marks: 5,
    examBoard: "OCR",
  },
  {
    id: "ocr-q-12",
    topicId: "topic-7",
    difficulty: "medium",
    type: "code_trace",
    question: "What does this code output?",
    code: `text = \"PYTHON\"\nfor i in range(len(text)):\n    print(text[i])`,
    markScheme: "Outputs each character on a new line: P Y T H O N (1 mark each)",
    marks: 6,
    examBoard: "OCR",
  },
  {
    id: "ocr-q-13",
    topicId: "topic-8",
    difficulty: "hard",
    type: "code_write",
    question: "Write a program that reads a list of numbers from the user and sorts them in ascending order without using the built-in sort() function.",
    markScheme: "Must implement sorting algorithm (bubble sort, selection sort, etc.), get input, sort, display. (2 marks algorithm, 1 mark input, 1 mark output)",
    marks: 4,
    examBoard: "OCR",
  },
  {
    id: "ocr-q-14",
    topicId: "topic-11",
    difficulty: "medium",
    type: "code_trace",
    question: "What is the output?",
    code: `numbers = [1, 2, 3, 4, 5]\nresult = [x*2 for x in numbers if x > 2]\nprint(result)`,
    markScheme: "Output: [6, 8, 10]\n(2 marks for correct list comprehension result)",
    marks: 2,
    examBoard: "OCR",
  },
  {
    id: "ocr-q-15",
    topicId: "topic-12",
    difficulty: "hard",
    type: "code_write",
    question: "Create a class called 'Rectangle' with methods to calculate area and perimeter.",
    markScheme: "Must define class with __init__, area method, perimeter method. (1 mark class, 1 mark __init__, 1 mark area, 1 mark perimeter)",
    marks: 4,
    examBoard: "OCR",
  },
];

export const OCR_EXAM_PAPERS: OCRExamPaper[] = [
  {
    id: "ocr-paper-1",
    title: "Foundation Level Revision Paper",
    difficulty: "easy",
    totalMarks: 20,
    estimatedTime: 30,
    questions: OCR_EXAM_QUESTIONS.filter(q => q.difficulty === "easy"),
  },
  {
    id: "ocr-paper-2",
    title: "Intermediate Level Revision Paper",
    difficulty: "medium",
    totalMarks: 30,
    estimatedTime: 45,
    questions: OCR_EXAM_QUESTIONS.filter(q => q.difficulty === "medium"),
  },
  {
    id: "ocr-paper-3",
    title: "Advanced Level Revision Paper",
    difficulty: "hard",
    totalMarks: 40,
    estimatedTime: 60,
    questions: OCR_EXAM_QUESTIONS.filter(q => q.difficulty === "hard"),
  },
];

export const LEVEL_INFO = {
  foundation: {
    title: "Foundation Level",
    subtitle: "Beginner — GCSE Introduction",
    description: "Start your Python journey. Learn the core building blocks of programming that every GCSE student needs.",
    color: "emerald",
    topics: CURRICULUM.filter(t => t.level === "foundation"),
    quizId: "quiz-foundation",
  },
  intermediate: {
    title: "Intermediate Level",
    subtitle: "GCSE Core Topics",
    description: "Build on your foundation. Master the key programming concepts assessed in GCSE Computer Science.",
    color: "blue",
    topics: CURRICULUM.filter(t => t.level === "intermediate"),
    quizId: "quiz-intermediate",
  },
  advanced: {
    title: "Advanced Level",
    subtitle: "Cambridge IGCSE & Higher GCSE",
    description: "Challenge yourself with advanced concepts. Prepare for Cambridge IGCSE and higher-tier GCSE questions.",
    color: "purple",
    topics: CURRICULUM.filter(t => t.level === "advanced"),
    quizId: "quiz-advanced",
  },
};
