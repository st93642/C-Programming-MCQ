/* --------------------------------------------------------------------------
   7. C++ OOP: Object Memory Layout, Vtables & Dynamic Dispatch (Lab K)
   -------------------------------------------------------------------------- */
export const OOP_SCENARIOS = {
  vtable: {
    id: 'vtable',
    label: 'Virtual Dispatch (vtable)',
    subtitle: 'Trace how a Base pointer resolves a virtual call at runtime through the object vptr and .rodata vtable.',
    code: [
      'struct Shape { virtual double area() const = 0; };',
      'struct Circle : Shape {',
      '  double r = 5.0;',
      '  double area() const override { return 3.14 * r * r; }',
      '};',
      'Shape* s = new Circle();',
      'double a = s->area(); // vptr -> vtable[0] -> 78.5'
    ],
    lesson: {
      title: 'How C++ Implements Runtime Polymorphism via vptr and vtable',
      summary: 'Any class declaring or inheriting a virtual function receives a hidden pointer (vptr, 8 bytes on x86-64) at offset 0 of every object instance. That vptr points to a static read-only Virtual Method Table (vtable) in .rodata containing function pointers for the object\'s dynamic type.',
      takeaways: [
        'Each polymorphic object stores one hidden vptr (8 bytes), while the vtable itself is shared once per class in .rodata.',
        'Calling s->area() performs two pointer dereferences: load vptr from *s, then jump to vtable[slot_area].',
        'Static (non-virtual) calls resolve directly at compile time with zero indirection and can be freely inlined.'
      ]
    },
    check: {
      prompt: 'When Shape* s points to a heap Circle object and s->area() executes, how does the CPU find Circle::area() at runtime?',
      options: [
        'It scans the C++ source file for the word Circle',
        'It reads the hidden vptr inside the Circle object, looks up the function slot in Circle::vtable, and jumps to Circle::area()',
        'It always calls Shape::area() because the pointer type is Shape*',
        'It allocates a brand new vtable on the stack for every call'
      ],
      correct: 1,
      explanation: 'Dynamic dispatch loads the object\'s vptr at offset 0, indexes Circle::vtable for area(), and invokes Circle::area() even through a Shape* base pointer.'
    },
    steps: [
      {
        line: 6,
        label: 'Allocate Circle on Heap',
        desc: 'new Circle() reserves 16 bytes on the heap: 8 bytes for hidden vptr (initialized to &Circle::vtable) plus 8 bytes for double radius = 5.0.',
        stack: [
          { id: 'ptr_s', title: 'Shape* s', sub: '0x7ff0 -> 0x4020', state: 'active', bytes: 8, segment: 'Stack' }
        ],
        objects: [
          { id: 'c_vptr', title: 'vptr (+0)', sub: '-> Circle::vtable', state: 'vptr', bytes: 8, addr: '0x4020', owner: 'Circle' },
          { id: 'c_rad', title: 'radius (+8)', sub: 'double = 5.0', state: 'derived', bytes: 8, addr: '0x4028', owner: 'Circle' }
        ],
        vtables: [
          { id: 'vt_circle', title: 'Circle::vtable', sub: '[0]: &Circle::area', state: 'vtable', addr: '0x0040a100' },
          { id: 'vt_shape', title: 'Shape::vtable', sub: '[0]: pure virtual', state: 'muted', addr: '0x0040a080' }
        ],
        beams: [
          { from: 'ptr_s', to: 'c_vptr', kind: 'main' },
          { from: 'c_vptr', to: 'vt_circle', kind: 'ok' }
        ],
        hazard: false,
        dispatchTarget: 'Pending call'
      },
      {
        line: 7,
        label: 'Dereference s -> Read vptr',
        desc: 'Evaluating s->area() follows stack pointer s to heap address 0x4020 and reads the hidden vptr stored at byte offset 0.',
        stack: [
          { id: 'ptr_s', title: 'Shape* s', sub: '0x7ff0 -> 0x4020', state: 'active', bytes: 8, segment: 'Stack' }
        ],
        objects: [
          { id: 'c_vptr', title: 'vptr (+0) [READ]', sub: '0x0040a100', state: 'active', bytes: 8, addr: '0x4020', owner: 'Circle' },
          { id: 'c_rad', title: 'radius (+8)', sub: 'double = 5.0', state: 'derived', bytes: 8, addr: '0x4028', owner: 'Circle' }
        ],
        vtables: [
          { id: 'vt_circle', title: 'Circle::vtable', sub: '[0]: &Circle::area', state: 'vtable', addr: '0x0040a100' },
          { id: 'vt_shape', title: 'Shape::vtable', sub: '[0]: pure virtual', state: 'muted', addr: '0x0040a080' }
        ],
        beams: [
          { from: 'ptr_s', to: 'c_vptr', kind: 'ok' },
          { from: 'c_vptr', to: 'vt_circle', kind: 'main' }
        ],
        hazard: false,
        dispatchTarget: 'Loading vptr'
      },
      {
        line: 4,
        label: 'Dispatch Circle::area() -> 78.5',
        desc: 'CPU jumps through Circle::vtable[0] to Circle::area() with this = 0x4020, reads radius = 5.0, and returns 78.5.',
        stack: [
          { id: 'ptr_s', title: 'Shape* s', sub: '0x7ff0 -> 0x4020', state: 'ok', bytes: 8, segment: 'Stack' },
          { id: 'ret_a', title: 'double a = 78.5', sub: '0x7fe8 (Result)', state: 'ok', bytes: 8, segment: 'Stack' }
        ],
        objects: [
          { id: 'c_vptr', title: 'vptr (+0)', sub: '-> Circle::vtable', state: 'vptr', bytes: 8, addr: '0x4020', owner: 'Circle' },
          { id: 'c_rad', title: 'radius (+8) [5.0]', sub: '3.14 * 5 * 5 = 78.5', state: 'ok', bytes: 8, addr: '0x4028', owner: 'Circle' }
        ],
        vtables: [
          { id: 'vt_circle', title: 'Circle::vtable [HIT]', sub: '[0]: &Circle::area', state: 'ok', addr: '0x0040a100' },
          { id: 'vt_shape', title: 'Shape::vtable', sub: '[0]: pure virtual', state: 'muted', addr: '0x0040a080' }
        ],
        beams: [
          { from: 'c_vptr', to: 'vt_circle', kind: 'ok' },
          { from: 'ptr_s', to: 'c_vptr', kind: 'ok' }
        ],
        hazard: false,
        dispatchTarget: 'Circle::area() -> 78.5'
      }
    ]
  },

  slicing: {
    id: 'slicing',
    label: 'Object Slicing (Value vs Ref)',
    subtitle: 'See why copying a Derived object into a Base by value truncates derived fields and resets its vptr.',
    code: [
      'struct Animal { int age = 4; virtual const char* speak() const; };',
      'struct Dog : Animal { const char* breed = "Husky"; const char* speak() const override; };',
      'Dog d;               // Complete Dog object (24 B)',
      'Animal sliced = d;   // SLICED! Only Animal copied; vptr -> Animal',
      'sliced.speak();      // Calls Animal::speak() (derived lost!)',
      'const Animal& ref = d; // SAFE! No copy; ref preserves Dog vptr',
      'ref.speak();         // Calls Dog::speak() polymorphically'
    ],
    lesson: {
      title: 'Object Slicing: Why Polymorphic Parameters Must Use References or Pointers',
      summary: 'When a derived object (Dog) is assigned or passed by value to a base variable (Animal sliced = d), the base copy constructor copies only the Animal subobject and rebinds sliced\'s vptr to Animal::vtable. Every derived member (breed) is silently discarded.',
      takeaways: [
        'Pass polymorphic base types as const Base& or Base* (never by value) to prevent slicing.',
        'Containers of polymorphic objects must store std::unique_ptr<Base>, not std::vector<Base>.',
        'Declaring Base copy constructor protected or deleted (= delete) makes accidental slicing a compile-time error.'
      ]
    },
    check: {
      prompt: 'What happens when you execute Animal a = dog; where Dog inherits from Animal and overrides virtual speak()?',
      options: [
        'a dynamically grows on the stack to store Dog\'s extra fields',
        'Object slicing occurs: only the Animal base part is copied, Dog fields are lost, and a.speak() invokes Animal::speak()',
        'a becomes a reference alias to dog',
        'The program automatically throws std::bad_alloc'
      ],
      correct: 1,
      explanation: 'Value copy into Animal invokes Animal\'s copy constructor, discarding Dog\'s derived members and setting a\'s vptr to Animal::vtable.'
    },
    steps: [
      {
        line: 3,
        label: 'Construct Complete Dog d',
        desc: 'Dog d lives on the stack with 3 fields: vptr (-> Dog::vtable), base Animal::age = 4, and derived Dog::breed = "Husky".',
        stack: [
          { id: 'dog_tag', title: 'Dog d (24 B)', sub: 'Complete Derived', state: 'ok', bytes: 24, segment: 'Stack' }
        ],
        objects: [
          { id: 'd_vptr', title: 'd.vptr (+0)', sub: '-> Dog::vtable', state: 'vptr', bytes: 8, addr: '0x7fa0', owner: 'Dog' },
          { id: 'd_age', title: 'Animal::age (+8)', sub: 'int = 4', state: 'base', bytes: 8, addr: '0x7fa8', owner: 'Animal base' },
          { id: 'd_breed', title: 'Dog::breed (+16)', sub: '"Husky"', state: 'derived', bytes: 8, addr: '0x7fb0', owner: 'Dog derived' }
        ],
        vtables: [
          { id: 'vt_dog', title: 'Dog::vtable', sub: '[0]: &Dog::speak', state: 'ok', addr: '0x0040b200' },
          { id: 'vt_animal', title: 'Animal::vtable', sub: '[0]: &Animal::speak', state: 'vtable', addr: '0x0040b180' }
        ],
        beams: [
          { from: 'd_vptr', to: 'vt_dog', kind: 'ok' }
        ],
        hazard: false,
        dispatchTarget: 'Dog::speak()'
      },
      {
        line: 4,
        label: 'Animal sliced = d (SLICED!)',
        desc: 'OBJECT SLICING! Animal sliced has room for only 16 bytes. Dog::breed is truncated and sliced.vptr is reset to Animal::vtable.',
        stack: [
          { id: 'sliced_tag', title: 'Animal sliced (16 B)', sub: 'vptr RESET to Animal!', state: 'danger', bytes: 16, segment: 'Stack' }
        ],
        objects: [
          { id: 's_vptr', title: 'sliced.vptr (+0)', sub: '-> Animal::vtable', state: 'danger', bytes: 8, addr: '0x7f80', owner: 'Animal' },
          { id: 's_age', title: 'Animal::age (+8)', sub: 'int = 4 (copied)', state: 'base', bytes: 8, addr: '0x7f88', owner: 'Animal' },
          { id: 's_lost', title: 'Dog::breed [LOST!]', sub: 'Truncated by value copy', state: 'danger', bytes: 0, addr: 'DROPPED', owner: 'Sliced off' }
        ],
        vtables: [
          { id: 'vt_dog', title: 'Dog::vtable', sub: 'Unreachable from sliced', state: 'muted', addr: '0x0040b200' },
          { id: 'vt_animal', title: 'Animal::vtable [BOUND]', sub: '[0]: &Animal::speak', state: 'danger', addr: '0x0040b180' }
        ],
        beams: [
          { from: 's_vptr', to: 'vt_animal', kind: 'danger' }
        ],
        hazard: true,
        dispatchTarget: 'Animal::speak() (Sliced!)'
      },
      {
        line: 7,
        label: 'const Animal& ref = d (Polymorphic)',
        desc: 'FIXED: Binding a reference creates an 8-byte alias to d without copying. d\'s Dog::vptr and Dog::breed stay intact -> ref.speak() runs Dog::speak()!',
        stack: [
          { id: 'ref_tag', title: 'const Animal& ref', sub: 'Alias -> 0x7fa0 (Dog d)', state: 'ok', bytes: 8, segment: 'Stack' }
        ],
        objects: [
          { id: 'd_vptr', title: 'd.vptr (+0)', sub: '-> Dog::vtable', state: 'vptr', bytes: 8, addr: '0x7fa0', owner: 'Dog' },
          { id: 'd_age', title: 'Animal::age (+8)', sub: 'int = 4', state: 'base', bytes: 8, addr: '0x7fa8', owner: 'Animal base' },
          { id: 'd_breed', title: 'Dog::breed (+16)', sub: '"Husky" (Intact!)', state: 'ok', bytes: 8, addr: '0x7fb0', owner: 'Dog derived' }
        ],
        vtables: [
          { id: 'vt_dog', title: 'Dog::vtable [HIT]', sub: '[0]: &Dog::speak', state: 'ok', addr: '0x0040b200' },
          { id: 'vt_animal', title: 'Animal::vtable', sub: '[0]: &Animal::speak', state: 'muted', addr: '0x0040b180' }
        ],
        beams: [
          { from: 'ref_tag', to: 'd_vptr', kind: 'ok' },
          { from: 'd_vptr', to: 'vt_dog', kind: 'ok' }
        ],
        hazard: false,
        dispatchTarget: 'Dog::speak() (Preserved!)'
      }
    ]
  },

  diamond: {
    id: 'diamond',
    label: 'Diamond Inheritance & virtual',
    subtitle: 'Compare duplicate base subobjects in non-virtual multiple inheritance against a single shared virtual base.',
    code: [
      'struct Device { int id = 7; };',
      '// Without virtual: Copier has TWO Device subobjects!',
      'struct Scanner : virtual public Device { int dpi = 600; };',
      'struct Printer : virtual public Device { int ppm = 30; };',
      'struct Copier : Scanner, Printer {};',
      'Copier c;',
      'int x = c.id; // Unambiguous: resolves single shared Device!'
    ],
    lesson: {
      title: 'Resolving the Diamond Problem with Virtual Inheritance',
      summary: 'In standard multiple inheritance, if Scanner and Printer both inherit from Device, Copier embeds two independent Device copies causing compile-time ambiguity on c.id. Marking both bases virtual merges them into one shared Device subobject located via hidden virtual-base offsets.',
      takeaways: [
        'Without virtual inheritance, Copier contains Scanner::Device::id AND Printer::Device::id (ambiguous access).',
        'With virtual public Device, the most-derived class (Copier) constructs the single shared Device subobject once.',
        'Virtual inheritance adds a small indirection cost via vbase offsets inside the vtable/vbptr.'
      ]
    },
    check: {
      prompt: 'In diamond inheritance (Copier inherits from Scanner and Printer, both inheriting from Device), what does virtual public Device guarantee?',
      options: [
        'Copier cannot have any member variables of its own',
        'Copier contains only ONE shared Device base subobject, eliminating ambiguity on c.id',
        'Scanner and Printer are deleted at compile time',
        'Device::id becomes a global variable shared by every Copier instance'
      ],
      correct: 1,
      explanation: 'Virtual inheritance ensures only one shared Device subobject exists per Copier instance, so c.id resolves unambiguously.'
    },
    steps: [
      {
        line: 2,
        label: 'Non-Virtual Diamond (Duplicate Base!)',
        desc: 'AMBIGUOUS LAYOUT: Without virtual, Copier embeds Device #1 inside Scanner and Device #2 inside Printer. Writing c.id fails to compile!',
        stack: [
          { id: 'c_err', title: 'c.id -> ERROR', sub: 'Ambiguous base lookup!', state: 'danger', bytes: 0, segment: 'Compiler' }
        ],
        objects: [
          { id: 'dev1', title: 'Scanner::Device', sub: 'id = 7 (Copy #1)', state: 'danger', bytes: 8, addr: '+0x00', owner: 'Scanner' },
          { id: 'scan', title: 'Scanner::dpi', sub: 'int = 600', state: 'base', bytes: 8, addr: '+0x08', owner: 'Scanner' },
          { id: 'dev2', title: 'Printer::Device', sub: 'id = 7 (Copy #2!)', state: 'danger', bytes: 8, addr: '+0x10', owner: 'Printer' },
          { id: 'prt', title: 'Printer::ppm', sub: 'int = 30', state: 'derived', bytes: 8, addr: '+0x18', owner: 'Printer' }
        ],
        vtables: [
          { id: 'vt_none', title: 'No Virtual Base', sub: '2 separate Device copies', state: 'danger', addr: 'AMBIGUOUS' }
        ],
        beams: [
          { from: 'c_err', to: 'dev1', kind: 'danger' },
          { from: 'c_err', to: 'dev2', kind: 'danger' }
        ],
        hazard: true,
        dispatchTarget: 'Compile Error: ambiguous c.id'
      },
      {
        line: 7,
        label: 'virtual public Device (Single Shared Base)',
        desc: 'CLEAN LAYOUT: Both Scanner and Printer carry vbase pointers redirecting to ONE shared Device { id: 7 } subobject at the end of Copier.',
        stack: [
          { id: 'c_ok', title: 'int x = c.id (7)', sub: 'Single unambiguous base', state: 'ok', bytes: 4, segment: 'Stack' }
        ],
        objects: [
          { id: 'scan_v', title: 'Scanner (vbase + dpi)', sub: 'vbptr -> +0x20 | 600', state: 'base', bytes: 16, addr: '+0x00', owner: 'Scanner' },
          { id: 'prt_v', title: 'Printer (vbase + ppm)', sub: 'vbptr -> +0x20 | 30', state: 'derived', bytes: 16, addr: '+0x10', owner: 'Printer' },
          { id: 'dev_shared', title: 'Shared Device { id: 7 }', sub: 'Single virtual base', state: 'ok', bytes: 8, addr: '+0x20', owner: 'Shared' }
        ],
        vtables: [
          { id: 'vt_vb', title: 'Copier VTT / vbase', sub: 'Scanner +32B, Printer +16B', state: 'vtable', addr: '0x0040c040' }
        ],
        beams: [
          { from: 'scan_v', to: 'dev_shared', kind: 'ok' },
          { from: 'prt_v', to: 'dev_shared', kind: 'ok' },
          { from: 'c_ok', to: 'dev_shared', kind: 'main' }
        ],
        hazard: false,
        dispatchTarget: 'Shared Device::id = 7'
      }
    ]
  },

  vdtor: {
    id: 'vdtor',
    label: 'Virtual Destructor & Leaks',
    subtitle: 'See how deleting a Derived object through a Base* leaks resources unless ~Base() is declared virtual.',
    code: [
      'struct Base { virtual ~Base() = default; };',
      'struct Buffer : Base {',
      '  int* data = new int[256]; // 1024 B heap resource',
      '  ~Buffer() override { delete[] data; }',
      '};',
      'Base* b = new Buffer();',
      'delete b; // Calls ~Buffer() first, then ~Base()!'
    ],
    lesson: {
      title: 'Why Polymorphic Base Classes Require a Virtual Destructor',
      summary: 'Deleting a Derived object through a Base* pointer is Undefined Behavior if ~Base() is non-virtual: the compiler emits a static call to ~Base() only, skipping ~Derived() and leaking every heap buffer, file descriptor, or lock owned by Derived.',
      takeaways: [
        'Rule of thumb: any base class with at least one virtual method should have a public virtual destructor (or protected non-virtual).',
        'With virtual ~Base(), delete b dispatches via vtable to ~Derived() first, then automatically chains to ~Base().',
        'In modern C++, pairing virtual destructors with std::unique_ptr<Base> guarantees exception-safe polymorphic cleanup.'
      ]
    },
    check: {
      prompt: 'What happens if Base does NOT declare ~Base() as virtual and you run delete b; on Base* b = new Buffer();?',
      options: [
        'The compiler automatically runs ~Buffer() anyway',
        'Undefined Behavior: ~Buffer() is skipped and Buffer\'s 1024-byte heap array leaks',
        'b is converted to a std::shared_ptr',
        'Only the stack pointer is freed while Base stays alive forever'
      ],
      correct: 1,
      explanation: 'Without a virtual destructor, delete b performs static dispatch to ~Base(), never invoking ~Buffer() and leaking Buffer::data.'
    },
    steps: [
      {
        line: 6,
        label: 'Base* b = new Buffer()',
        desc: 'Heap Buffer object owns a separate 1024-byte int[256] array at 0x5000. Stack pointer b has static type Base*.',
        stack: [
          { id: 'b_ptr', title: 'Base* b', sub: '0x7ff0 -> 0x4100', state: 'active', bytes: 8, segment: 'Stack' }
        ],
        objects: [
          { id: 'buf_base', title: 'Buffer::Base + vptr', sub: '0x4100', state: 'vptr', bytes: 8, addr: '0x4100', owner: 'Base' },
          { id: 'buf_ptr', title: 'Buffer::data ptr', sub: '-> 0x5000 (1024 B)', state: 'derived', bytes: 8, addr: '0x4108', owner: 'Buffer' },
          { id: 'raw_arr', title: 'Heap int[256]', sub: '1024 B allocated', state: 'active', bytes: 1024, addr: '0x5000', owner: 'Owned by Buffer' }
        ],
        vtables: [
          { id: 'vt_buf', title: 'Buffer::vtable', sub: '[dtor]: &~Buffer()', state: 'vtable', addr: '0x0040d100' }
        ],
        beams: [
          { from: 'b_ptr', to: 'buf_base', kind: 'main' },
          { from: 'buf_ptr', to: 'raw_arr', kind: 'ok' }
        ],
        hazard: false,
        dispatchTarget: '1024 B live heap'
      },
      {
        line: 7,
        label: 'Non-Virtual ~Base() -> LEAK!',
        desc: 'BUG (if ~Base() is NOT virtual): delete b statically calls ~Base() only. ~Buffer() never runs, stranding the 1024 B array as an unreachable leak!',
        stack: [
          { id: 'b_ptr', title: 'Base* b (deleted)', sub: '~Buffer() SKIPPED!', state: 'danger', bytes: 8, segment: 'Stack' }
        ],
        objects: [
          { id: 'raw_arr', title: 'ORPHANED int[256]', sub: '1024 B MEMORY LEAK!', state: 'danger', bytes: 1024, addr: '0x5000', owner: 'Leaked!' }
        ],
        vtables: [
          { id: 'vt_buf', title: 'No Virtual Dtor', sub: 'Static ~Base() called', state: 'danger', addr: 'UB / LEAK' }
        ],
        beams: [],
        hazard: true,
        dispatchTarget: 'LEAK: 1024 B orphaned'
      },
      {
        line: 4,
        label: 'virtual ~Base() -> Clean Free!',
        desc: 'SAFE: With virtual ~Base(), delete b looks up Buffer::vtable[~dtor], runs ~Buffer() (delete[] data), then ~Base(). Zero bytes leaked!',
        stack: [
          { id: 'b_ptr', title: 'Base* b = nullptr', sub: 'All resources freed', state: 'ok', bytes: 8, segment: 'Stack' }
        ],
        objects: [
          { id: 'reclaimed', title: 'Heap Reclaimed', sub: '~Buffer() -> ~Base() -> 0 B', state: 'ok', bytes: 0, addr: '0x4100/0x5000', owner: 'Freed' }
        ],
        vtables: [
          { id: 'vt_buf', title: 'Buffer::vtable [HIT]', sub: 'Dispatched ~Buffer()', state: 'ok', addr: '0x0040d100' }
        ],
        beams: [
          { from: 'b_ptr', to: 'vt_buf', kind: 'ok' }
        ],
        hazard: false,
        dispatchTarget: '~Buffer() -> ~Base() (0 leaks)'
      }
    ]
  }
};

export function summarizeOopStep(scenarioId, stepIndex) {
  const sc = OOP_SCENARIOS[scenarioId] || OOP_SCENARIOS.vtable;
  const idx = Math.max(0, Math.min(stepIndex, sc.steps.length - 1));
  const step = sc.steps[idx];
  const objectBytes = step.objects.reduce((sum, o) => sum + (o.bytes || 0), 0);
  return {
    scenarioId: sc.id,
    stepIndex: idx,
    totalSteps: sc.steps.length,
    objectFields: step.objects.length,
    objectBytes,
    hasHazard: Boolean(step.hazard),
    dispatchTarget: step.dispatchTarget
  };
}
