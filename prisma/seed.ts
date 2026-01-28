import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const seniorQuestionBank = [
    // 2. JAVASCRIPT & TYPESCRIPT (CORE + SENIOR DEPTH)
    {
        track: 'frontend',
        focusArea: 'JavaScript Core',
        category: 'conceptual',
        difficulty: 4,
        tags: 'closures,memory,leaks',
        questionText: 'Explain how closures work in JavaScript and provide a real-world scenario where they might cause a memory leak.',
        rubricPoints: 'Lexical environment definition|Scope chain persistence|Reference to outer variables|Event listeners/Intervals as leak sources|Garbage collection impact',
        modelAnswer: 'A closure is the combination of a function and its lexical environment. A common leak occurs when a closure in a long-lived object (like an event listener) keeps a reference to a large variable in its scope that is no longer needed.',
        estimatedMinutes: 10,
    },
    {
        track: 'frontend',
        focusArea: 'JavaScript Core',
        category: 'conceptual',
        difficulty: 3,
        tags: 'hoisting,scope,declarations',
        questionText: 'Compare hoisting behavior between var, let/const, and function declarations. What is the "Temporal Dead Zone"?',
        rubricPoints: 'Var initialization to undefined|Let/Const staying uninitialized|Function declaration full hoisting|TDZ definition|Block scope vs Function scope',
        modelAnswer: 'Var is hoisted and initialized to undefined. Let/Const are hoisted but stay in the Temporal Dead Zone until the declaration is reached. Function declarations are fully hoisted with their body.',
        estimatedMinutes: 8,
    },
    {
        track: 'frontend',
        focusArea: 'JavaScript Core',
        category: 'conceptual',
        difficulty: 4,
        tags: 'this,binding,context',
        questionText: 'How is the value of "this" determined in JavaScript? Contrast implicit binding, explicit binding (call/apply/bind), and arrow functions.',
        rubricPoints: 'Default (window/undefined)|Implicit (object method)|Explicit (call/apply/bind)|Arrow function lexical binding|New keyword priority',
        modelAnswer: '"this" is usually determined by how a function is called. Arrow functions are the exception; they inherit "this" from their lexical parent scope.',
        estimatedMinutes: 10,
    },
    {
        track: 'frontend',
        focusArea: 'JavaScript Async',
        category: 'coding',
        difficulty: 5,
        tags: 'event-loop,microtasks,macrotasks',
        questionText: 'Explain the Event Loop logic. Why does a resolved Promise callback execute before a setTimeout(fn, 0)?',
        rubricPoints: 'Macrotask queue vs Microtask queue|Execution order: Synchronous -> Microtasks -> Macrotasks|Promise.then() as Microtask|setTimeout as Macrotask|Impact on UI blocking',
        modelAnswer: 'The Event Loop processes all microtasks (like Promise callbacks) after each task and before the next macrotask (like setTimeout).',
        starterCode: '// Predict the order\nconsole.log("start");\nsetTimeout(() => console.log("timeout"), 0);\nPromise.resolve().then(() => console.log("promise"));\nconsole.log("end");',
        estimatedMinutes: 12,
    },
    {
        track: 'frontend',
        focusArea: 'TypeScript',
        category: 'conceptual',
        difficulty: 4,
        tags: 'ts,generics,utility-types',
        questionText: 'What are TypeScript Generics? Explain how you would use "extends" to constrain a generic type.',
        rubricPoints: 'Generic syntax <T>|Reusability benefit|Type constraints using extends|Keyof operator usage|Practical example (e.g. getProperty)',
        modelAnswer: 'Generics allow creating reusable components that work with a variety of types while maintaining type safety. Constraints limit the types that can be passed to a generic.',
        estimatedMinutes: 10,
    },
    {
        track: 'frontend',
        focusArea: 'TypeScript',
        category: 'conceptual',
        difficulty: 4,
        tags: 'ts,discriminated-unions,narrowing',
        questionText: 'What is a Discriminated Union in TypeScript and how does it improve type safety in a Redux-like action pattern?',
        rubricPoints: 'Common literal property (type/kind)|Type narrowing in switch/if|Exhaustiveness checking|Reduction of "any" usage|Improved IDE autocomplete',
        modelAnswer: 'A Discriminated Union uses a common property with a literal type to allow TypeScript to narrow down which specific member of the union is being handled.',
        estimatedMinutes: 12,
    },

    // 3. REACT (FRONTEND / FULL-STACK)
    {
        track: 'frontend',
        focusArea: 'React',
        category: 'conceptual',
        difficulty: 4,
        tags: 'react,hooks,performance',
        questionText: 'Contrast useMemo and useCallback. When is memoization actually premature or even harmful?',
        rubricPoints: 'Value vs Function memoization|Referential integrity in dependency arrays|Memory overhead of closures|Re-calculation cost vs Memo cost|When to use: heavy calculations or props passing to memoized children',
        modelAnswer: 'useMemo caches a value; useCallback caches a function definition. Overusing them adds memory pressure and code complexity without always providing performance gains.',
        estimatedMinutes: 12,
    },
    {
        track: 'frontend',
        focusArea: 'React',
        category: 'conceptual',
        difficulty: 5,
        tags: 'react,fiber,reconciliation',
        questionText: 'What is React Fiber and how does it differentiate from the legacy reconciliation engine? How does it enable Concurrent Mode?',
        rubricPoints: 'Incremental rendering|Unit of work (Fiber node)|Interruptible rendering phases|Priority-based updates (scheduler)|Time-slicing mechanics',
        modelAnswer: 'Fiber is a reimplementation of React core that allows breaking rendering work into small chunks that can be paused, resumed, or discarded based on priority.',
        estimatedMinutes: 15,
    },
    {
        track: 'frontend',
        focusArea: 'React',
        category: 'conceptual',
        difficulty: 5,
        tags: 'react,rsc,hydration',
        questionText: 'Explain the difference between Server Components (RSC) and Client Components. What is a "hydration mismatch" and how do you debug it?',
        rubricPoints: 'Zero bundle size for RSC|Server-only data fetching|Interactivity boundary|Hydration definition|Causes of mismatches (non-deterministic rendering like dates/window)',
        modelAnswer: 'Server Components execute only on the server and never hydrate. Client Components hydrate and allow interactivity. Mismatches occur when the server-rendered HTML doesn\'t match the first client-side render.',
        estimatedMinutes: 15,
    },

    // 4. NODE.JS & BACKEND (SENIOR)
    {
        track: 'fullstack',
        focusArea: 'Node.js',
        category: 'conceptual',
        difficulty: 4,
        tags: 'node,events,event-emitter',
        questionText: 'How does the Event-Driven architecture in Node.js work? Explain the role of the EventEmitter class.',
        rubricPoints: 'Observer pattern|Non-blocking I/O relationship|Internal usage in fs/http|Memory management (removing listeners)|Sync vs Async emission',
        modelAnswer: 'Node uses an event loop and event emitters to handle non-blocking I/O. EventEmitter allows objects to emit named events that cause functions to be called.',
        estimatedMinutes: 10,
    },
    {
        track: 'fullstack',
        focusArea: 'Node.js',
        category: 'conceptual',
        difficulty: 5,
        tags: 'node,streams,backpressure',
        questionText: 'Explain Node.js Streams and the concept of "Backpressure". Why is it critical when handling large file uploads or video processing?',
        rubricPoints: 'Buffer management|Readable vs Writable vs Transform|Memory efficiency (chunking)|Pause/Resume logic|Avoiding memory exhaustion',
        modelAnswer: 'Streams process data in chunks. Backpressure occurs when a writable stream is being written to faster than it can consume data; streams handle this by signaling the reader to pause.',
        estimatedMinutes: 12,
    },

    // 5. PRACTICAL TASKS / LIVE CODING
    {
        track: 'frontend',
        focusArea: 'Performance',
        category: 'coding',
        difficulty: 4,
        tags: 'perf,react,rendering',
        questionText: 'A React list of 1000 items is lagging when typing in a search bar. How would you diagnose and fix the performance issue?',
        rubricPoints: 'Profiling with React DevTools (flamegraph)|Key property audit|Memoization of list items|Debouncing the search input|Virtualization (react-window/virtual)',
        modelAnswer: 'I would first use the React Profiler to identify unneeded re-renders. Then I would apply memo() to list items and likely implement virtualization if the list is long.',
        estimatedMinutes: 15,
    },

    // 6. SYSTEM & FRONTEND DESIGN (MID -> SENIOR)
    {
        track: 'frontend',
        focusArea: 'Frontend System Design',
        category: 'reasoning',
        difficulty: 5,
        tags: 'design,scalability,rendering',
        questionText: 'Design a dashboard for 100k+ concurrent users with real-time stock updates. Should you use WebSockets, Polling, or SSE? Justify based on resource constraints.',
        rubricPoints: 'Resource overhead per connection|Latency requirements|Unidirectional vs Bi-directional needs|Handling reconnection storms|Client-side state management strategy',
        modelAnswer: 'For unidirectional real-time updates to 100k users, SSE is often more resource-efficient than WebSockets while providing lower latency than polling.',
        estimatedMinutes: 20,
    },

    // 7. RELIABILITY, SECURITY & PRODUCTION READINESS
    {
        track: 'fullstack',
        focusArea: 'Security',
        category: 'conceptual',
        difficulty: 4,
        tags: 'security,xss,cors',
        questionText: 'What is XSS (Cross-Site Scripting)? Explain the difference between Stored, Reflected, and DOM-based XSS, and how to prevent them.',
        rubricPoints: 'Injection of malicious scripts|Sanitization vs Encoding|Content Security Policy (CSP)|HTTP-only cookies|Escaping data in templates',
        modelAnswer: 'XSS involves injecting scripts into pages viewed by other users. Prevention requires treating all user input as untrusted and using proper encoding and CSP.',
        estimatedMinutes: 12,
    },

    // 8. TESTING & ENGINEERING QUALITY
    {
        track: 'frontend',
        focusArea: 'Testing',
        category: 'conceptual',
        difficulty: 4,
        tags: 'testing,strategy,pyramid',
        questionText: 'Explain the Testing Pyramid. Why should you have more unit tests than E2E tests in a healthy CI/CD pipeline?',
        rubricPoints: 'Unit vs Integration vs E2E|Speed of execution|Cost of maintenance|Isolation of failures|Confidence level vs Effort',
        modelAnswer: 'The pyramid emphasizes quick, isolated unit tests at the base. E2E tests are expensive and flaky, so they should be reserved for critical user journeys.',
        estimatedMinutes: 10,
    }
];

// Synthetic additions to ensure variety
const syntheticTemplates = [
    {
        track: 'frontend',
        focusArea: 'JavaScript Core',
        category: 'conceptual',
        difficulty: 4,
        text: (topic: string) => `Detailed Deep-Dive: Explain the internal mechanics of ${topic} in JavaScript including its impact on performance and memory.`,
        tags: 'senior,internals',
    },
    {
        track: 'fullstack',
        focusArea: 'System Design',
        category: 'reasoning',
        difficulty: 5,
        text: (topic: string) => `Architectural Challenge: Design a high-availability ${topic} system. Discuss tradeoffs between consistency, availability, and cost.`,
        tags: 'architecture,system-design',
    }
];

const designTopics = ['Rate Limiting', 'Authentication Gateway', 'Notification Service', 'Caching Layer', 'Data Synchronization'];
const jsTopics = ['Garbage Collection', 'Prototypal Inheritance', 'Execution Contexts', 'Memory Management', 'JIT Compilation'];

async function seed() {
    console.log('--- SEEDING PHASE 2: SENIOR DEPTH ---');

    console.log('Wiping existing data...');
    await prisma.turn.deleteMany();
    await prisma.interviewSession.deleteMany();
    await prisma.question.deleteMany();

    console.log('Inserting Curated Senior Bank...');
    for (const q of seniorQuestionBank) {
        await prisma.question.create({
            data: {
                ...q,
                status: 'active',
            }
        });
    }

    console.log('Generating Synthetic Senior Variations...');
    // Add JS synthetic
    for (const topic of jsTopics) {
        const t = syntheticTemplates[0];
        await prisma.question.create({
            data: {
                track: t.track,
                focusArea: t.focusArea,
                category: t.category,
                difficulty: t.difficulty,
                tags: t.tags + ',' + topic.toLowerCase().replace(' ', '-'),
                questionText: t.text(topic),
                rubricPoints: 'Definition|Internal mechanics|Performance impact|Tradeoffs|Common pitfalls',
                modelAnswer: `As a senior engineer, understanding ${topic} is crucial because... it impacts scaling by...`,
                status: 'active',
                estimatedMinutes: 15,
            }
        });
    }

    // Add Design synthetic
    for (const topic of designTopics) {
        const t = syntheticTemplates[1];
        await prisma.question.create({
            data: {
                track: t.track,
                focusArea: t.focusArea,
                category: t.category,
                difficulty: t.difficulty,
                tags: t.tags + ',' + topic.toLowerCase().replace(' ', '-'),
                questionText: t.text(topic),
                rubricPoints: 'Scalability|Consistency vs Availability|Caching strategy|Failure modes|Cost analysis',
                modelAnswer: `Designing a ${topic} for scale requires balancing... use-cases include...`,
                status: 'active',
                estimatedMinutes: 20,
            }
        });
    }

    console.log('Seed completed. Total unique high-depth questions seeded.');
}

seed()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
