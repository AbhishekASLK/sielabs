export interface ProgramModule {
  id: string; // '01', '02', etc.
  title: string;
  subtopics?: string[];
}

export interface ProgramDefinition {
  id: string;
  title: string;
  badge: string;
  schedule: string;
  duration: string;
  link: string;
  modules: ProgramModule[];
}

export const PROGRAMS: ProgramDefinition[] = [
  {
    id: 'python-ml',
    title: 'Python with Machine Learning',
    badge: 'Active Cohort',
    schedule: 'Sat, Sun, Tue & Wed',
    duration: '4 Months',
    link: '/programs/python-ml/index.html',
    modules: [
      { id: '01', title: 'Inside the Machine', subtopics: [] },
      { id: '02', title: 'Language Fundamentals', subtopics: [] },
      { id: '03', title: 'Flow Control', subtopics: [] },
      { id: '04', title: 'List, Tuple, Set, Dict', subtopics: [] },
      { id: '05', title: 'Functions', subtopics: [] },
      { id: '06', title: 'Problem Solving & Logic Building', subtopics: [] },
      { id: '07', title: 'Object Oriented Programming', subtopics: [] },
      { id: '08', title: 'File Handling', subtopics: [] },
      { id: '09', title: 'Exception Handling', subtopics: [] },
      { id: '10', title: 'Decorators & Generators', subtopics: [] },
      { id: '11', title: 'Concurrency: Threads, Processes & the GIL', subtopics: [] },
      { id: '12', title: 'Modules, Packages & Virtual Environments', subtopics: [] },
      { id: '13', title: 'SQL & Databases', subtopics: [] },
      { id: '14', title: 'Python Libraries: NumPy, Pandas, Matplotlib', subtopics: [] }
    ]
  },
  {
    id: 'open-source',
    title: 'Open Source Mindset',
    badge: 'Flagship Initiative • Pune',
    schedule: 'Sat & Sun, 5:30 – 7:30 PM',
    duration: '4 Months',
    link: '/programs/open-source/index.html',
    modules: [
      {
        id: '01',
        title: 'Introduction to Open Source',
        subtopics: [
          'What is Open Source?: Philosophy of open source, real-world examples & modern software foundations',
          'Licenses & Legality: MIT, Apache, GPL — permissions, restrictions & choosing licenses',
          'The OS Ecosystem: Linux, Python, VS Code & career benefits of open source',
          'Anatomy of a GitHub Repo: README, Issues, Pull Requests, Stars, Forks & Discussions'
        ]
      },
      {
        id: '02',
        title: 'Reading & Understanding Open Source Code',
        subtopics: [
          'Navigating a Large Codebase: Folder structure conventions, changelogs & GitHub blame',
          'Python Basics by Reading Real Code: Variables, control flow, functions & classes in Flask/requests',
          'Using AI to Understand Code: Prompting LLMs to explain functions, debug errors & map code flow',
          'Python Project Structure: __init__.py, setup.py, pyproject.toml & running locally',
          'Hands-on Practice: Modifying open-source Python code locally to build confidence',
          'Issues & Roadmaps: Reading "good first issue" tags, milestones & release plans'
        ]
      },
      {
        id: '03',
        title: 'Git & GitHub Version Control',
        subtopics: [
          'Git from Scratch: init, add, commit, push, pull — full local-to-remote workflow',
          'Branching & Merging: Creating feature branches, merge strategies & resolving merge conflicts',
          'GitHub Collaboration Flow: Fork vs Clone, opening PRs, writing Issues & GitHub Flow',
          'Writing Great READMEs: Markdown deep dive, CONTRIBUTING.md & CODE_OF_CONDUCT.md'
        ]
      },
      {
        id: '04',
        title: 'Make Your First Contribution',
        subtopics: [
          'Types of Contributions: Documentation, translations, bug reports, unit tests & design',
          'Your First Code Fix: Fixing typos, adding tests, PEP8 linters & formatters',
          'Working with Maintainers: Writing professional PR descriptions & responding to review feedback',
          'Contribution Sprint: Finding open "good first issues" and submitting a real pull request'
        ]
      },
      {
        id: '05',
        title: 'Build Your Own Project',
        subtopics: [
          'Learning by Reading Source: Studying production frameworks by reading their internals',
          'Starting Your Own OS Project: Scoping a CLI tool, clean structure & compelling README',
          'CI/CD with GitHub Actions: Automating tests, linting & releases on every push',
          'OS Programs & Final Showcase: GSoC, Outreachy, LFX Mentorship overview & peer presentations'
        ]
      }
    ]
  }
];

export function getProgramById(id: string): ProgramDefinition | undefined {
  return PROGRAMS.find(p => p.id === id);
}
