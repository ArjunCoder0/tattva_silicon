/**
 * All the words and lists on the site live here. Edit this file to change them.
 * Sources: company profile PDF, tattvasilicon.com, edu.tattvasilicon.com (December 2026).
 */
export const company = {
  name: "TattvaSilicon",
  legal: "TattvaSilicon MoralSemi Pvt Ltd",
  email: "contact@tattvasilicon.com",
  address: ["Plot No 20, Sector 17, Airoli", "Navi Mumbai 400708", "Maharashtra, India"],
  site: "https://tattvasilicon.com",
  map: "https://www.google.com/maps/search/?api=1&query=Plot+No+20+Sector+17+Airoli+Navi+Mumbai+400708",
  /** Social pages for the footer, such as { name: "LinkedIn", href: "https://www.linkedin.com/company/..." }. Nothing shows while this is empty. */
  social: [] as { name: string; href: string }[],
  academy: "https://edu.tattvasilicon.com/",
  courses: "https://edu.tattvasilicon.com/course/",
};

export const nav = [
  { href: "/services", label: "Services" },
  { href: "/training", label: "Training" },
  { href: "/products", label: "Products" },
  { href: "/technology", label: "Technology" },
  { href: "/partners", label: "Partners" },
];

export const news = [
  { text: "RTL Design using SystemVerilog is now listed on TattvaSilicon Academy", href: "https://edu.tattvasilicon.com/course/info.php?id=10" },
  { text: "Semiconductor IP is available for evaluation", href: "/products#ip" },
  { text: "We are working with BiCMOS Circuits Fab in Santa Clara, California", href: "/partners" },
];

export const audiences = [
  { name: "Industry", text: "Get a chip, a robot or an enterprise system designed, or license our IP for your own.", href: "/services", cta: "See our services" },
  { name: "Universities", text: "Bring industry-taught semiconductor courses and workshops to your campus.", href: "/training#universities", cta: "Plan a programme" },
  { name: "Students", text: "Learn chip design from the first logic gate, with engineers who do it for a living.", href: "/training", cta: "Start learning" },
];

export const stats = [
  { value: "43+", label: "years of combined IT and engineering experience" },
  { value: "34+", label: "years of enterprise IT leadership" },
  { value: "30+", label: "years of semiconductor engineering experience" },
];

export type Service = { id: string; name: string; short: string; text: string; items: string[]; image?: string; imageAlt?: string };
export const services: Service[] = [
  { id: "custom-silicon", name: "Custom silicon and embedded systems", short: "ASIC and SoC design, FPGA prototyping, firmware", text: "We take a chip from architecture to working silicon, and write the firmware that brings it to life.", items: ["ASIC and SoC design", "FPGA prototyping", "Analog and mixed-signal engineering", "Embedded firmware", "Semiconductor IP development"], image: "/images/silicon.jpg", imageAlt: "A bare silicon die resting beside a patterned wafer" },
  { id: "robotics-iot", name: "Robotics, IoT and intelligent edge", short: "Motion control, industrial IoT, computer vision", text: "We build machines that sense and move, from the motor drive up to the vision model running on board.", items: ["Humanoid robotics", "Robotic arms and motion control", "BLDC and FOC motor systems", "Industrial IoT", "NVIDIA Jetson and edge AI", "Computer vision and sensor fusion"], image: "/images/robot-arm.jpg", imageAlt: "A robotic arm on a lab bench connected to an edge computer" },
  { id: "agentic-ai", name: "Agentic AI and automation", short: "AI agents, RAG, document processing", text: "We put AI to work inside your business processes, with people in control of the decisions that matter.", items: ["Autonomous AI agents", "LLM and RAG solutions", "Intelligent document processing", "Workflow and process automation", "AI-powered business apps", "Full-stack SaaS development"] },
  { id: "enterprise", name: "Enterprise solutions and ERP", short: "Oracle ERP, Microsoft Dynamics, custom ERP and CRM", text: "We modernise the systems a company runs on and connect them to the services they have to report to.", items: ["Oracle ERP solutions", "Microsoft Dynamics", "Custom ERP and CRM", "Business process consulting", "UAE government middleware integrations", "Digital transformation"] },
  { id: "cloud-data", name: "Cloud and data infrastructure", short: "Migration, databases, Microsoft Fabric, Power BI", text: "We move workloads to the cloud, design the databases behind them and turn the data into reports people use.", items: ["Cloud migration and modernisation", "Oracle Cloud Infrastructure", "Database architecture", "Microsoft Fabric and Power BI", "Infrastructure management", "Data analytics and reporting"], image: "/images/datacentre.jpg", imageAlt: "Rows of server racks in a data centre" },
  { id: "cybersecurity", name: "Cybersecurity and IT governance", short: "ISO 27001 readiness, zero trust, SecOps", text: "We prepare your organisation for ISO 27001 and set up the controls that keep it secure day to day.", items: ["ISO 27001 readiness", "Information security management", "Zero-trust security", "Enterprise SecOps", "IT governance and advisory"] },
  { id: "semiconductor-training", name: "Semiconductor training", short: "Courses and workshops for teams and campuses", text: "Project-based VLSI and embedded training, taught by practising engineers and shaped around your team or syllabus.", items: ["VLSI from RTL to physical design", "Embedded systems bootcamps", "Custom workshops, on site or online", "One-to-one mentoring", "Skills assessment"] },
  { id: "placement", name: "Placement and engineering talent", short: "Trained engineers for semiconductor teams", text: "We introduce trained engineers to companies that need them. Tell us about the role you are filling, or the role you want.", items: ["Engineers for design and verification teams", "Introductions for trained candidates", "Engineers who join your team and method"] },
];

export const learningPaths = [
  { name: "RTL design", text: "Turn a specification into registers, datapaths and control logic in Verilog." },
  { name: "Design verification", text: "Build a SystemVerilog testbench and use assertions to catch what should not happen." },
  { name: "Physical design", text: "See how floorplanning, placement and routing change timing and power." },
  { name: "Embedded systems", text: "Write firmware in C that reads a sensor and responds to an interrupt." },
];

export const journey = [
  { name: "Digital electronics", text: "Combine logic gates into an adder, then add registers to hold the result." },
  { name: "RTL design", text: "Describe the circuit in Verilog or SystemVerilog." },
  { name: "Verification", text: "Prove it does what the specification says, and nothing else." },
  { name: "Synthesis", text: "Turn the code into a netlist of real standard cells." },
  { name: "Physical design", text: "Place and route those cells on the die." },
  { name: "Sign-off", text: "Check timing, power and design rules one last time." },
  { name: "Tape-out", text: "Send the finished layout to the foundry." },
  { name: "Fabrication", text: "Layer by layer, the design becomes silicon." },
];

export const courses = [
  { name: "RTL Design using SystemVerilog", text: "Design digital circuits from simple gates and adders to state machines, clock domain crossing, processors, memory and buses.", facts: ["30 lectures of 60 minutes", "4 modules", "15 hours of presentations and peer review"], href: "https://edu.tattvasilicon.com/course/info.php?id=10", main: true },
  { name: "Logic Gates", text: "A free five-minute lesson. Learn how AND, OR and XOR turn two inputs into one output.", facts: ["Free", "5 minutes", "Beginner"], href: "https://edu.tattvasilicon.com/course/info.php?id=9", main: false },
];

export type Product = { slug: string; name: string; group: "ip" | "devices" | "software"; short: string; text: string; features: string[]; for: string };
export const productGroups = [
  { id: "ip", name: "Semiconductor IP", text: "Circuit blocks you license and drop into your own chip. Start with an evaluation licence, then move to development and production." },
  { id: "devices", name: "Robotics, IoT and automation devices", text: "Hardware we engineer end to end, from the board and firmware to the software that runs it." },
  { id: "software", name: "Software platforms", text: "Ready-built systems we set up for your business and adapt where you need it." },
] as const;
export const products: Product[] = [
  { slug: "ai-accelerator-ip", name: "AI accelerator IP", group: "ip", short: "Neural network inference engines for edge devices.", text: "An inference engine for chips that run AI at the edge, where power and area are tight. Precision and throughput are configurable to suit your model.", features: ["Configurable precision", "Configurable throughput", "Sized for edge deployment", "Integration support and documentation"], for: "SoC teams adding on-device AI" },
  { slug: "memory-controller-ip", name: "Memory controller IP", group: "ip", short: "DDR, LPDDR and HBM controllers.", text: "Controllers that connect your SoC to external memory, with error correction and power management built in.", features: ["DDR, LPDDR and HBM", "Advanced ECC", "Power management features", "Integration support and documentation"], for: "SoC teams that need external memory" },
  { slug: "connectivity-ip", name: "Connectivity IP", group: "ip", short: "Serial interfaces, wireless and IoT links.", text: "Interface blocks that get data on and off your chip, from high-speed serial links to wireless protocols for IoT.", features: ["High-speed serial interfaces", "Wireless protocols", "IoT connectivity blocks", "Integration support and documentation"], for: "Connected device and IoT chip teams" },
  { slug: "power-management-ip", name: "Power management IP", group: "ip", short: "Regulators, sequencers and battery management.", text: "The analog blocks that feed the rest of your chip cleanly and in the right order.", features: ["Voltage regulators", "Power sequencers", "Battery management", "Integration support and documentation"], for: "Mixed-signal and low-power chip teams" },
  { slug: "humanoid-robotics-platform", name: "Humanoid Robotics Platform", group: "devices", short: "Modular robotics for motion control, research and teaching.", text: "A modular robot platform for intelligent motion control and physical AI. Use it as a research rig, a teaching tool or the starting point for your own machine.", features: ["Multiple degrees of freedom", "Intelligent motion control", "BLDC and FOC motor drives", "Edge AI on board"], for: "Research labs, universities and automation teams" },
  { slug: "iot-automation-devices", name: "IoT and automation devices", group: "devices", short: "Connected devices designed and built to order.", text: "Tell us what you need to sense, control or automate. We design the board, write the firmware and connect it to your systems.", features: ["Sensor and gateway hardware", "Firmware and wireless connectivity", "Dashboards and system integration", "Prototype first, then production"], for: "Factories, farms, buildings and product companies" },
  { slug: "autowin-erp", name: "Autowin ERP", group: "software", short: "Fleet and rental management, end to end.", text: "Runs a vehicle fleet or rental business in one place, from bookings and vehicles to daily operations.", features: ["Fleet and rental management", "End-to-end operations control", "Deployed in one month", "No operational downtime at rollout"], for: "Car rental and fleet operators" },
  { slug: "uae-integration-hub", name: "UAE Government Integration Hub", group: "software", short: "Connects business systems with UAE government services.", text: "Middleware that links your enterprise system to the government services it depends on, so your team stops re-entering data.", features: ["TARS and SALIK", "Traffic fines and parking", "Airports", "Municipality services"], for: "Companies operating in the UAE" },
  { slug: "menuza", name: "Menuza", group: "software", short: "QR menus, ordering and payment for restaurants.", text: "Guests scan a code, browse the menu, order and pay from their own phone. You change the menu whenever you like.", features: ["Digital menu", "Ordering from the table", "Payment integration", "Nothing for guests to install"], for: "Restaurants and cafés" },
  { slug: "gdms", name: "GDMS", group: "software", short: "Digital management for colleges.", text: "An institutional platform for academic and administrative work, built for GCOEC and its 1,400+ students.", features: ["Digital campus management", "Academic operations", "Administrative operations", "1,400+ students"], for: "Colleges and institutes" },
  { slug: "flowpro", name: "FlowPro", group: "software", short: "Generates backends and admin panels with AI.", text: "Describe what you need with a prompt, an ER diagram or structured data. FlowPro generates the backend, the APIs and the admin panel.", features: ["Automatic backend generation", "Admin panel and APIs", "Works from prompts and ER diagrams", "Accepts structured data"], for: "Software teams" },
  { slug: "autodrop", name: "AutoDrop", group: "software", short: "Turns meetings into summaries and tasks.", text: "AutoDrop listens to the discussion and gives you the summary, the decisions and a board of who does what.", features: ["Automated summaries", "Task extraction", "Kanban board"], for: "Teams that meet a lot" },
  { slug: "voyageverse", name: "VoyageVerse", group: "software", short: "Plans trips and routes with AI.", text: "Builds a personal itinerary and finds the best route between the stops.", features: ["Personalised itineraries", "Smart route optimisation"], for: "Travellers and travel companies" },
];
export const product = (slug: string) => products.find((p) => p.slug === slug);

export const technology = [
  { name: "Hardware and embedded systems", text: "Controllers and boards we build devices and robots on.", items: ["STMicroelectronics", "Arduino", "Raspberry Pi", "ESP32", "NVIDIA Jetson"] },
  { name: "AI and automation", text: "Models and frameworks behind our agents and vision systems.", items: ["NVIDIA", "OpenAI", "Google Gemini", "LangChain", "PyTorch"] },
  { name: "Enterprise applications", text: "Business platforms we set up, extend and connect.", items: ["Oracle", "Microsoft Dynamics 365", "HP", "Oracle Cloud Infrastructure"] },
  { name: "Software development", text: "What our own products and web systems are built with.", items: ["React", "Next.js", "Node.js", "PostgreSQL", "Supabase"] },
  { name: "Cloud and data", text: "Where data is stored, moved and turned into reports.", items: ["Microsoft Fabric", "Snowflake", "Power BI", "AWS", "Microsoft Azure"] },
  { name: "Security and governance", text: "Tools and standards we work with to protect systems.", items: ["CrowdStrike", "Netskope", "Rapid7", "Mimecast", "ISO 27001 alignment"] },
];

export const partnerTypes = [
  { name: "Foundries and design houses", text: "We provide design and enablement work around your process. We are not a foundry, so we never compete with you.", cta: "Talk about your process" },
  { name: "Universities and colleges", text: "Run semiconductor courses with us, using our Academy platform and engineers who work in the industry.", cta: "Plan a programme" },
  { name: "Technology companies", text: "Take our products to your customers, or bring us in on engineering you cannot staff.", cta: "Work together" },
  { name: "Vendors and suppliers", text: "Register to supply components, tools or services to our projects.", cta: "Register as a vendor" },
];

export const locations = [
  { city: "Navi Mumbai", country: "India", role: "Headquarters and engineering", lon: 73.0, lat: 19.15, hq: true },
  { city: "Pune", country: "India", role: "Regional presence", lon: 73.86, lat: 18.52 },
  { city: "Bengaluru", country: "India", role: "Regional presence", lon: 77.59, lat: 12.97 },
  { city: "Hyderabad", country: "India", role: "Regional presence", lon: 78.49, lat: 17.39 },
  { city: "Chennai", country: "India", role: "Regional presence", lon: 80.27, lat: 13.08 },
  { city: "Tokyo", country: "Japan", role: "Product innovation and collaboration", lon: 139.69, lat: 35.69 },
  { city: "Santa Clara", country: "USA", role: "Silicon and semiconductor collaboration", lon: -121.96, lat: 37.35 },
  { city: "Dubai", country: "UAE", role: "Enterprise modernisation and advisory", lon: 55.27, lat: 25.2 },
];

export const leaders = [
  { name: "Chaitanya Rajguru", role: "Co-founder and CEO", text: "30+ years in embedded systems and ICs, including 16 at Intel." },
  { name: "Shivangi Mehra", role: "Co-founder and Head of Product", text: "Tokyo-based product leader." },
  { name: "Jayesh Gunani", role: "Director, IT and Enterprise Solutions", text: "34 years in IT, 28+ of them in the UAE." },
  { name: "Thirunavukkarasu Ranganathan", role: "AMS and IO Engineering Lead", text: "36+ years in analog and mixed-signal design." },
  { name: "Dr. Venkat Rayapati", role: "Mentor", text: "25+ years of semiconductor leadership." },
];

/** Offices abroad get a stop of their own in the Contact page film. */
export const cityNotes: Record<string, string> = {
  Dubai: "Our Dubai team moves companies onto modern enterprise systems and connects them to UAE government services.",
  Tokyo: "Tokyo is where we work on new products with partners in Japan.",
  "Santa Clara": "In Silicon Valley we work with fabs and chip design teams.",
};

export const topics = [
  { id: "quote", label: "A product quote" },
  { id: "service", label: "A service or project" },
  { id: "training", label: "Training for a team or campus" },
  { id: "placement", label: "Placement or hiring" },
  { id: "partner", label: "A partnership" },
  { id: "vendor", label: "Vendor registration" },
  { id: "other", label: "Something else" },
];

/** The contact form: who is writing, what they can ask about, and the one extra question that helps us answer. */
export type Audience = { id: string; name: string; text: string; org: string; topics: string[]; rename?: Record<string, string> };
export const audienceForm: Audience[] = [
  { id: "industry", name: "Industry", text: "Products, projects and engineers for your company", org: "Company", topics: ["service", "quote", "placement", "training", "partner", "vendor", "other"], rename: { training: "Training for our team", placement: "Hiring engineers" } },
  { id: "university", name: "University", text: "Courses, workshops and labs for your campus", org: "University or college", topics: ["training", "placement", "quote", "partner", "other"], rename: { training: "Courses for our campus", placement: "Placements for our students" } },
  { id: "student", name: "Student", text: "Learning chip design and finding a first role", org: "College", topics: ["training", "placement", "other"], rename: { training: "Courses and learning", placement: "Finding a role" } },
];
const group = { label: "How many people?", options: ["Up to 20", "20 to 60", "More than 60", "Not sure yet"] };
const field = { label: "Which area?", options: [...learningPaths.map((l) => l.name), "Not sure yet"] };
/** Looked up as "audience:topic" first, then "topic". */
export const followUps: Record<string, { label: string; options: string[] }> = {
  service: { label: "Which service?", options: ["Chip design", "Robotics and IoT", "AI and automation", "ERP and enterprise", "Cloud and data", "Cybersecurity"] },
  training: group,
  "student:training": { ...field, label: "What do you want to learn?" },
  placement: field,
  partner: { label: "What kind of partnership?", options: ["Foundry or design house", "University or college", "Technology company"] },
  vendor: { label: "What do you supply?", options: ["Components", "Tools", "Services"] },
};

/** The assistant's answers. `match` lists words that lead a typed question to this answer. */
export const answers = [
  { q: "Which courses can I join?", match: "course courses learn learning student vlsi rtl verilog study academy training certificate enroll enrol join", a: "Courses are on TattvaSilicon Academy. RTL Design using SystemVerilog is listed now, and there is a free five-minute Logic Gates lesson to try first.", links: [["Open the Academy", company.courses], ["About our training", "/training"]] },
  { q: "How do I buy a product?", match: "buy price pricing cost quote purchase product products order licence license ip menuza erp", a: "Add what you want to your quote list on the Products page, then send it to us. We reply with a price and next steps.", links: [["See products", "/products"]] },
  { q: "Can you design a chip for us?", match: "chip asic soc fpga silicon design tapeout analog firmware embedded service services robot robotics", a: "Yes. We cover ASIC and SoC design, FPGA prototyping, analog and mixed-signal work, and firmware.", links: [["See the service", "/services#custom-silicon"], ["Tell us about it", "/contact?topic=service"]] },
  { q: "Do you help with placements?", match: "placement placements job jobs hire hiring career careers recruit talent internship", a: "We introduce trained engineers to companies that need them. Tell us whether you are hiring or looking for a role.", links: [["Contact us about placement", "/contact?topic=placement"]] },
  { q: "Can you train our college or team?", match: "college university campus team workshop faculty institute corporate", a: "Yes. We run project-based workshops and courses for universities and engineering teams, on site or online.", links: [["Plan a programme", "/contact?topic=training"]] },
  { q: "How do I register as a vendor?", match: "vendor supplier supply register registration partner partnership", a: "Send us your company details with the vendor registration option selected.", links: [["Register as a vendor", "/contact?topic=vendor"], ["About partnerships", "/partners"]] },
  { q: "Where are your offices?", match: "office offices location locations address where city mumbai pune bengaluru bangalore chennai hyderabad dubai tokyo contact email phone", a: "Our headquarters is in Airoli, Navi Mumbai. We are also present in Pune, Bengaluru, Hyderabad, Chennai, Tokyo, Santa Clara and Dubai.", links: [["See locations", "/contact#locations"]] },
] as { q: string; match: string; a: string; links: [string, string][] }[];
