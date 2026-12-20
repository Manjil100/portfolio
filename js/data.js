/* All the portfolio content lives here, so both the terminal and the plain view
 * read from one place. Update this file to update the site. */
window.PORTFOLIO = {
  name: 'Manjil Khatiwada',
  handle: 'manjil',
  host: 'tauranga',
  role: 'Student developer · IT technician',
  location: 'Tauranga, New Zealand',
  status: 'Open to junior roles in web development, IT support and cybersecurity, anywhere in NZ.',
  email: 'khatiwadamanjil51@gmail.com',
  github: 'https://github.com/Manjil100',
  githubUser: 'Manjil100',

  about: [
    "Kia ora, I'm Manjil. I'm in the final year of a Bachelor of Applied Information Technology at Toi Ohomai in Tauranga, graduating in 2027.",
    'By day I repair phones, laptops and game consoles at Techlord Technology. That job taught me to troubleshoot calmly, explain technical problems in plain English, and care about the person on the other side of the counter.',
    'The rest of the time I build things: web apps on React and Supabase, command-line tools in Python and Go, and small sites that are as much about how they feel as what they do.',
  ],

  projects: [
    {
      id: 'subnetscope',
      name: 'SubnetScope',
      blurb: 'IPv4 subnet calculator, binary visualiser and VLSM planner.',
      detail:
        'Type an address and see the network, host range and every bit that decides them. A prefix slider moves the network/host boundary live, and the VLSM planner sizes subnets from host counts. The pure-JS maths engine has 40 unit tests that run on every push through GitHub Actions.',
      tags: ['JavaScript', 'Networking', 'Testing', 'CI'],
      live: 'https://subnetscope.vercel.app',
      code: 'https://github.com/Manjil100/subnetscope',
    },
    {
      id: 'tactile',
      name: 'Tactile',
      blurb: '10 UI micro-interactions with live demos and the code behind each.',
      detail:
        'Toggle squash, hold to confirm, magnetic button, liquid heart and six more, built with no libraries. Animates only transform and opacity for smooth frames, uses spring physics for drag, works with touch, has a slow-motion mode and respects Reduce Motion.',
      tags: ['CSS', 'JavaScript', 'Animation', 'Accessibility'],
      live: 'https://tactile-manjil.vercel.app',
      code: 'https://github.com/Manjil100/tactile-ui',
    },
    {
      id: 'packet-runner',
      name: 'Packet Runner',
      blurb: 'A subnetting game: route each packet to the right subnet before it hits the firewall.',
      detail:
        'Seven levels from /24 warm-ups to VLSM and /20 networks, then Overdrive. Every miss shows the AND operation in binary, so you learn by playing. It reuses the tested SubnetScope engine, its level generator is checked by 21 tests across thousands of random rounds, and the sound is synthesised with Web Audio. Works on phones.',
      tags: ['JavaScript', 'Game', 'Networking', 'Web Audio'],
      live: 'https://packet-runner-manjil.vercel.app',
      code: 'https://github.com/Manjil100/packet-runner',
    },
    {
      id: 'smart-cafe',
      name: 'Smart Café',
      blurb: 'Café ordering system: customers order by phone, staff manage orders live.',
      detail:
        'Menu, cart and ordering for customers. A staff dashboard with live order status (pending → preparing → ready), wait-time estimates, a sold-out switch and a 7-day sales chart. Row Level Security on every table, and orders go through a database function so customers never write to tables directly.',
      tags: ['React', 'Supabase', 'Realtime', 'PostgreSQL'],
      code: 'https://github.com/Manjil100/Smart-Caf-ordering-system',
    },
    {
      id: 'apex-motion',
      name: 'APEX MOTION',
      blurb: '3D car configurator with accounts, saved builds and enquiries. In progress.',
      detail:
        'A real-time 3D studio with a customisation engine that switches off options a model cannot show. Customers can create accounts, save builds and send enquiries, protected by Row Level Security. It also includes asset tools that inspect and optimise 3D models for the web.',
      tags: ['Next.js', 'TypeScript', 'Three.js', 'Supabase'],
      live: 'https://apex-motion-configurator.vercel.app',
      code: 'https://github.com/Manjil100/apex-motion-configurator',
    },
    {
      id: 'repairiq',
      name: 'RepairIQ',
      blurb: 'Mobile app for booking and tracking phone repairs.',
      detail:
        'Customers book a repair and follow it through each stage, from received to diagnosing to ready. Staff get a dashboard to update status, add quotes and photos. Built from what I see at the repair counter every day.',
      tags: ['React Native', 'Expo', 'Supabase'],
      code: 'https://github.com/Manjil100/Repair',
    },
    {
      id: 'passcheck',
      name: 'passcheck',
      blurb: 'Password strength checker that catches the patterns attackers try first.',
      detail:
        'Most strength meters only count character types, so P@ssw0rd! looks strong. passcheck spots dictionary words (even with @ for a), keyboard runs, sequences and years, estimates crack time and generates passphrases. Plain Python with no dependencies.',
      tags: ['Python', 'Security', 'CLI'],
      code: 'https://github.com/Manjil100/passcheck-cli',
    },
    {
      id: 'shortlink',
      name: 'shortlink',
      blurb: 'URL shortener with click counts and a JSON API.',
      detail:
        'Routing, JSON in and out, safe file storage and locking for concurrent requests, all on the Go standard library, with tests that run without a live server.',
      tags: ['Go', 'REST API', 'Testing'],
      code: 'https://github.com/Manjil100/shortlink',
    },
    {
      id: 'fair-split',
      name: 'Fair Split',
      blurb: 'Splits shared costs into the fewest payments.',
      detail:
        'Add who paid for what and it works out the shortest list of "X pays Y" payments. Share links carry the whole group in the URL, so nothing is uploaded anywhere. NZ dollar formatting and light/dark themes.',
      tags: ['JavaScript', 'Algorithms'],
      code: 'https://github.com/Manjil100/fair-split',
    },
    {
      id: 'habit-grid',
      name: 'habit-grid',
      blurb: 'Terminal habit tracker with a GitHub-style contribution grid.',
      detail: 'Tick habits off from the command line and see streaks as a green grid. Node.js with no packages to install.',
      tags: ['Node.js', 'CLI'],
      code: 'https://github.com/Manjil100/habit-grid',
    },
    {
      id: 'scp-database',
      name: 'SCP Database',
      blurb: 'Full CRUD app on a cloud Postgres database.',
      detail:
        'A React UI over Supabase’s auto-generated REST API for an archive of fictional SCP containment files: create, read, update and delete, with seeded data.',
      tags: ['React', 'Supabase', 'REST'],
      code: 'https://github.com/Manjil100/scp-foundation-db-main',
    },
  ],

  skills: [
    ['Languages', ['JavaScript', 'TypeScript', 'Python', 'Go', 'SQL', 'HTML & CSS']],
    ['Front end', ['React', 'Next.js', 'React Native (Expo)', 'Tailwind CSS', 'Three.js']],
    ['Back end & data', ['Supabase (Postgres, Auth, Realtime, RLS)', 'REST APIs', 'Node.js']],
    ['Tools', ['Git & GitHub', 'GitHub Actions', 'Vercel', 'VS Code', 'WordPress / WooCommerce']],
    ['Networking & security', ['IPv4 subnetting & VLSM', 'Cisco Packet Tracer', 'Password security']],
    ['Hardware & support', ['Phone, laptop & console repair', 'Windows & macOS installs', 'Troubleshooting']],
  ],

  experience: [
    {
      title: 'Tech Sales & Repair Specialist',
      org: 'Techlord Technology, Tauranga',
      when: 'Sep 2023 – present',
      points: [
        'Diagnose and repair phones, laptops, game consoles and vintage electronics',
        'Install and troubleshoot Windows and macOS',
        'Help customers choose devices and explain repairs in plain English',
        'Named by customers in workplace reviews',
      ],
    },
  ],

  education: [
    {
      title: 'Bachelor of Applied Information Technology (Level 7)',
      org: 'Toi Ohomai Institute of Technology, Tauranga',
      when: 'Graduating 2027',
      points: [
        'Cyber Security: designed a small medical practice network in Cisco Packet Tracer',
        'Systems Analysis & Design · Algorithms & Data Structures',
        'Web Services & Design Methodologies · Project Management',
        'Special Topic: built the Smart Café ordering system',
      ],
    },
    {
      title: '+2 in Computer Science',
      org: 'St. Lawrence College, Kathmandu, Nepal',
      when: '',
      points: [],
    },
  ],
};
