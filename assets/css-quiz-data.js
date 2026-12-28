    const quizData = [
    {"id":"sys-0001",
        "question": "Which topic covers Boolean gates and the circuits built from them?",
        "options": [
            "Computer Logic and Circuitry",
            "Computer Intercommunication",
            "External Memory Systems",
            "Operating System Design"
        ],
        "correct": 0,
        "category": "Course Intro",
        "type": "single",
        "explanation": "Computer logic and circuitry covers Boolean functions and digital circuits; the other options describe communication, storage or OS topics.",
        "revision": 2
    },
    {"id":"sys-0002",
        "question": "What form of signal does a digital computer directly represent and process?",
        "options": [
            "Only continuous analog signals",
            "Only digital signals",
            "Only optical signals",
            "Only acoustic signals"
        ],
        "correct": 1,
        "category": "Course Intro",
        "type": "single",
        "explanation": "Digital computers operate on discrete representations; analog quantities require conversion for ordinary digital processing.",
        "revision": 2
    },
    {"id":"sys-0003",
        "question": "Before analog information can be processed in a computer, what must happen to it?",
        "options": [
            "It must be amplified without sampling",
            "It must be converted to an encrypted bitstream",
            "It must be digitized into discrete form",
            "It must be converted to decimal form"
        ],
        "correct": 2,
        "category": "Course Intro",
        "type": "single",
        "explanation": "Sampling and quantization convert an analog signal into a discrete representation."
    },
    {"id":"sys-0004",
        "question": "Which name is conventionally associated with the von Neumann stored-program architecture?",
        "options": [
            "Blaise Pascal",
            "George Boole",
            "John von Neumann",
            "Herman Hollerith"
        ],
        "correct": 2,
        "category": "Course Intro",
        "type": "single",
        "explanation": "The stored-program architecture is conventionally associated with John von Neumann; the design history involved multiple contributors.",
        "revision": 2
    },
    {"id":"sys-0005",
        "question": "In the simplified von Neumann model, which three components form the core architecture?",
        "options": [
            "CPU, cache, and compiler",
            "CPU, memory, and a connecting device or data bus",
            "ALU, input device, and output device",
            "Registers, disk, and operating system"
        ],
        "correct": 1,
        "category": "Course Intro",
        "type": "single",
        "explanation": "The simplified architecture consists of a processor, memory and a connecting communication path.",
        "revision": 2
    },
    {"id":"sys-0006",
        "question": "Which architecture uses the same memory for both instructions and data?",
        "options": [
            "Von Neumann architecture",
            "Harvard architecture",
            "RISC architecture",
            "EPIC architecture"
        ],
        "correct": 0,
        "category": "Course Intro",
        "type": "single",
        "explanation": "A von Neumann model shares memory for instructions and data; Harvard separates their stores."
    },
    {"id":"sys-0007",
        "question": "In a positional number system, what determines the value of a digit?",
        "options": [
            "Only the digit symbol",
            "Only the radix",
            "Its absolute value and its position in the number",
            "Only the number of digits in the numeral"
        ],
        "correct": 2,
        "category": "Number Systems",
        "type": "single",
        "explanation": "A digit's contribution is its digit value multiplied by the power of the radix for its position."
    },
    {"id":"sys-0008",
        "question": "What is the radix or base of a positional number system?",
        "options": [
            "The number of digits placed to the left of the point",
            "The count of different digits available in the system",
            "The number of bits in a processor word",
            "The number of arithmetic operations supported"
        ],
        "correct": 1,
        "category": "Number Systems",
        "type": "single",
        "explanation": "The radix is the number of distinct digit symbols used for ordinary positional digits."
    },
    {"id":"sys-0009",
        "question": "What is a bit?",
        "options": [
            "A decimal digit",
            "A binary digit",
            "A hexadecimal nibble",
            "A memory block"
        ],
        "correct": 1,
        "category": "Number Systems",
        "type": "single",
        "explanation": "A bit is a binary digit, either 0 or 1."
    },
    {"id":"sys-0010",
        "question": "How many binary bits correspond to one octal digit?",
        "options": [
            "2",
            "3",
            "4",
            "8"
        ],
        "correct": 1,
        "category": "Number Systems",
        "type": "single",
        "explanation": "One octal digit represents 8 = 2^3 possibilities, so it corresponds to three bits."
    },
    {"id":"sys-0011",
        "question": "How many binary bits correspond to one hexadecimal digit?",
        "options": [
            "2",
            "3",
            "4",
            "16"
        ],
        "correct": 2,
        "category": "Number Systems",
        "type": "single",
        "explanation": "One hexadecimal digit represents 16 = 2^4 possibilities."
    },
    {"id":"sys-0012",
        "question": "Which limitation applies to traditional Roman numeral notation?",
        "options": [
            "It lacks positional place values",
            "It lacks a symbol for zero and convenient fractions",
            "It uses a distinct symbol for every integer",
            "It has no symbols for positive integers"
        ],
        "correct": 1,
        "category": "Number Systems",
        "type": "single",
        "explanation": "Traditional Roman numerals have no standard zero digit or general positional fraction notation.",
        "revision": 2
    },
    {"id":"sys-0013",
        "question": "Boolean variables in the course logic notes can take values only from which set?",
        "options": [
            "{-1, 0, 1}",
            "{0, 1}",
            "{A, B}",
            "{true, false, maybe}"
        ],
        "correct": 1,
        "category": "Boolean Logic",
        "type": "single",
        "explanation": "A Boolean variable has the two values 0 and 1."
    },
    {"id":"sys-0014",
        "question": "How many rows does a truth table for n Boolean variables have?",
        "options": [
            "n",
            "n^2",
            "2n",
            "2^n"
        ],
        "correct": 3,
        "category": "Boolean Logic",
        "type": "single",
        "explanation": "Each of n independent Boolean inputs has two values, giving 2^n combinations."
    },
    {"id":"sys-0015",
        "question": "What is the output of the NOT function when its input is 0?",
        "options": [
            "0",
            "1",
            "Undefined",
            "Depends on the gate"
        ],
        "correct": 1,
        "category": "Boolean Logic",
        "type": "single",
        "explanation": "NOT inverts 0 to 1."
    },
    {"id":"sys-0016",
        "question": "When does the AND function produce 1?",
        "options": [
            "When at least one input is 1",
            "When both inputs are 0",
            "Only when both inputs are 1",
            "Whenever the inputs are different"
        ],
        "correct": 2,
        "category": "Boolean Logic",
        "type": "single",
        "explanation": "Two-input AND is 1 only when both inputs are 1."
    },
    {"id":"sys-0017",
        "question": "When does XOR produce 1?",
        "options": [
            "Only when both inputs are 1",
            "When the inputs are different",
            "Only when both inputs are 0",
            "Always"
        ],
        "correct": 1,
        "category": "Boolean Logic",
        "type": "single",
        "explanation": "Two-input XOR is 1 when the inputs differ."
    },
    {"id":"sys-0018",
        "question": "Which set is a common functionally complete Boolean basis?",
        "options": [
            "NOT, AND, OR",
            "XOR, NAND, NOR",
            "ADD, SUB, MUL",
            "SHIFT, ROTATE, MASK"
        ],
        "correct": 0,
        "category": "Boolean Logic",
        "type": "single",
        "explanation": "NOT, AND and OR form a common functionally complete Boolean basis.",
        "revision": 2
    },
    {"id":"sys-0019",
        "question": "What does the program counter store?",
        "options": [
            "The current ALU result",
            "The address of the next instruction",
            "The top of stack address",
            "The number of executed instructions"
        ],
        "correct": 1,
        "category": "Functional Organization",
        "type": "single",
        "explanation": "The program counter conventionally identifies the next instruction to fetch."
    },
    {"id":"sys-0020",
        "question": "What is the main role of the instruction register?",
        "options": [
            "To hold the current instruction during execution",
            "To hold the next instruction address",
            "To hold the address of the top stack item",
            "To hold the result flags"
        ],
        "correct": 0,
        "category": "Functional Organization",
        "type": "single",
        "explanation": "The instruction register holds the instruction currently being decoded or executed in the simple model."
    },
    {"id":"sys-0021",
        "question": "What does the stack pointer keep?",
        "options": [
            "The current opcode",
            "The address of the top of the stack",
            "The address of the first instruction",
            "The number of bytes in memory"
        ],
        "correct": 1,
        "category": "Functional Organization",
        "type": "single",
        "explanation": "The stack pointer tracks the current stack position, with exact convention architecture-dependent."
    },
    {"id":"sys-0022",
        "question": "What information is kept in the flags register?",
        "options": [
            "Attributes describing the result of the last ALU operation",
            "The address of the next instruction",
            "The operands for the next ALU operation",
            "The contents of the instruction register"
        ],
        "correct": 0,
        "category": "Functional Organization",
        "type": "single",
        "explanation": "Status flags describe results such as zero, carry, sign or overflow."
    },
    {"id":"sys-0023",
        "question": "What is a microoperation in a synchronous datapath?",
        "options": [
            "A sequence of complete machine instructions",
            "An elementary action executed during one synchronization cycle",
            "A high-level action spanning an entire program",
            "A transfer to a device driver"
        ],
        "correct": 1,
        "category": "Control Unit",
        "type": "single",
        "explanation": "A microoperation is an elementary datapath action, often performed in one control cycle.",
        "revision": 2
    },
    {"id":"sys-0024",
        "question": "What is a sequence of microinstructions called?",
        "options": [
            "Macrocode",
            "Microprogram",
            "Interrupt vector",
            "Opcode table"
        ],
        "correct": 1,
        "category": "Control Unit",
        "type": "single",
        "explanation": "A sequence of microinstructions implementing a machine operation is a microprogram."
    },
    {"id":"sys-0025",
        "question": "What coordinates state changes in a synchronous microprogrammed control unit?",
        "options": ["Clock signal","Output data register contents","Cache line address","Arithmetic result value"],
        "correct": 0,
        "category": "Control Unit",
        "type": "single",
        "explanation": "A clock coordinates state transitions in a synchronous control unit.",
        "revision": 2
    },
    {"id":"sys-0026",
        "question": "The difference between hardwired and microprogrammed control is mainly in the implementation of what?",
        "options": [
            "The organization of the memory hierarchy",
            "The control signal creator",
            "The representation of instruction operands",
            "The width of the data bus"
        ],
        "correct": 1,
        "category": "Control Unit",
        "type": "single",
        "explanation": "Hardwired and microprogrammed control differ in how control signals are generated."
    },
    {"id":"sys-0027",
        "question": "What does random access mean for internal memory?",
        "options": [
            "Only sequential reads are allowed",
            "Access time is independent of prior access sequence",
            "Access time depends on the distance from the previous address",
            "Each location can be read only once"
        ],
        "correct": 1,
        "category": "Internal Memory",
        "type": "single",
        "explanation": "Random access permits access without traversing preceding locations; timing is approximately independent of address order."
    },
    {"id":"sys-0028",
        "question": "Associative access retrieves a word based on what?",
        "options": [
            "Its numerical address only",
            "A portion of its contents rather than its address",
            "The order in which it was written",
            "The current disk track"
        ],
        "correct": 1,
        "category": "Internal Memory",
        "type": "single",
        "explanation": "Associative memory searches by content rather than solely by address."
    },
    {"id":"sys-0029",
        "question": "What is access time for random-access memory?",
        "options": [
            "The time from presenting an address until data are stored or available",
            "The time between successive clock edges",
            "The minimum delay before a second access can begin",
            "The time to transfer an entire memory block"
        ],
        "correct": 0,
        "category": "Internal Memory",
        "type": "single",
        "explanation": "Access time measures the delay from initiating an access until data are available or the write completes."
    },
    {"id":"sys-0030",
        "question": "What is memory cycle time?",
        "options": [
            "The time to decode an address alone",
            "The time to transfer one bit on the bus",
            "Access time plus any additional time before another access can begin",
            "The time from power-on to the first read"
        ],
        "correct": 2,
        "category": "Internal Memory",
        "type": "single",
        "explanation": "Cycle time includes access time and any recovery needed before another access."
    },
    {"id":"sys-0031",
        "question": "What is true of volatile memory?",
        "options": [
            "It retains data without power",
            "It loses information when power is switched off",
            "It loses data only when overwritten",
            "It can be accessed only sequentially"
        ],
        "correct": 1,
        "category": "Internal Memory",
        "type": "single",
        "explanation": "Volatile memory loses stored information when power is removed."
    },
    {"id":"sys-0032",
        "question": "What is the common name for nonerasable semiconductor memory mentioned in the notes?",
        "options": [
            "RAM",
            "Cache",
            "ROM",
            "DMA"
        ],
        "correct": 2,
        "category": "Internal Memory",
        "type": "single",
        "explanation": "ROM is the common category for read-only nonvolatile semiconductor storage."
    },
    {"id":"sys-0033",
        "question": "What are the concentric rings on a magnetic disk called?",
        "options": [
            "Buses",
            "Tracks",
            "Frames",
            "Pipelines"
        ],
        "correct": 1,
        "category": "External Memory",
        "type": "single",
        "explanation": "Concentric recording rings on a disk surface are tracks."
    },
    {"id":"sys-0034",
        "question": "A disk format has 8 sectors per track and 512 user bytes per sector. How many user bytes are on one track?",
        "options": ["512","1024","4096","8192"],
        "correct": 2,
        "category": "External Memory",
        "type": "single",
        "explanation": "Eight sectors of 512 bytes contain 4096 bytes of user data.",
        "revision": 3
    },
    {"id":"sys-0035",
        "question": "What is a main advantage of constant angular velocity disk layout?",
        "options": [
            "Every track has the same number of sectors in all layouts",
            "Blocks can be directly addressed by track and sector",
            "Blocks must be located by a sequential scan",
            "Outer tracks automatically rotate faster"
        ],
        "correct": 1,
        "category": "External Memory",
        "type": "single",
        "explanation": "Track and sector addressing allows direct location of blocks in the simplified layout."
    },
    {"id":"sys-0036",
        "question": "What is the purpose of multiple zone recording in hard disks?",
        "options": [
            "To ensure every track stores the same number of bits",
            "To allow outer zones to store more sectors and increase capacity",
            "To remove the need for heads",
            "To replace tracks with columns"
        ],
        "correct": 1,
        "category": "External Memory",
        "type": "single",
        "explanation": "Zone recording places more sectors on longer outer tracks, increasing capacity."
    },
    {"id":"sys-0037",
        "question": "Which benefit of glass disk substrates is listed in the materials?",
        "options": [
            "They remove the need for a read/write head",
            "They support lower fly heights and reduce defects",
            "They store more bits by changing rotational speed",
            "They require higher fly heights"
        ],
        "correct": 1,
        "category": "External Memory",
        "type": "single",
        "explanation": "Smooth glass substrates can support lower flying heights and reduce defects."
    },
    {"id":"sys-0038",
        "question": "How does the magnetoresistive read head detect recorded data?",
        "options": [
            "By measuring changes in electrical resistance",
            "By measuring the charge stored in each cell",
            "By measuring reflected laser intensity",
            "By detecting the time between index pulses"
        ],
        "correct": 0,
        "category": "External Memory",
        "type": "single",
        "explanation": "A magnetoresistive head senses resistance changes in response to magnetic fields."
    },
    {"id":"sys-0039",
        "question": "Which statement is characteristic of a RISC instruction set?",
        "options": [
            "Instructions generally require many microinstructions",
            "Instructions are simple, often one word, and aimed at fast execution",
            "Most operations use memory-to-memory operands",
            "Instruction length must vary with each opcode"
        ],
        "correct": 1,
        "category": "ISA",
        "type": "single",
        "explanation": "RISC designs emphasize relatively simple instructions; exact encodings and timing vary.",
        "revision": 2
    },
    {"id":"sys-0040",
        "question": "Which statement is characteristic of a CISC instruction set?",
        "options": [
            "Instructions are always fixed at one word",
            "It uses only register-to-register operations",
            "It relies on more complex instructions that may take more than one clock cycle",
            "Its instruction set excludes complex addressing modes"
        ],
        "correct": 2,
        "category": "ISA",
        "type": "single",
        "explanation": "CISC designs may include complex instructions requiring multiple internal operations.",
        "revision": 2
    },
    {"id":"sys-0041",
        "question": "Which four lines are identified in the SPI presentation?",
        "options": [
            "TX, RX, CTS, RTS",
            "MOSI, MISO, SCLK, SS/CS",
            "A0, A1, D0, D1",
            "SDA, SCL, READY, RESET"
        ],
        "correct": 1,
        "category": "I/O Interfaces",
        "type": "single",
        "explanation": "Conventional SPI uses MOSI, MISO, SCLK and chip select."
    },
    {"id":"sys-0042",
        "question": "In conventional SPI, why does the controller initiate a transfer?",
        "options": [
            "Only the master can generate the clock signal",
            "Only the master can receive data",
            "The slave generates the clock before selection",
            "SPI uses an independently timed asynchronous frame"
        ],
        "correct": 0,
        "category": "I/O Interfaces",
        "type": "single",
        "explanation": "The SPI controller normally supplies the clock and selects the peripheral.",
        "revision": 2
    },
    {"id":"sys-0043",
        "question": "Which SPI feature allows simultaneous sending and receiving of data?",
        "options": [
            "A shared data line with direction switching",
            "A mandatory parity bit on every transfer",
            "Separate MISO and MOSI lines allow simultaneous send and receive",
            "A clock line without separate data lines"
        ],
        "correct": 2,
        "category": "I/O Interfaces",
        "type": "single",
        "explanation": "Separate MOSI and MISO lines permit simultaneous bidirectional transfers."
    },
    {"id":"sys-0044",
        "question": "How many bits are in a UART frame with one start bit, eight data bits, no parity and one stop bit?",
        "options": ["3","8","10","12"],
        "correct": 2,
        "category": "I/O Interfaces",
        "type": "single",
        "explanation": "A UART frame with one start bit, eight data bits and one stop bit contains ten bits.",
        "revision": 2
    },
    {"id":"sys-0045",
        "question": "In the AVR UART example, which flag indicates the transmit data register is ready for another byte?",
        "options": [
            "RXEN0",
            "UDRE0",
            "SCLK",
            "MISO"
        ],
        "correct": 1,
        "category": "I/O Interfaces",
        "type": "single",
        "explanation": "UDRE0 indicates the transmit data register can accept another byte on the illustrated AVR UART.",
        "revision": 2
    },
    {"id":"sys-0046",
        "question": "In an AVR example where a program label is word-addressed and LPM needs a byte address, why load 2 * myStr into Z?",
        "options": [
            "Because the string contains two copies",
            "Because program memory is word addressed",
            "Because UART frames use two stop bits",
            "Because the Z pointer holds a byte address in this example"
        ],
        "correct": 1,
        "category": "I/O Interfaces",
        "type": "single",
        "explanation": "For the word-addressed program label in this AVR example, multiplying by two converts to the byte address needed for LPM.",
        "revision": 2
    },
    {"id":"sys-0047",
        "question": "According to the intercommunications presentation, every data transmission includes which three elements?",
        "options": [
            "CPU, cache, and bus",
            "Transmitter, receiver, and transmission medium",
            "Source code, assembler, and linker",
            "Clock, reset, and interrupt"
        ],
        "correct": 1,
        "category": "Intercommunications",
        "type": "single",
        "explanation": "A transmission involves a sender, receiver and medium."
    },
    {"id":"sys-0048",
        "question": "What do protocols describe in data communication?",
        "options": [
            "The physical voltage levels alone",
            "Transmission rules",
            "The encoding of instructions in the CPU",
            "The storage layout of the sender"
        ],
        "correct": 1,
        "category": "Intercommunications",
        "type": "single",
        "explanation": "A protocol specifies rules governing communication."
    },
    {"id":"sys-0049",
        "question": "Which transmission mode is unidirectional, with data flowing in only one direction?",
        "options": [
            "Simplex",
            "Half-duplex",
            "Full-duplex",
            "Synchronous"
        ],
        "correct": 0,
        "category": "Intercommunications",
        "type": "single",
        "explanation": "Simplex communication flows in one direction."
    },
    {"id":"sys-0050",
        "question": "Which transmission mode allows data to flow in both directions, but only one direction at a time?",
        "options": [
            "Simplex",
            "Half-duplex",
            "Full-duplex",
            "Parallel"
        ],
        "correct": 1,
        "category": "Intercommunications",
        "type": "single",
        "explanation": "Half-duplex communication supports both directions at different times."
    },
    {"id":"sys-0051",
        "question": "Which transmission mode allows simultaneous two-way communication?",
        "options": [
            "Simplex",
            "Half-duplex",
            "Full-duplex",
            "Asynchronous"
        ],
        "correct": 2,
        "category": "Intercommunications",
        "type": "single",
        "explanation": "Full-duplex communication supports both directions simultaneously."
    },
    {"id":"sys-0052",
        "question": "What distinguishes synchronous transmission from asynchronous UART framing?",
        "options": ["Each bit has its own start and stop bit","Timing is coordinated by a shared or recovered clock","Each character uses independent start and stop framing","Timing is derived solely from start bits"],
        "correct": 1,
        "category": "Intercommunications",
        "type": "single",
        "explanation": "Synchronous transmission coordinates timing with a shared or recovered clock.",
        "revision": 2
    },
    {"id":"sys-0053",
        "question": "What distinguishes asynchronous UART transmission?",
        "options": ["It requires a continuously shared clock line","Characters use start and stop framing","It uses a common clock without per-character framing","It sends each character on a separate wire"],
        "correct": 1,
        "category": "Intercommunications",
        "type": "single",
        "explanation": "An asynchronous UART character uses start and stop bits to establish framing.",
        "revision": 2
    },
    {"id":"sys-0054",
        "question": "What is an advantage of serial transmission over a comparable parallel link at long distances?",
        "options": [
            "It requires one data wire per bit",
            "It is reliable for long-distance transmission",
            "It transfers all bits of a word in one clock",
            "It eliminates the need for timing recovery"
        ],
        "correct": 1,
        "category": "Intercommunications",
        "type": "single",
        "explanation": "Serial transmission avoids parallel-line skew and can be suitable for long distances.",
        "revision": 2
    },
    {"id":"sys-0055",
        "question": "Ignoring control lines, how many data lines does a straightforward n-bit parallel path use?",
        "options": [
            "1",
            "2",
            "n",
            "n / 2"
        ],
        "correct": 2,
        "category": "Intercommunications",
        "type": "single",
        "explanation": "A straightforward n-bit parallel data path uses n data lines, excluding control lines.",
        "revision": 2
    },
    {"id":"sys-0056",
        "question": "What is line coding?",
        "options": [
            "The process of converting digital data to digital signals",
            "The conversion of analog signals to digital samples",
            "The encoding of a CPU instruction into microinstructions",
            "The conversion of digital signals to analog output"
        ],
        "correct": 0,
        "category": "Intercommunications",
        "type": "single",
        "explanation": "Line coding maps digital data into signals suitable for transmission."
    },
    {"id":"sys-0057",
        "question": "What does bit rate measure?",
        "options": [
            "The number of signal elements sent per second",
            "The number of data elements sent per second",
            "The number of transmission lines",
            "The number of start bits per byte"
        ],
        "correct": 1,
        "category": "Intercommunications",
        "type": "single",
        "explanation": "Bit rate counts transmitted data bits per second.",
        "revision": 2
    },
    {"id":"sys-0058",
        "question": "What does baud rate measure?",
        "options": [
            "The number of data elements sent per second",
            "The number of signal elements sent per second",
            "The number of CPU instructions per second",
            "The number of registers used by the UART"
        ],
        "correct": 1,
        "category": "Intercommunications",
        "type": "single",
        "explanation": "Baud rate counts signal symbols per second.",
        "revision": 2
    },
    {"id":"sys-0059",
        "question": "What is the role of an assembler?",
        "options": [
            "It converts assembly language source into machine-readable object code",
            "It converts machine code back into assembly source",
            "It combines object files into an executable",
            "It translates high-level source into assembly"
        ],
        "correct": 0,
        "category": "AVR ASM",
        "type": "single",
        "explanation": "An assembler translates assembly source into machine code or object code.",
        "revision": 2
    },
    {"id":"sys-0060",
        "question": "How does a basic assembly mnemonic typically map to machine code?",
        "options": ["A complete program maps to one instruction","One instruction mnemonic maps to a machine instruction","Machine code maps back to source","The assembler resolves all external symbols like a linker"],
        "correct": 1,
        "category": "AVR ASM",
        "type": "single",
        "explanation": "A basic instruction mnemonic maps to a machine instruction; pseudo-instructions may expand to several.",
        "revision": 2
    },
    {"id":"sys-0061",
        "question": "What does the .cseg directive indicate in the AVR example?",
        "options": [
            "The following code belongs to the code segment in flash memory",
            "The following data belong to the SRAM segment",
            "The next address must be in EEPROM",
            "The assembler should discard subsequent instructions"
        ],
        "correct": 0,
        "category": "AVR ASM",
        "type": "single",
        "explanation": "AVR .cseg selects the program code segment."
    },
    {"id":"sys-0062",
        "question": "Why is .org 0x00 used in the AVR example?",
        "options": [
            "To locate the code at the beginning of the program address space",
            "To reserve the first byte of SRAM",
            "To set the interrupt enable flag",
            "To select a UART clock divisor"
        ],
        "correct": 0,
        "category": "AVR ASM",
        "type": "single",
        "explanation": ".org sets the location counter to the specified origin."
    },
    {"id":"sys-0063",
        "question": "Which registers can ldi load directly according to the presentation?",
        "options": [
            "Only r0 to r7",
            "Only r8 to r15",
            "General-purpose registers r16 to r31",
            "All registers r0 to r31"
        ],
        "correct": 2,
        "category": "AVR ASM",
        "type": "single",
        "explanation": "AVR LDI encodes only registers r16 through r31."
    },
    {"id":"sys-0064",
        "question": "Why can the example not write a constant directly to DDRB using the out instruction?",
        "options": [
            "Because out requires a general-purpose register as its data operand, not an immediate constant",
            "Because DDRB cannot be written",
            "Because out accepts only a memory address",
            "Because immediate values must first be stored in flash"
        ],
        "correct": 0,
        "category": "AVR ASM",
        "type": "single",
        "explanation": "OUT transfers a register value to an I/O register, so an immediate must first be loaded into a register."
    },
    {"id":"sys-0065",
        "question": "What does the instruction sequence loop: rjmp loop create?",
        "options": [
            "A subroutine return",
            "An infinite loop",
            "An interrupt return",
            "A conditional branch"
        ],
        "correct": 1,
        "category": "AVR ASM",
        "type": "single",
        "explanation": "An unconditional relative jump to its own label repeats indefinitely."
    },
    {"id":"sys-0066",
        "question": "How large is the status register in the AVR status-register presentation?",
        "options": [
            "4 bits",
            "8 bits",
            "16 bits",
            "32 bits"
        ],
        "correct": 1,
        "category": "AVR Status",
        "type": "single",
        "explanation": "AVR SREG contains eight bits."
    },
    {"id":"sys-0067",
        "question": "What relationship defines the Sign Flag (S) in the presentation?",
        "options": [
            "It is always equal to the Carry Flag",
            "It is the AND of Negative and Overflow",
            "It is the exclusive OR of the Negative and Overflow flags",
            "It is the OR of Zero and Carry"
        ],
        "correct": 2,
        "category": "AVR Status",
        "type": "single",
        "explanation": "The AVR S flag is N XOR V."
    },
    {"id":"sys-0068",
        "question": "Which instruction pair is used to enable and disable global interrupts?",
        "options": [
            "inc and dec",
            "sei and cli",
            "cp and cpc",
            "ldi and out"
        ],
        "correct": 1,
        "category": "AVR Status",
        "type": "single",
        "explanation": "SEI sets and CLI clears the global interrupt enable bit."
    },
    {"id":"sys-0069",
        "question": "What is the T flag used for in AVR status-register operations?",
        "options": [
            "It is updated by every arithmetic operation",
            "It serves as a temporary bit storage location",
            "It always mirrors the Zero Flag",
            "It stores the top-of-stack address"
        ],
        "correct": 1,
        "category": "AVR Status",
        "type": "single",
        "explanation": "T is a temporary bit used by instructions such as BST and BLD."
    },
    {"id":"sys-0070",
        "question": "What does the cp instruction do according to the controlling-program-flow slides?",
        "options": [
            "Copies the second register into the first",
            "Compares two registers by subtracting the second from the first to set flags, without modifying the registers",
            "Subtracts and stores the result in the first register",
            "Calls a subroutine when registers match"
        ],
        "correct": 1,
        "category": "AVR Status",
        "type": "single",
        "explanation": "CP sets flags as if subtracting the second register from the first without storing the result."
    },
    {"id":"sys-0071",
        "question": "When is AVR CPC useful after a CP instruction?",
        "options": [
            "When comparing values that span more than one byte",
            "When comparing a register to an immediate value only",
            "When writing to an I/O register",
            "When enabling interrupts"
        ],
        "correct": 0,
        "category": "AVR Status",
        "type": "single",
        "explanation": "CPC includes the carry from a preceding comparison, enabling multi-byte comparisons.",
        "revision": 2
    },
    {"id":"sys-0072",
        "question": "What are the two conventional types of control-unit implementation?",
        "options": [
            "Analog and digital",
            "Hardwired and microprogrammed",
            "Static and dynamic",
            "Sequential and associative"
        ],
        "correct": 1,
        "category": "Control Unit Slides",
        "type": "single",
        "explanation": "The conventional control-unit categories are hardwired and microprogrammed.",
        "revision": 2
    },
    {"id":"sys-0073",
        "question": "What is a typical limitation of hardwired control?",
        "options": [
            "It cannot fetch instructions",
            "Its signal-generation method cannot be modified without physically changing the circuit",
            "It requires a writable control store",
            "Its control signals are selected by software at runtime"
        ],
        "correct": 1,
        "category": "Control Unit Slides",
        "type": "single",
        "explanation": "Changing a hardwired control design generally requires changing its logic implementation.",
        "revision": 2
    },
    {"id":"sys-0074",
        "question": "In a microprogrammed control unit, what can the opcode select?",
        "options": [
            "The initial address of a microprogram in the control store",
            "The size of main memory",
            "The current stack pointer value",
            "The address of the next user data word"
        ],
        "correct": 0,
        "category": "Control Unit Slides",
        "type": "single",
        "explanation": "The opcode can select the entry address of the corresponding microprogram.",
        "revision": 2
    },
    {"id":"sys-0075",
        "question": "In a two-level microprogrammed design, what additional store can encode lower-level control signals?",
        "options": [
            "Cache-tag memory",
            "Nano-instruction memory",
            "Video memory",
            "Parity-only memory"
        ],
        "correct": 1,
        "category": "Control Unit Slides",
        "type": "single",
        "explanation": "A two-level control store may use nanoinstructions to encode lower-level control signals.",
        "revision": 2
    },
    {"id":"sys-0076",
        "question": "Which control-unit design is often faster in a simple comparison?",
        "options": [
            "Microprogrammed only",
            "Hardwired",
            "Both are always equal",
            "Two-level control store only"
        ],
        "correct": 1,
        "category": "Control Unit Slides",
        "type": "single",
        "explanation": "Hardwired control is often faster because it avoids a control-store lookup, though implementations vary.",
        "revision": 2
    },
    {"id":"sys-0077",
        "question": "A basic computer uses 16-bit instructions. How wide is its instruction register if it holds one instruction?",
        "options": [
            "8 bits",
            "12 bits",
            "16 bits",
            "32 bits"
        ],
        "correct": 2,
        "category": "Control Unit Slides",
        "type": "single",
        "explanation": "The specified basic computer uses a 16-bit instruction register.",
        "revision": 2
    },
    {"id":"sys-0078",
        "question": "What does an addressing-mode field indicate?",
        "options": [
            "How the operand address is determined",
            "How many ALUs are enabled",
            "Which memory bank holds the opcode",
            "How many bytes the instruction occupies"
        ],
        "correct": 0,
        "category": "Control Unit Slides",
        "type": "single",
        "explanation": "An addressing-mode field specifies how to determine the operand address.",
        "revision": 2
    },
    {"id":"sys-0079",
        "question": "In a basic-computer format where opcode 111 selects register-reference or I/O, which I bit selects register-reference?",
        "options": ["0","1","Either value","The I bit is unused"],
        "correct": 0,
        "category": "Control Unit Slides",
        "type": "single",
        "explanation": "Register-reference instructions use I=0 when the opcode is 111 in this format.",
        "revision": 3
    },
    {"id":"sys-0080",
        "question": "In a basic-computer format where I/O uses opcode 111 and I=1, what is the I bit for an I/O instruction?",
        "options": [
            "It is always 0",
            "It is always 1",
            "It alternates with each instruction",
            "It is determined by the accumulator"
        ],
        "correct": 1,
        "category": "Control Unit Slides",
        "type": "single",
        "explanation": "In that format I/O instructions have opcode 111 and I=1.",
        "revision": 2
    },
    {"id":"sys-0081",
        "question": "What generally happens to capacity when moving down the memory hierarchy?",
        "options": [
            "It decreases",
            "It stays fixed",
            "It increases",
            "It becomes zero"
        ],
        "correct": 2,
        "category": "Memory Slides",
        "type": "single",
        "explanation": "Lower levels generally provide greater capacity and longer access times.",
        "revision": 2
    },
    {"id":"sys-0082",
        "question": "What generally happens to cost per bit when moving down the memory hierarchy?",
        "options": [
            "It increases",
            "It decreases",
            "It becomes random",
            "It always doubles"
        ],
        "correct": 1,
        "category": "Memory Slides",
        "type": "single",
        "explanation": "Cost per bit generally decreases toward the larger, slower levels.",
        "revision": 2
    },
    {"id":"sys-0083",
        "question": "What is cache memory?",
        "options": [
            "A storage device that retains data without power",
            "A chip-based component that makes retrieving data from memory more efficient",
            "A register that holds the current instruction",
            "A translation table for virtual addresses"
        ],
        "correct": 1,
        "category": "Memory Slides",
        "type": "single",
        "explanation": "A cache retains frequently or recently used data to reduce average access time.",
        "revision": 2
    },
    {"id":"sys-0084",
        "question": "What is main memory in the usual computer hierarchy?",
        "options": [
            "Storage locations directly accessible by the processor",
            "Any removable USB drive",
            "Only the CPU's general-purpose registers",
            "Only read-only firmware storage"
        ],
        "correct": 0,
        "category": "Memory Slides",
        "type": "single",
        "explanation": "Main memory holds programs and data accessible through the processor's memory system.",
        "revision": 2
    },
    {"id":"sys-0085",
        "question": "What does RAID stand for?",
        "options": [
            "Rapid Access Integrated Drive",
            "Redundant Array of Independent Disks",
            "Register Arithmetic Interrupt Decoder",
            "Random Array of Internal Data"
        ],
        "correct": 1,
        "category": "Memory Slides",
        "type": "single",
        "explanation": "RAID expands to Redundant Array of Independent Disks.",
        "revision": 2
    },
    {"id":"sys-0086",
        "question": "Which are common physical storage technologies?",
        "options": [
            "Semiconductor, magnetic, optical",
            "Electronic, hydraulic, optical",
            "Mechanical, magnetic, optical",
            "Semiconductor, magnetic, mechanical"
        ],
        "correct": 0,
        "category": "Memory Slides",
        "type": "single",
        "explanation": "Semiconductor, magnetic and optical are common physical storage technologies.",
        "revision": 2
    },
    {"id":"sys-0087",
        "question": "What hardware elements commonly form a DRAM cell?",
        "options": [
            "Transistors without any storage element",
            "A transistor and a capacitor",
            "Only inductors",
            "Resistors and magnetic coils"
        ],
        "correct": 1,
        "category": "Memory Slides",
        "type": "single",
        "explanation": "A conventional DRAM cell uses a transistor and capacitor."
    },
    {"id":"sys-0088",
        "question": "Which statement describes SRAM?",
        "options": [
            "It is the usual large-capacity main-memory technology",
            "It is used as cache memory and is the fastest among the listed memories",
            "It requires periodic capacitor refresh",
            "It stores data on magnetic media"
        ],
        "correct": 1,
        "category": "Memory Slides",
        "type": "single",
        "explanation": "SRAM is commonly used for caches and needs no periodic refresh while powered.",
        "revision": 2
    },
    {"id":"sys-0089",
        "question": "Which statement describes conventional DRAM?",
        "options": [
            "It is typically used for CPU caches without refresh",
            "It is used as main memory and uses capacitors that must be recharged periodically",
            "It stores bits in magnetic domains",
            "It uses only cross-coupled inverter cells"
        ],
        "correct": 1,
        "category": "Memory Slides",
        "type": "single",
        "explanation": "DRAM stores charge in capacitors that require periodic refresh.",
        "revision": 2
    },
    {"id":"sys-0090",
        "question": "In a four-bank scheme where the high two address bits select the bank, what do those bits contain?",
        "options": [
            "The parity code",
            "The bank number",
            "The byte offset within the bank",
            "The sign bit"
        ],
        "correct": 1,
        "category": "Memory Slides",
        "type": "single",
        "explanation": "In the specified scheme the high two address bits select one of four banks.",
        "revision": 2
    },
    {"id":"sys-0091",
        "question": "What logic operation is used in Hamming-code comparison logic?",
        "options": [
            "AND",
            "OR",
            "Exclusive OR",
            "Shift right"
        ],
        "correct": 2,
        "category": "Memory Slides",
        "type": "single",
        "explanation": "XOR detects differences between bits and is used in parity calculations."
    },
    {"id":"sys-0092",
        "question": "What two kinds of operations does an ALU perform?",
        "options": [
            "Input Unit and Output Unit",
            "Arithmetic Unit and Logic Unit",
            "Cache Unit and Bus Unit",
            "Instruction Unit and Decoder Unit"
        ],
        "correct": 1,
        "category": "Operational Units",
        "type": "single",
        "explanation": "An ALU provides arithmetic and logical operations.",
        "revision": 2
    },
    {"id":"sys-0093",
        "question": "Which operation is commonly supported by an ALU or associated shifter?",
        "options": [
            "Address translation",
            "Bit shift operations",
            "Interrupt prioritization",
            "Instruction fetch"
        ],
        "correct": 1,
        "category": "Operational Units",
        "type": "single",
        "explanation": "Bit shifts are commonly provided by the ALU or an associated shifter.",
        "revision": 2
    },
    {"id":"sys-0094",
        "question": "Which are common arithmetic status flags?",
        "options": [
            "Z, C, N, and V",
            "Z, C, N, and V are the instruction opcodes",
            "R, G, B, and A",
            "PC, SP, MAR, and MDR"
        ],
        "correct": 0,
        "category": "Operational Units",
        "type": "single",
        "explanation": "Z, C, N and V commonly denote zero, carry, negative and overflow flags.",
        "revision": 2
    },
    {"id":"sys-0095",
        "question": "How is the basic ALU datapath commonly modeled electrically?",
        "options": [
            "A sequential logic circuit only",
            "A combinational logic circuit",
            "A magnetic storage unit",
            "A clocked register bank"
        ],
        "correct": 1,
        "category": "Operational Units",
        "type": "single",
        "explanation": "An ALU's core operation is commonly modeled as combinational logic.",
        "revision": 2
    },
    {"id":"sys-0096",
        "question": "Which operations can a basic fixed-point ALU support?",
        "options": [
            "Only floating-point multiplication",
            "Boolean operations, shifts, addition, and subtraction of fixed-point numbers",
            "Only division and square root",
            "Only logical comparison"
        ],
        "correct": 1,
        "category": "Operational Units",
        "type": "single",
        "explanation": "A basic fixed-point ALU can support Boolean operations, shifts, addition and subtraction.",
        "revision": 2
    },
    {"id":"sys-0097",
        "question": "In a common signed fixed-point representation, what does the most significant bit indicate?",
        "options": [
            "The smallest fractional part",
            "The sign of the number",
            "The carry-out only",
            "The opcode"
        ],
        "correct": 1,
        "category": "Operational Units",
        "type": "single",
        "explanation": "In common signed fixed-point formats the most significant bit carries the sign.",
        "revision": 2
    },
    {"id":"sys-0098",
        "question": "When does two's-complement signed addition overflow?",
        "options": [
            "Whenever the operands have different signs",
            "Only when both operands have the same sign and the result sign is opposite",
            "Whenever a carry flag appears",
            "Only when both operands are zero"
        ],
        "correct": 1,
        "category": "Operational Units",
        "type": "single",
        "explanation": "Two's-complement addition overflows when same-sign operands produce the opposite sign.",
        "revision": 2
    },
    {"id":"sys-0099",
        "question": "How can a two's-complement ALU perform subtraction?",
        "options": [
            "By repeated division",
            "By adding the subtrahend with opposite sign in two's-complement form to the minuend",
            "By copying the sign bit only",
            "By shifting both operands right"
        ],
        "correct": 1,
        "category": "Operational Units",
        "type": "single",
        "explanation": "Subtraction can be implemented by adding the two's complement of the subtrahend.",
        "revision": 2
    },
    {"id":"sys-0100",
        "question": "Which operations underlie basic shift-and-add multiplication?",
        "options": [
            "Addition and shifts",
            "Multiplication and division",
            "Comparison and branching",
            "Address decoding and interrupting"
        ],
        "correct": 0,
        "category": "Operational Units",
        "type": "single",
        "explanation": "Shift-and-add multiplication combines additions with shifts.",
        "revision": 2
    },
    {"id":"sys-0101",
        "question": "In an LSB-first shift-and-add multiplication algorithm, which multiplier digit is examined first?",
        "options": [
            "The most significant digit",
            "The sign digit in every case",
            "The younger or least significant digit",
            "A randomly chosen digit"
        ],
        "correct": 2,
        "category": "Operational Units",
        "type": "single",
        "explanation": "The specified least-significant-bit-first shift-and-add method examines the low bit first.",
        "revision": 2
    },
    {"id":"sys-0102",
        "question": "What simple operation underlies repeated-subtraction integer division?",
        "options": [
            "Repeated subtraction",
            "Table lookup",
            "Repeated multiplication",
            "Exclusive-or accumulation"
        ],
        "correct": 0,
        "category": "Operational Units",
        "type": "single",
        "explanation": "Basic integer division can be understood as repeated subtraction.",
        "revision": 2
    },
    {"id":"sys-0103",
        "question": "In a division scheme that keeps the divisor fixed and advances the partial dividend by shifting left, which value shifts?",
        "options": ["The divisor right","The partial dividend left","Both values right","Neither value"],
        "correct": 1,
        "category": "Operational Units",
        "type": "single",
        "explanation": "With the divisor fixed, shifting the partial dividend or remainder left advances the division step.",
        "revision": 3
    },
    {"id":"sys-0104",
        "question": "Which statement describes the Intel 8085?",
        "options": ["A 16-bit microprocessor introduced in 1985","An 8-bit microprocessor introduced in 1976","A 32-bit microcontroller introduced in 1991","A Harvard-architecture DSP only"],
        "correct": 1,
        "category": "Intel 8085",
        "type": "single",
        "explanation": "The Intel 8085 is an 8-bit microprocessor introduced in 1976.",
        "revision": 3
    },
    {"id":"sys-0105",
        "question": "What is the width of the 8085 address bus?",
        "options": [
            "8 bits",
            "12 bits",
            "16 bits",
            "20 bits"
        ],
        "correct": 2,
        "category": "Intel 8085",
        "type": "single",
        "explanation": "The 8085 exposes a 16-bit address space."
    },
    {"id":"sys-0106",
        "question": "How much memory can the 16-bit address bus of the 8085 address?",
        "options": [
            "16 KB",
            "32 KB",
            "64 KB",
            "1 MB"
        ],
        "correct": 2,
        "category": "Intel 8085",
        "type": "single",
        "explanation": "A 16-bit byte address selects 2^16 bytes, or 64 KiB."
    },
    {"id":"sys-0107",
        "question": "Which register pairs are formed from the six general-purpose 8-bit registers of the 8085?",
        "options": [
            "AB, CD, EF",
            "BC, DE, HL",
            "AX, BX, CX",
            "PC, SP, IR"
        ],
        "correct": 1,
        "category": "Intel 8085",
        "type": "single",
        "explanation": "B/C, D/E and H/L form the BC, DE and HL register pairs."
    },
    {"id":"sys-0108",
        "question": "What is the role of the accumulator in the 8085?",
        "options": [
            "It stores only instruction addresses",
            "It is an 8-bit register used in arithmetic, logical, I/O, and load/store operations",
            "It controls interrupt priorities",
            "It holds the high byte of every address"
        ],
        "correct": 1,
        "category": "Intel 8085",
        "type": "single",
        "explanation": "The 8-bit accumulator participates in arithmetic, logic and several transfer operations."
    },
    {"id":"sys-0109",
        "question": "Which five flags are listed for the 8085 flag register?",
        "options": [
            "S, Z, AC, P, C",
            "N, V, T, I, H",
            "R, G, B, A, C",
            "M, X, Y, Z, O"
        ],
        "correct": 0,
        "category": "Intel 8085",
        "type": "single",
        "explanation": "The five flags are sign, zero, auxiliary carry, parity and carry."
    },
    {"id":"sys-0110",
        "question": "Which 8085 interrupt has the highest priority and cannot be disabled?",
        "options": [
            "INTR",
            "RST 5.5",
            "RST 7.5",
            "TRAP"
        ],
        "correct": 3,
        "category": "Intel 8085",
        "type": "single",
        "explanation": "TRAP is the highest-priority non-maskable 8085 interrupt."
    },
    {"id":"sys-0111",
        "question": "Which 8085 interrupt is described as having the lowest priority?",
        "options": [
            "TRAP",
            "RST 6.5",
            "RST 7.5",
            "INTR"
        ],
        "correct": 3,
        "category": "Intel 8085",
        "type": "single",
        "explanation": "INTR is the lowest-priority maskable interrupt in the usual 8085 priority order."
    },
    {"id":"sys-0112",
        "question": "In the 8085, what are the usual directions of the data and address buses?",
        "options": [
            "Both are unidirectional",
            "Data bus is bidirectional, address bus is unidirectional",
            "Data bus is unidirectional, address bus is bidirectional",
            "Both are bidirectional"
        ],
        "correct": 1,
        "category": "Intel 8085",
        "type": "single",
        "explanation": "The address bus sends addresses outward and the data bus transfers data in both directions.",
        "revision": 2
    },
    {"id":"sys-0113",
        "question": "Which layout can a three-byte 8085 instruction use?",
        "options": [
            "One opcode byte only",
            "One opcode byte and one data byte",
            "One opcode byte and two bytes for a 16-bit address",
            "Two opcode bytes and one flag byte"
        ],
        "correct": 2,
        "category": "Intel 8085",
        "type": "single",
        "explanation": "A three-byte 8085 instruction can contain an opcode and a two-byte address or immediate operand.",
        "revision": 2
    },
    {"id":"sys-0114",
        "question": "Which addressing mode does the 8085 instruction MVI B, 08H use?",
        "options": [
            "Direct addressing",
            "Register addressing",
            "Immediate addressing",
            "Implied addressing"
        ],
        "correct": 2,
        "category": "Intel 8085",
        "type": "single",
        "explanation": "MVI B, 08H supplies the immediate value 08H.",
        "revision": 2
    },
    {"id":"sys-0115",
        "question": "Which addressing mode does the 8085 instruction CMA use?",
        "options": [
            "Direct addressing",
            "Register addressing",
            "Immediate addressing",
            "Implied addressing"
        ],
        "correct": 3,
        "category": "Intel 8085",
        "type": "single",
        "explanation": "CMA implicitly complements the accumulator.",
        "revision": 2
    },
    {"id":"sys-0116",
        "question": "What is the core idea of Von Neumann architecture in the functional-organization presentation?",
        "options": [
            "Instructions and data use separate memories and buses",
            "Program data and instruction data are stored in the same memory",
            "The CPU has no need for buses",
            "Instructions are executed in parallel by definition"
        ],
        "correct": 1,
        "category": "Functional Organization Slides",
        "type": "single",
        "explanation": "The von Neumann model stores instructions and data in the same memory."
    },
    {"id":"sys-0117",
        "question": "What advantage can separate instruction and data paths provide?",
        "options": [
            "To lower the CPU clock frequency",
            "To overcome the Von Neumann bottleneck",
            "To reduce the number of instruction formats",
            "To replace main memory with secondary storage"
        ],
        "correct": 1,
        "category": "Functional Organization Slides",
        "type": "single",
        "explanation": "Separate instruction and data paths can reduce contention on the shared path.",
        "revision": 2
    },
    {"id":"sys-0118",
        "question": "Which statement describes a classical Harvard architecture?",
        "options": [
            "It uses a common bus for data and instructions",
            "It uses separate storage and separate buses for data and instructions",
            "It requires two clock cycles per instruction by definition",
            "It separates registers from the ALU"
        ],
        "correct": 1,
        "category": "Functional Organization Slides",
        "type": "single",
        "explanation": "A classical Harvard architecture separates instruction and data storage and paths.",
        "revision": 2
    },
    {"id":"sys-0119",
        "question": "What is the Von Neumann bottleneck?",
        "options": [
            "The inability to store programs in memory",
            "Limited throughput on the shared path between the CPU and memory",
            "The absence of interrupts",
            "The lack of an ALU"
        ],
        "correct": 1,
        "category": "Functional Organization Slides",
        "type": "single",
        "explanation": "The shared CPU-memory path can limit throughput."
    },
    {"id":"sys-0120",
        "question": "Which three components form the simplified von Neumann machine?",
        "options": [
            "CPU, main memory, and input/output device",
            "ALU, cache, and disk",
            "Compiler, linker, and loader",
            "Registers, clock, and display"
        ],
        "correct": 0,
        "category": "Functional Organization Slides",
        "type": "single",
        "explanation": "The simplified machine comprises CPU, main memory and I/O.",
        "revision": 2
    },
    {"id":"sys-0121",
        "question": "What does the program counter supply to the MAR during instruction fetch?",
        "options": [
            "The current ALU flags",
            "The next instruction address",
            "The top-of-stack value",
            "The fetched data word"
        ],
        "correct": 1,
        "category": "Functional Organization Slides",
        "type": "single",
        "explanation": "The PC supplies the address of the next instruction to fetch.",
        "revision": 2
    },
    {"id":"sys-0122",
        "question": "What is the role of the memory data register?",
        "options": [
            "It stores only opcodes permanently",
            "It stores instructions fetched from memory or data to be transferred to memory",
            "It holds interrupt priorities",
            "It decodes branch conditions"
        ],
        "correct": 1,
        "category": "Functional Organization Slides",
        "type": "single",
        "explanation": "The MDR holds data transferred to or from memory, including fetched instruction bits.",
        "revision": 2
    },
    {"id":"sys-0123",
        "question": "Which register holds the current instruction for decoding and execution?",
        "options": [
            "MAR",
            "MDR",
            "CIR",
            "IBR"
        ],
        "correct": 2,
        "category": "Functional Organization Slides",
        "type": "single",
        "explanation": "The current instruction register holds the instruction being decoded or executed.",
        "revision": 2
    },
    {"id":"sys-0124",
        "question": "What can an instruction buffer register hold?",
        "options": [
            "The instruction not to be executed immediately",
            "Only arithmetic flags",
            "Only memory addresses for data",
            "The current clock pulse count"
        ],
        "correct": 0,
        "category": "Functional Organization Slides",
        "type": "single",
        "explanation": "An instruction buffer can hold a fetched instruction awaiting execution.",
        "revision": 2
    },
    {"id":"sys-0125",
        "question": "Which bus carries control commands from the CPU and status signals from devices?",
        "options": [
            "Data bus",
            "Address bus",
            "Control bus",
            "Parity bus"
        ],
        "correct": 2,
        "category": "Functional Organization Slides",
        "type": "single",
        "explanation": "The control bus carries commands and status signals."
    },
    {"id":"sys-0126",
        "question": "Which stage normally begins the instruction cycle?",
        "options": [
            "Operand fetch",
            "Instruction fetch",
            "Result store",
            "Instruction execution"
        ],
        "correct": 1,
        "category": "Functional Organization Slides",
        "type": "single",
        "explanation": "The instruction cycle begins by fetching the instruction.",
        "revision": 2
    },
    {"id":"sys-0127",
        "question": "During a simple fetch cycle, which register first receives the address from the PC?",
        "options": [
            "MDR",
            "IR",
            "MAR",
            "IBR"
        ],
        "correct": 2,
        "category": "Functional Organization Slides",
        "type": "single",
        "explanation": "The instruction address is first placed in the MAR from the PC.",
        "revision": 2
    },
    {"id":"sys-0128",
        "question": "After memory supplies the fetched instruction to the MBR, which register receives it?",
        "options": [
            "Stack pointer",
            "Instruction register",
            "Accumulator",
            "Status register"
        ],
        "correct": 1,
        "category": "Functional Organization Slides",
        "type": "single",
        "explanation": "The fetched instruction is transferred from the memory buffer to the instruction register.",
        "revision": 2
    },
    {"id":"sys-0129",
        "question": "How is secondary memory usually characterized?",
        "options": [
            "Volatile storage directly accessible by the CPU",
            "Non-volatile secondary memory not directly accessible through the CPU",
            "A subset of CPU registers",
            "Only optical media"
        ],
        "correct": 1,
        "category": "External Memory Slides",
        "type": "single",
        "explanation": "Secondary storage is generally nonvolatile and accessed through I/O mechanisms.",
        "revision": 2
    },
    {"id":"sys-0130",
        "question": "Which devices are removable secondary storage?",
        "options": [
            "CPU registers and cache",
            "Optical discs and memory cards",
            "Fixed internal disk drives",
            "Main memory modules"
        ],
        "correct": 1,
        "category": "External Memory Slides",
        "type": "single",
        "explanation": "Optical discs and memory cards are removable secondary storage.",
        "revision": 2
    },
    {"id":"sys-0131",
        "question": "Which listed material is commonly used as a nonmagnetic magnetic-disk substrate?",
        "options": ["Copper","Glass","Magnetized iron","Plastic foam"],
        "correct": 1,
        "category": "External Memory Slides",
        "type": "single",
        "explanation": "Glass is a common nonmagnetic substrate for magnetic disks.",
        "revision": 3
    },
    {"id":"sys-0132",
        "question": "How are magnetic-disk tracks arranged?",
        "options": [
            "As a grid of squares",
            "As a concentric set of rings",
            "As one continuous straight line",
            "As a stack of optical layers"
        ],
        "correct": 1,
        "category": "External Memory Slides",
        "type": "single",
        "explanation": "Disk tracks are concentric rings on a recording surface.",
        "revision": 2
    },
    {"id":"sys-0133",
        "question": "What is the purpose of a synchronization byte in a disk field format?",
        "options": [
            "Stores the parity of the whole disk",
            "Delimits the beginning of the field",
            "Selects the active interrupt",
            "Contains the track number only"
        ],
        "correct": 1,
        "category": "External Memory Slides",
        "type": "single",
        "explanation": "A synchronization field helps identify the start of the following field.",
        "revision": 2
    },
    {"id":"sys-0134",
        "question": "Which statement describes a typical SSD?",
        "options": [
            "They rely on spinning platters",
            "They use solid-state memory and typically non-volatile flash memory",
            "They are always cheaper per GB than HDDs",
            "They require magnetic heads to read data"
        ],
        "correct": 1,
        "category": "External Memory Slides",
        "type": "single",
        "explanation": "SSDs use solid-state storage, commonly nonvolatile flash.",
        "revision": 2
    },
    {"id":"sys-0135",
        "question": "Which flash type stores one bit per cell?",
        "options": [
            "MLC",
            "TLC",
            "QLC",
            "SLC"
        ],
        "correct": 3,
        "category": "External Memory Slides",
        "type": "single",
        "explanation": "SLC stores one bit per cell.",
        "revision": 2
    },
    {"id":"sys-0136",
        "question": "What typically happens when more bits are stored per flash cell?",
        "options": [
            "Fewer threshold voltages are needed and access gets faster",
            "More threshold voltages are needed and read/write takes longer",
            "The cell becomes magnetic",
            "The cell stops being nonvolatile"
        ],
        "correct": 1,
        "category": "External Memory Slides",
        "type": "single",
        "explanation": "More bits require distinguishing more voltage levels, typically increasing access time.",
        "revision": 2
    },
    {"id":"sys-0137",
        "question": "What are the physical features traditionally used to describe optical-disc recording?",
        "options": [
            "Tracks and sectors",
            "Pits and lands",
            "Pages and blocks",
            "Nodes and gaps"
        ],
        "correct": 1,
        "category": "External Memory Slides",
        "type": "single",
        "explanation": "Optical media use pits and lands as physical recording features.",
        "revision": 2
    },
    {"id":"sys-0138",
        "question": "Approximately how thick is a standard compact disc?",
        "options": [
            "0.12 mm",
            "1.2 mm",
            "12 mm",
            "2.4 mm"
        ],
        "correct": 1,
        "category": "External Memory Slides",
        "type": "single",
        "explanation": "A standard compact disc is about 1.2 mm thick.",
        "revision": 2
    },
    {"id":"sys-0139",
        "question": "Which Boolean-operator precedence order is correct?",
        "options": [
            "OR first, AND second, NOT third",
            "NOT first, AND second, OR third",
            "AND first, OR second, NOT third",
            "NOT first, OR second, AND third"
        ],
        "correct": 1,
        "category": "Boolean Algebra",
        "type": "single",
        "explanation": "In the usual notation NOT precedes AND, which precedes OR."
    },
    {"id":"sys-0140",
        "question": "Which Boolean identity law is correct?",
        "options": [
            "A + 1 = A",
            "A . 0 = A",
            "A + 0 = A",
            "A . A = 0"
        ],
        "correct": 2,
        "category": "Boolean Algebra",
        "type": "single",
        "explanation": "OR with zero leaves A unchanged."
    },
    {"id":"sys-0141",
        "question": "Which expression is equivalent to A . (B + C)?",
        "options": [
            "A + B . C",
            "(A . B) + (A . C)",
            "(A + B) . (A + C)",
            "A . B . C"
        ],
        "correct": 1,
        "category": "Boolean Algebra",
        "type": "single",
        "explanation": "Distributing A across B + C gives AB + AC."
    },
    {"id":"sys-0142",
        "question": "Which expression is equivalent to `(P . Q)'`?",
        "options": [
            "(P . Q)' = P' + Q'",
            "(P + Q)' = P + Q",
            "(P . Q)' = P' . Q'",
            "(P + Q)' = P + Q'"
        ],
        "correct": 0,
        "category": "Boolean Algebra",
        "type": "single",
        "explanation": "De Morgan's law transforms the complement of a product into the sum of complements.",
        "revision": 2
    },
    {"id":"sys-0143",
        "question": "In digital-circuit logic levels, what can logic 1 represent?",
        "options": [
            "An open switch only",
            "A low voltage only",
            "A closed switch or high voltage",
            "An undefined state only"
        ],
        "correct": 2,
        "category": "Logic Gates",
        "type": "single",
        "explanation": "In positive logic, 1 commonly corresponds to a high voltage or asserted switch state."
    },
    {"id":"sys-0144",
        "question": "When does a NAND gate produce 0?",
        "options": [
            "When at least one input is 0",
            "Only when all inputs are 1",
            "Only when all inputs are 0",
            "Whenever the inputs are different"
        ],
        "correct": 1,
        "category": "Logic Gates",
        "type": "single",
        "explanation": "NAND is low only when all inputs are high."
    },
    {"id":"sys-0145",
        "question": "Which transistor terminal controls switching between collector and emitter?",
        "options": [
            "Base",
            "Drain",
            "Source",
            "Gate oxide"
        ],
        "correct": 0,
        "category": "Logic Gates",
        "type": "single",
        "explanation": "The base terminal controls conduction in a bipolar junction transistor."
    },
    {"id":"sys-0146",
        "question": "What is a defining property of a combinational logic circuit?",
        "options": [
            "Its output depends on current inputs and stored previous state",
            "Its output depends only on the current combination of inputs",
            "It requires a clock pulse for every state change",
            "It can store one bit permanently"
        ],
        "correct": 1,
        "category": "Combinational Circuits",
        "type": "single",
        "explanation": "A combinational circuit's outputs depend on current inputs."
    },
    {"id":"sys-0147",
        "question": "Why are NAND and NOR called universal gates?",
        "options": [
            "Each can implement only inversion",
            "Either gate type alone can implement any combinational Boolean function",
            "They always require fewer transistors than any other gate",
            "They can store data without feedback"
        ],
        "correct": 1,
        "category": "Combinational Circuits",
        "type": "single",
        "explanation": "NAND alone or NOR alone can implement NOT, AND and OR."
    },
    {"id":"sys-0148",
        "question": "Which set lists the three main ways to specify a combinational circuit?",
        "options": [
            "Boolean expression, truth table, logic diagram",
            "Assembler code, timing chart, memory map",
            "Clock table, waveform, interrupt vector",
            "Program counter, MAR, MDR"
        ],
        "correct": 0,
        "category": "Combinational Circuits",
        "type": "single",
        "explanation": "Expressions, truth tables and logic diagrams can each specify combinational behavior."
    },
    {"id":"sys-0149",
        "question": "What are the two outputs of a half adder?",
        "options": [
            "Set and reset",
            "Difference and borrow",
            "Sum and carry",
            "Clock and enable"
        ],
        "correct": 2,
        "category": "Combinational Circuits",
        "type": "single",
        "explanation": "A half adder outputs the sum and carry of two bits."
    },
    {"id":"sys-0150",
        "question": "What extra input does a full adder have compared with a half adder?",
        "options": [
            "Enable",
            "Carry-in",
            "Borrow-in",
            "Preset"
        ],
        "correct": 1,
        "category": "Combinational Circuits",
        "type": "single",
        "explanation": "A full adder additionally accepts a carry-in."
    },
    {"id":"sys-0151",
        "question": "What is the main advantage of a carry look-ahead adder over a ripple-carry adder?",
        "options": [
            "It requires no carry logic",
            "Its result time is not tied to carry rippling through every stage",
            "It works only with decimal numbers",
            "It removes the sum output"
        ],
        "correct": 1,
        "category": "Combinational Circuits",
        "type": "single",
        "explanation": "Look-ahead computes carries without waiting for each preceding stage to ripple."
    },
    {"id":"sys-0152",
        "question": "How many relation outputs does a standard magnitude comparator provide?",
        "options": [
            "1",
            "2",
            "3",
            "4"
        ],
        "correct": 2,
        "category": "Combinational Circuits",
        "type": "single",
        "explanation": "A standard magnitude comparator reports less than, equal and greater than.",
        "revision": 2
    },
    {"id":"sys-0153",
        "question": "What distinguishes a sequential circuit from a combinational circuit?",
        "options": [
            "It uses only analog signals",
            "It depends on both current inputs and stored previous state",
            "It has no outputs",
            "It cannot use flip-flops"
        ],
        "correct": 1,
        "category": "Sequential Circuits",
        "type": "single",
        "explanation": "A sequential circuit uses stored state as well as current inputs."
    },
    {"id":"sys-0154",
        "question": "What is true of an asynchronous sequential circuit?",
        "options": [
            "It always waits for a shared clock signal",
            "It changes state only at fixed clock edges",
            "It does not use a clock and reacts directly to input changes",
            "It cannot respond until the next clock edge"
        ],
        "correct": 2,
        "category": "Sequential Circuits",
        "type": "single",
        "explanation": "An asynchronous sequential circuit can change state in response to input changes without a shared clock."
    },
    {"id":"sys-0155",
        "question": "Why is asynchronous sequential-circuit timing difficult to design?",
        "options": [
            "Their timing is determined by one shared clock",
            "Their behavior can be uncertain and timing is more difficult",
            "They cannot store state",
            "They require fewer timing considerations than synchronous circuits"
        ],
        "correct": 1,
        "category": "Sequential Circuits",
        "type": "single",
        "explanation": "Input timing and races make asynchronous sequential circuits harder to analyze.",
        "revision": 2
    },
    {"id":"sys-0156",
        "question": "When is the input condition of an active-high NOR SR latch prohibited?",
        "options": [
            "When S = 0 and R = 0",
            "When S = 1 and R = 0",
            "When S = 0 and R = 1",
            "When S = 1 and R = 1"
        ],
        "correct": 3,
        "category": "Sequential Circuits",
        "type": "single",
        "explanation": "For an active-high NOR SR latch, asserting both inputs is prohibited."
    },
    {"id":"sys-0157",
        "question": "Why is a D latch also called a transparent latch?",
        "options": [
            "The output always complements the input",
            "Because the output follows the data input when enabled",
            "The output changes only on a clock edge",
            "The output counts clock pulses"
        ],
        "correct": 1,
        "category": "Sequential Circuits",
        "type": "single",
        "explanation": "An enabled D latch follows D, making it transparent during the enable level."
    },
    {"id":"sys-0158",
        "question": "What are preset and clear used for in flip-flops?",
        "options": [
            "To select NAND or NOR logic",
            "To assign an initial set or reset state",
            "To increase bus width",
            "To convert serial input to parallel output"
        ],
        "correct": 1,
        "category": "Sequential Circuits",
        "type": "single",
        "explanation": "Preset and clear set or reset the stored bit, often asynchronously."
    },
    {"id":"sys-0159",
        "question": "What are the two broad categories of counters?",
        "options": [
            "Binary and decimal",
            "Static and dynamic",
            "Asynchronous and synchronous",
            "Serial and optical"
        ],
        "correct": 2,
        "category": "Registers and Counters",
        "type": "single",
        "explanation": "Counters are commonly classified by synchronous or asynchronous clocking."
    },
    {"id":"sys-0160",
        "question": "What is another common name for an asynchronous counter?",
        "options": [
            "Parallel counter",
            "Ripple counter",
            "Johnson counter",
            "BCD comparator"
        ],
        "correct": 1,
        "category": "Registers and Counters",
        "type": "single",
        "explanation": "In a ripple counter, each stage clocks a subsequent stage."
    },
    {"id":"sys-0161",
        "question": "Why can a synchronous counter operate at higher frequency than an asynchronous counter?",
        "options": [
            "It uses fewer states in every design",
            "All flip-flops receive the same clock, avoiding cumulative ripple delay",
            "It does not use flip-flops",
            "It clocks each stage from the previous output"
        ],
        "correct": 1,
        "category": "Registers and Counters",
        "type": "single",
        "explanation": "A common clock avoids cumulative stage-to-stage ripple delay."
    },
    {"id":"sys-0162",
        "question": "What does a decade counter do?",
        "options": [
            "Counts eight states and then resets",
            "Counts ten states and then resets",
            "Counts only powers of two",
            "Shifts data without counting"
        ],
        "correct": 1,
        "category": "Registers and Counters",
        "type": "single",
        "explanation": "A decade counter cycles through ten states."
    },
    {"id":"sys-0163",
        "question": "In a one-hot straight ring counter with n flip-flops, how many distinct one-hot states are used?",
        "options": [
            "2n",
            "n",
            "n squared",
            "Always 10"
        ],
        "correct": 1,
        "category": "Registers and Counters",
        "type": "single",
        "explanation": "A one-hot straight ring counter circulates one set bit through n positions.",
        "revision": 2
    },
    {"id":"sys-0164",
        "question": "Starting empty, how many shifts load four serial bits into a SIPO register?",
        "options": [
            "1",
            "2",
            "4",
            "8"
        ],
        "correct": 2,
        "category": "Registers and Counters",
        "type": "single",
        "explanation": "A serial-in parallel-out register needs four shifts to load four bits from empty.",
        "revision": 2
    },
    {"id":"sys-0165",
        "question": "What are the two usual modes of a PISO register?",
        "options": [
            "Add and subtract",
            "Shift and load",
            "Set and reset",
            "Read and erase"
        ],
        "correct": 1,
        "category": "Registers and Counters",
        "type": "single",
        "explanation": "A parallel-in serial-out register loads in parallel and shifts out serially.",
        "revision": 2
    },
    {"id":"sys-0166",
        "question": "What is the binary form of decimal 168?",
        "options": [
            "10101000",
            "10101100",
            "11010010",
            "10010101"
        ],
        "correct": 0,
        "category": "Number Systems",
        "type": "single",
        "explanation": "168 = 128 + 32 + 8, giving 10101000."
    },
    {"id":"sys-0167",
        "question": "What is the decimal value of binary 10101100?",
        "options": [
            "168",
            "172",
            "210",
            "197"
        ],
        "correct": 1,
        "category": "Number Systems",
        "type": "single",
        "explanation": "10101100 is 128 + 32 + 8 + 4 = 172."
    },
    {"id":"sys-0168",
        "question": "What is the hexadecimal form of decimal 168?",
        "options": [
            "B4",
            "A8",
            "D2",
            "F0"
        ],
        "correct": 1,
        "category": "Number Systems",
        "type": "single",
        "explanation": "168 is 10×16 + 8, or A8."
    },
    {"id":"sys-0169",
        "question": "What is the decimal value of hexadecimal D2?",
        "options": [
            "168",
            "197",
            "210",
            "242"
        ],
        "correct": 2,
        "category": "Number Systems",
        "type": "single",
        "explanation": "D2 is 13×16 + 2 = 210."
    },
    {"id":"sys-0170",
        "question": "Which value matches the binary number 11110000?",
        "options": [
            "Decimal 240 and hexadecimal F0",
            "Decimal 139 and hexadecimal 8B",
            "Decimal 59 and hexadecimal 3B",
            "Decimal 197 and hexadecimal C5"
        ],
        "correct": 0,
        "category": "Number Systems",
        "type": "single",
        "explanation": "11110000 equals 240 and groups into hexadecimal F0."
    },
    {"id":"sys-0171",
        "question": "In a positional number system, what does the sequence x(r-1)...x0 represent?",
        "options": [
            "The fractional part only",
            "The integer part",
            "Only the sign field",
            "Only the radix"
        ],
        "correct": 1,
        "category": "Number Systems",
        "type": "single",
        "explanation": "Nonnegative digit positions describe the integer part."
    },
    {"id":"sys-0172",
        "question": "In a positional number system, what does the sequence x(-1)...x(-p) represent?",
        "options": [
            "The carry chain",
            "The opcode field",
            "The fractional part",
            "The register index"
        ],
        "correct": 2,
        "category": "Number Systems",
        "type": "single",
        "explanation": "Negative powers of the radix describe the fractional part."
    },
    {"id":"sys-0173",
        "question": "How is 2013 written as a sum of powers of 10?",
        "options": [
            "2 x 10^4 + 1 x 10^3 + 3 x 10^2",
            "2 x 10^3 + 0 x 10^2 + 1 x 10^1 + 3 x 10^0",
            "2 x 10^3 + 1 x 10^2 + 3 x 10^1",
            "2 x 10^2 + 0 x 10^1 + 1 x 10^0 + 3"
        ],
        "correct": 1,
        "category": "Number Systems",
        "type": "single",
        "explanation": "The digits multiply the thousands, hundreds, tens and units powers respectively."
    },
    {"id":"sys-0174",
        "question": "What is the radix of the decimal number system?",
        "options": [
            "2",
            "8",
            "10",
            "16"
        ],
        "correct": 2,
        "category": "Number Systems",
        "type": "single",
        "explanation": "Decimal has radix 10."
    },
    {"id":"sys-0175",
        "question": "What is the radix of the binary number system?",
        "options": [
            "2",
            "4",
            "8",
            "16"
        ],
        "correct": 0,
        "category": "Number Systems",
        "type": "single",
        "explanation": "Binary has radix 2."
    },
    {"id":"sys-0176",
        "question": "When converting an 8-bit binary number to hexadecimal, how should the bits be grouped?",
        "options": [
            "Into groups of three from the left",
            "Into groups of four from the right",
            "Into groups of five from the center",
            "No grouping is needed to map individual hex digits"
        ],
        "correct": 1,
        "category": "Number Systems",
        "type": "single",
        "explanation": "Four bits encode one hexadecimal digit; group from the radix point."
    },
    {"id":"sys-0177",
        "question": "What is shown in the diagram?",
        "options": [
            "NOR Gate",
            "AND Gate",
            "XOR Gate",
            "NAND Gate",
            "OR Gate"
        ],
        "correct": 1,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "The flat input side and rounded output side without inversion identify an AND gate.",
        "diagram": {
            "kind": "svg",
            "caption": "Reconstructed diagram",
            "ariaLabel": "Logic gate symbol with two inputs A and B entering a flat-backed, rounded-front shape and one output Y",
            "svg": "<svg class=\"diagram-svg\" viewBox=\"0 0 360 156\" width=\"360\" height=\"156\" role=\"img\" aria-label=\"Logic gate symbol with two inputs A and B entering a flat-backed, rounded-front shape and one output Y\" xmlns=\"http://www.w3.org/2000/svg\">\n  <g stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\">\n    <line x1=\"56\" y1=\"52\" x2=\"128\" y2=\"52\"/>\n    <line x1=\"56\" y1=\"104\" x2=\"128\" y2=\"104\"/>\n    <path d=\"M 128 30 L 184 30 A 48 48 0 0 1 184 126 L 128 126 Z\" fill=\"var(--surface)\"/>\n    <line x1=\"232\" y1=\"78\" x2=\"306\" y2=\"78\"/>\n  </g>\n  <g fill=\"currentColor\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"16\" font-weight=\"700\">\n    <text x=\"34\" y=\"57\">A</text>\n    <text x=\"34\" y=\"109\">B</text>\n    <text x=\"316\" y=\"83\">Y</text>\n  </g>\n</svg>"
        }
    },
    {"id":"sys-0178",
        "question": "All outputs in this timing diagram change on the clock edges with no ripple delay. The counter shown is:",
        "options": [
            "Asynchronous counter",
            "Synchronous counter"
        ],
        "correct": 1,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "The outputs change on common clock edges rather than rippling through stages.",
        "diagram": {
            "kind": "svg",
            "caption": "Reconstructed diagram",
            "ariaLabel": "Counter timing diagram showing a clock waveform CLK and three output waveforms Q0, Q1, and Q2 changing state aligned with rising clock edges",
            "svg": "<svg class=\"diagram-svg\" viewBox=\"0 0 560 228\" width=\"560\" height=\"228\" role=\"img\" aria-label=\"Counter timing diagram showing a clock waveform CLK and three output waveforms Q0, Q1, and Q2 changing state aligned with rising clock edges\" xmlns=\"http://www.w3.org/2000/svg\">\n  <g stroke=\"var(--text-muted)\" stroke-width=\"1\" stroke-dasharray=\"4 4\" opacity=\"0.45\">\n    <line x1=\"92\" y1=\"16\" x2=\"92\" y2=\"206\"/>\n    <line x1=\"148\" y1=\"16\" x2=\"148\" y2=\"206\"/>\n    <line x1=\"204\" y1=\"16\" x2=\"204\" y2=\"206\"/>\n    <line x1=\"260\" y1=\"16\" x2=\"260\" y2=\"206\"/>\n    <line x1=\"316\" y1=\"16\" x2=\"316\" y2=\"206\"/>\n    <line x1=\"372\" y1=\"16\" x2=\"372\" y2=\"206\"/>\n    <line x1=\"428\" y1=\"16\" x2=\"428\" y2=\"206\"/>\n    <line x1=\"484\" y1=\"16\" x2=\"484\" y2=\"206\"/>\n  </g>\n  <g fill=\"currentColor\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"14\" font-weight=\"700\">\n    <text x=\"16\" y=\"42\">CLK</text>\n    <text x=\"16\" y=\"92\">Q0</text>\n    <text x=\"16\" y=\"142\">Q1</text>\n    <text x=\"16\" y=\"192\">Q2</text>\n  </g>\n  <path d=\"M 64 50 L 92 50 L 92 24 L 120 24 L 120 50 L 148 50 L 148 24 L 176 24 L 176 50 L 204 50 L 204 24 L 232 24 L 232 50 L 260 50 L 260 24 L 288 24 L 288 50 L 316 50 L 316 24 L 344 24 L 344 50 L 372 50 L 372 24 L 400 24 L 400 50 L 428 50 L 428 24 L 456 24 L 456 50 L 484 50 L 484 24 L 512 24 L 512 50 L 538 50\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/>\n  <path d=\"M 64 100 L 92 100 L 92 74 L 148 74 L 148 100 L 204 100 L 204 74 L 260 74 L 260 100 L 316 100 L 316 74 L 372 74 L 372 100 L 428 100 L 428 74 L 484 74 L 484 100 L 538 100\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2.4\" stroke-linejoin=\"round\"/>\n  <path d=\"M 64 150 L 148 150 L 148 124 L 260 124 L 260 150 L 372 150 L 372 124 L 484 124 L 484 150 L 538 150\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2.4\" stroke-linejoin=\"round\"/>\n  <path d=\"M 64 200 L 260 200 L 260 174 L 484 174 L 484 200 L 538 200\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2.4\" stroke-linejoin=\"round\"/>\n  <g fill=\"var(--text-muted)\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"11\">\n    <text x=\"114\" y=\"220\">0</text>\n    <text x=\"170\" y=\"220\">1</text>\n    <text x=\"226\" y=\"220\">2</text>\n    <text x=\"282\" y=\"220\">3</text>\n    <text x=\"338\" y=\"220\">4</text>\n    <text x=\"394\" y=\"220\">5</text>\n    <text x=\"450\" y=\"220\">6</text>\n    <text x=\"506\" y=\"220\">7</text>\n  </g>\n</svg>"
        }
    },
    {"id":"sys-0179",
        "question": "The table shows difference and borrow for X − Y. Which circuit produces these outputs?",
        "options": [
            "Half Adder",
            "Full Subtractor",
            "Half Subtractor",
            "Full Adder"
        ],
        "correct": 2,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "The difference is X XOR Y and borrow is Y AND NOT X, identifying a half subtractor for X−Y.",
        "diagram": {
            "kind": "table",
            "caption": "Reconstructed truth table",
            "headers": [
                "Y",
                "X",
                "DIFFERENCE",
                "BORROW"
            ],
            "rows": [
                [
                    "0",
                    "0",
                    "0",
                    "0"
                ],
                [
                    "0",
                    "1",
                    "1",
                    "0"
                ],
                [
                    "1",
                    "0",
                    "1",
                    "1"
                ],
                [
                    "1",
                    "1",
                    "0",
                    "0"
                ]
            ]
        },
        "revision": 2
    },
    {"id":"sys-0180",
        "question": "This control unit register is used for storage of effective addresses of operands, and program counter - for making and storage of instruction addresses",
        "options": [
            "Memory address register (MAR)",
            "Memory Buffer Register (MBR)",
            "Instruction Register (IR)",
            "Program Counter (PC)"
        ],
        "correct": 0,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "The MAR holds the memory address for an access."
    },
    {"id":"sys-0181",
        "question": "Which identity gives the complement of `(P + Q)`?",
        "options": ["(P + Q)' = P' · Q'","(P · Q)' = P' + Q'"],
        "correct": 0,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "The complement of OR equals the AND of the complements.",
        "revision": 2
    },
    {"id":"sys-0182",
        "question": "Convert 11010010 to Hexadecimal",
        "options": [
            "A1",
            "CD",
            "D2",
            "2F"
        ],
        "correct": 2,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "1101 0010 maps to D2."
    },
    {"id":"sys-0183",
        "question": "Which identity gives the complement of `(P · Q)`?",
        "options": ["(P + Q)' = P' · Q'","(P · Q)' = P' + Q'"],
        "correct": 1,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "The complement of AND equals the OR of the complements.",
        "revision": 2
    },
    {"id":"sys-0184",
        "question": "What does addressability mean in a computer memory?",
        "options": [
            "Instructions are represented in computer in a numerical form, and may be processed like usual numbers. Instructions, representing computer program, are stored together with data in the same memory.",
            "All information, both data and instructions, appear as digital sequences in which only two numbers are used 0 and 1.",
            "The program consisting of commands is stored in memory and is performed by the processor consecutively",
            "Information words are located in numerated memory cells, and are identified by cells' numbers – addresses"
        ],
        "correct": 3,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "Addressability means memory locations can be identified by addresses.",
        "revision": 2
    },
    {"id":"sys-0185",
        "question": "What type of magnetic disk modulation is shown in the diagram?",
        "options": [
            "Modified Frequency Modulation",
            "Frequency Modulation",
            "Run Length Limited Encoding"
        ],
        "correct": 0,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "The waveform places transitions at data-one midpoints and at boundaries between consecutive zeros, the MFM rule.",
        "diagram": {
            "kind": "svg",
            "caption": "Reconstructed diagram",
            "ariaLabel": "Magnetic disk encoding waveform for the 8-bit sequence 0 1 0 0 1 0 1 1 (previous bit 1) showing bit-cell boundaries, mid-bit positions, and signal transitions",
            "svg": "<svg class=\"diagram-svg\" viewBox=\"0 0 560 172\" width=\"560\" height=\"172\" role=\"img\" aria-label=\"Magnetic disk encoding waveform for the 8-bit sequence 0 1 0 0 1 0 1 1 (previous bit 1) showing bit-cell boundaries, mid-bit positions, and signal transitions\" xmlns=\"http://www.w3.org/2000/svg\">\n  <g stroke=\"var(--text-muted)\" stroke-width=\"1\" stroke-dasharray=\"4 4\" opacity=\"0.55\">\n    <line x1=\"78\" y1=\"30\" x2=\"78\" y2=\"142\"/>\n    <line x1=\"134\" y1=\"30\" x2=\"134\" y2=\"142\"/>\n    <line x1=\"190\" y1=\"30\" x2=\"190\" y2=\"142\"/>\n    <line x1=\"246\" y1=\"30\" x2=\"246\" y2=\"142\"/>\n    <line x1=\"302\" y1=\"30\" x2=\"302\" y2=\"142\"/>\n    <line x1=\"358\" y1=\"30\" x2=\"358\" y2=\"142\"/>\n    <line x1=\"414\" y1=\"30\" x2=\"414\" y2=\"142\"/>\n    <line x1=\"470\" y1=\"30\" x2=\"470\" y2=\"142\"/>\n    <line x1=\"526\" y1=\"30\" x2=\"526\" y2=\"142\"/>\n  </g>\n  <g stroke=\"var(--text-muted)\" stroke-width=\"1\" stroke-dasharray=\"1 4\" opacity=\"0.35\">\n    <line x1=\"106\" y1=\"44\" x2=\"106\" y2=\"132\"/>\n    <line x1=\"162\" y1=\"44\" x2=\"162\" y2=\"132\"/>\n    <line x1=\"218\" y1=\"44\" x2=\"218\" y2=\"132\"/>\n    <line x1=\"274\" y1=\"44\" x2=\"274\" y2=\"132\"/>\n    <line x1=\"330\" y1=\"44\" x2=\"330\" y2=\"132\"/>\n    <line x1=\"386\" y1=\"44\" x2=\"386\" y2=\"132\"/>\n    <line x1=\"442\" y1=\"44\" x2=\"442\" y2=\"132\"/>\n    <line x1=\"498\" y1=\"44\" x2=\"498\" y2=\"132\"/>\n  </g>\n  <g fill=\"currentColor\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"14\" font-weight=\"700\" text-anchor=\"middle\">\n    <text x=\"42\" y=\"24\" font-size=\"11\" fill=\"var(--text-muted)\">prev:1</text>\n    <text x=\"106\" y=\"24\">0</text>\n    <text x=\"162\" y=\"24\">1</text>\n    <text x=\"218\" y=\"24\">0</text>\n    <text x=\"274\" y=\"24\">0</text>\n    <text x=\"330\" y=\"24\">1</text>\n    <text x=\"386\" y=\"24\">0</text>\n    <text x=\"442\" y=\"24\">1</text>\n    <text x=\"498\" y=\"24\">1</text>\n  </g>\n  <g fill=\"currentColor\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"12\" font-weight=\"600\">\n    <text x=\"16\" y=\"72\">HIGH</text>\n    <text x=\"16\" y=\"122\">LOW</text>\n  </g>\n  <path d=\"M 78 118 L 134 118 L 162 118 L 162 68 L 190 68 L 246 68 L 246 118 L 302 118 L 330 118 L 330 68 L 358 68 L 414 68 L 442 68 L 442 118 L 470 118 L 498 118 L 498 68 L 526 68\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2.8\" stroke-linejoin=\"round\" stroke-linecap=\"square\"/>\n  <g fill=\"var(--text-muted)\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"11\" text-anchor=\"middle\">\n    <text x=\"302\" y=\"160\">Dashed: bit-cell boundary   |   Dotted: mid-bit position</text>\n  </g>\n</svg>"
        }
    },
    {"id":"sys-0186",
        "question": "A storage device constructed of nonmagnetic material, called the substrate (usually glass), coated with a magnetizable material is called a:",
        "options": [
            "Memory card",
            "Magnetic tape",
            "Optical disc",
            "Magnetic Disk"
        ],
        "correct": 3,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "A magnetic disk uses a magnetizable coating on a nonmagnetic substrate."
    },
    {"id":"sys-0187",
        "question": "Base, Emitter and Collector are the pins of:",
        "options": [
            "MOSFET Transistor",
            "NPN transistor"
        ],
        "correct": 1,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "A bipolar transistor has base, emitter and collector terminals."
    },
    {"id":"sys-0188",
        "question": "What is shown in the diagram?",
        "options": [
            "Central Processing Unit",
            "Logic Unit",
            "Arithmetic and logic unit",
            "Control Unit"
        ],
        "correct": 2,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "Two operands, an operation control, result and status outputs identify an ALU.",
        "diagram": {
            "kind": "svg",
            "caption": "Reconstructed diagram",
            "ariaLabel": "Notched trapezoidal block symbol with two operand inputs A and B entering the top, a control input on the left, a result output at the bottom, and status outputs on the right",
            "svg": "<svg class=\"diagram-svg\" viewBox=\"0 0 380 212\" width=\"380\" height=\"212\" role=\"img\" aria-label=\"Notched trapezoidal block symbol with two operand inputs A and B entering the top, a control input on the left, a result output at the bottom, and status outputs on the right\" xmlns=\"http://www.w3.org/2000/svg\">\n  <polygon points=\"88,52 162,52 190,88 218,52 292,52 252,148 128,148\" fill=\"var(--surface)\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linejoin=\"round\"/>\n  <g stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\">\n    <line x1=\"125\" y1=\"22\" x2=\"125\" y2=\"50\"/>\n    <polygon points=\"125,52 120,43 130,43\" fill=\"currentColor\"/>\n    <line x1=\"255\" y1=\"22\" x2=\"255\" y2=\"50\"/>\n    <polygon points=\"255,52 250,43 260,43\" fill=\"currentColor\"/>\n    <line x1=\"56\" y1=\"100\" x2=\"106\" y2=\"100\"/>\n    <polygon points=\"108,100 99,95 99,105\" fill=\"currentColor\"/>\n    <line x1=\"190\" y1=\"148\" x2=\"190\" y2=\"180\"/>\n    <polygon points=\"190,182 185,173 195,173\" fill=\"currentColor\"/>\n    <line x1=\"272\" y1=\"100\" x2=\"316\" y2=\"100\"/>\n    <polygon points=\"318,100 309,95 309,105\" fill=\"currentColor\"/>\n  </g>\n  <g fill=\"currentColor\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"14\" font-weight=\"700\">\n    <text x=\"125\" y=\"16\" text-anchor=\"middle\">A</text>\n    <text x=\"255\" y=\"16\" text-anchor=\"middle\">B</text>\n    <text x=\"190\" y=\"128\" text-anchor=\"middle\" font-size=\"22\" fill=\"var(--accent-text)\">?</text>\n    <text x=\"190\" y=\"200\" text-anchor=\"middle\">Result</text>\n    <text x=\"50\" y=\"104\" text-anchor=\"end\" font-size=\"12\">Opcode</text>\n    <text x=\"324\" y=\"104\" text-anchor=\"start\" font-size=\"12\">Status</text>\n  </g>\n</svg>"
        }
    },
    {"id":"sys-0189",
        "question": "What is shown in the diagram?",
        "options": [
            "Read Only Memory Cell",
            "Dynamic Memory Cell",
            "Static Memory Cell"
        ],
        "correct": 1,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "An access transistor and storage capacitor form a conventional DRAM cell.",
        "diagram": {
            "kind": "svg",
            "caption": "Reconstructed diagram",
            "ariaLabel": "Memory cell circuit schematic with one access transistor connected to a word line and a bit line, and one storage capacitor connected to ground",
            "svg": "<svg class=\"diagram-svg\" viewBox=\"0 0 400 220\" width=\"400\" height=\"220\" role=\"img\" aria-label=\"Memory cell circuit schematic with one access transistor connected to a word line and a bit line, and one storage capacitor connected to ground\" xmlns=\"http://www.w3.org/2000/svg\">\n  <g stroke=\"currentColor\" stroke-width=\"2.2\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n    <!-- Word line -->\n    <line x1=\"36\" y1=\"54\" x2=\"290\" y2=\"54\"/>\n    <!-- Bit line -->\n    <line x1=\"126\" y1=\"20\" x2=\"126\" y2=\"196\"/>\n    <!-- Gate connection -->\n    <line x1=\"196\" y1=\"54\" x2=\"196\" y2=\"86\"/>\n    <circle cx=\"196\" cy=\"54\" r=\"3.5\" fill=\"currentColor\"/>\n    <!-- MOSFET gate and channel -->\n    <line x1=\"170\" y1=\"86\" x2=\"222\" y2=\"86\" stroke-width=\"3\"/>\n    <line x1=\"170\" y1=\"96\" x2=\"222\" y2=\"96\" stroke-width=\"2\"/>\n    <!-- Source/Drain leads -->\n    <polyline points=\"126,120 172,120 172,96\"/>\n    <circle cx=\"126\" cy=\"120\" r=\"3.5\" fill=\"currentColor\"/>\n    <polyline points=\"220,96 220,120 290,120 290,142\"/>\n    <!-- Capacitor plates -->\n    <line x1=\"266\" y1=\"142\" x2=\"314\" y2=\"142\" stroke-width=\"3\"/>\n    <line x1=\"266\" y1=\"154\" x2=\"314\" y2=\"154\" stroke-width=\"3\"/>\n    <!-- Ground -->\n    <line x1=\"290\" y1=\"154\" x2=\"290\" y2=\"178\"/>\n    <line x1=\"274\" y1=\"178\" x2=\"306\" y2=\"178\"/>\n    <line x1=\"280\" y1=\"186\" x2=\"300\" y2=\"186\"/>\n    <line x1=\"285\" y1=\"194\" x2=\"295\" y2=\"194\"/>\n  </g>\n  <g fill=\"currentColor\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"13\" font-weight=\"700\">\n    <text x=\"36\" y=\"42\">Word line (Select)</text>\n    <text x=\"116\" y=\"16\" text-anchor=\"end\">Bit line</text>\n    <text x=\"196\" y=\"76\" text-anchor=\"middle\" font-size=\"12\" fill=\"var(--text-muted)\">T1</text>\n    <text x=\"322\" y=\"153\">C</text>\n  </g>\n</svg>"
        }
    },
    {"id":"sys-0190",
        "question": "What does binary encoding mean?",
        "options": [
            "All information, both data and instructions, appear as digital sequences in which only two numbers are used 0 and 1.",
            "The program consisting of commands is stored in memory and is performed by the processor consecutively.",
            "Information words are located in numerated memory cells, and are identified by cells' numbers – addresses",
            "Instructions are represented in computer in a numerical form, and may be processed like usual numbers. Instructions, representing computer program, are stored together with data in the same memory."
        ],
        "correct": 0,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "Binary encoding represents information using sequences of 0 and 1.",
        "revision": 2
    },
    {"id":"sys-0191",
        "question": "Convert 10101100 to decimal",
        "options": [
            "168",
            "172",
            "192",
            "254"
        ],
        "correct": 1,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "10101100 = 128 + 32 + 8 + 4 = 172."
    },
    {"id":"sys-0192",
        "question": "Using one sign bit and four fractional bits, convert −0.1101 to two's complement.",
        "options": [
            "1.0011",
            "0.0011",
            "0.0010",
            "1.1110",
            "1.0010",
            "0.1110"
        ],
        "correct": 0,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "With one sign bit and four fractional bits, invert 0.1101 and add one least-significant unit to obtain 1.0011.",
        "revision": 2
    },
    {"id":"sys-0193",
        "question": "A flip-flop which is similar to SR flip-flop but with  the inputs are complements of each other is:",
        "options": [
            "D Flip-Flop",
            "T Flip-Flop",
            "J-K Flip-Flop"
        ],
        "correct": 0,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "A D flip-flop stores one data bit, equivalent to complementary set/reset inputs in the basic model."
    },
    {"id":"sys-0194",
        "question": "What element of a control unit is highlighted in the diagram?",
        "options": [
            "Indication Register",
            "Instruction Register",
            "Arithmetic and Logic Unit",
            "Index Register"
        ],
        "correct": 1,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "The highlighted block separates opcode and address fields from the fetched instruction, identifying the instruction register.",
        "diagram": {
            "kind": "svg",
            "caption": "Reconstructed diagram",
            "ariaLabel": "Control unit block diagram showing Memory and MBR feeding a highlighted register block whose opcode output goes to the Decoder and whose address output goes to the Address Unit",
            "svg": "<svg class=\"diagram-svg\" viewBox=\"0 0 560 206\" width=\"560\" height=\"206\" role=\"img\" aria-label=\"Control unit block diagram showing Memory and MBR feeding a highlighted register block whose opcode output goes to the Decoder and whose address output goes to the Address Unit\" xmlns=\"http://www.w3.org/2000/svg\">\n  <defs>\n    <marker id=\"arr194\" markerWidth=\"8\" markerHeight=\"8\" refX=\"7\" refY=\"4\" orient=\"auto\">\n      <polygon points=\"0,0 8,4 0,8\" fill=\"currentColor\"/>\n    </marker>\n  </defs>\n  <!-- Memory / MBR -->\n  <rect x=\"18\" y=\"76\" width=\"114\" height=\"54\" rx=\"8\" fill=\"var(--surface)\" stroke=\"currentColor\" stroke-width=\"2\"/>\n  <text x=\"75\" y=\"100\" text-anchor=\"middle\" fill=\"currentColor\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"12\" font-weight=\"700\">Memory /</text>\n  <text x=\"75\" y=\"117\" text-anchor=\"middle\" fill=\"currentColor\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"12\" font-weight=\"700\">MBR</text>\n\n  <!-- Highlighted block (?) -->\n  <rect x=\"182\" y=\"70\" width=\"118\" height=\"66\" rx=\"8\" fill=\"var(--accent-bg)\" stroke=\"var(--accent)\" stroke-width=\"2.8\"/>\n  <text x=\"241\" y=\"102\" text-anchor=\"middle\" fill=\"var(--accent-text)\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"22\" font-weight=\"700\">?</text>\n  <text x=\"241\" y=\"122\" text-anchor=\"middle\" fill=\"var(--accent-text)\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"10\" font-weight=\"600\">highlighted</text>\n\n  <!-- Decoder -->\n  <rect x=\"372\" y=\"24\" width=\"166\" height=\"52\" rx=\"8\" fill=\"var(--surface)\" stroke=\"currentColor\" stroke-width=\"2\"/>\n  <text x=\"455\" y=\"48\" text-anchor=\"middle\" fill=\"currentColor\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"12\" font-weight=\"700\">Opcode Decoder</text>\n  <text x=\"455\" y=\"64\" text-anchor=\"middle\" fill=\"var(--text-muted)\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"11\">-> Control Signals</text>\n\n  <!-- Address Unit -->\n  <rect x=\"372\" y=\"128\" width=\"166\" height=\"52\" rx=\"8\" fill=\"var(--surface)\" stroke=\"currentColor\" stroke-width=\"2\"/>\n  <text x=\"455\" y=\"159\" text-anchor=\"middle\" fill=\"currentColor\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"12\" font-weight=\"700\">Address Unit</text>\n\n  <!-- Arrows -->\n  <line x1=\"132\" y1=\"103\" x2=\"178\" y2=\"103\" stroke=\"currentColor\" stroke-width=\"2\" marker-end=\"url(#arr194)\"/>\n  <polyline points=\"300,88 336,88 336,50 368,50\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" marker-end=\"url(#arr194)\"/>\n  <polyline points=\"300,118 336,118 336,154 368,154\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" marker-end=\"url(#arr194)\"/>\n\n  <!-- Edge labels -->\n  <text x=\"336\" y=\"38\" text-anchor=\"middle\" fill=\"var(--text-muted)\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"11\">opcode</text>\n  <text x=\"336\" y=\"172\" text-anchor=\"middle\" fill=\"var(--text-muted)\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"11\">address</text>\n</svg>"
        }
    },
    {"id":"sys-0195",
        "question": "Which listed ROM technology includes electrically erasable flash memory?",
        "options": [
            "MROM",
            "PROM",
            "EPROM",
            "EEPROM"
        ],
        "correct": 3,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "Flash is a form of electrically erasable programmable read-only memory."
    },
    {"id":"sys-0196",
        "question": "What does memory homogeneity mean in the simplified stored-program model?",
        "options": [
            "All information, both data and instructions, appear as digital sequences in which only two numbers are used 0 and 1.",
            "Information words are located in numerated memory cells, and are identified by cells' numbers – addresses.",
            "The program consisting of commands is stored in memory and is performed by the processor consecutively.",
            "Instructions are represented in computer in a numerical form, and may be processed like usual numbers. Instructions, representing computer program, are stored together with data in the same memory."
        ],
        "correct": 3,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "Memory homogeneity in the stated stored-program model means instructions and data share memory.",
        "revision": 2
    },
    {"id":"sys-0197",
        "question": "This is a digital logic gate that is a basic one-input, one-output gate",
        "options": [
            "XOR Gate",
            "AND Gate",
            "OR Gate",
            "NOT Gate"
        ],
        "correct": 3,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "NOT is the standard one-input inversion gate."
    },
    {"id":"sys-0198",
        "question": "Hamming code is:",
        "options": [
            "A data encoding method for ROM",
            "A basis of an error correction mechanism",
            "A decoding method to calculate the memory cell address"
        ],
        "correct": 1,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "Hamming codes add parity bits to support error detection and correction."
    },
    {"id":"sys-0199",
        "question": "The timing diagram shown below is for:",
        "options": [
            "XOR Gate",
            "NAND Gate",
            "OR Gate",
            "AND Gate"
        ],
        "correct": 3,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "The output is high only during intervals when A and B are both high, so it is AND.",
        "diagram": {
            "kind": "svg",
            "caption": "Reconstructed diagram",
            "ariaLabel": "Logic gate timing diagram showing two input waveforms A and B and one output waveform Y across six equal time intervals",
            "svg": "<svg class=\"diagram-svg\" viewBox=\"0 0 520 190\" width=\"520\" height=\"190\" role=\"img\" aria-label=\"Logic gate timing diagram showing two input waveforms A and B and one output waveform Y across six equal time intervals\" xmlns=\"http://www.w3.org/2000/svg\">\n  <g stroke=\"var(--text-muted)\" stroke-width=\"1\" stroke-dasharray=\"4 4\" opacity=\"0.45\">\n    <line x1=\"80\" y1=\"20\" x2=\"80\" y2=\"164\"/>\n    <line x1=\"146\" y1=\"20\" x2=\"146\" y2=\"164\"/>\n    <line x1=\"212\" y1=\"20\" x2=\"212\" y2=\"164\"/>\n    <line x1=\"278\" y1=\"20\" x2=\"278\" y2=\"164\"/>\n    <line x1=\"344\" y1=\"20\" x2=\"344\" y2=\"164\"/>\n    <line x1=\"410\" y1=\"20\" x2=\"410\" y2=\"164\"/>\n    <line x1=\"476\" y1=\"20\" x2=\"476\" y2=\"164\"/>\n  </g>\n  <g fill=\"currentColor\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"15\" font-weight=\"700\">\n    <text x=\"28\" y=\"48\">A</text>\n    <text x=\"28\" y=\"98\">B</text>\n    <text x=\"28\" y=\"148\">Y</text>\n  </g>\n  <g fill=\"var(--text-muted)\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"11\" text-anchor=\"middle\">\n    <text x=\"113\" y=\"180\">t1</text>\n    <text x=\"179\" y=\"180\">t2</text>\n    <text x=\"245\" y=\"180\">t3</text>\n    <text x=\"311\" y=\"180\">t4</text>\n    <text x=\"377\" y=\"180\">t5</text>\n    <text x=\"443\" y=\"180\">t6</text>\n  </g>\n  <!-- A: 0 1 0 1 1 0 -->\n  <path d=\"M 80 54 L 146 54 L 146 26 L 212 26 L 212 54 L 278 54 L 278 26 L 410 26 L 410 54 L 476 54\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linejoin=\"round\"/>\n  <!-- B: 0 0 1 1 1 0 -->\n  <path d=\"M 80 104 L 212 104 L 212 76 L 410 76 L 410 104 L 476 104\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linejoin=\"round\"/>\n  <!-- Y: 0 0 0 1 1 0 -->\n  <path d=\"M 80 154 L 278 154 L 278 126 L 410 126 L 410 154 L 476 154\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2.8\" stroke-linejoin=\"round\"/>\n</svg>"
        }
    },
    {"id":"sys-0200",
        "question": "Which of the following pairs consists of two single-gate complete logic sets (universal gates)?",
        "options": [
            "XOR and XNOR",
            "NAND and NOR",
            "AND and OR",
            "OR and XOR"
        ],
        "correct": 1,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "NAND and NOR are each functionally complete on their own."
    },
    {"id":"sys-0201",
        "question": "What is the function of the highlighted part of the Control Unit?",
        "options": [
            "Address parts of instructions, forming the effective addresses of operands, and also prepares a next instruction address at implementation of branch instructions.",
            "Keeps the top of stack address, and its content is used for stack operations",
            "Next instruction reception from storage device and its holding during instruction cycle.",
            "To transform an operation code in a form providing the effective start of the microprogrammed automaton"
        ],
        "correct": 3,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "The highlighted opcode mapping block decodes the opcode to select the microprogram entry.",
        "diagram": {
            "kind": "svg",
            "caption": "Reconstructed diagram",
            "ariaLabel": "Control unit block diagram showing the Instruction Register sending its opcode field into a highlighted block connected to the Microprogrammed Automaton, while its address field goes to the Address Unit alongside the Stack Pointer",
            "svg": "<svg class=\"diagram-svg\" viewBox=\"0 0 580 216\" width=\"580\" height=\"216\" role=\"img\" aria-label=\"Control unit block diagram showing the Instruction Register sending its opcode field into a highlighted block connected to the Microprogrammed Automaton, while its address field goes to the Address Unit alongside the Stack Pointer\" xmlns=\"http://www.w3.org/2000/svg\">\n  <defs>\n    <marker id=\"arr202\" markerWidth=\"8\" markerHeight=\"8\" refX=\"7\" refY=\"4\" orient=\"auto\">\n      <polygon points=\"0,0 8,4 0,8\" fill=\"currentColor\"/>\n    </marker>\n  </defs>\n  <!-- Instruction Register -->\n  <rect x=\"18\" y=\"34\" width=\"128\" height=\"58\" rx=\"8\" fill=\"var(--surface)\" stroke=\"currentColor\" stroke-width=\"2\"/>\n  <text x=\"82\" y=\"59\" text-anchor=\"middle\" fill=\"currentColor\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"12\" font-weight=\"700\">Instruction</text>\n  <text x=\"82\" y=\"76\" text-anchor=\"middle\" fill=\"currentColor\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"12\" font-weight=\"700\">Register</text>\n\n  <!-- Highlighted block (?) -->\n  <rect x=\"206\" y=\"30\" width=\"126\" height=\"66\" rx=\"8\" fill=\"var(--accent-bg)\" stroke=\"var(--accent)\" stroke-width=\"2.8\"/>\n  <text x=\"269\" y=\"61\" text-anchor=\"middle\" fill=\"var(--accent-text)\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"22\" font-weight=\"700\">?</text>\n  <text x=\"269\" y=\"81\" text-anchor=\"middle\" fill=\"var(--accent-text)\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"10\" font-weight=\"600\">highlighted</text>\n\n  <!-- Microprogrammed Automaton -->\n  <rect x=\"386\" y=\"34\" width=\"176\" height=\"58\" rx=\"8\" fill=\"var(--surface)\" stroke=\"currentColor\" stroke-width=\"2\"/>\n  <text x=\"474\" y=\"59\" text-anchor=\"middle\" fill=\"currentColor\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"12\" font-weight=\"700\">Microprogrammed</text>\n  <text x=\"474\" y=\"76\" text-anchor=\"middle\" fill=\"currentColor\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"12\" font-weight=\"700\">Automaton</text>\n\n  <!-- Address Unit -->\n  <rect x=\"206\" y=\"138\" width=\"126\" height=\"54\" rx=\"8\" fill=\"var(--surface)\" stroke=\"currentColor\" stroke-width=\"2\"/>\n  <text x=\"269\" y=\"169\" text-anchor=\"middle\" fill=\"currentColor\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"12\" font-weight=\"700\">Address Unit</text>\n\n  <!-- Stack Pointer -->\n  <rect x=\"386\" y=\"138\" width=\"176\" height=\"54\" rx=\"8\" fill=\"var(--surface)\" stroke=\"currentColor\" stroke-width=\"2\"/>\n  <text x=\"474\" y=\"169\" text-anchor=\"middle\" fill=\"currentColor\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"12\" font-weight=\"700\">Stack Pointer</text>\n\n  <!-- Arrows -->\n  <line x1=\"146\" y1=\"63\" x2=\"202\" y2=\"63\" stroke=\"currentColor\" stroke-width=\"2\" marker-end=\"url(#arr202)\"/>\n  <line x1=\"332\" y1=\"63\" x2=\"382\" y2=\"63\" stroke=\"currentColor\" stroke-width=\"2\" marker-end=\"url(#arr202)\"/>\n  <polyline points=\"82,92 82,165 202,165\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" marker-end=\"url(#arr202)\"/>\n  <line x1=\"386\" y1=\"165\" x2=\"336\" y2=\"165\" stroke=\"currentColor\" stroke-width=\"2\" marker-end=\"url(#arr202)\"/>\n\n  <!-- Edge labels -->\n  <text x=\"174\" y=\"52\" text-anchor=\"middle\" fill=\"var(--text-muted)\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"11\">opcode</text>\n  <text x=\"142\" y=\"156\" text-anchor=\"middle\" fill=\"var(--text-muted)\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"11\">address</text>\n</svg>"
        }
    },
    {"id":"sys-0202",
        "question": "What is shown in the diagram?",
        "options": [
            "Demultiplexer",
            "Multiplexer",
            "N-Bit Parallel Adder",
            "Digital Comparator",
            "N-Bit Parallel Subtractor"
        ],
        "correct": 3,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "The greater, equal and less outputs identify a digital magnitude comparator.",
        "diagram": {
            "kind": "svg",
            "caption": "Reconstructed diagram",
            "ariaLabel": "Digital logic block with two n-bit inputs A and B on the left and three outputs labeled A greater than B, A equal to B, and A less than B on the right",
            "svg": "<svg class=\"diagram-svg\" viewBox=\"0 0 390 176\" width=\"390\" height=\"176\" role=\"img\" aria-label=\"Digital logic block with two n-bit inputs A and B on the left and three outputs labeled A greater than B, A equal to B, and A less than B on the right\" xmlns=\"http://www.w3.org/2000/svg\">\n  <rect x=\"130\" y=\"28\" width=\"124\" height=\"120\" rx=\"8\" fill=\"var(--surface)\" stroke=\"currentColor\" stroke-width=\"2.5\"/>\n  <text x=\"192\" y=\"96\" text-anchor=\"middle\" fill=\"var(--accent-text)\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"26\" font-weight=\"700\">?</text>\n  <g stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\">\n    <line x1=\"56\" y1=\"62\" x2=\"130\" y2=\"62\"/>\n    <line x1=\"84\" y1=\"70\" x2=\"96\" y2=\"54\" stroke-width=\"2\"/>\n    <line x1=\"56\" y1=\"114\" x2=\"130\" y2=\"114\"/>\n    <line x1=\"84\" y1=\"122\" x2=\"96\" y2=\"106\" stroke-width=\"2\"/>\n    <line x1=\"254\" y1=\"54\" x2=\"318\" y2=\"54\"/>\n    <line x1=\"254\" y1=\"88\" x2=\"318\" y2=\"88\"/>\n    <line x1=\"254\" y1=\"122\" x2=\"318\" y2=\"122\"/>\n  </g>\n  <g fill=\"currentColor\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"14\" font-weight=\"700\">\n    <text x=\"38\" y=\"67\" text-anchor=\"middle\">A</text>\n    <text x=\"38\" y=\"119\" text-anchor=\"middle\">B</text>\n    <text x=\"326\" y=\"59\">A &gt; B</text>\n    <text x=\"326\" y=\"93\">A = B</text>\n    <text x=\"326\" y=\"127\">A &lt; B</text>\n  </g>\n  <g fill=\"var(--text-muted)\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"11\" text-anchor=\"middle\">\n    <text x=\"90\" y=\"48\">n</text>\n    <text x=\"90\" y=\"100\">n</text>\n  </g>\n</svg>"
        }
    },
    {"id":"sys-0203",
        "question": "A digital computer architecture whose design is based on the concept of stored program computers where program data and instruction data are stored in the same memory",
        "options": [
            "Harvard architecture",
            "Von Neumann architecture"
        ],
        "correct": 1,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "The von Neumann model stores instructions and data in the same memory."
    },
    {"id":"sys-0204",
        "question": "Convert decimal 197 to hexadecimal",
        "options": [
            "3D",
            "8B",
            "F0",
            "C5"
        ],
        "correct": 3,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "197 = 12×16 + 5, which is C5."
    },
    {"id":"sys-0205",
        "question": "What type of transistor circuitry is shown in the diagram?",
        "options": [
            "CMOS Gate Circuitry",
            "Transistor-Transistor Logic (TTL)"
        ],
        "correct": 1,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "The multi-emitter input and bipolar totem-pole output identify TTL circuitry.",
        "diagram": {
            "kind": "svg",
            "caption": "Reconstructed diagram",
            "ariaLabel": "Transistor logic gate schematic with a multi-emitter bipolar junction transistor input stage Q1, a phase-splitter NPN transistor Q2, and a totem-pole output stage Q3, diode D1, and Q4 powered by +5V VCC",
            "svg": "<svg class=\"diagram-svg\" viewBox=\"0 0 460 284\" width=\"460\" height=\"284\" role=\"img\" aria-label=\"Transistor logic gate schematic with a multi-emitter bipolar junction transistor input stage Q1, a phase-splitter NPN transistor Q2, and a totem-pole output stage Q3, diode D1, and Q4 powered by +5V VCC\" xmlns=\"http://www.w3.org/2000/svg\">\n  <g stroke=\"currentColor\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n    <!-- +5V rail -->\n    <line x1=\"90\" y1=\"32\" x2=\"365\" y2=\"32\"/>\n    <!-- GND rail -->\n    <line x1=\"185\" y1=\"248\" x2=\"365\" y2=\"248\"/>\n    <line x1=\"275\" y1=\"248\" x2=\"275\" y2=\"262\"/>\n    <line x1=\"261\" y1=\"262\" x2=\"289\" y2=\"262\"/>\n    <line x1=\"267\" y1=\"269\" x2=\"283\" y2=\"269\"/>\n    <line x1=\"272\" y1=\"276\" x2=\"278\" y2=\"276\"/>\n\n    <!-- R1 to Q1 base -->\n    <line x1=\"120\" y1=\"32\" x2=\"120\" y2=\"54\"/>\n    <rect x=\"112\" y=\"54\" width=\"16\" height=\"36\" rx=\"2\" fill=\"var(--surface)\"/>\n    <line x1=\"120\" y1=\"90\" x2=\"120\" y2=\"120\"/>\n\n    <!-- Q1 multi-emitter NPN (base horizontal, collectors right, two emitters left) -->\n    <line x1=\"98\" y1=\"120\" x2=\"142\" y2=\"120\" stroke-width=\"3\"/>\n    <!-- Emitter A -->\n    <polyline points=\"108,120 92,140 50,140\"/>\n    <!-- Emitter B -->\n    <polyline points=\"108,120 92,162 50,162\"/>\n    <!-- Q1 Collector to Q2 Base -->\n    <polyline points=\"132,120 148,140 198,140\"/>\n\n    <!-- R2 to Q2 collector -->\n    <line x1=\"226\" y1=\"32\" x2=\"226\" y2=\"54\"/>\n    <rect x=\"218\" y=\"54\" width=\"16\" height=\"36\" rx=\"2\" fill=\"var(--surface)\"/>\n    <line x1=\"226\" y1=\"90\" x2=\"226\" y2=\"122\"/>\n\n    <!-- Q2 phase-splitter NPN -->\n    <line x1=\"198\" y1=\"122\" x2=\"198\" y2=\"158\" stroke-width=\"3\"/>\n    <line x1=\"198\" y1=\"132\" x2=\"226\" y2=\"122\"/>\n    <line x1=\"198\" y1=\"148\" x2=\"226\" y2=\"160\"/>\n    <line x1=\"226\" y1=\"160\" x2=\"226\" y2=\"194\"/>\n\n    <!-- R3 from Q2 emitter to GND -->\n    <rect x=\"218\" y=\"194\" width=\"16\" height=\"34\" rx=\"2\" fill=\"var(--surface)\"/>\n    <line x1=\"226\" y1=\"228\" x2=\"226\" y2=\"248\"/>\n\n    <!-- Node Q2 collector -> Q3 base -->\n    <circle cx=\"226\" cy=\"108\" r=\"3\" fill=\"currentColor\"/>\n    <line x1=\"226\" y1=\"108\" x2=\"312\" y2=\"108\"/>\n\n    <!-- R4 to Q3 collector -->\n    <line x1=\"340\" y1=\"32\" x2=\"340\" y2=\"48\"/>\n    <rect x=\"332\" y=\"48\" width=\"16\" height=\"32\" rx=\"2\" fill=\"var(--surface)\"/>\n    <line x1=\"340\" y1=\"80\" x2=\"340\" y2=\"92\"/>\n\n    <!-- Q3 upper NPN -->\n    <line x1=\"312\" y1=\"92\" x2=\"312\" y2=\"124\" stroke-width=\"3\"/>\n    <line x1=\"312\" y1=\"102\" x2=\"340\" y2=\"92\"/>\n    <line x1=\"312\" y1=\"116\" x2=\"340\" y2=\"126\"/>\n    <line x1=\"340\" y1=\"126\" x2=\"340\" y2=\"142\"/>\n\n    <!-- Diode D1 -->\n    <polygon points=\"330,142 350,142 340,158\" fill=\"var(--surface)\"/>\n    <line x1=\"330\" y1=\"158\" x2=\"350\" y2=\"158\"/>\n    <line x1=\"340\" y1=\"158\" x2=\"340\" y2=\"192\"/>\n\n    <!-- Output Y node -->\n    <circle cx=\"340\" cy=\"175\" r=\"3\" fill=\"currentColor\"/>\n    <line x1=\"340\" y1=\"175\" x2=\"404\" y2=\"175\"/>\n\n    <!-- Node Q2 emitter -> Q4 base -->\n    <circle cx=\"226\" cy=\"184\" r=\"3\" fill=\"currentColor\"/>\n    <polyline points=\"226,184 274,184 274,210 312,210\"/>\n\n    <!-- Q4 lower NPN -->\n    <line x1=\"312\" y1=\"194\" x2=\"312\" y2=\"226\" stroke-width=\"3\"/>\n    <line x1=\"312\" y1=\"202\" x2=\"340\" y2=\"192\"/>\n    <line x1=\"312\" y1=\"218\" x2=\"340\" y2=\"228\"/>\n    <line x1=\"340\" y1=\"228\" x2=\"340\" y2=\"248\"/>\n  </g>\n  <g fill=\"currentColor\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"13\" font-weight=\"700\">\n    <text x=\"226\" y=\"20\" text-anchor=\"middle\">+5V (VCC)</text>\n    <text x=\"36\" y=\"145\" text-anchor=\"middle\">A</text>\n    <text x=\"36\" y=\"167\" text-anchor=\"middle\">B</text>\n    <text x=\"416\" y=\"180\">Y</text>\n  </g>\n  <g fill=\"var(--text-muted)\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"11\">\n    <text x=\"140\" y=\"76\">R1</text>\n    <text x=\"146\" y=\"114\">Q1</text>\n    <text x=\"246\" y=\"76\">R2</text>\n    <text x=\"246\" y=\"215\">R3</text>\n    <text x=\"206\" y=\"102\">Q2</text>\n    <text x=\"358\" y=\"68\">R4</text>\n    <text x=\"356\" y=\"112\">Q3</text>\n    <text x=\"356\" y=\"155\">D1</text>\n    <text x=\"356\" y=\"216\">Q4</text>\n    <text x=\"180\" y=\"264\">GND</text>\n  </g>\n</svg>"
        }
    },
    {"id":"sys-0206",
        "question": "Digital computer architecture whose design is based on the concept where there are separate storage and separate buses (signal path) for instruction and data.",
        "options": [
            "Harvard architecture",
            "Von Neumann architecture"
        ],
        "correct": 0,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "A classical Harvard design separates instruction and data stores and paths."
    },
    {"id":"sys-0207",
        "question": "Which input combination is prohibited for an active-high NOR SR latch?",
        "options": [
            "S=R=1",
            "S=R=0",
            "S=1, R=0",
            "S=0, R=1"
        ],
        "correct": 0,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "Both active-high NOR latch inputs asserted is the prohibited combination."
    },
    {"id":"sys-0208",
        "question": "Convert decimal 168 to binary",
        "options": [
            "10101000",
            "10111000",
            "11101011",
            "10101001"
        ],
        "correct": 0,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "168 = 128 + 32 + 8, giving 10101000."
    },
    {"id":"sys-0209",
        "question": "What does the principle of programmed control mean?",
        "options": [
            "All information, both data and instructions, appear as digital sequences in which only two numbers are used 0 and 1",
            "Instructions are represented in computer in a numerical form, and may be processed like usual numbers. Instructions, representing computer program, are stored together with data in the same memory",
            "Information words are located in numerated memory cells, and are identified by cells' numbers – addresses",
            "The program consisting of commands is stored in memory and is performed by the processor consecutively"
        ],
        "correct": 3,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "Programmed control executes stored instructions according to the program flow, including branches.",
        "revision": 2
    },
    {"id":"sys-0210",
        "question": "Which cache level is commonly shared among cores in a typical multicore processor?",
        "options": [
            "L2",
            "L3",
            "L1"
        ],
        "correct": 1,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "In a common multilevel design L3 is shared among cores; actual sharing varies.",
        "revision": 2
    }
];

// Preserved source items excluded from scoring.
const excludedQuestions = [
    {
        "originalNumber": 201,
        "question": "Which are subtraction operations with overflow?",
        "options": [
            "a. c",
            "b. f",
            "c. b",
            "d. e",
            "e. a",
            "f. d"
        ],
        "correct": 0,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "Subtraction overflow occurs when the result cannot be represented in the available bit width, requiring flag detection in arithmetic operations.",
        "reason": "Excluded from scored quiz: the six subtraction operations labeled a through f are missing from the source material and cannot be reconstructed with confidence from the options alone."
    }
];
