    const quizData = [
    {"id":"sys-0001",
        "question": "According to the course introduction, what is Part 1 of the course plan?",
        "options": [
            "Computer Logic and Circuitry",
            "Computer Intercommunication",
            "External Memory Systems",
            "Operating System Design"
        ],
        "correct": 0,
        "category": "Course Intro",
        "type": "single",
        "explanation": "The introduction presentation lists Part 1 as Computer Logic and Circuitry, followed by instruction set and hardware programming, and then computer intercommunication."
    },
    {"id":"sys-0002",
        "question": "What kind of signals do digital computers process directly?",
        "options": [
            "Only continuous analog signals",
            "Only digital signals",
            "Only optical signals",
            "Only acoustic signals"
        ],
        "correct": 1,
        "category": "Course Intro",
        "type": "single",
        "explanation": "Digital computers represent and process information using discrete signal levels."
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
        "explanation": "Both the introduction presentation and the first conspect explain that analog information must be transformed into a discrete form, that is, digitized."
    },
    {"id":"sys-0004",
        "question": "Which person is most strongly associated in the course materials with the stored-program computer concept?",
        "options": [
            "Blaise Pascal",
            "George Boole",
            "John von Neumann",
            "Herman Hollerith"
        ],
        "correct": 2,
        "category": "Course Intro",
        "type": "single",
        "explanation": "The first handout attributes the stored-program computer concept to the ENIAC designers, most notably John von Neumann."
    },
    {"id":"sys-0005",
        "question": "In the von Neumann proposal summarized in the course material, which three main parts form the computer architecture?",
        "options": [
            "CPU, cache, and compiler",
            "CPU, memory, and a connecting device or data bus",
            "ALU, input device, and output device",
            "Registers, disk, and operating system"
        ],
        "correct": 1,
        "category": "Course Intro",
        "type": "single",
        "explanation": "The materials describe three main parts: CPU, memory, and a connecting device that can transmit a single data word at a time between them."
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
        "explanation": "Von Neumann architecture stores instructions and data in the same memory, while Harvard architecture separates them."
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
        "explanation": "The arithmetic handout defines a positional system as one in which a digit value depends on both its own value and its position."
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
        "explanation": "The radix is defined as the number of various digits used in the positional system."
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
        "explanation": "The handout states that a binary digit is called a bit."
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
        "explanation": "Since 8 = 2^3, each octal digit maps to a three-bit binary group."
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
        "explanation": "Since 16 = 2^4, each hexadecimal digit maps to a four-bit binary group."
    },
    {"id":"sys-0012",
        "question": "Which limitation of the Roman numeral system is explicitly mentioned in the materials?",
        "options": [
            "It lacks positional place values",
            "It lacks a symbol for zero and convenient fractions",
            "It uses a distinct symbol for every integer",
            "It has no symbols for positive integers"
        ],
        "correct": 1,
        "category": "Number Systems",
        "type": "single",
        "explanation": "The course notes state that the Roman system lacks a zero symbol and ordinary or decimal fractions, which makes it unsuitable for digital computing."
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
        "explanation": "The logic handout defines Boolean functions over arguments that may take values only from the set {0, 1}."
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
        "explanation": "The handout states that all n-bit binary combinations are listed, so a truth table has 2^n rows."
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
        "explanation": "The NOT or inversion function complements the input, so 0 becomes 1."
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
        "explanation": "The truth table in the notes shows conjunction equals 1 only for input pair 1 and 1."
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
        "explanation": "The XOR truth table shows output 1 for 0,1 and 1,0, meaning the inputs differ."
    },
    {"id":"sys-0018",
        "question": "Which set is identified in the notes as the common Boolean basis?",
        "options": [
            "NOT, AND, OR",
            "XOR, NAND, NOR",
            "ADD, SUB, MUL",
            "SHIFT, ROTATE, MASK"
        ],
        "correct": 0,
        "category": "Boolean Logic",
        "type": "single",
        "explanation": "The handout says the most common full-function set is the Boolean basis containing NOT, AND, and OR."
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
        "explanation": "The functional organization notes describe the program counter as the binary counter that keeps the address of the next instruction."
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
        "explanation": "The instruction register receives the instruction fetched from memory and holds it during execution."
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
        "explanation": "Both the functional organization and control-unit notes describe the stack pointer as storing the address of the top of stack."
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
        "explanation": "The flags register stores status bits such as zero, sign, carry, and overflow resulting from arithmetic or logic operations."
    },
    {"id":"sys-0023",
        "question": "In the control-unit notes, what is a microoperation?",
        "options": [
            "A sequence of complete machine instructions",
            "An elementary action executed during one synchronization cycle",
            "A high-level action spanning an entire program",
            "A transfer to a device driver"
        ],
        "correct": 1,
        "category": "Control Unit",
        "type": "single",
        "explanation": "A microoperation is defined as an elementary action executed during one clock or synchronization cycle."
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
        "explanation": "The control-unit handout defines the sequence of microinstructions implementing an instruction cycle as a microprogram."
    },
    {"id":"sys-0025",
        "question": "Which of the following is listed as an input to the microprogrammed automaton?",
        "options": [
            "Clock signal",
            "The contents of an output data register",
            "The address of a cache line",
            "The value of an arithmetic result"
        ],
        "correct": 0,
        "category": "Control Unit",
        "type": "single",
        "explanation": "The MPA input list in the notes includes the clock, instruction register, flags, and control signals from the control bus."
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
        "explanation": "The notes state that hardwired and microprogrammed approaches differ in how the control signal creator is realized."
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
        "explanation": "The memory notes define random access as access in which the time to reach a location is constant and independent of prior accesses."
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
        "explanation": "Associative memory compares contents and retrieves a word based on matching data rather than a supplied address."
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
        "explanation": "The notes define access time as the time from presenting an address until data are written or made available."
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
        "explanation": "The handout defines cycle time as access time plus any extra time required before the next access can start."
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
        "explanation": "Volatile memory loses stored information when electrical power is removed."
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
        "explanation": "The notes explicitly identify nonerasable semiconductor memory as read-only memory, or ROM."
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
        "explanation": "The external memory chapter says disk data are organized in a concentric set of rings called tracks."
    },
    {"id":"sys-0034",
        "question": "In the illustrated disk-track format example, how much user data does each sector hold?",
        "options": [
            "64 bytes",
            "128 bytes",
            "512 bytes",
            "4096 words"
        ],
        "correct": 2,
        "category": "External Memory",
        "type": "single",
        "explanation": "In the example format, each sector stores 512 bytes of user data plus additional control information."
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
        "explanation": "With CAV, individual blocks can be directly addressed by track and sector, enabling fast positioning and access."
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
        "explanation": "Multiple zone recording allows tracks farther from the center to hold more bits, increasing overall storage capacity."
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
        "explanation": "The chapter lists several benefits of glass substrates, including reduced surface defects and the ability to support lower fly heights."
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
        "explanation": "The MR sensor has electrical resistance that depends on the direction of magnetization of the medium moving under it."
    },
    {"id":"sys-0039",
        "question": "Which statement matches a RISC characteristic from the ISA presentation?",
        "options": [
            "Instructions generally require many microinstructions",
            "Instructions are simple, often one word, and aimed at fast execution",
            "Most operations use memory-to-memory operands",
            "Instruction length must vary with each opcode"
        ],
        "correct": 1,
        "category": "ISA",
        "type": "single",
        "explanation": "The presentation describes RISC as using simpler instructions, often fitting in one word and targeting fast execution, often one clock cycle."
    },
    {"id":"sys-0040",
        "question": "Which statement matches a CISC characteristic from the ISA presentation?",
        "options": [
            "Instructions are always fixed at one word",
            "It uses only register-to-register operations",
            "It relies on more complex instructions that may take more than one clock cycle",
            "Its instruction set excludes complex addressing modes"
        ],
        "correct": 2,
        "category": "ISA",
        "type": "single",
        "explanation": "The CISC slides describe complex instructions, more complex decoding, variable or larger instruction sizes, and execution that may take more than one cycle."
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
        "explanation": "The SPI slides list MOSI, MISO, SCLK, and SS or CS as the basic signal lines."
    },
    {"id":"sys-0042",
        "question": "Why is SPI communication always initiated by the master?",
        "options": [
            "Only the master can generate the clock signal",
            "Only the master can receive data",
            "The slave generates the clock before selection",
            "SPI uses an independently timed asynchronous frame"
        ],
        "correct": 0,
        "category": "I/O Interfaces",
        "type": "single",
        "explanation": "The presentation states that SPI is always initiated by the master because the master configures and generates the clock signal."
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
        "explanation": "Separate MOSI and MISO lines allow SPI to support full-duplex communication."
    },
    {"id":"sys-0044",
        "question": "How many modes or stages of UART communication are listed in the presentation?",
        "options": [
            "3",
            "4",
            "5",
            "8"
        ],
        "correct": 2,
        "category": "I/O Interfaces",
        "type": "single",
        "explanation": "The UART presentation lists five stages: initialization, transmitting characters, transmitting strings, receiving characters, and receiving strings."
    },
    {"id":"sys-0045",
        "question": "In the UART transmit example, what flag is checked before sending a character?",
        "options": [
            "RXEN0",
            "UDRE0",
            "SCLK",
            "MISO"
        ],
        "correct": 1,
        "category": "I/O Interfaces",
        "type": "single",
        "explanation": "The putc routine waits for the transmit buffer to become empty by checking the UDRE0 bit."
    },
    {"id":"sys-0046",
        "question": "Why does the presentation load 2 * myStr into the Z pointer before calling puts?",
        "options": [
            "Because the string contains two copies",
            "Because program memory is word addressed",
            "Because UART frames use two stop bits",
            "Because the Z pointer holds a byte address in this example"
        ],
        "correct": 1,
        "category": "I/O Interfaces",
        "type": "single",
        "explanation": "The UART presentation explains that program memory is word addressed, so the label address is multiplied by two when loading Z."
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
        "explanation": "The presentation states that every data transmission includes a transmitter, a receiver, and a transmission medium."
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
        "explanation": "The slide explicitly says that protocols describe transmission rules."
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
        "explanation": "Simplex mode is defined as one-way or unidirectional communication."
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
        "explanation": "Half-duplex supports two-way communication, but not simultaneously."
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
        "explanation": "Full-duplex is bi-directional and allows data to flow in both directions at the same time."
    },
    {"id":"sys-0052",
        "question": "What distinguishes synchronous transmission in the presentation?",
        "options": [
            "Each bit has its own start and stop bit",
            "Bits are sent without start/stop bits or gaps, paced by the same clock",
            "Each character uses independent start and stop framing",
            "The receiver derives timing solely from start bits"
        ],
        "correct": 1,
        "category": "Intercommunications",
        "type": "single",
        "explanation": "The slides describe synchronous communication as sending bits without start/stop bits or gaps, with sender and receiver paced by the same clock."
    },
    {"id":"sys-0053",
        "question": "What distinguishes asynchronous transmission in the presentation?",
        "options": [
            "It relies on a continuously shared clock line",
            "It introduces start and stop bits into the message",
            "It uses a common clock without per-character framing",
            "It sends each character on a separate wire"
        ],
        "correct": 1,
        "category": "Intercommunications",
        "type": "single",
        "explanation": "The asynchronous mode slide states that a start bit and a stop bit are introduced during transmission."
    },
    {"id":"sys-0054",
        "question": "What is one stated advantage of serial transmission?",
        "options": [
            "It requires one data wire per bit",
            "It is reliable for long-distance transmission",
            "It transfers all bits of a word in one clock",
            "It eliminates the need for timing recovery"
        ],
        "correct": 1,
        "category": "Intercommunications",
        "type": "single",
        "explanation": "The serial transmission slide notes that it is reliable and suitable for long-distance data transmission."
    },
    {"id":"sys-0055",
        "question": "For n-bit parallel transmission, how many transmission lines are needed according to the slides?",
        "options": [
            "1",
            "2",
            "n",
            "n / 2"
        ],
        "correct": 2,
        "category": "Intercommunications",
        "type": "single",
        "explanation": "The presentation states that for n bits, n transmission lines are required in parallel transmission."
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
        "explanation": "The line-coding slide defines line coding as converting digital data into digital signals."
    },
    {"id":"sys-0057",
        "question": "In the presentation, bitrate refers to what?",
        "options": [
            "The number of signal elements sent per second",
            "The number of data elements sent per second",
            "The number of transmission lines",
            "The number of start bits per byte"
        ],
        "correct": 1,
        "category": "Intercommunications",
        "type": "single",
        "explanation": "The slide defines data rate as the number of data elements sent in one second, measured in bits per second or bitrate."
    },
    {"id":"sys-0058",
        "question": "In the presentation, baudrate refers to what?",
        "options": [
            "The number of data elements sent per second",
            "The number of signal elements sent per second",
            "The number of CPU instructions per second",
            "The number of registers used by the UART"
        ],
        "correct": 1,
        "category": "Intercommunications",
        "type": "single",
        "explanation": "The slide defines signal rate as the number of signal elements sent in one second, measured in baud."
    },
    {"id":"sys-0059",
        "question": "What is the role of an assembler according to the AVR ASM introduction?",
        "options": [
            "It converts assembly language source into machine-readable object code",
            "It converts machine code back into assembly source",
            "It combines object files into an executable",
            "It translates high-level source into assembly"
        ],
        "correct": 0,
        "category": "AVR ASM",
        "type": "single",
        "explanation": "The AVR ASM presentation explains that the assembler converts assembly-language source code into object code that the processor can execute."
    },
    {"id":"sys-0060",
        "question": "What does the presentation say assemblers essentially perform?",
        "options": [
            "A many-to-one translation of complete programs",
            "A one-to-one translation of mnemonics and operands into machine code",
            "A translation from machine code to source",
            "A link step that resolves external symbols"
        ],
        "correct": 1,
        "category": "AVR ASM",
        "type": "single",
        "explanation": "The slide says assemblers essentially perform a one-to-one translation of instruction mnemonics and operands into machine code."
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
        "explanation": "The presentation states that .cseg marks what follows as part of the code segment and places it in flash memory."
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
        "explanation": "The .org directive sets the assembler location counter. Code at the reset vector can be entered on reset, subject to the device configuration."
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
        "explanation": "The AVR slides state that ldi loads an 8-bit constant into one of the general-purpose working registers between 16 and 31."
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
        "explanation": "The presentation explicitly notes that out cannot take an immediate constant; the value must first be loaded into a working register."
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
        "explanation": "The slide explains that defining a label and jumping back to it with rjmp creates an infinite loop."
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
        "explanation": "The slide describes the status register as an 8-bit register in the microcontroller's I/O memory space."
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
        "explanation": "The slide states that the Sign Flag is the exclusive OR of the Negative and Two's Complement Overflow flags."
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
        "explanation": "The presentation shows sei for enabling interrupts and cli for disabling them."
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
        "explanation": "The BST and BLD instructions transfer a bit between a register and the T flag."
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
        "explanation": "The cp instruction is described as comparing two registers to set status flags while leaving the register values unchanged."
    },
    {"id":"sys-0071",
        "question": "When should cpc be used according to the slides?",
        "options": [
            "When comparing values that span more than one byte",
            "When comparing a register to an immediate value only",
            "When writing to an I/O register",
            "When enabling interrupts"
        ],
        "correct": 0,
        "category": "AVR Status",
        "type": "single",
        "explanation": "The presentation says cpc compares with carry and is used when more than one byte must be compared."
    },
    {"id":"sys-0072",
        "question": "Which two main types of control unit are listed in the control-units presentation?",
        "options": [
            "Analog and digital",
            "Hardwired and microprogrammed",
            "Static and dynamic",
            "Sequential and associative"
        ],
        "correct": 1,
        "category": "Control Unit Slides",
        "type": "single",
        "explanation": "The presentation lists hardwired and micro programmable control units as the two main types."
    },
    {"id":"sys-0073",
        "question": "What is the main limitation of a hardwired control unit according to the slides?",
        "options": [
            "It cannot fetch instructions",
            "Its signal-generation method cannot be modified without physically changing the circuit",
            "It requires a writable control store",
            "Its control signals are selected by software at runtime"
        ],
        "correct": 1,
        "category": "Control Unit Slides",
        "type": "single",
        "explanation": "The hardwired-control slide says the signal-generation method cannot be modified without physical changes to the circuit structure."
    },
    {"id":"sys-0074",
        "question": "In a microprogrammed control unit, what does the opcode provide according to the presentation?",
        "options": [
            "The initial address of a microprogram in the control store",
            "The size of main memory",
            "The current stack pointer value",
            "The address of the next user data word"
        ],
        "correct": 0,
        "category": "Control Unit Slides",
        "type": "single",
        "explanation": "The slides state that the opcode is not directly decoded into control signals, but gives the initial address of a microprogram in the control store."
    },
    {"id":"sys-0075",
        "question": "Which extra memory is mentioned in the two-level microprogrammed control unit?",
        "options": [
            "Cache-tag memory",
            "Nano-instruction memory",
            "Video memory",
            "Parity-only memory"
        ],
        "correct": 1,
        "category": "Control Unit Slides",
        "type": "single",
        "explanation": "The two-level control-store slide mentions a nano-instruction memory containing combinations of control signals."
    },
    {"id":"sys-0076",
        "question": "Which control-unit type is described as faster in operation in the comparison table?",
        "options": [
            "Microprogrammed only",
            "Hardwired",
            "Both are always equal",
            "Two-level control store only"
        ],
        "correct": 1,
        "category": "Control Unit Slides",
        "type": "single",
        "explanation": "The comparison table marks hardwired control units as fast, while microprogrammed units are slower due to microcode decoding."
    },
    {"id":"sys-0077",
        "question": "How large is the instruction register in the basic-computer example from the control-unit presentation?",
        "options": [
            "8 bits",
            "12 bits",
            "16 bits",
            "32 bits"
        ],
        "correct": 2,
        "category": "Control Unit Slides",
        "type": "single",
        "explanation": "The presentation explicitly says the instruction register of the basic computer is 16 bits."
    },
    {"id":"sys-0078",
        "question": "In the presented instruction format, what does the mode field indicate?",
        "options": [
            "How the operand address is determined",
            "How many ALUs are enabled",
            "Which memory bank holds the opcode",
            "How many bytes the instruction occupies"
        ],
        "correct": 0,
        "category": "Control Unit Slides",
        "type": "single",
        "explanation": "The slide states that the mode field indicates how the memory address of the operand is determined."
    },
    {"id":"sys-0079",
        "question": "For a register-reference instruction in the control-unit slide deck, what is the opcode?",
        "options": [
            "000",
            "101",
            "111",
            "Depends on the register"
        ],
        "correct": 2,
        "category": "Control Unit Slides",
        "type": "single",
        "explanation": "The presentation states that the opcode for a register-reference instruction is always 111."
    },
    {"id":"sys-0080",
        "question": "For an input-output instruction in the same presentation, what is the value of the last bit?",
        "options": [
            "It is always 0",
            "It is always 1",
            "It alternates with each instruction",
            "It is determined by the accumulator"
        ],
        "correct": 1,
        "category": "Control Unit Slides",
        "type": "single",
        "explanation": "The I/O instruction format slide says the last bit specifies the addressing mode and is always 1."
    },
    {"id":"sys-0081",
        "question": "Moving from top to bottom of the memory hierarchy, what happens to capacity according to the internal-memory presentation?",
        "options": [
            "It decreases",
            "It stays fixed",
            "It increases",
            "It becomes zero"
        ],
        "correct": 2,
        "category": "Memory Slides",
        "type": "single",
        "explanation": "The slide says that from top to bottom in the memory hierarchy, capacity increases."
    },
    {"id":"sys-0082",
        "question": "Moving from top to bottom of the memory hierarchy, what happens to cost per bit?",
        "options": [
            "It increases",
            "It decreases",
            "It becomes random",
            "It always doubles"
        ],
        "correct": 1,
        "category": "Memory Slides",
        "type": "single",
        "explanation": "The slide explicitly lists decreasing cost per bit as one of the top-to-bottom trends in the hierarchy."
    },
    {"id":"sys-0083",
        "question": "What is cache memory according to the presentation?",
        "options": [
            "A storage device that retains data without power",
            "A chip-based component that makes retrieving data from memory more efficient",
            "A register that holds the current instruction",
            "A translation table for virtual addresses"
        ],
        "correct": 1,
        "category": "Memory Slides",
        "type": "single",
        "explanation": "The internal-memory presentation defines cache memory as a chip-based component that makes retrieving data from memory more efficient."
    },
    {"id":"sys-0084",
        "question": "What is main memory in the internal-memory presentation?",
        "options": [
            "Storage locations directly accessible by the processor",
            "Any removable USB drive",
            "Only the CPU's general-purpose registers",
            "Only read-only firmware storage"
        ],
        "correct": 0,
        "category": "Memory Slides",
        "type": "single",
        "explanation": "The slide defines main memory as storage locations directly accessible by the processor."
    },
    {"id":"sys-0085",
        "question": "What does RAID stand for in the internal-memory presentation?",
        "options": [
            "Rapid Access Integrated Drive",
            "Redundant Array of Independent Disks",
            "Register Arithmetic Interrupt Decoder",
            "Random Array of Internal Data"
        ],
        "correct": 1,
        "category": "Memory Slides",
        "type": "single",
        "explanation": "The slide expands RAID as Redundant Array of Independent Disks."
    },
    {"id":"sys-0086",
        "question": "Which physical types of memory are listed in the internal-memory presentation?",
        "options": [
            "Semiconductor, magnetic, optical",
            "Electronic, hydraulic, optical",
            "Mechanical, magnetic, optical",
            "Semiconductor, magnetic, mechanical"
        ],
        "correct": 0,
        "category": "Memory Slides",
        "type": "single",
        "explanation": "The physical-types slide lists semiconductor, magnetic, and optical memory."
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
        "explanation": "A conventional DRAM cell uses a transistor and a capacitor to store a bit."
    },
    {"id":"sys-0088",
        "question": "Which statement matches SRAM in the presentation?",
        "options": [
            "It is the usual large-capacity main-memory technology",
            "It is used as cache memory and is the fastest among the listed memories",
            "It requires periodic capacitor refresh",
            "It stores data on magnetic media"
        ],
        "correct": 1,
        "category": "Memory Slides",
        "type": "single",
        "explanation": "The slides state that SRAM is used as cache memory and is the fastest among the listed memories."
    },
    {"id":"sys-0089",
        "question": "Which statement matches DRAM in the presentation?",
        "options": [
            "It is typically used for CPU caches without refresh",
            "It is used as main memory and uses capacitors that must be recharged periodically",
            "It stores bits in magnetic domains",
            "It uses only cross-coupled inverter cells"
        ],
        "correct": 1,
        "category": "Memory Slides",
        "type": "single",
        "explanation": "The DRAM slide says the memory cells are made using capacitors and data must be refreshed periodically, and DRAM is used as main memory."
    },
    {"id":"sys-0090",
        "question": "In the RAM block-addressing scheme, what do the higher two address bits contain?",
        "options": [
            "The parity code",
            "The bank number",
            "The byte offset within the bank",
            "The sign bit"
        ],
        "correct": 1,
        "category": "Memory Slides",
        "type": "single",
        "explanation": "In the block-addressing arrangement, the higher address bits select the memory bank."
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
        "explanation": "Hamming-code comparison checks the stored check bits against newly computed check bits bit by bit using exclusive OR to form the syndrome."
    },
    {"id":"sys-0092",
        "question": "In the operational-units presentation, the ALU in modern computers is divided into which two parts?",
        "options": [
            "Input Unit and Output Unit",
            "Arithmetic Unit and Logic Unit",
            "Cache Unit and Bus Unit",
            "Instruction Unit and Decoder Unit"
        ],
        "correct": 1,
        "category": "Operational Units",
        "type": "single",
        "explanation": "The slide states that the ALU is divided into the Arithmetic Unit and the Logic Unit."
    },
    {"id":"sys-0093",
        "question": "Which of the following is listed as an ALU function?",
        "options": [
            "Address translation",
            "Bit shift operations",
            "Interrupt prioritization",
            "Instruction fetch"
        ],
        "correct": 1,
        "category": "Operational Units",
        "type": "single",
        "explanation": "The ALU functions slide includes bit shift operations among the listed ALU responsibilities."
    },
    {"id":"sys-0094",
        "question": "What special outputs are mentioned as commonly produced by the ALU for program branching?",
        "options": [
            "Z, C, N, and V",
            "Z, C, N, and V are the instruction opcodes",
            "R, G, B, and A",
            "PC, SP, MAR, and MDR"
        ],
        "correct": 0,
        "category": "Operational Units",
        "type": "single",
        "explanation": "The presentation lists Z, C, N, and V as traditional distinct ALU outputs used to regulate branching."
    },
    {"id":"sys-0095",
        "question": "How is the ALU described electrically in the presentation?",
        "options": [
            "A sequential logic circuit only",
            "A combinational logic circuit",
            "A magnetic storage unit",
            "A clocked register bank"
        ],
        "correct": 1,
        "category": "Operational Units",
        "type": "single",
        "explanation": "The slide says the ALU is a combinational logic circuit whose outputs change asynchronously in response to inputs."
    },
    {"id":"sys-0096",
        "question": "In the minimal ALU version described in the slides, which hardware operations must be present?",
        "options": [
            "Only floating-point multiplication",
            "Boolean operations, shifts, addition, and subtraction of fixed-point numbers",
            "Only division and square root",
            "Only logical comparison"
        ],
        "correct": 1,
        "category": "Operational Units",
        "type": "single",
        "explanation": "The presentation states that a minimal ALU must support basic Boolean operations, shifts, and addition/subtraction of fixed-point numbers."
    },
    {"id":"sys-0097",
        "question": "In the fixed-point signed representation described, what does the most significant bit represent?",
        "options": [
            "The smallest fractional part",
            "The sign of the number",
            "The carry-out only",
            "The opcode"
        ],
        "correct": 1,
        "category": "Operational Units",
        "type": "single",
        "explanation": "The slide states that in signed fixed-point form, the most significant digit is occupied by the sign: 0 for plus and 1 for minus."
    },
    {"id":"sys-0098",
        "question": "When adding signed numbers, when does overflow occur according to the slide rule?",
        "options": [
            "Whenever the operands have different signs",
            "Only when both operands have the same sign and the result sign is opposite",
            "Whenever a carry flag appears",
            "Only when both operands are zero"
        ],
        "correct": 1,
        "category": "Operational Units",
        "type": "single",
        "explanation": "The presentation says overflow occurs when two numbers with the same sign are added and the result has the opposite sign."
    },
    {"id":"sys-0099",
        "question": "How is subtraction carried out according to the addition/subtraction slide?",
        "options": [
            "By repeated division",
            "By adding the subtrahend with opposite sign in two's-complement form to the minuend",
            "By copying the sign bit only",
            "By shifting both operands right"
        ],
        "correct": 1,
        "category": "Operational Units",
        "type": "single",
        "explanation": "The slide explains subtraction as addition of the subtrahend with opposite sign represented in two's complement form."
    },
    {"id":"sys-0100",
        "question": "What two basic operations does the multiplication algorithm rely on according to the presentation?",
        "options": [
            "Addition and shifts",
            "Multiplication and division",
            "Comparison and branching",
            "Address decoding and interrupting"
        ],
        "correct": 0,
        "category": "Operational Units",
        "type": "single",
        "explanation": "The multiplication slide says the algorithm assumes consecutive implementation of two operations: additions and shifts."
    },
    {"id":"sys-0101",
        "question": "Which digit of the multiplier is analyzed first in the multiplication algorithm?",
        "options": [
            "The most significant digit",
            "The sign digit in every case",
            "The younger or least significant digit",
            "A randomly chosen digit"
        ],
        "correct": 2,
        "category": "Operational Units",
        "type": "single",
        "explanation": "The algorithm description says analysis begins with the younger digit of the multiplier."
    },
    {"id":"sys-0102",
        "question": "What general technique is integer division reduced to in the presentation?",
        "options": [
            "Repeated subtraction",
            "Table lookup",
            "Repeated multiplication",
            "Exclusive-or accumulation"
        ],
        "correct": 0,
        "category": "Operational Units",
        "type": "single",
        "explanation": "The division slide states that integer division in computers is generally reduced to repeated subtraction."
    },
    {"id":"sys-0103",
        "question": "Which division method is said to allow an ALU with a single-length adder?",
        "options": [
            "Fixed dividend with divisor shifted right",
            "Fixed divisor with dividend shifted left",
            "Only floating-point restoring division",
            "Wallace-tree multiplication"
        ],
        "correct": 1,
        "category": "Operational Units",
        "type": "single",
        "explanation": "The slide says division with a fixed divisor and a dividend shifted to the left allows building an ALU with a single-length adder."
    },
    {"id":"sys-0104",
        "question": "What is the Intel 8085 according to the presentation?",
        "options": [
            "A 16-bit microprocessor introduced in 1985",
            "An 8-bit microprocessor introduced in March 1976",
            "A 32-bit microcontroller introduced in 1991",
            "A Harvard-architecture DSP only"
        ],
        "correct": 1,
        "category": "Intel 8085",
        "type": "single",
        "explanation": "The 8085 presentation describes it as an 8-bit microprocessor produced by Intel and introduced in March 1976."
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
        "explanation": "The presentation states that the 8085 has a 16-bit address bus."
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
        "explanation": "The slide explicitly says the 16-bit address bus can address up to 64 KB."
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
        "explanation": "The six 8-bit registers B, C, D, E, H, and L are arranged in the pairs BC, DE, and HL."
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
        "explanation": "The presentation says the accumulator, or register A, is an 8-bit register used in arithmetic, logical, I/O, and load/store operations."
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
        "explanation": "The 8085 flag register is described with five flags: Sign, Zero, Auxiliary Carry, Parity, and Carry."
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
        "explanation": "The presentation states that TRAP is a non-maskable interrupt with the highest priority and cannot be disabled."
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
        "explanation": "The slide identifies INTR as the lowest-priority maskable interrupt."
    },
    {"id":"sys-0112",
        "question": "In the 8085 presentation, what is true about the data bus and address bus?",
        "options": [
            "Both are unidirectional",
            "Data bus is bidirectional, address bus is unidirectional",
            "Data bus is unidirectional, address bus is bidirectional",
            "Both are bidirectional"
        ],
        "correct": 1,
        "category": "Intel 8085",
        "type": "single",
        "explanation": "The presentation states that the data bus is bidirectional while the address bus is unidirectional."
    },
    {"id":"sys-0113",
        "question": "How many bytes are used by a three-byte instruction in the 8085 assembler slides?",
        "options": [
            "One opcode byte only",
            "One opcode byte and one data byte",
            "One opcode byte and two bytes for a 16-bit address",
            "Two opcode bytes and one flag byte"
        ],
        "correct": 2,
        "category": "Intel 8085",
        "type": "single",
        "explanation": "The assembler-directives slide says a three-byte instruction uses the first byte for opcode and the second and third bytes for a 16-bit address."
    },
    {"id":"sys-0114",
        "question": "Which addressing mode is used by the instruction MVI B, 08H in the 8085 slides?",
        "options": [
            "Direct addressing",
            "Register addressing",
            "Immediate addressing",
            "Implied addressing"
        ],
        "correct": 2,
        "category": "Intel 8085",
        "type": "single",
        "explanation": "The presentation lists MVI B, 08H as an example of immediate addressing, where the operand is specified in the instruction itself."
    },
    {"id":"sys-0115",
        "question": "Which addressing mode is used by CMA in the 8085 slides?",
        "options": [
            "Direct addressing",
            "Register addressing",
            "Immediate addressing",
            "Implied addressing"
        ],
        "correct": 3,
        "category": "Intel 8085",
        "type": "single",
        "explanation": "The assembler-directives slide places CMA under implied addressing because it operates on the accumulator implicitly."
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
        "explanation": "The presentation defines Von Neumann architecture as a stored-program design where program data and instruction data are in the same memory."
    },
    {"id":"sys-0117",
        "question": "What is the main reason Harvard architecture was developed according to the slides?",
        "options": [
            "To lower the CPU clock frequency",
            "To overcome the Von Neumann bottleneck",
            "To reduce the number of instruction formats",
            "To replace main memory with secondary storage"
        ],
        "correct": 1,
        "category": "Functional Organization Slides",
        "type": "single",
        "explanation": "The Harvard-architecture slide says it was basically developed to overcome the bottleneck of Von Neumann architecture."
    },
    {"id":"sys-0118",
        "question": "Which statement about Harvard architecture is given in the presentation?",
        "options": [
            "It uses a common bus for data and instructions",
            "It uses separate storage and separate buses for data and instructions",
            "It requires two clock cycles per instruction by definition",
            "It separates registers from the ALU"
        ],
        "correct": 1,
        "category": "Functional Organization Slides",
        "type": "single",
        "explanation": "The presentation says Harvard architecture uses separate storage and separate buses for instruction and data paths."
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
        "explanation": "Instruction and data transfers contend for the shared memory path in the basic Von Neumann model."
    },
    {"id":"sys-0120",
        "question": "Which three main parts of a Von Neumann machine are listed in the presentation?",
        "options": [
            "CPU, main memory, and input/output device",
            "ALU, cache, and disk",
            "Compiler, linker, and loader",
            "Registers, clock, and display"
        ],
        "correct": 0,
        "category": "Functional Organization Slides",
        "type": "single",
        "explanation": "The slide on functional organization names the CPU, the main memory unit, and the input/output device as the three main parts."
    },
    {"id":"sys-0121",
        "question": "What does the program counter pass to the memory address register in the functional-organization presentation?",
        "options": [
            "The current ALU flags",
            "The next instruction address",
            "The top-of-stack value",
            "The fetched data word"
        ],
        "correct": 1,
        "category": "Functional Organization Slides",
        "type": "single",
        "explanation": "The presentation says the program counter keeps track of the next instruction location and passes this address to the MAR."
    },
    {"id":"sys-0122",
        "question": "What is the role of the memory data register in the functional-organization slides?",
        "options": [
            "It stores only opcodes permanently",
            "It stores instructions fetched from memory or data to be transferred to memory",
            "It holds interrupt priorities",
            "It decodes branch conditions"
        ],
        "correct": 1,
        "category": "Functional Organization Slides",
        "type": "single",
        "explanation": "The MDR stores instructions fetched from memory or any data that is to be transferred to and stored in memory."
    },
    {"id":"sys-0123",
        "question": "Which register stores the most recently fetched instruction while it waits to be decoded and executed?",
        "options": [
            "MAR",
            "MDR",
            "CIR",
            "IBR"
        ],
        "correct": 2,
        "category": "Functional Organization Slides",
        "type": "single",
        "explanation": "The Current Instruction Register, or CIR, stores the most recently fetched instruction while it waits to be decoded and executed."
    },
    {"id":"sys-0124",
        "question": "What does the instruction buffer register hold according to the slide deck?",
        "options": [
            "The instruction not to be executed immediately",
            "Only arithmetic flags",
            "Only memory addresses for data",
            "The current clock pulse count"
        ],
        "correct": 0,
        "category": "Functional Organization Slides",
        "type": "single",
        "explanation": "The IBR is described as holding an instruction that is not to be executed immediately."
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
        "explanation": "The functional-organization presentation states that the control bus carries control commands from the CPU and status signals from other devices."
    },
    {"id":"sys-0126",
        "question": "Which stage is listed first in the VNM instruction cycle?",
        "options": [
            "Operand fetch",
            "Instruction fetch",
            "Result store",
            "Instruction execution"
        ],
        "correct": 1,
        "category": "Functional Organization Slides",
        "type": "single",
        "explanation": "The instruction-cycle slides list instruction fetch as the first stage."
    },
    {"id":"sys-0127",
        "question": "In the fetch cycle, which register receives the address from the program counter first?",
        "options": [
            "MDR",
            "IR",
            "MAR",
            "IBR"
        ],
        "correct": 2,
        "category": "Functional Organization Slides",
        "type": "single",
        "explanation": "Step 1 of the fetch cycle moves the address in the program counter to the memory address register."
    },
    {"id":"sys-0128",
        "question": "Which register receives the fetched instruction after the MBR in step 3 of the fetch cycle?",
        "options": [
            "Stack pointer",
            "Instruction register",
            "Accumulator",
            "Status register"
        ],
        "correct": 1,
        "category": "Functional Organization Slides",
        "type": "single",
        "explanation": "The step-3 slide states that the contents of the MBR are moved to the instruction register."
    },
    {"id":"sys-0129",
        "question": "How is external memory described in the external-memory presentation?",
        "options": [
            "Volatile storage directly accessible by the CPU",
            "Non-volatile secondary memory not directly accessible through the CPU",
            "A subset of CPU registers",
            "Only optical media"
        ],
        "correct": 1,
        "category": "External Memory Slides",
        "type": "single",
        "explanation": "The slide defines external or secondary memory as non-volatile and not directly accessible through the CPU."
    },
    {"id":"sys-0130",
        "question": "Which of the following is listed as removable secondary storage in the presentation?",
        "options": [
            "CPU registers and cache",
            "Optical discs and memory cards",
            "Fixed internal disk drives",
            "Main memory modules"
        ],
        "correct": 1,
        "category": "External Memory Slides",
        "type": "single",
        "explanation": "The removable-storage slide includes optical discs, memory cards, floppy disks, magnetic tapes, disk packs, and paper storage."
    },
    {"id":"sys-0131",
        "question": "What is the usual substrate named in the magnetic-disk slide of the external-memory presentation?",
        "options": [
            "Copper",
            "Glass",
            "Aluminum",
            "Plastic"
        ],
        "correct": 1,
        "category": "External Memory Slides",
        "type": "single",
        "explanation": "The slide says the substrate is usually glass, coated with a magnetizable material."
    },
    {"id":"sys-0132",
        "question": "In the external-memory slides, how are magnetic-disk tracks organized?",
        "options": [
            "As a grid of squares",
            "As a concentric set of rings",
            "As one continuous straight line",
            "As a stack of optical layers"
        ],
        "correct": 1,
        "category": "External Memory Slides",
        "type": "single",
        "explanation": "The magnetic-disks presentation states that data are organized as a concentric set of rings called tracks."
    },
    {"id":"sys-0133",
        "question": "What does the SYNCH byte do in the Winchester track-format example?",
        "options": [
            "Stores the parity of the whole disk",
            "Delimits the beginning of the field",
            "Selects the active interrupt",
            "Contains the track number only"
        ],
        "correct": 1,
        "category": "External Memory Slides",
        "type": "single",
        "explanation": "The slide says the SYNCH byte is a special bit pattern that delimits the beginning of the field."
    },
    {"id":"sys-0134",
        "question": "What is true of SSDs according to the external-memory presentation?",
        "options": [
            "They rely on spinning platters",
            "They use solid-state memory and typically non-volatile flash memory",
            "They are always cheaper per GB than HDDs",
            "They require magnetic heads to read data"
        ],
        "correct": 1,
        "category": "External Memory Slides",
        "type": "single",
        "explanation": "The SSD slides define a solid-state drive as a storage device using solid-state memory, with most manufacturers using non-volatile flash memory."
    },
    {"id":"sys-0135",
        "question": "Which SSD flash type stores only one bit in a cell according to the presentation?",
        "options": [
            "MLC",
            "TLC",
            "QLC",
            "SLC"
        ],
        "correct": 3,
        "category": "External Memory Slides",
        "type": "single",
        "explanation": "The presentation says Single-Level Cell flash stores only one bit per cell."
    },
    {"id":"sys-0136",
        "question": "According to the SSD slide, what happens as more bits are stored in a flash cell?",
        "options": [
            "Fewer threshold voltages are needed and access gets faster",
            "More threshold voltages are needed and read/write takes longer",
            "The cell becomes magnetic",
            "The cell stops being nonvolatile"
        ],
        "correct": 1,
        "category": "External Memory Slides",
        "type": "single",
        "explanation": "The slide states that more bits per cell require more threshold voltages and more time to identify the signal, so reads and writes take longer."
    },
    {"id":"sys-0137",
        "question": "What are the indented and unindented parts of an optical disk called in the presentation?",
        "options": [
            "Tracks and sectors",
            "Pits and lands",
            "Pages and blocks",
            "Nodes and gaps"
        ],
        "correct": 1,
        "category": "External Memory Slides",
        "type": "single",
        "explanation": "The optical-memory slides say the indented parts are pits and the unindented parts are lands."
    },
    {"id":"sys-0138",
        "question": "What is the total thickness of the CD given in the optical-memory slides?",
        "options": [
            "0.12 mm",
            "1.2 mm",
            "12 mm",
            "2.4 mm"
        ],
        "correct": 1,
        "category": "External Memory Slides",
        "type": "single",
        "explanation": "The optical-memory presentation states that the total thickness of a CD is 1.2 mm."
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
        "explanation": "In Boolean algebra, NOT has the highest precedence, followed by AND, then OR."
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
        "explanation": "The identity law gives A + 0 = A and A . 1 = A."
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
        "explanation": "By the distributive law, A . (B + C) = A . B + A . C."
    },
    {"id":"sys-0142",
        "question": "Which formula is De Morgan's first theorem?",
        "options": [
            "(P . Q)' = P' + Q'",
            "(P + Q)' = P + Q",
            "(P . Q)' = P' . Q'",
            "(P + Q)' = P + Q'"
        ],
        "correct": 0,
        "category": "Boolean Algebra",
        "type": "single",
        "explanation": "De Morgan's first theorem states that the complement of a product equals the sum of the complements."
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
        "explanation": "Logic 1 can represent a closed switch, a high voltage, or an on state."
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
        "explanation": "A NAND gate is the complement of AND, so it produces 0 only when all inputs are high."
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
        "explanation": "A small current at the base controls conduction between the collector and emitter."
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
        "explanation": "Combinational circuits are memoryless, so their outputs depend only on current inputs."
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
        "explanation": "NAND alone or NOR alone can implement NOT, AND and OR, and therefore any combinational Boolean function."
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
        "explanation": "A combinational circuit is commonly specified by a Boolean expression, a truth table, or a logic diagram."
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
        "explanation": "A half adder adds two one-bit inputs and produces a sum output and a carry output."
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
        "explanation": "A full adder includes a carry-in input in addition to the two data inputs."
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
        "explanation": "Carry look-ahead logic generates carry signals directly, avoiding long ripple delays."
    },
    {"id":"sys-0152",
        "question": "How many output terminals does a magnitude comparator have?",
        "options": [
            "1",
            "2",
            "3",
            "4"
        ],
        "correct": 2,
        "category": "Combinational Circuits",
        "type": "single",
        "explanation": "A magnitude comparator provides outputs for A > B, A = B, and A < B."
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
        "explanation": "Sequential circuits use stored state information, so previous state affects the next output or state."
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
        "explanation": "Asynchronous sequential circuits do not use a common clock and can change state immediately when inputs change."
    },
    {"id":"sys-0155",
        "question": "Why are asynchronous sequential circuits harder to design?",
        "options": [
            "Their timing is determined by one shared clock",
            "Their behavior can be uncertain and timing is more difficult",
            "They cannot store state",
            "They require fewer timing considerations than synchronous circuits"
        ],
        "correct": 1,
        "category": "Sequential Circuits",
        "type": "single",
        "explanation": "Asynchronous circuits can be fast, but timing is harder to control and the outputs can be less predictable."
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
        "explanation": "For an active-high NOR SR latch, S = R = 1 is the prohibited input condition."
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
        "explanation": "A D latch is called transparent because its output reflects the input data while the enable input is active."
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
        "explanation": "Preset and clear are used to force an initial state, such as set or reset, when needed."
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
        "explanation": "Counters are broadly divided into asynchronous counters and synchronous counters."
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
        "explanation": "An asynchronous counter is also called a ripple counter because the state change ripples through the flip-flops."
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
        "explanation": "A synchronous counter clocks all flip-flops simultaneously, so it does not suffer from cumulative ripple delay."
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
        "explanation": "A decade counter goes through ten states before returning to its initial state."
    },
    {"id":"sys-0163",
        "question": "In a one-hot straight ring counter with n flip-flops, how many states are used?",
        "options": [
            "2n",
            "n",
            "n squared",
            "Always 10"
        ],
        "correct": 1,
        "category": "Registers and Counters",
        "type": "single",
        "explanation": "A one-hot ring counter circulates a single 1 through its n flip-flops, giving n states."
    },
    {"id":"sys-0164",
        "question": "How many clock cycles are needed to load a 4-bit word into a SIPO shift register?",
        "options": [
            "1",
            "2",
            "4",
            "8"
        ],
        "correct": 2,
        "category": "Registers and Counters",
        "type": "single",
        "explanation": "In serial-in parallel-out mode, bits are loaded one at a time, so a 4-bit word needs four clock cycles."
    },
    {"id":"sys-0165",
        "question": "Which two operating modes are mentioned for a PISO shift register?",
        "options": [
            "Add and subtract",
            "Shift and load",
            "Set and reset",
            "Read and erase"
        ],
        "correct": 1,
        "category": "Registers and Counters",
        "type": "single",
        "explanation": "A parallel-in serial-out register is described as working in either load mode or shift mode."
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
        "explanation": "Decimal 168 equals 128 + 32 + 8, so its 8-bit binary form is 10101000."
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
        "explanation": "10101100 equals 128 + 32 + 8 + 4, which is 172."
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
        "explanation": "168 in binary is 10101000, which groups as 1010 1000, or A8 in hexadecimal."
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
        "explanation": "Hex D2 corresponds to binary 11010010, which equals 210 in decimal."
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
        "explanation": "11110000 in binary is 240 in decimal and F0 in hexadecimal."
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
        "explanation": "In positional notation, the digits from x(r-1) down to x0 form the integer part of the number."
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
        "explanation": "Digits with negative indices form the fractional part in positional notation."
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
        "explanation": "The decimal number 2013 expands as 2 x 10^3 + 0 x 10^2 + 1 x 10^1 + 3 x 10^0."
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
        "explanation": "The decimal system has radix 10 and uses the digits 0 through 9."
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
        "explanation": "The binary system has radix 2 and uses only the digits 0 and 1."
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
        "explanation": "Binary-to-hex conversion groups bits into 4-bit chunks, starting from the rightmost side."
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
        "explanation": "The AND Gate produces a HIGH output only when both inputs are HIGH. It performs logical multiplication of its inputs.",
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
        "explanation": "A synchronous counter uses a common clock signal to trigger all flip-flops simultaneously, ensuring synchronized state changes throughout the counter.",
        "diagram": {
            "kind": "svg",
            "caption": "Reconstructed diagram",
            "ariaLabel": "Counter timing diagram showing a clock waveform CLK and three output waveforms Q0, Q1, and Q2 changing state aligned with rising clock edges",
            "svg": "<svg class=\"diagram-svg\" viewBox=\"0 0 560 228\" width=\"560\" height=\"228\" role=\"img\" aria-label=\"Counter timing diagram showing a clock waveform CLK and three output waveforms Q0, Q1, and Q2 changing state aligned with rising clock edges\" xmlns=\"http://www.w3.org/2000/svg\">\n  <g stroke=\"var(--text-muted)\" stroke-width=\"1\" stroke-dasharray=\"4 4\" opacity=\"0.45\">\n    <line x1=\"92\" y1=\"16\" x2=\"92\" y2=\"206\"/>\n    <line x1=\"148\" y1=\"16\" x2=\"148\" y2=\"206\"/>\n    <line x1=\"204\" y1=\"16\" x2=\"204\" y2=\"206\"/>\n    <line x1=\"260\" y1=\"16\" x2=\"260\" y2=\"206\"/>\n    <line x1=\"316\" y1=\"16\" x2=\"316\" y2=\"206\"/>\n    <line x1=\"372\" y1=\"16\" x2=\"372\" y2=\"206\"/>\n    <line x1=\"428\" y1=\"16\" x2=\"428\" y2=\"206\"/>\n    <line x1=\"484\" y1=\"16\" x2=\"484\" y2=\"206\"/>\n  </g>\n  <g fill=\"currentColor\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"14\" font-weight=\"700\">\n    <text x=\"16\" y=\"42\">CLK</text>\n    <text x=\"16\" y=\"92\">Q0</text>\n    <text x=\"16\" y=\"142\">Q1</text>\n    <text x=\"16\" y=\"192\">Q2</text>\n  </g>\n  <path d=\"M 64 50 L 92 50 L 92 24 L 120 24 L 120 50 L 148 50 L 148 24 L 176 24 L 176 50 L 204 50 L 204 24 L 232 24 L 232 50 L 260 50 L 260 24 L 288 24 L 288 50 L 316 50 L 316 24 L 344 24 L 344 50 L 372 50 L 372 24 L 400 24 L 400 50 L 428 50 L 428 24 L 456 24 L 456 50 L 484 50 L 484 24 L 512 24 L 512 50 L 538 50\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/>\n  <path d=\"M 64 100 L 92 100 L 92 74 L 148 74 L 148 100 L 204 100 L 204 74 L 260 74 L 260 100 L 316 100 L 316 74 L 372 74 L 372 100 L 428 100 L 428 74 L 484 74 L 484 100 L 538 100\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2.4\" stroke-linejoin=\"round\"/>\n  <path d=\"M 64 150 L 148 150 L 148 124 L 260 124 L 260 150 L 372 150 L 372 124 L 484 124 L 484 150 L 538 150\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2.4\" stroke-linejoin=\"round\"/>\n  <path d=\"M 64 200 L 260 200 L 260 174 L 484 174 L 484 200 L 538 200\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2.4\" stroke-linejoin=\"round\"/>\n  <g fill=\"var(--text-muted)\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"11\">\n    <text x=\"114\" y=\"220\">0</text>\n    <text x=\"170\" y=\"220\">1</text>\n    <text x=\"226\" y=\"220\">2</text>\n    <text x=\"282\" y=\"220\">3</text>\n    <text x=\"338\" y=\"220\">4</text>\n    <text x=\"394\" y=\"220\">5</text>\n    <text x=\"450\" y=\"220\">6</text>\n    <text x=\"506\" y=\"220\">7</text>\n  </g>\n</svg>"
        }
    },
    {"id":"sys-0179",
        "question": "What circuit corresponds to the truth table below?",
        "options": [
            "Half Adder",
            "Full Subtractor",
            "Half Subtractor",
            "Full Adder"
        ],
        "correct": 2,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "A Half Subtractor performs subtraction of two bits without considering a borrow input, producing a difference and borrow output as shown in the truth table.",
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
        }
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
        "explanation": "The Memory Address Register (MAR) holds the effective address of the memory location being accessed, enabling the processor to specify which memory cell to read from or write to."
    },
    {"id":"sys-0181",
        "question": "The Complement of the sum (OR) of two Boolean variables (or expressions) is equal to the product(AND) of the complement of each Boolean variable (or expression)",
        "options": [
            "De Morgan's Second law: (P + Q)' = (P)' · (Q)'",
            "De Morgan's First law: (P · Q)' = (P)' + (Q)'"
        ],
        "correct": 0,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "De Morgan's Second Law states that the complement of OR equals AND of complements: (P + Q)' = P' · Q', allowing simplification of Boolean expressions."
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
        "explanation": "Binary 11010010 is converted by grouping into 4-bit chunks: 1101 = D (13) and 0010 = 2, resulting in hexadecimal D2."
    },
    {"id":"sys-0183",
        "question": "The complement of the product (AND) of two Boolean variables (or expressions) is equal to the sum(OR) of the complement of each Boolean variable (or expression).",
        "options": [
            "De Morgan's Second law:  (P + Q)' = (P)' · (Q)'",
            "De Morgan's First law:  (P · Q)' = (P)' + (Q)'"
        ],
        "correct": 1,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "De Morgan's First Law states that the complement of AND equals OR of complements: (P · Q)' = P' + Q', enabling logical expression transformation and simplification."
    },
    {"id":"sys-0184",
        "question": "Addressability Principle states that:",
        "options": [
            "Instructions are represented in computer in a numerical form, and may be processed like usual numbers. Instructions, representing computer program, are stored together with data in the same memory.",
            "All information, both data and instructions, appear as digital sequences in which only two numbers are used 0 and 1.",
            "The program consisting of commands is stored in memory and is performed by the processor consecutively",
            "Information words are located in numerated memory cells, and are identified by cells' numbers – addresses"
        ],
        "correct": 3,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "The Addressability Principle defines that memory is organized into numbered cells (addresses), and any memory location can be accessed by its unique address."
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
        "explanation": "Modified Frequency Modulation (MFM) improves upon basic FM by omitting unnecessary clock transitions: it places a transition in the middle of each 1 bit and at the start of a 0 bit only when the previous bit is also 0 (rather than adding a clock transition at every bit-cell boundary as FM does). Fewer transitions per bit allow higher data density on magnetic disks.",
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
        "explanation": "A Magnetic Disk consists of a non-magnetic substrate (glass/ceramic) coated with a thin layer of magnetizable material that stores data magnetically."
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
        "explanation": "The NPN transistor has three terminals: Base (control input), Emitter (current source), and Collector (current sink), used for signal amplification and switching."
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
        "explanation": "The Arithmetic and Logic Unit (ALU) is the core component that performs all arithmetic operations (add, subtract, multiply) and logical operations (AND, OR, NOT).",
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
        "explanation": "A Dynamic Memory Cell uses a capacitor to store charge representing data, requiring periodic refresh cycles to maintain data integrity.",
        "diagram": {
            "kind": "svg",
            "caption": "Reconstructed diagram",
            "ariaLabel": "Memory cell circuit schematic with one access transistor connected to a word line and a bit line, and one storage capacitor connected to ground",
            "svg": "<svg class=\"diagram-svg\" viewBox=\"0 0 400 220\" width=\"400\" height=\"220\" role=\"img\" aria-label=\"Memory cell circuit schematic with one access transistor connected to a word line and a bit line, and one storage capacitor connected to ground\" xmlns=\"http://www.w3.org/2000/svg\">\n  <g stroke=\"currentColor\" stroke-width=\"2.2\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n    <!-- Word line -->\n    <line x1=\"36\" y1=\"54\" x2=\"290\" y2=\"54\"/>\n    <!-- Bit line -->\n    <line x1=\"126\" y1=\"20\" x2=\"126\" y2=\"196\"/>\n    <!-- Gate connection -->\n    <line x1=\"196\" y1=\"54\" x2=\"196\" y2=\"86\"/>\n    <circle cx=\"196\" cy=\"54\" r=\"3.5\" fill=\"currentColor\"/>\n    <!-- MOSFET gate and channel -->\n    <line x1=\"170\" y1=\"86\" x2=\"222\" y2=\"86\" stroke-width=\"3\"/>\n    <line x1=\"170\" y1=\"96\" x2=\"222\" y2=\"96\" stroke-width=\"2\"/>\n    <!-- Source/Drain leads -->\n    <polyline points=\"126,120 172,120 172,96\"/>\n    <circle cx=\"126\" cy=\"120\" r=\"3.5\" fill=\"currentColor\"/>\n    <polyline points=\"220,96 220,120 290,120 290,142\"/>\n    <!-- Capacitor plates -->\n    <line x1=\"266\" y1=\"142\" x2=\"314\" y2=\"142\" stroke-width=\"3\"/>\n    <line x1=\"266\" y1=\"154\" x2=\"314\" y2=\"154\" stroke-width=\"3\"/>\n    <!-- Ground -->\n    <line x1=\"290\" y1=\"154\" x2=\"290\" y2=\"178\"/>\n    <line x1=\"274\" y1=\"178\" x2=\"306\" y2=\"178\"/>\n    <line x1=\"280\" y1=\"186\" x2=\"300\" y2=\"186\"/>\n    <line x1=\"285\" y1=\"194\" x2=\"295\" y2=\"194\"/>\n  </g>\n  <g fill=\"currentColor\" font-family=\"ui-monospace, Menlo, Consolas, monospace\" font-size=\"13\" font-weight=\"700\">\n    <text x=\"36\" y=\"42\">Word line (Select)</text>\n    <text x=\"116\" y=\"16\" text-anchor=\"end\">Bit line</text>\n    <text x=\"196\" y=\"76\" text-anchor=\"middle\" font-size=\"12\" fill=\"var(--text-muted)\">T1</text>\n    <text x=\"322\" y=\"153\">C</text>\n  </g>\n</svg>"
        }
    },
    {"id":"sys-0190",
        "question": "Principle of Binary Encoding states that:",
        "options": [
            "All information, both data and instructions, appear as digital sequences in which only two numbers are used 0 and 1.",
            "The program consisting of commands is stored in memory and is performed by the processor consecutively.",
            "Information words are located in numerated memory cells, and are identified by cells' numbers – addresses",
            "Instructions are represented in computer in a numerical form, and may be processed like usual numbers. Instructions, representing computer program, are stored together with data in the same memory."
        ],
        "correct": 0,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "The Binary Encoding Principle states that all information in computers is represented using only two values (0 and 1), forming the foundation of digital computing."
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
        "explanation": "Binary 10101100 = 128+32+8+4 = 172 in decimal. Calculation: 1×128 + 0×64 + 1×32 + 0×16 + 1×8 + 1×4 + 0×2 + 0×1 = 172."
    },
    {"id":"sys-0192",
        "question": "Convert -0.1101 into two's complement form",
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
        "explanation": "For -0.1101 in fixed-point two's complement (1 sign bit, 4 fractional bits), start from +0.1101 (+13/16), invert all bits to get 1.0010, and add 1 LSB (0.0001) to obtain 1.0011 (-1 + 1/8 + 1/16 = -13/16)."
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
        "explanation": "The D Flip-Flop (Data Flip-Flop) captures and holds the input data on its D input, transferring it to the output on the clock pulse, used for data storage."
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
        "explanation": "The Instruction Register (IR) holds the current instruction being executed, allowing the control unit to decode and execute the instruction.",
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
        "explanation": "Flash is a form of electrically erasable programmable read-only memory (EEPROM)."
    },
    {"id":"sys-0196",
        "question": "Principle of Memory Homogeneity states that",
        "options": [
            "All information, both data and instructions, appear as digital sequences in which only two numbers are used 0 and 1.",
            "Information words are located in numerated memory cells, and are identified by cells' numbers – addresses.",
            "The program consisting of commands is stored in memory and is performed by the processor consecutively.",
            "Instructions are represented in computer in a numerical form, and may be processed like usual numbers. Instructions, representing computer program, are stored together with data in the same memory."
        ],
        "correct": 3,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "The Memory Homogeneity Principle states that instructions and data are indistinguishable in memory and can be processed the same way, enabling self-modifying code."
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
        "explanation": "The NOT Gate (inverter) is the only basic logic gate with a single input and single output, inverting the logic level of its input."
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
        "explanation": "Hamming code adds parity bits to detect and correct single-bit errors in data transmission and storage, improving data reliability."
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
        "explanation": "The AND Gate timing diagram shows output HIGH only when both inputs are HIGH simultaneously, implementing logical multiplication.",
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
        "explanation": "Both NAND and NOR are functionally complete (universal) gates because any Boolean function (AND, OR, NOT) can be implemented using only NAND gates or only NOR gates. Multi-gate sets such as {AND, NOT}, {OR, NOT}, and {NOT, AND, OR} are also functionally complete, whereas {AND, OR}, {XOR, XNOR}, and {OR, XOR} are not."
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
        "explanation": "The decoder transforms operation codes (opcodes) from instructions into control signals that direct the microprogram execution in a control unit.",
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
        "explanation": "A Digital Comparator compares two N-bit numbers and produces outputs indicating their relationship (equal, less than, greater than).",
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
        "explanation": "The Von Neumann architecture uses a single memory system for both instructions and data, simplifying hardware but creating a potential bottleneck."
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
        "explanation": "Decimal 197 ÷ 16 = 12 remainder 5. 12 = C in hex, 5 = 5 in hex, so 197 decimal = C5 hexadecimal."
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
        "explanation": "Transistor-Transistor Logic (TTL) uses bipolar junction transistors for logic implementation, widely used before CMOS became dominant.",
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
        "explanation": "Harvard architecture uses separate memory and buses for instructions and data, eliminating the Von Neumann bottleneck and enabling parallel access."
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
        "explanation": "For an active-high NOR SR latch, asserting both S and R is prohibited."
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
        "explanation": "Decimal 168 = 128+32+8 = 2^7 + 2^5 + 2^3 = 10101000 in binary."
    },
    {"id":"sys-0209",
        "question": "Principle of Programmed Control states that:",
        "options": [
            "All information, both data and instructions, appear as digital sequences in which only two numbers are used 0 and 1",
            "Instructions are represented in computer in a numerical form, and may be processed like usual numbers. Instructions, representing computer program, are stored together with data in the same memory",
            "Information words are located in numerated memory cells, and are identified by cells' numbers – addresses",
            "The program consisting of commands is stored in memory and is performed by the processor consecutively"
        ],
        "correct": 3,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "The Programmed Control Principle states that programs (sequences of commands) are stored in memory and executed sequentially, forming the foundation of stored-program computer architecture."
    },
    {"id":"sys-0210",
        "question": "What cache level is considered to be a shared type of a cache memory?",
        "options": [
            "L2",
            "L3",
            "L1"
        ],
        "correct": 1,
        "category": "Practice Exam Questions",
        "type": "single",
        "explanation": "The L3 cache is shared among multiple CPU cores, providing a larger but slower cache layer between the main memory and smaller per-core L2 caches."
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
