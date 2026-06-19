import { Question } from "./types";

export const CATEGORIES = [
  { id: "webdb", name: "Web Dev & DB Administration (Levels I - V)", icon: "Database" },
  { id: "hns", name: "ICT - Hardware & Network Support (HNS)", icon: "Laptop" },
  { id: "tech", name: "Technology & Computing", icon: "Laptop" },
  { id: "science", name: "Space & Science", icon: "Atom" },
  { id: "history", name: "World History", icon: "Compass" },
  { id: "geography", name: "Human Geography", icon: "Map" },
  { id: "culture", name: "Art & Pop Culture", icon: "Film" },
  { id: "logic", name: "Logic & Riddle Riddles", icon: "Brain" }
];

export const OFFLINE_QUESTION_BANK: Question[] = [
  // --- WEB DEVELOPMENT & DATABASE ADMINISTRATION (LEVELS I - V) ---
  {
    id: "webdb-e1",
    type: "boolean",
    text: "[Level I] Relational databases store data elements in flat simple structured objects known as tables, consisting of rows and columns.",
    options: ["True", "False"],
    answer: "True",
    explanation: "Level I Mastery: Relational databases organize all stored records into strictly defined tabular models structured by columns and dynamic rows."
  },
  {
    id: "webdb-e2",
    type: "mcq",
    text: "[Level I] Which standard HTML element is used to insert a line break on a web presentation layout page?",
    options: ["<break>", "<lb>", "<br>", "<line>"],
    answer: "<br>",
    explanation: "Level I Mastery: The empty element <br> inserts a simple, single line break on the screen."
  },
  {
    id: "webdb-m1",
    type: "blank",
    text: "[Level II] What is the name of the standard SQL clause keyword used to filter table rows based on specified search criteria?",
    options: [],
    answer: "WHERE",
    explanation: "Level II Mastery: The WHERE clause restricts the result set to rows satisfying the predicate expression."
  },
  {
    id: "webdb-m2",
    type: "mcq",
    text: "[Level II] Which of the following is NOT a fundamental relational column integrity constraint?",
    options: ["UNIQUE", "NOT NULL", "CASCADE", "FOREIGN KEY"],
    answer: "CASCADE",
    explanation: "Level II Mastery: CASCADE is a trigger rule for referential actions on update/delete, whereas UNIQUE, NOT NULL, and FOREIGN KEY are basic constraints."
  },
  {
    id: "webdb-m3",
    type: "boolean",
    text: "[Level III] In standard normalization theory, Third Normal Form (3NF) requires the table to be in 2NF with no transitive dependencies on the primary key.",
    options: ["True", "False"],
    answer: "True",
    explanation: "Level III Mastery: 3NF ensures that non-prime attributes are non-transitively dependent on any candidate key."
  },
  {
    id: "webdb-m4",
    type: "mcq",
    text: "[Level III] What is the name of the SQL join mechanism that returns all rows from the left table, and matching rows from the right table?",
    options: ["INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "FULL JOIN"],
    answer: "LEFT JOIN",
    explanation: "Level III Mastery: A LEFT OUTER JOIN preserves all records from the left-side operand, supplementing empty attributes with NULL."
  },
  {
    id: "webdb-h1",
    type: "blank",
    text: "[Level IV] In database transaction theory (ACID), what does the letter 'I' represent, assuring concurrent transactions produce identical states?",
    options: [],
    answer: "Isolation",
    explanation: "Level IV Mastery: Isolation ensures that concurrent execution of transactions leaves the database in the same state as serial execution."
  },
  {
    id: "webdb-h2",
    type: "mcq",
    text: "[Level IV] Which database object contains procedural SQL statements that automatically execute when a specified modification command runs?",
    options: ["Trigger", "Stored Procedure", "View", "Indexes"],
    answer: "Trigger",
    explanation: "Level IV Mastery: Triggers are active SQL components fired in response to INSERT, UPDATE, or DELETE commands."
  },
  {
    id: "webdb-h3",
    type: "boolean",
    text: "[Level V] Database sharding represents a horizontal scalability approach, splitting structured records across multiple separate nodes to balance resource loads.",
    options: ["True", "False"],
    answer: "True",
    explanation: "Level V Mastery: Sharding partition algorithms partition tables horizontally across discrete hardware instances."
  },
  {
    id: "webdb-h4",
    type: "mcq",
    text: "[Level V] Which transaction isolation level offers the absolute highest degree of transaction locking protection, albeit restricting performance concurrency?",
    options: ["Read Committed", "Repeatable Read", "Serializable", "Read Uncommitted"],
    answer: "Serializable",
    explanation: "Level V Mastery: Serializable execution models prevent all concurrency anomalies (dirty reads, non-repeatable reads, phantom reads) via locks."
  },

  // --- ICT DEPARTMENT - HARDWARE AND NETWORK SUPPORT (HNS) ---
  {
    id: "hns-e1",
    type: "mcq",
    text: "Which RJ45 wiring standard is commonly used for standard straight-through patch cables to connect a PC to a switch?",
    options: ["T568A / T568B", "Crossover standard", "Loopback adapter", "Rollover standard"],
    answer: "T568A / T568B",
    explanation: "A standard patch (straight-through) cable uses either T568A or T568B pinning at both ends to successfully connect different types of networking devices."
  },
  {
    id: "hns-m1",
    type: "boolean",
    text: "A crossover Ethernet cable is traditionally used to connect two devices of the same type, such as two switches or two PCs directly.",
    options: ["True", "False"],
    answer: "True",
    explanation: "Crossover cables connect similar devices (switch-to-switch or PC-to-PC), though modern Auto-MDIX ports render this distinction mostly transparent."
  },
  {
    id: "hns-h1",
    type: "blank",
    text: "What is the acronym of the network protocol that dynamically assigns IP addresses to client devices upon connection to a local network?",
    options: [],
    answer: "DHCP",
    explanation: "Dynamic Host Configuration Protocol (DHCP) automatically assigns IP addresses, subnet masks, and default gateways to incoming nodes."
  },
  {
    id: "hns-e2",
    type: "mcq",
    text: "At which layer of the standard 7-layer OSI model does a routing hardware appliance primarily operate to forward packets across subnets?",
    options: ["Physical Layer", "Data Link Layer", "Network Layer", "Transport Layer"],
    answer: "Network Layer",
    explanation: "Standard routers operate on Layer 3 (Network Layer) of the OSI model, making logical routing decisions using IP header details."
  },
  {
    id: "hns-m2",
    type: "blank",
    text: "What is the four-letter acronym for the volatile system memory module used by a CPU to store fast temporary application runtime data?",
    options: [],
    answer: "RAM",
    explanation: "DRAM/RAM (Random Access Memory) is working volatile system memory that holds instructions, registers, and operational data currently in use."
  },
  {
    id: "hns-h2",
    type: "mcq",
    text: "Which command line diagnostic utility is used to test end-to-end IP network reachability of a distant target host using ICMP Echo packets?",
    options: ["ipconfig", "nslookup", "tracert", "ping"],
    answer: "ping",
    explanation: "The 'ping' tool uses standard ICMP (Internet Control Message Protocol) requests to test connection status and calculate latency stats."
  },
  {
    id: "hns-e3",
    type: "boolean",
    text: "In classful network routing, a standard subnet mask of 255.255.255.0 represents a default Class B network subnet scale.",
    options: ["True", "False"],
    answer: "False",
    explanation: "A subnet mask of 255.255.255.0 is the legacy standard for a Class C network, whereas Class B uses 255.255.0.0 by default (CIDR /16)."
  },

  // --- TECHNOLOGY & COMPUTING ---
  {
    id: "tech-e1",
    type: "boolean",
    text: "The 'HTML' acronym stands for HyperText Markup Language.",
    options: ["True", "False"],
    answer: "True",
    explanation: "HTML is indeed the standard markup language used to structure pages on the Web."
  },
  {
    id: "tech-m1",
    type: "mcq",
    text: "Which of the following programming languages is primarily used for styling web pages?",
    options: ["Python", "C++", "HTML", "CSS"],
    answer: "CSS",
    explanation: "CSS (Cascading Style Sheets) enables developers to control stylesheets, layouts, colors, and typography across HTML documents."
  },
  {
    id: "tech-h1",
    type: "blank",
    text: "What is the common term for a software vulnerability that is exploited by hackers before the developers have an opportunity to release a patch?",
    options: [],
    answer: "Zero-day",
    explanation: "A 'zero-day' vulnerability represents a threat that is immediately exploited before a patch is created."
  },
  {
    id: "tech-m2",
    type: "mcq",
    text: "What does DNS stand for in computer networking?",
    options: ["Domain Name System", "Dynamic Node Server", "Digital Network Security", "Data Node Service"],
    answer: "Domain Name System",
    explanation: "DNS translates human-readable domain names (e.g. google.com) into computer-readable IP addresses."
  },
  {
    id: "tech-e2",
    type: "blank",
    text: "What is the name of the popular version control system created by Linus Torvalds in 2005?",
    options: [],
    answer: "Git",
    explanation: "Git was designed by Linus Torvalds to track changes in source code during software development."
  },

  // --- SPACE & SCIENCE ---
  {
    id: "sci-e1",
    type: "mcq",
    text: "Which planet in our solar system is known as the 'Red Planet'?",
    options: ["Venus", "Mars", "Jupiter", "Saturn"],
    answer: "Mars",
    explanation: "Mars is covered in iron oxide, which gives its soil and atmosphere a distinctive reddish hue."
  },
  {
    id: "sci-m1",
    type: "boolean",
    text: "Light travels faster in a vacuum than it does through a diamond.",
    options: ["True", "False"],
    answer: "True",
    explanation: "Light travels fastest in a vacuum (about 300,000 km/s). Passing through transparent materials like diamond slows it down due to refraction."
  },
  {
    id: "sci-h1",
    type: "blank",
    text: "What is the chemical symbol for the element Gold?",
    options: [],
    answer: "Au",
    explanation: "The Latin phrase for gold is 'aurum', from which we derive the chemical symbol 'Au'."
  },
  {
    id: "sci-m2",
    type: "mcq",
    text: "What is the approximate age of our universe in billions of years?",
    options: ["4.5 Billion Years", "13.8 Billion Years", "21.2 Billion Years", "9.1 Billion Years"],
    answer: "13.8 Billion Years",
    explanation: "Cosmologists calculate the age of the universe using cosmic microwave background radiation to be roughly 13.8 billion years."
  },

  // --- WORLD HISTORY ---
  {
    id: "hist-e1",
    type: "mcq",
    text: "Who was the first President of the United States?",
    options: ["Thomas Jefferson", "Abraham Lincoln", "George Washington", "Benjamin Franklin"],
    answer: "George Washington",
    explanation: "George Washington served from 1789 to 1797 after leading the Continental Army during the Revolutionary War."
  },
  {
    id: "hist-m1",
    type: "boolean",
    text: "The Great Wall of China was entirely built during a single Imperial dynasty.",
    options: ["True", "False"],
    answer: "False",
    explanation: "The Great Wall is a series of fortifications built across multiple dynasties, primarily the Qin, Han, and Ming dynasties spanning millennia."
  },
  {
    id: "hist-h1",
    type: "blank",
    text: "In which year did the historic fall of the Berlin Wall occur, marking a major step toward German reunification?",
    options: [],
    answer: "1989",
    explanation: "On November 9, 1989, the checkpoints dividing West and East Berlin were declared open, sparking the demolition of the Wall."
  },

  // --- HUMAN GEOGRAPHY ---
  {
    id: "geo-e1",
    type: "mcq",
    text: "Which of the following is the largest ocean on Planet Earth?",
    options: ["Atlantic Ocean", "Indian Ocean", "Southern Ocean", "Pacific Ocean"],
    answer: "Pacific Ocean",
    explanation: "The Pacific Ocean covers over 30% of the Earth's surface, making it larger than all the Earth's land area combined."
  },
  {
    id: "geo-m1",
    type: "blank",
    text: "What is the capital city of Australia?",
    options: [],
    answer: "Canberra",
    explanation: "Canberra was selected as a compromise location between rival cities Sydney and Melbourne in 1908."
  },
  {
    id: "geo-h1",
    type: "boolean",
    text: "The country of Turkey is situated geographically on two distinct continents.",
    options: ["True", "False"],
    answer: "True",
    explanation: "Turkey is transcontinental. Anatolia is in Western Asia, while Eastern Thrace (holding parts of Istanbul) is in Southeast Europe."
  },

  // --- ART & POP CULTURE ---
  {
    id: "cult-e1",
    type: "mcq",
    text: "Which legendary Italian artist painted the famous masterpiece 'Mona Lisa'?",
    options: ["Michelangelo", "Leonardo da Vinci", "Raphael", "Donatello"],
    answer: "Leonardo da Vinci",
    explanation: "Leonardo da Vinci painted the Mona Lisa in Florence around 1503, which now hangs in the Louvre Museum."
  },
  {
    id: "cult-m1",
    type: "blank",
    text: "Which musical term designates a composition performed by a single musician?",
    options: [],
    answer: "Solo",
    explanation: "The Italian word 'solo' translates strictly to 'alone' expressing a musical piece with one instrument."
  },

  // --- LOGIC & RIDDLES ---
  {
    id: "log-e1",
    type: "mcq",
    text: "If a doctor gives you three pills and tells you to take one every half-hour, how long will they last?",
    options: ["30 Minutes", "60 Minutes", "90 Minutes", "120 Minutes"],
    answer: "60 Minutes",
    explanation: "You take the first pill immediately (0 mins), the second 30 minutes later, and the third at the 60-minute mark."
  },
  {
    id: "log-m1",
    type: "boolean",
    text: "If you are running in a race and you overtake the person residing in second place, you succeed to first place.",
    options: ["True", "False"],
    answer: "False",
    explanation: "If you overtake the runner in 2nd place, you take their position and are now in 2nd place."
  }
];

/**
 * Filter and generate an offline quiz based on configuration.
 * Generates exact number of questions, prevents duplicates, and shuffles answers properly.
 */
export function generateOfflineQuiz(
  category: string,
  difficulty: "Easy" | "Medium" | "Hard",
  totalNeeded: number
): Question[] {
  // First, filter based on category matching if possible, falling back to other questions if we run short.
  let pool = OFFLINE_QUESTION_BANK.filter(q => {
    if (category === "all") return true;
    // Categorize prefix matching
    if (category === "webdb" && q.id.startsWith("webdb-")) return true;
    if (category === "hns" && q.id.startsWith("hns-")) return true;
    if (category === "tech" && q.id.startsWith("tech-")) return true;
    if (category === "science" && q.id.startsWith("sci-")) return true;
    if (category === "history" && q.id.startsWith("hist-")) return true;
    if (category === "geography" && q.id.startsWith("geo-")) return true;
    if (category === "culture" && q.id.startsWith("cult-")) return true;
    if (category === "logic" && q.id.startsWith("log-")) return true;
    return false;
  });

  // If we don't have enough in that specific category, grab from other categories to meet the count.
  if (pool.length < totalNeeded) {
    const excludeIds = new Set(pool.map(q => q.id));
    const leftovers = OFFLINE_QUESTION_BANK.filter(q => !excludeIds.has(q.id));
    pool = [...pool, ...leftovers];
  }

  // Shuffle pool
  const shuffled = [...pool].sort(() => Math.random() - 0.5);

  // Take the first requested amount
  const selected = shuffled.slice(0, totalNeeded);

  // For MCQs, randomize the options placement
  return selected.map((q, idx) => {
    // Generate a new layout to prevent mutating global object
    const newQ = { ...q, id: `q-offline-${idx}-${Date.now()}` };
    if (newQ.type === "mcq" && newQ.options.length > 0) {
      // Find where correct answer is
      const correctOption = newQ.answer;
      const shufOptions = [...newQ.options].sort(() => Math.random() - 0.5);
      newQ.options = shufOptions;
    }
    return newQ;
  });
}
