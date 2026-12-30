// One entry per project. The order here is the order in the rack.
// `cable` is the project's colour everywhere on the site; `onCable` is readable text on top of it.

import type { ImageMetadata } from 'astro';
import nyayHome from '../assets/screens/nyay-home.png';
import conferxHome from '../assets/screens/conferx-home.png';
import conferxCorporate from '../assets/screens/conferx-corporate.png';
import hrmsAdmin from '../assets/screens/hrms-admin.png';
import hrmsExecutive from '../assets/screens/hrms-executive.png';
import hrmsMonitoring from '../assets/screens/hrms-monitoring.png';
import trainingLanding from '../assets/screens/training-landing.png';
import trainingOfficer from '../assets/screens/training-officer.png';
import nmsSwitches from '../assets/screens/nms-switches.png';
import remotxClient from '../assets/screens/remotx-client.png';
import remotxAdmin from '../assets/screens/remotx-admin.png';
import assetModules from '../assets/screens/asset-modules.png';
import assetProxmox from '../assets/screens/asset-proxmox.png';

export interface Project {
  slug: string;
  name: string;
  label: string;
  line: string;
  cable: string;
  onCable: string;
  goal: string;
  part: string[];
  features: string[];
  tech: string[];
  /** Technologies that are part of the project but not a listed skill. */
  alsoUses?: string[];
  team?: string;
  shots: { src: ImageMetadata; alt: string; caption: string }[];
  demo: { title: string; text: string };
}

const INK = '#14191C';
const WHITE = '#FFFFFF';
/** Used on every project. */
const EVERYDAY = ['Linux', 'Git', 'JWT'];

export const projects: Project[] = [
  {
    slug: 'nyay-vc',
    name: 'Nyay VC',
    label: 'Nyay VC',
    line: 'Secure video conferencing for courts and jails',
    cable: '#1B62D1',
    onCable: WHITE,
    goal: 'Connect courts and jails over secure, recorded video, on a system simple enough for non-technical staff.',
    part: [
      'Took over an early codebase and built it into a deployable product.',
      'Set up TURN and STUN so calls still connect from behind strict firewalls.',
      'Reworked recording into multi-part files, so leaving and rejoining a room starts a new part.',
      'Built bulk conference creation from Excel, with validation and emailed invitations.',
      'Fixed screen-share problems and built video room management.',
    ],
    features: [
      'Encrypted, recorded and audited sessions',
      'Private consultation between participants',
      'Excel templates checked in full before anything is saved',
      'Separate roles for platform, court and jail staff',
    ],
    tech: ['Python', 'FastAPI', 'SQLAlchemy', 'React', 'PostgreSQL', 'Redis', 'WebRTC', 'LiveKit', 'TURN/STUN', 'MinIO', 'Docker', 'RBAC', 'HTTPS', ...EVERYDAY],
    shots: [
      { src: nyayHome, alt: 'Nyay VC home page with a statue of justice and the line Justice that reaches every prison', caption: 'Home page' },
    ],
    demo: {
      title: 'Block the direct path',
      text: 'Two sites try to talk directly first. When a firewall stops that, the call moves to a relay server and carries on.',
    },
  },
  {
    slug: 'conferx',
    name: 'ConferX',
    label: 'ConferX',
    line: 'Corporate meetings with whiteboard, polls and breakout rooms',
    cable: '#12B5A6',
    onCable: INK,
    goal: 'Turn the video core of Nyay VC into a general meetings product for companies.',
    part: [
      'Extended the Nyay VC codebase into a corporate platform.',
      'Added chat, whiteboard, polls and breakout rooms.',
      'Carried over the TURN/STUN setup, multi-part recording and Excel scheduling.',
    ],
    features: [
      'Screen sharing, chat, whiteboard, notes and polls',
      'Breakout rooms',
      'Cloud recording, live transcription and minutes of meeting',
      'A private corporate edition and a sign-up edition with plans',
    ],
    tech: ['Python', 'FastAPI', 'SQLAlchemy', 'React', 'PostgreSQL', 'Redis', 'WebRTC', 'LiveKit', 'TURN/STUN', 'MinIO', 'Docker', 'RBAC', 'HTTPS', ...EVERYDAY],
    shots: [
      { src: conferxHome, alt: 'ConferX home page showing a four-person video call on a laptop', caption: 'Sign-up edition' },
      { src: conferxCorporate, alt: 'ConferX corporate home page with the line Meet, collaborate and decide together', caption: 'Corporate edition' },
    ],
    demo: {
      title: 'Run a breakout session',
      text: 'Drag people into rooms, or select a person and then a room. Close the rooms to bring everyone back.',
    },
  },
  {
    slug: 'ircs-hrms',
    name: 'IRCS Haryana HRMS and executive portal',
    label: 'HRMS',
    line: 'Attendance, leave and live oversight for Red Cross Haryana',
    cable: '#F07C1B',
    onCable: INK,
    goal: 'Give staff, admins and executives of the Indian Red Cross Society, Haryana, one portal where each role sees what it needs.',
    part: [
      'Built the attendance engine: one place decides each day from hours worked, shift, leave, holidays and week-offs.',
      'Built selfie and geofenced check-in, where an admin chooses to flag or block punches from outside.',
      'Scheduled nightly finalization that runs once across many server workers and catches up after downtime.',
      'Built the read-only executive portal, with enrollment, certificate and revenue dashboards and scheduled email reports.',
      'Built server monitoring with 9 metric collectors. Remote servers send data with their own API key.',
    ],
    features: [
      'Admin, employee and viewer roles, plus a separate executive login',
      'Leave requests, holiday calendar and weekly-off rules',
      'End-of-day reports with Excel and PDF export',
      'Audit log of who changed what',
      'Auto-play mode for wall screens',
    ],
    tech: ['Python', 'TypeScript', 'Django', 'Django REST Framework', 'React', 'Tailwind CSS', 'PostgreSQL', 'InfluxDB', 'MinIO', 'APScheduler', 'Docker', 'RBAC', 'HTTPS', ...EVERYDAY],
    shots: [
      { src: hrmsAdmin, alt: 'HRMS admin dashboard with attendance totals, employee statistics and geofence counts', caption: 'Admin console, with sample data' },
      { src: hrmsExecutive, alt: 'Executive dashboard with enrollment, certificate and payment totals', caption: 'Executive portal, with sample data' },
      { src: hrmsMonitoring, alt: 'Server monitoring tab with processor, memory and disk usage', caption: 'Server monitoring, with sample data' },
    ],
    demo: {
      title: 'Check in from the wrong place',
      text: 'Move the pin and check in. The admin decides what happens outside the fence: flag it or block it.',
    },
  },
  {
    slug: 'ircs-training',
    name: 'IRCS Haryana school bus first-aid training',
    label: 'Training',
    line: 'Training, payment and certificates for school bus crews',
    cable: '#C93A26',
    onCable: WHITE,
    goal: 'Take a school, college or university from registration to certified bus drivers and conductors in one system.',
    part: [
      'Built the portals for institutions, district training officers and admins.',
      'Built the training flow: batches, trainers, attendance, sign-off and certificates.',
      'Integrated Cashfree payments, with split settlement and webhooks that are verified before they are trusted.',
      'Generated PDF certificates with a QR code that anyone can verify.',
      'Logged every admin correction with its earlier and later value.',
    ],
    features: [
      'Institution registration with admin approval',
      'Bulk upload and report export in Excel',
      'Batch planning by district',
      'Public pages to verify certificates and receipts',
    ],
    tech: ['Python', 'JavaScript', 'Django', 'Django REST Framework', 'React', 'Tailwind CSS', 'PostgreSQL', 'MinIO', 'RBAC', ...EVERYDAY],
    alsoUses: ['Cashfree'],
    shots: [
      { src: trainingLanding, alt: 'Landing page for first aid training of school, college and university bus staff', caption: 'Landing page' },
      { src: trainingOfficer, alt: 'Training officer dashboard with institutions, batches and certificates', caption: 'Training officer view, with sample data' },
    ],
    demo: {
      title: 'Try to fake a payment',
      text: 'A payment message is only trusted when its signature matches. Your browser computes the real HMAC-SHA256 here.',
    },
  },
  {
    slug: 'nms',
    name: 'Network Monitoring System',
    label: 'NMS',
    line: 'Live health of switches, servers, firewalls and access points',
    cable: '#FFC800',
    onCable: INK,
    goal: 'Show an IT team what is wrong on its network as it happens, across equipment from different vendors.',
    part: [
      'Built real-time dashboards, alert thresholds, topology views and alert history.',
      'Extended the SNMP engine with GETBULK, three-tier polling, 64-bit counters and circuit breakers.',
      'Added vendor support for Cisco, Aruba, TP-Link and Ubiquiti.',
      'Built Hyper-V monitoring with processor, memory, network and disk history for each virtual machine.',
      'Replaced 15 to 20 PowerShell counter calls per poll with one batched call.',
    ],
    features: [
      'Switches, servers, firewalls and wireless access points',
      'New switches added without a restart',
      'Connection test before a device is saved',
      'Alert history with filters and PDF export',
    ],
    tech: ['Python', 'TypeScript', 'Flask', 'SQLAlchemy', 'React', 'MySQL', 'InfluxDB', 'SNMP', 'WinRM/PowerShell', 'Docker', 'Postman', ...EVERYDAY],
    shots: [
      { src: nmsSwitches, alt: 'Switch fleet overview with two 52-port switches, active ports and traffic', caption: 'Switch overview, with sample data' },
    ],
    demo: {
      title: 'Cut a cable. See who notices.',
      text: 'Swipe across a link to cut it, or select it. Traffic finds another way, until there is none left. You can drag the devices too.',
    },
  },
  {
    slug: 'rms',
    name: 'RemotX: Remote Management System',
    label: 'RemotX',
    line: 'Remote desktop control for banking and enterprise teams',
    cable: '#C4618C',
    onCable: INK,
    goal: 'Let support staff see and control a distant computer, with each organisation kept fully separate.',
    part: [
      'Designed the FastAPI backend: JWT login, cryptographic device identity and WebSocket signaling.',
      'Built device-to-device control over WebRTC peer-to-peer connections.',
      'Built the recording pipeline: 720p at 15 frames per second, in 3 to 5 minute segments, uploaded to MinIO.',
      'Designed the device lifecycle: automatic registration, heartbeats and switching off inactive devices.',
      'Built the first desktop client with Rust and Tauri. The team later moved it to Flutter.',
    ],
    features: [
      'Direct connection between the two computers',
      'Recorded sessions with streaming playback',
      'One Docker Compose stack per organisation',
    ],
    tech: ['Python', 'Rust', 'FastAPI', 'asyncio', 'WebSocket', 'React', 'PostgreSQL', 'Redis', 'WebRTC', 'FFmpeg', 'MinIO', 'Docker', 'Device identity', ...EVERYDAY],
    shots: [
      { src: remotxClient, alt: 'RemotX desktop client with a remote ID, a one-time code and a Connect button', caption: 'Desktop client, with sample data' },
      { src: remotxAdmin, alt: 'RemotX administrator sign-in page', caption: 'Admin console' },
    ],
    demo: {
      title: 'Control the other screen',
      text: 'Connect, then move over the left screen. The right screen follows, as a remote computer would.',
    },
  },
  {
    slug: 'asset-management',
    name: 'Asset Radar: Enterprise Asset Management',
    label: 'Asset Radar',
    line: 'Software repository and VM modules in a team-built platform',
    cable: '#9CC52F',
    onCable: INK,
    goal: 'Track every hardware, software and virtual asset an organisation owns in one place.',
    team: 'Team project. These are the parts I built.',
    part: [
      'Built the software repository module: one list of all software installed on inventory and assigned assets.',
      'Built the VM management module, with one driver interface for Proxmox VE, VMware and Hyper-V.',
      'Scheduled discovery and polling with APScheduler.',
      'Added hardware clock (CMOS/RTC) and system time monitoring to the AssetRadar Windows client, for a bank environment that restricts PowerShell.',
    ],
    features: [
      'QR codes that identify each asset',
      'Role-based access for many users',
      'Lifecycle tracking for each asset',
      'Dockerized for Linux servers',
    ],
    tech: ['Python', 'Flask', 'SQLAlchemy', 'React', 'MySQL', 'APScheduler', 'WinRM/PowerShell', 'Docker', 'RBAC', ...EVERYDAY],
    shots: [
      { src: assetModules, alt: 'Asset Radar front page with twelve modules, including Software Repository', caption: 'Asset Radar modules, built by the team' },
      { src: assetProxmox, alt: 'List of Proxmox servers with their storage and virtual machines', caption: 'Virtual assets, with sample data' },
    ],
    demo: {
      title: 'Discover virtual machines',
      text: 'Each platform speaks its own language. The driver layer turns them all into the same table.',
    },
  },
];
