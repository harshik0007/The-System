export const applicationNavigation = [
  {
    title: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', path: '/app/dashboard', icon: 'dashboard', description: 'Your current progress at a glance.' },
      { id: 'notifications', label: 'Notifications', path: '/app/notifications', icon: 'bell', description: 'Review system updates about Tasks, Missed Task Penalties and progress.' },
    ],
  },
  {
    title: 'My Progress',
    items: [
      { id: 'tasks', label: 'Tasks', path: '/app/tasks', icon: 'tasks', description: 'View your daily schedule, completion progress and Missed Task Penalties.' },
      { id: 'discipline', label: 'Discipline', path: '/app/discipline', icon: 'activity', description: 'Track qualifying days, Rank rewards and your activity history.' },
      { id: 'recovery-quests', label: 'Missed Task Penalties', path: '/app/recovery-quests', icon: 'recovery', description: 'Manage Missed Task Penalties activated by missed Tasks.' },
      { id: 'monthly-analysis', label: 'Monthly Analysis', path: '/app/monthly-analysis', icon: 'analysis', description: 'Review monthly Task, Discipline, Missed Task Penalty and Rank history.' },
    ],
  },
  {
    title: 'Community',
    items: [{ id: 'leaderboard', label: 'Leaderboard', path: '/app/leaderboard', icon: 'leaderboard', description: 'Community rankings are planned for a future milestone.' }],
  },
  {
    title: 'Account',
    items: [
      { id: 'profile', label: 'Member Profile', path: '/app/profile', icon: 'profile', description: 'Member profile controls are planned for a future milestone.' },
      { id: 'settings', label: 'Settings', path: '/app/settings', icon: 'settings', description: 'Manage your account details, privacy and application preferences.' },
      { id: 'getting-started', label: 'Rules', path: '/app/getting-started', icon: 'help', description: 'Review how Tasks, rewards, and recovery work.' },
    ],
  },
];

export const applicationNavigationItems = applicationNavigation.flatMap((group) => group.items);
