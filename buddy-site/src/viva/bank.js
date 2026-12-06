// Curated viva questions, written by hand (no AI). They power Rapid Fire and
// Last Minute Mode so both work even when the AI is not set up.
// Each experiment: aim, cards [{q, a}], and last-minute notes
// (definitions [term, meaning], formulas, precautions).

export const SUBJECTS = [
  {
    id: 'ds',
    name: 'Data Structures',
    experiments: [
      {
        id: 'stack',
        name: 'Stack using an array',
        aim: 'Implement push, pop and peek on a stack stored in an array.',
        cards: [
          { q: 'What is a stack?', a: 'A linear data structure that follows LIFO: the last element pushed is the first one popped.' },
          { q: 'What is the time complexity of push and pop?', a: 'O(1) for both, because they only touch the top of the stack.' },
          { q: 'When does stack overflow happen in an array stack?', a: 'When you push while the stack is full, that is when top == MAX - 1.' },
          { q: 'What is stack underflow?', a: 'Popping from an empty stack, that is when top == -1.' },
          { q: 'Why is top initialised to -1?', a: 'It marks an empty stack. The first push moves top to 0, the first index of the array.' },
          { q: 'Give three applications of a stack.', a: 'Function calls (the call stack), undo in editors, checking balanced brackets, and converting or evaluating expressions.' },
          { q: 'Why convert infix to postfix?', a: 'Postfix needs no brackets or precedence rules, so it can be evaluated left to right with a single stack.' },
          { q: 'What is the drawback of an array stack?', a: 'Its size is fixed. A linked-list stack can grow as long as memory is available.' },
        ],
        last: {
          definitions: [
            ['Stack', 'Linear structure, last in first out (LIFO)'],
            ['Top', 'Index of the most recently pushed element'],
            ['Overflow', 'Push on a full stack'],
            ['Underflow', 'Pop on an empty stack'],
          ],
          formulas: ['Push: top = top + 1, then a[top] = x', 'Pop: x = a[top], then top = top - 1', 'Empty: top == -1    Full: top == MAX - 1'],
          precautions: ['Check for overflow before every push', 'Check for underflow before every pop', 'Initialise top to -1 before using the stack'],
        },
      },
      {
        id: 'queue',
        name: 'Circular queue',
        aim: 'Implement insertion and deletion on a circular queue using an array.',
        cards: [
          { q: 'What is a queue?', a: 'A linear data structure that follows FIFO: the first element inserted is the first one removed.' },
          { q: 'What is the problem with a simple array queue?', a: 'Once rear reaches the end, the free slots at the front cannot be reused, even if they are empty.' },
          { q: 'How does a circular queue fix that?', a: 'It wraps around: rear = (rear + 1) % MAX, so freed slots at the front are used again.' },
          { q: 'What is the full condition of a circular queue?', a: '(rear + 1) % MAX == front, when one slot is kept empty to tell full from empty. Or keep a count and check count == MAX.' },
          { q: 'Where are queues used?', a: 'CPU scheduling, printer spooling, breadth-first search and keyboard or network buffers.' },
          { q: 'What is a deque?', a: 'A double-ended queue: you can insert and delete at both the front and the rear.' },
          { q: 'What is a priority queue?', a: 'A queue where the element with the highest priority leaves first. It is usually built with a heap.' },
        ],
        last: {
          definitions: [
            ['Queue', 'Linear structure, first in first out (FIFO)'],
            ['Front', 'Position of the next element to be removed'],
            ['Rear', 'Position of the last element inserted'],
            ['Circular queue', 'Queue whose last slot connects back to the first'],
          ],
          formulas: ['Insert: rear = (rear + 1) % MAX', 'Delete: front = (front + 1) % MAX', 'Full: (rear + 1) % MAX == front'],
          precautions: ['Check full before inserting and empty before deleting', 'Use modulo for every index update', 'Handle the first insertion when front is -1'],
        },
      },
      {
        id: 'list',
        name: 'Singly linked list',
        aim: 'Create a singly linked list and insert, delete and search nodes.',
        cards: [
          { q: 'What does a node of a singly linked list contain?', a: 'The data and a pointer to the next node. The last node points to NULL.' },
          { q: 'Linked list or array: what is the difference?', a: 'A linked list grows at run time and inserts in O(1) at a known node, but has no random access. An array has O(1) indexing but a fixed size.' },
          { q: 'How do you insert at the beginning?', a: 'newNode->next = head; head = newNode. It takes O(1).' },
          { q: 'What is the time complexity of searching?', a: 'O(n), because you must walk node by node from the head.' },
          { q: 'Why must you free a deleted node?', a: 'Otherwise its memory stays allocated but unreachable, which is a memory leak.' },
          { q: 'What is a doubly linked list?', a: 'Each node has prev and next pointers, so you can move both ways and delete a node without finding its previous one.' },
          { q: 'How do you detect a loop in a linked list?', a: "Floyd's method: move a slow pointer one step and a fast pointer two steps. If they ever meet, there is a loop." },
        ],
        last: {
          definitions: [
            ['Node', 'Data plus a pointer to the next node'],
            ['Head', 'Pointer to the first node'],
            ['Circular list', 'Last node points back to the head'],
            ['Memory leak', 'Allocated memory that can no longer be reached'],
          ],
          formulas: ['Insert at start: new->next = head; head = new', 'Delete after p: t = p->next; p->next = t->next; free(t)', 'Search: O(n)    Insert at head: O(1)'],
          precautions: ['Check for an empty list (head == NULL) first', 'Update links before freeing a node', 'Check malloc did not return NULL'],
        },
      },
    ],
  },
  {
    id: 'dbms',
    name: 'DBMS',
    experiments: [
      {
        id: 'sql',
        name: 'DDL and DML commands',
        aim: 'Create tables with constraints and insert, update, delete and query data with SQL.',
        cards: [
          { q: 'What is the difference between DDL and DML?', a: 'DDL defines structure (CREATE, ALTER, DROP, TRUNCATE). DML works on the data (INSERT, UPDATE, DELETE, SELECT).' },
          { q: 'DELETE, TRUNCATE and DROP: how do they differ?', a: 'DELETE removes chosen rows and can be rolled back. TRUNCATE removes all rows but keeps the table. DROP removes the table itself.' },
          { q: 'What is a primary key?', a: 'A column or set of columns that uniquely identifies each row. It cannot be NULL, and a table has only one.' },
          { q: 'What is a foreign key?', a: 'A column that refers to the primary key of another table, which keeps the two tables consistent (referential integrity).' },
          { q: 'Name the common SQL constraints.', a: 'NOT NULL, UNIQUE, PRIMARY KEY, FOREIGN KEY, CHECK and DEFAULT.' },
          { q: 'What is the difference between WHERE and HAVING?', a: 'WHERE filters rows before grouping. HAVING filters groups after GROUP BY.' },
          { q: 'What are DCL and TCL commands?', a: 'DCL controls access: GRANT and REVOKE. TCL controls transactions: COMMIT, ROLLBACK and SAVEPOINT.' },
        ],
        last: {
          definitions: [
            ['DDL', 'Data Definition Language: CREATE, ALTER, DROP, TRUNCATE'],
            ['DML', 'Data Manipulation Language: INSERT, UPDATE, DELETE, SELECT'],
            ['Primary key', 'Unique and not null, one per table'],
            ['Foreign key', 'Refers to a primary key in another table'],
          ],
          formulas: ['SELECT cols FROM t WHERE cond GROUP BY col HAVING cond ORDER BY col', 'ALTER TABLE t ADD col type', 'UPDATE t SET col = val WHERE cond'],
          precautions: ['Always add WHERE to UPDATE and DELETE', 'Create the parent table before the child table with the foreign key', 'COMMIT only after checking the result'],
        },
      },
      {
        id: 'joins',
        name: 'Joins',
        aim: 'Combine data from two or more tables using different types of joins.',
        cards: [
          { q: 'What is a join?', a: 'A query that combines rows from two or more tables based on a related column.' },
          { q: 'What does an inner join return?', a: 'Only the rows that have a match in both tables.' },
          { q: 'What does a left outer join return?', a: 'All rows of the left table, with matching right-table values, and NULL where there is no match.' },
          { q: 'What is a cross join?', a: 'The Cartesian product: every row of one table paired with every row of the other, so m x n rows.' },
          { q: 'What is a self join?', a: 'A table joined with itself, for example to pair each employee with their manager from the same table.' },
          { q: 'What is a natural join?', a: 'A join that matches automatically on all columns with the same name and shows each such column once.' },
          { q: 'Equi join or theta join?', a: 'An equi join uses only = in the condition. A theta join can use any comparison such as <, > or <>.' },
        ],
        last: {
          definitions: [
            ['Inner join', 'Matching rows from both tables only'],
            ['Left join', 'All left rows, NULL where the right has no match'],
            ['Full outer join', 'All rows from both tables'],
            ['Cross join', 'Every pairing of rows, m x n'],
          ],
          formulas: ['SELECT * FROM a JOIN b ON a.id = b.a_id', 'Cross join rows = rows(a) x rows(b)'],
          precautions: ['Qualify column names with table names when they clash', 'Always give a join condition, or you get a cross join', 'Check for NULLs in outer join results'],
        },
      },
      {
        id: 'normal',
        name: 'Normalization',
        aim: 'Normalise a relation step by step from 1NF to BCNF.',
        cards: [
          { q: 'What is normalization?', a: 'Organising tables to reduce repeated data and avoid insert, update and delete anomalies.' },
          { q: 'What is a functional dependency?', a: 'X -> Y means that the value of X decides the value of Y.' },
          { q: 'When is a table in 1NF?', a: 'When every column holds single, atomic values and there are no repeating groups.' },
          { q: 'When is a table in 2NF?', a: 'When it is in 1NF and no non-key column depends on only part of a composite key (no partial dependency).' },
          { q: 'When is a table in 3NF?', a: 'When it is in 2NF and no non-key column depends on another non-key column (no transitive dependency).' },
          { q: 'What is BCNF?', a: 'For every non-trivial dependency X -> Y, X must be a superkey. It is a stricter form of 3NF.' },
          { q: 'Why would anyone denormalise?', a: 'To make reads faster by avoiding many joins, at the cost of some repeated data.' },
        ],
        last: {
          definitions: [
            ['Anomaly', 'A problem when inserting, updating or deleting caused by repeated data'],
            ['Partial dependency', 'Non-key column depends on part of a composite key'],
            ['Transitive dependency', 'A -> B and B -> C, so A -> C through a non-key column'],
            ['Superkey', 'A set of columns that uniquely identifies a row'],
          ],
          formulas: ['1NF: atomic values', '2NF: 1NF + no partial dependency', '3NF: 2NF + no transitive dependency', 'BCNF: every determinant is a superkey'],
          precautions: ['Find the candidate keys before normalising', 'Check that decomposition is lossless', 'Keep the dependencies preserved where possible'],
        },
      },
    ],
  },
  {
    id: 'os',
    name: 'Operating Systems',
    experiments: [
      {
        id: 'cpu',
        name: 'CPU scheduling',
        aim: 'Simulate FCFS, SJF, Priority and Round Robin scheduling and compare waiting times.',
        cards: [
          { q: 'How do you find turnaround time and waiting time?', a: 'Turnaround time = completion time - arrival time. Waiting time = turnaround time - burst time.' },
          { q: 'What is the convoy effect?', a: 'In FCFS, short processes wait behind one long process, so the average waiting time goes up.' },
          { q: 'Why is SJF called optimal?', a: 'It gives the minimum average waiting time for a given set of processes. But it needs burst times in advance and can starve long jobs.' },
          { q: 'Preemptive or non-preemptive: what is the difference?', a: 'In preemptive scheduling the CPU can be taken away from a running process. In non-preemptive, a process runs until it finishes or blocks.' },
          { q: 'How does the time quantum affect Round Robin?', a: 'Too large and it behaves like FCFS. Too small and the CPU wastes time on context switches.' },
          { q: 'What is starvation, and how does aging fix it?', a: 'Starvation is a process waiting forever. Aging slowly raises the priority of processes that wait long.' },
          { q: 'What is a context switch?', a: 'Saving the state of the running process and loading the state of the next one.' },
        ],
        last: {
          definitions: [
            ['Burst time', 'CPU time a process needs'],
            ['Turnaround time', 'From arrival to completion'],
            ['Waiting time', 'Time spent in the ready queue'],
            ['Time quantum', 'Fixed CPU slice in Round Robin'],
          ],
          formulas: ['TAT = CT - AT', 'WT = TAT - BT', 'Response time = first run - AT', 'Average WT = sum of WT / n'],
          precautions: ['Sort by arrival time first', 'Handle the CPU sitting idle when no process has arrived', 'Break ties by arrival order'],
        },
      },
      {
        id: 'banker',
        name: "Banker's algorithm",
        aim: "Use the Banker's algorithm to check for a safe state and avoid deadlock.",
        cards: [
          { q: "What is the Banker's algorithm used for?", a: 'Deadlock avoidance. A request is granted only if the system stays in a safe state afterwards.' },
          { q: 'How do you calculate the Need matrix?', a: 'Need = Max - Allocation, for each process and resource.' },
          { q: 'What is a safe state?', a: 'A state where there is at least one order (a safe sequence) in which every process can get its resources and finish.' },
          { q: 'What are the four conditions for deadlock?', a: 'Mutual exclusion, hold and wait, no preemption and circular wait. All four must hold at once.' },
          { q: 'Does an unsafe state mean deadlock?', a: 'No. An unsafe state may lead to deadlock, but is not a deadlock yet.' },
          { q: 'Prevention, avoidance or detection: what is the difference?', a: 'Prevention breaks one of the four conditions. Avoidance checks each request (like Banker\'s). Detection lets deadlock happen, then finds and recovers from it.' },
          { q: 'Describe the safety algorithm in short.', a: 'Set Work = Available. Find a process with Need <= Work that has not finished, add its Allocation to Work, mark it finished, and repeat. If all finish, the state is safe.' },
        ],
        last: {
          definitions: [
            ['Available', 'Free instances of each resource'],
            ['Max', 'Most a process may ever request'],
            ['Allocation', 'What a process holds now'],
            ['Safe sequence', 'An order in which all processes can finish'],
          ],
          formulas: ['Need = Max - Allocation', 'Run i if Need_i <= Work, then Work = Work + Allocation_i', 'Grant request only if Request <= Need and Request <= Available'],
          precautions: ['Compare vectors element by element', 'Pretend to allocate, run the safety check, then roll back if unsafe', 'Recheck Available after every grant'],
        },
      },
      {
        id: 'paging',
        name: 'Page replacement',
        aim: 'Simulate FIFO, LRU and Optimal page replacement and count page faults.',
        cards: [
          { q: 'What is a page fault?', a: 'When a program needs a page that is not in main memory, so it must be loaded from disk.' },
          { q: 'How do FIFO, LRU and Optimal choose a page to replace?', a: 'FIFO removes the oldest page. LRU removes the page not used for the longest time. Optimal removes the page that will not be used for the longest time in future.' },
          { q: "What is Belady's anomaly?", a: 'In FIFO, giving more frames can sometimes cause more page faults.' },
          { q: 'Why can\'t Optimal be used in a real OS?', a: 'It needs to know future page requests. It is used as a benchmark to compare other algorithms.' },
          { q: 'How do you find the hit ratio?', a: 'Hit ratio = number of hits / total page references.' },
          { q: 'What is thrashing?', a: 'When the system spends more time swapping pages in and out than running processes, because there are too few frames.' },
          { q: 'How can LRU be implemented?', a: 'With a counter (time of last use) for each page, or a stack that moves each used page to the top.' },
        ],
        last: {
          definitions: [
            ['Page', 'Fixed-size block of logical memory'],
            ['Frame', 'Fixed-size block of physical memory'],
            ['Page fault', 'Needed page is not in memory'],
            ['Thrashing', 'Too much paging, too little work'],
          ],
          formulas: ['Hit ratio = hits / references', 'Miss ratio = faults / references = 1 - hit ratio'],
          precautions: ['Count the first loads into empty frames as faults', 'For LRU, update the last-used time on every hit', 'Check every algorithm with the same reference string'],
        },
      },
    ],
  },
  {
    id: 'cn',
    name: 'Computer Networks',
    experiments: [
      {
        id: 'crc',
        name: 'CRC error detection',
        aim: 'Compute the CRC for a data word and check it at the receiver.',
        cards: [
          { q: 'What is CRC used for?', a: 'Detecting errors in transmitted data. It is used in Ethernet and many storage formats.' },
          { q: 'How is the CRC computed?', a: 'Append r zeros to the data (r = degree of the generator), divide by the generator using mod-2 (XOR) division, and the remainder is the CRC.' },
          { q: 'How does the receiver check the frame?', a: 'It divides the received frame by the same generator. A remainder of zero means no error was detected.' },
          { q: 'Why is CRC better than a parity bit?', a: 'A parity bit only catches an odd number of flipped bits. CRC catches all burst errors up to r bits long and most longer ones.' },
          { q: 'Can CRC correct errors?', a: 'No, only detect them. Hamming code can correct single-bit errors.' },
          { q: 'Why is mod-2 division used?', a: 'Subtraction becomes XOR, with no carries or borrows, which is simple and fast in hardware.' },
          { q: 'How many check bits does a degree-r generator give?', a: 'r bits, one fewer than the number of bits in the generator.' },
        ],
        last: {
          definitions: [
            ['Generator', 'Agreed divisor polynomial'],
            ['Remainder', 'The CRC bits appended to the data'],
            ['Burst error', 'Two or more consecutive bits flipped'],
            ['Hamming code', 'Code that can correct single-bit errors'],
          ],
          formulas: ['Sent frame = data with r zeros appended, XOR the remainder', 'CRC length = number of generator bits - 1', 'Hamming check bits: 2^r >= m + r + 1'],
          precautions: ['Append exactly r zeros, not the generator length', 'Use XOR, never normal subtraction', 'Bring down one bit at a time in the division'],
        },
      },
      {
        id: 'window',
        name: 'Sliding window protocols',
        aim: 'Simulate Stop-and-Wait, Go-Back-N and Selective Repeat.',
        cards: [
          { q: 'What problem does a sliding window solve?', a: 'Flow control: the sender can send several frames before waiting for acknowledgements, without flooding the receiver.' },
          { q: 'Why is Stop-and-Wait slow?', a: 'The sender sends one frame and waits for its ACK, so the link sits idle most of the time on long links.' },
          { q: 'What happens in Go-Back-N when a frame is lost?', a: 'The sender resends that frame and every frame after it. The receiver window size is 1.' },
          { q: 'How is Selective Repeat different?', a: 'Only the lost or damaged frames are resent. The receiver buffers frames that arrive out of order.' },
          { q: 'What are the maximum window sizes?', a: 'With m-bit sequence numbers: Go-Back-N sender window up to 2^m - 1, Selective Repeat up to 2^(m-1).' },
          { q: 'What is piggybacking?', a: 'Sending an ACK inside a data frame going the other way, which saves bandwidth.' },
          { q: 'What is the efficiency of Stop-and-Wait?', a: 'Efficiency = 1 / (1 + 2a), where a = propagation time / transmission time.' },
        ],
        last: {
          definitions: [
            ['ACK', 'Acknowledgement that a frame arrived'],
            ['Timeout', 'Resend when no ACK arrives in time'],
            ['Window', 'Frames that may be sent before an ACK'],
            ['Piggybacking', 'ACK carried inside a data frame'],
          ],
          formulas: ['Stop-and-Wait efficiency = 1 / (1 + 2a)', 'a = Tp / Tt', 'GBN window <= 2^m - 1    SR window <= 2^(m-1)'],
          precautions: ['Number frames modulo 2^m', 'Restart the timer when frames are resent', 'Keep window sizes within the limits'],
        },
      },
      {
        id: 'subnet',
        name: 'IP addressing and subnetting',
        aim: 'Divide a network into subnets and find network, broadcast and host ranges.',
        cards: [
          { q: 'How long are IPv4 and IPv6 addresses?', a: 'IPv4 is 32 bits, written as four decimal numbers. IPv6 is 128 bits, written in hexadecimal.' },
          { q: 'What does a subnet mask do?', a: 'It tells which part of the address is the network and which part is the host.' },
          { q: 'How many usable hosts are there in a subnet?', a: '2^h - 2, where h is the number of host bits. Two are lost to the network and broadcast addresses.' },
          { q: 'What does /26 mean?', a: 'The first 26 bits are the network part, so the mask is 255.255.255.192 and there are 6 host bits.' },
          { q: 'What are the private IPv4 ranges?', a: '10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16.' },
          { q: 'Split 192.168.1.0/24 into four subnets.', a: 'Use /26: 192.168.1.0, .64, .128 and .192, each with 62 usable hosts.' },
          { q: 'What is the broadcast address?', a: 'The last address in a subnet, with all host bits set to 1. It reaches every host in that subnet.' },
        ],
        last: {
          definitions: [
            ['Subnet mask', 'Marks network bits with 1s'],
            ['CIDR', 'Prefix-length notation such as /24'],
            ['Network address', 'All host bits 0'],
            ['Broadcast address', 'All host bits 1'],
          ],
          formulas: ['Usable hosts = 2^h - 2', 'Subnets = 2^s (s = borrowed bits)', 'Block size = 256 - last non-255 mask octet'],
          precautions: ['Do not give hosts the network or broadcast address', 'Count borrowed bits from the default mask', 'Check subnets do not overlap'],
        },
      },
    ],
  },
  {
    id: 'phy',
    name: 'Engineering Physics',
    experiments: [
      {
        id: 'rings',
        name: "Newton's rings",
        aim: "Find the radius of curvature of a plano-convex lens using Newton's rings.",
        cards: [
          { q: "Why are Newton's rings formed?", a: 'Light reflected from the top and bottom of the thin air film between the lens and the glass plate interferes.' },
          { q: 'Why is the centre dark in reflected light?', a: 'At the contact point the film thickness is zero, and reflection from the denser glass plate adds a phase change of pi, so the waves cancel.' },
          { q: 'Why are the rings circular?', a: 'Points of equal air-film thickness lie on circles around the contact point. They are fringes of equal thickness.' },
          { q: 'Why do the rings get closer further out?', a: 'The diameter of the nth ring is proportional to the square root of n, so the gap between rings shrinks.' },
          { q: 'Why is sodium light used?', a: 'It is nearly monochromatic, with wavelength about 589.3 nm, which gives sharp rings.' },
          { q: 'Why measure diameters instead of radii?', a: 'The exact centre is hard to locate, but both edges of a ring can be read accurately.' },
          { q: 'How would you find the refractive index of a liquid?', a: 'Put the liquid between the lens and plate and measure again: mu = D^2 (air) / D^2 (liquid) for the same rings.' },
        ],
        last: {
          definitions: [
            ['Interference', 'Two light waves adding or cancelling'],
            ['Monochromatic', 'Light of a single wavelength'],
            ['Fringes of equal thickness', 'Fringes along lines of equal film thickness'],
            ['Radius of curvature', 'Radius of the sphere the lens surface is part of'],
          ],
          formulas: ['R = (D²(n+m) - D²(n)) / (4 m λ)', 'λ (sodium) ≈ 589.3 nm', 'μ = D²(air) / D²(liquid)'],
          precautions: ['Clean the lens and glass plate before starting', 'Move the microscope in one direction only to avoid backlash error', 'Focus until the central spot is dark and the rings are sharp'],
        },
      },
      {
        id: 'grating',
        name: 'Laser diffraction grating',
        aim: 'Find the wavelength of a laser using a plane diffraction grating.',
        cards: [
          { q: 'What is a diffraction grating?', a: 'A plate with a large number of equally spaced parallel slits.' },
          { q: 'What is the grating equation?', a: 'd sin θ = n λ, where d is the grating element, θ the angle of the nth order and λ the wavelength.' },
          { q: 'What is the grating element?', a: 'The distance between the centres of two neighbouring slits: d = 1 / N, where N is lines per metre.' },
          { q: 'What makes laser light special?', a: 'It is monochromatic, coherent, highly directional and very intense.' },
          { q: 'Why are only a few orders seen?', a: 'sin θ cannot be more than 1, so the highest order is n = d / λ.' },
          { q: 'How do you find the angle in the experiment?', a: 'Measure the spot distance x from the centre and the screen distance D: tan θ = x / D.' },
          { q: 'What is the wavelength of a He-Ne laser?', a: 'About 632.8 nm, which is red light.' },
        ],
        last: {
          definitions: [
            ['Diffraction', 'Bending of light around edges or through slits'],
            ['Grating element', 'Slit width plus gap: d = 1 / N'],
            ['Order', 'Count n of the bright spot from the centre'],
            ['Coherence', 'Waves keeping a fixed phase relation'],
          ],
          formulas: ['d sin θ = n λ', 'd = 1 / N', 'θ = tan⁻¹(x / D)', 'n(max) = d / λ'],
          precautions: ['Never look straight into the laser beam', 'Keep the grating perpendicular to the beam', 'Measure spots on both sides and take the average'],
        },
      },
      {
        id: 'hall',
        name: 'Hall effect',
        aim: 'Find the Hall coefficient and carrier concentration of a semiconductor.',
        cards: [
          { q: 'What is the Hall effect?', a: 'When a current-carrying sample is placed in a perpendicular magnetic field, a voltage appears across it, perpendicular to both the current and the field.' },
          { q: 'What force causes the Hall voltage?', a: 'The Lorentz force F = q (v x B) pushes the charge carriers to one side of the sample.' },
          { q: 'How do you calculate the Hall coefficient?', a: 'R_H = V_H t / (I B), where t is the thickness of the sample.' },
          { q: 'How do you get carrier concentration from it?', a: 'n = 1 / (|R_H| e), where e is the charge of an electron.' },
          { q: 'What does the sign of R_H tell you?', a: 'Negative means electrons carry the current (n-type). Positive means holes do (p-type).' },
          { q: 'Why use a semiconductor instead of a metal?', a: 'A semiconductor has far fewer carriers, so the Hall voltage is much larger and easier to measure.' },
          { q: 'Name some uses of the Hall effect.', a: 'Measuring magnetic fields, finding carrier type and concentration, and Hall sensors in phones and vehicles.' },
        ],
        last: {
          definitions: [
            ['Hall voltage', 'Voltage across the sample due to the magnetic field'],
            ['Hall coefficient', 'R_H, tells carrier type and density'],
            ['Mobility', 'How fast carriers drift per unit field'],
            ['Lorentz force', 'Force on a moving charge in a magnetic field'],
          ],
          formulas: ['R_H = V_H t / (I B)', 'n = 1 / (|R_H| e)', 'μ = σ |R_H|', 'F = q (v × B)'],
          precautions: ['Keep the probe perpendicular to the magnetic field', 'Do not pass too much current, it heats the sample', 'Reverse the field and average the two readings'],
        },
      },
    ],
  },
]

export const subjectById = (id) => SUBJECTS.find((s) => s.id === id)

export function experimentById(subjectId, expId) {
  const s = subjectById(subjectId)
  return s ? s.experiments.find((e) => e.id === expId) : undefined
}

// Fisher-Yates on a copy, with an optional random source for tests
export function shuffle(list, rand = Math.random) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Pick `count` cards for Rapid Fire. If the experiment has fewer cards,
// it tops up from the other experiments of the same subject.
export function pickCards(subjectId, expId, count, rand = Math.random) {
  const s = subjectById(subjectId)
  if (!s) return []
  const tag = (e) => e.cards.map((c) => ({ ...c, exp: e.name }))
  const own = expId ? s.experiments.filter((e) => e.id === expId).flatMap(tag) : s.experiments.flatMap(tag)
  const rest = expId ? s.experiments.filter((e) => e.id !== expId).flatMap(tag) : []
  return [...shuffle(own, rand), ...shuffle(rest, rand)].slice(0, count)
}
