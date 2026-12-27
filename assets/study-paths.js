/* Curated links to existing lessons, practice and simulations. */
window.studyPaths = {
  beginner: {
    title: 'Beginner',
    scope: '4 sessions · about 20–40 minutes each',
    prerequisite: 'Basic familiarity with variables and expressions helps.',
    steps: [
      { title: 'Read C++ syntax and type examples', links: [['Exam explanations', 'exam_answers_all_questions.html'], ['C/C++ practice', 'cpp-questions.html?category=Basics']] },
      { title: 'Explore arrays and memory', links: [['Arrays and lists', 'dsa.html#ch-linear'], ['Memory lab', 'labs.html#memory3d'], ['Memory allocator', 'labs.html#allocator'], ['Array practice', 'cpp-questions.html?category=Arrays']] },
      { title: 'Understand growth rates', links: [['Complexity tutorial', 'dsa.html#ch-complexity'], ['Complexity practice', 'dsa.html?topic=complexity#quizzes']] },
      { title: 'Connect logic to computer systems', links: [['Systems practice', 'computer-systems-structure-quiz.html'], ['Logic gates lab', 'labs.html#gates']] }
    ]
  },
  intermediate: {
    title: 'Intermediate',
    scope: '4 sessions · about 30–60 minutes each',
    prerequisite: 'Comfort with C++ containers, pointers and basic Big-O analysis.',
    steps: [
      { title: 'Compare trees and hash tables', links: [['Hash tables', 'dsa.html#ch-hashing'], ['Trees and heaps', 'dsa.html#ch-trees'], ['Data structures lab', 'labs.html#ds3d']] },
      { title: 'Trace graph algorithms', links: [['Graph tutorial', 'dsa.html#ch-graphs'], ['Graph lab', 'labs.html#graph3d'], ['A* pathfinding', 'labs.html#astar'], ['Graph practice', 'dsa.html?topic=graphs#quizzes']] },
      { title: 'Build dynamic programming states', links: [['DP tutorial', 'dsa.html#ch-dp'], ['DP lab', 'labs.html#dp3d'], ['DP practice', 'dsa.html?topic=dp#quizzes']] },
      { title: 'Examine C++ object lifetime', links: [['Ownership module', 'cpp-questions.html#module-ownership'], ['Const correctness', 'cpp-questions.html#module-const'], ['Templates and deduction', 'cpp-questions.html#module-templates'], ['Standard algorithms', 'cpp-questions.html#module-algorithms'], ['Error handling', 'cpp-questions.html#module-errors'], ['Concurrency', 'cpp-questions.html#module-concurrency'], ['Language versions', 'cpp-questions.html#module-versions'], ['Compiler optimization', 'labs.html#optimizer'], ['Object model lab', 'labs.html#oop3d'], ['Memory lab', 'labs.html#memory3d'], ['C/C++ practice', 'cpp-questions.html?category=Memory%20Management']] }
    ]
  },
  exam: {
    title: 'Exam preparation',
    scope: '4 sessions · about 25–45 minutes each',
    prerequisite: 'Prior exposure to C++ and the computer systems course material.',
    steps: [
      { title: 'Work through the annotated exam', links: [['Exam review', 'exam_answers_all_questions.html'], ['C/C++ practice', 'cpp-questions.html']] },
      { title: 'Review pointers and memory', links: [['Pointer lab', 'labs.html#pointers'], ['Memory lab', 'labs.html#memory3d'], ['C/C++ practice', 'cpp-questions.html?category=Pointers%20%26%20References']] },
      { title: 'Practice computer systems', links: [['Systems quiz', 'computer-systems-structure-quiz.html'], ['Pipeline hazards', 'computer-systems-structure-quiz.html#module-pipeline'], ['Virtual memory', 'computer-systems-structure-quiz.html#module-vm'], ['CPU pipeline lab', 'labs.html#cpu3d']] },
      { title: 'Revisit missed and flagged questions', links: [['Local review queue', 'index.html#study-review'], ['DSA practice', 'dsa.html#quizzes'], ['Guided KMP exercise', 'dsa.html#kmp-practice'], ['SOC investigation', 'soc_analyst_guide.html#soc-investigation']] }
    ]
  }
};
