// Personal details, experience, education and skills. Edit this file to update the site.

export const profile = {
  name: 'Akshay Kadam',
  role: 'Python Developer',
  headline: 'FastAPI, Flask and Django. Specialized in system design and performance optimization.',
  summary:
    'I build and support production web applications for government, banking and enterprise clients: REST APIs, network monitoring, real-time video and remote management.',
  location: 'Mumbai, India',
  email: 'akshaykadam7608@gmail.com',
  linkedin: 'https://www.linkedin.com/in/akshay-kadam-331aba241',
  resume: '/Akshay_Kadam_Resume.pdf',
};

export const about = [
  'I graduated in Computer Science & Engineering in 2024 and joined as an intern the same year. I now work as a Python Developer at Quantdata Solutions, mostly on backend development and API architecture.',
  'My work sits where software meets infrastructure. One week it is an attendance engine for a government client, the next it is an SNMP poller that has to keep up with a full rack of switches, or a video call that has to get through a strict firewall.',
  'I look for the root cause before I patch, and I prefer small changes that keep existing systems running.',
];

export const nextRole =
  'I am looking for a Python backend or Python full-stack role where I can design APIs and data models, and see them through to production.';

export const experience = [
  {
    role: 'Python Developer',
    company: 'Quantdata Solutions Pvt. Ltd.',
    dates: 'Jun 2024 to present',
    points: [
      'Own web applications end to end: requirements, API and database design, frontend, release and support.',
      'Design REST APIs in FastAPI, Flask and Django, and tune PostgreSQL and MySQL schemas, indexes and queries.',
      'Build monitoring for networks, servers and virtual machines with SNMP, WinRM/PowerShell and InfluxDB.',
      'Trace production issues to the root cause before patching, and ship small, backward-compatible fixes.',
      'Containerize with Docker and deploy through GitLab CI/CD on Linux.',
    ],
  },
  {
    role: 'Python Developer Intern',
    company: 'Aigutech Consultancy Services Pvt. Ltd.',
    dates: 'Feb 2024 to Jun 2024',
    points: ['Built and unit-tested Flask backends, contributing to backend development and testing of web applications.'],
  },
];

export const education = {
  degree: 'B.Tech. in Computer Science & Engineering',
  school: 'Padmabhushan Vasantraodada Patil Institute of Technology, Budhgaon',
  dates: 'Jun 2020 to Jun 2024',
};

// The section appears on the site as soon as this list has an entry, for example:
// { name: 'Certificate name', issuer: 'Issuer', year: '2026', url: 'https://...' }
export const certifications: { name: string; issuer: string; year: string; url?: string }[] = [];

export const skills: Record<string, string[]> = {
  Languages: ['Python', 'JavaScript', 'TypeScript', 'SQL', 'Rust'],
  Backend: ['FastAPI', 'Flask', 'Django', 'Django REST Framework', 'SQLAlchemy', 'REST APIs', 'WebSocket', 'asyncio'],
  Frontend: ['React', 'Tailwind CSS', 'HTML', 'CSS'],
  'Databases and storage': ['PostgreSQL', 'MySQL', 'InfluxDB', 'Redis', 'MinIO'],
  'Real-time and networking': ['WebRTC', 'LiveKit', 'TURN/STUN', 'SNMP', 'WinRM/PowerShell', 'FFmpeg'],
  'DevOps and tools': ['Docker', 'Git', 'GitLab CI/CD', 'Linux', 'APScheduler', 'Postman'],
  Security: ['JWT', 'OAuth2', 'RBAC', 'HTTPS', 'Device identity'],
};

export const practices =
  'System design, performance optimization, root-cause analysis, code review, automated testing, Agile';
