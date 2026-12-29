/* Curated links to existing lessons, practice and simulations. */
window.studyPaths = {
  beginner: {
    title: 'Beginner',
    scope: '4 gentle sessions · about 20–40 minutes each',
    prerequisite: 'No C++ background required. Start from variables, simple code examples, and visual labs.',
    steps: [
      {
        title: 'Read C++ syntax and type examples',
        summary: 'Learn how C++ code is built, how data types work, and how basic loops and print statements behave.',
        links: [['Exam explanations', 'exam_answers_all_questions.html'], ['C/C++ practice', 'cpp-questions.html?category=Basics']]
      },
      {
        title: 'Explore arrays and memory',
        summary: 'See how values sit side by side in arrays and how the call stack and heap store your variables.',
        links: [['Arrays and lists', 'dsa.html#ch-linear'], ['Memory lab', 'labs.html#memory3d'], ['Memory allocator', 'labs.html#allocator'], ['Array practice', 'cpp-questions.html?category=Arrays']]
      },
      {
        title: 'Understand growth rates',
        summary: 'Compare why some algorithms stay fast on huge lists while others slow down, using visual Big-O curves.',
        links: [['Complexity tutorial', 'dsa.html#ch-complexity'], ['Complexity practice', 'dsa.html?topic=complexity#quizzes']]
      },
      {
        title: 'Connect logic to computer systems',
        summary: 'Bridge C++ code down to binary numbers, logic gates, and how the processor runs instructions.',
        links: [['Systems practice', 'computer-systems-structure-quiz.html'], ['Logic gates lab', 'labs.html#gates']]
      }
    ]
  },
  intermediate: {
    title: 'Intermediate',
    scope: '4 focused sessions · about 30–60 minutes each',
    prerequisite: 'Comfort with C++ containers, pointers, and basic Big-O growth rates.',
    steps: [
      {
        title: 'Compare trees and hash tables',
        summary: 'Understand when to pick fast key-value lookups versus ordered, self-balancing trees and heaps.',
        links: [['Hash tables', 'dsa.html#ch-hashing'], ['Trees and heaps', 'dsa.html#ch-trees'], ['Data structures lab', 'labs.html#ds3d']]
      },
      {
        title: 'Trace graph algorithms',
        summary: 'Walk through shortest-path search, graph traversals, and interactive A* pathfinding step by step.',
        links: [['Graph tutorial', 'dsa.html#ch-graphs'], ['Graph lab', 'labs.html#graph3d'], ['A* pathfinding', 'labs.html#astar'], ['Graph practice', 'dsa.html?topic=graphs#quizzes']]
      },
      {
        title: 'Build dynamic programming states',
        summary: 'Turn slow repeated recursion into fast table-based solutions for classic interview problems.',
        links: [['DP tutorial', 'dsa.html#ch-dp'], ['DP lab', 'labs.html#dp3d'], ['DP practice', 'dsa.html?topic=dp#quizzes']]
      },
      {
        title: 'Examine C++ object lifetime',
        summary: 'Master RAII ownership, const safety, templates, standard algorithms, threads, and modern C++17–23.',
        links: [['Ownership module', 'cpp-questions.html#module-ownership'], ['Const correctness', 'cpp-questions.html#module-const'], ['Templates and deduction', 'cpp-questions.html#module-templates'], ['Standard algorithms', 'cpp-questions.html#module-algorithms'], ['Error handling', 'cpp-questions.html#module-errors'], ['Concurrency', 'cpp-questions.html#module-concurrency'], ['Language versions', 'cpp-questions.html#module-versions'], ['Compiler optimization', 'labs.html#optimizer'], ['Object model lab', 'labs.html#oop3d'], ['Memory lab', 'labs.html#memory3d'], ['C/C++ practice', 'cpp-questions.html?category=Memory%20Management']]
      }
    ]
  },
  exam: {
    title: 'Exam preparation',
    scope: '4 review sessions · about 25–45 minutes each',
    prerequisite: 'Prior exposure to C++ basics and computer systems coursework.',
    steps: [
      {
        title: 'Work through the annotated exam',
        summary: 'Toggle Self-Test Mode on 40 foundational C++ questions to verify syntax, loops, and scope rules.',
        links: [['Exam review', 'exam_answers_all_questions.html'], ['C/C++ practice', 'cpp-questions.html']]
      },
      {
        title: 'Review pointers and memory',
        summary: 'Check common exam traps around array decay, pointer arithmetic, references, and dangling pointers.',
        links: [['Pointer lab', 'labs.html#pointers'], ['Memory lab', 'labs.html#memory3d'], ['C/C++ practice', 'cpp-questions.html?category=Pointers%20%26%20References']]
      },
      {
        title: 'Practice computer systems',
        summary: 'Drill binary math, CPU pipeline stalls, and virtual-memory page translation with live traces.',
        links: [['Systems quiz', 'computer-systems-structure-quiz.html'], ['Pipeline hazards', 'computer-systems-structure-quiz.html#module-pipeline'], ['Virtual memory', 'computer-systems-structure-quiz.html#module-vm'], ['CPU pipeline lab', 'labs.html#cpu3d']]
      },
      {
        title: 'Revisit missed and flagged questions',
        summary: 'Close weak spots using your local review queue plus guided string-matching and SOC investigations.',
        links: [['Local review queue', 'index.html#study-review'], ['DSA practice', 'dsa.html#quizzes'], ['Guided KMP exercise', 'dsa.html#kmp-practice'], ['SOC investigation', 'soc_analyst_guide.html#soc-investigation']]
      }
    ]
  }
};
