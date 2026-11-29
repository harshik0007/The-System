import {
  DISCIPLINE_POINTS_CAP,
  DISCIPLINE_TASK_MINIMUM,
  GRACE_POINT_START,
  GRACE_REDEMPTION_COOLDOWN_HOURS,
  RANK_DISCIPLINE_CONFIG,
} from './disciplineConfig.js';
import { EMERGENCY_PAUSE_MAX_DAYS, EMERGENCY_PAUSE_MIN_DAYS, EMERGENCY_PAUSES_PER_MONTH } from '../utils/emergencyPauseManager.js';
import { RECOVERY_WINDOW_DAYS } from '../utils/recoveryQuestManager.js';

const redemptionWaitDays = GRACE_REDEMPTION_COOLDOWN_HOURS / 24;
const originReward = RANK_DISCIPLINE_CONFIG.origin;
const topRankMultiplier = 1.6;
const lowestDailyXpCap = 300;
const highestDailyXpCap = 1100;
const weeklyTaskChangeLimit = 3;

export const tutorialContent = [
  {
    icon: 'clipboardCheck',
    layout: 'simple',
    title: 'Plan your day',
    body: 'Choose at least 4 small Tasks you can finish today.',
  },
  {
    icon: 'xpProgress',
    layout: 'simple',
    title: 'Complete Tasks, earn XP',
    body: 'Finish scheduled Tasks before midnight IST to build XP and progress.',
  },
  {
    icon: 'recovery',
    layout: 'simple',
    title: 'Missed a Task?',
    body: `Complete the Missed Task Penalty you chose for it. You have ${RECOVERY_WINDOW_DAYS * 24} hours.`,
  },
  {
    icon: 'heart',
    layout: 'rules',
    title: 'Grace Points: your lifelines',
    body: 'They keep you in the game. Lose them all and you start over.',
    rows: [
      ['You get', `${GRACE_POINT_START} at the start. There is no maximum.`],
      ['You lose 1', 'if a Missed Task Penalty is unfinished when its deadline passes.'],
      ['Get more', `Swap 1 DP for 1 life. Wait ${redemptionWaitDays} days between swaps.`],
      ['At zero', 'You restart from Origin.'],
    ],
  },
  {
    icon: 'gem',
    layout: 'rules',
    title: 'Discipline Points (DP)',
    body: 'Reward points for staying consistent, every day.',
    rows: [
      ['Earn', `Finish ${DISCIPLINE_TASK_MINIMUM}+ Tasks for a qualifying reward day. After ${originReward.cycleDays} counted days at Origin you get ${originReward.recurringDp.toFixed(2)} DP. Higher Ranks pay more.`],
      ['Use', `Swap 1 DP for 1 life, then wait ${redemptionWaitDays} days for the next swap.`],
      ['Limit', `Max ${DISCIPLINE_POINTS_CAP} DP. They never expire.`],
      ['Daily Streak', 'Complete 2 original Tasks on a non-paused day to continue your Daily Streak. Completing 3 or more also adds a Discipline Point reward-cycle day. Breaking your streak does not erase reward days already earned.'],
    ],
  },
  {
    icon: 'pauseCircle',
    layout: 'rules',
    title: 'Emergency Pause',
    body: 'Freeze everything when life gets busy. Your streak stays safe.',
    rows: [
      ['Length', `${EMERGENCY_PAUSE_MIN_DAYS} to ${EMERGENCY_PAUSE_MAX_DAYS} days each time.`],
      ['Limit', `${EMERGENCY_PAUSES_PER_MONTH} uses each month. The app shows how many are left.`],
      ['While paused', 'No Tasks are due and Missed Task Penalty timers stop.'],
      ['Ends', 'At your chosen time or month end. Ending early still uses one.'],
    ],
  },
  {
    icon: 'shieldAlert',
    layout: 'rules',
    title: 'Missed Task Penalties',
    body: 'Choose a safe, realistic action for each Task. If you miss it, that action becomes due.',
    rows: [
      ['Time', `${RECOVERY_WINDOW_DAYS * 24} hours to complete it.`],
      ['While waiting', 'You slowly lose XP every day.'],
      ['Finish in time', 'You keep your life. It gives no XP.'],
      ['Too late', 'You lose 1 life.'],
    ],
  },
  {
    icon: 'edit',
    layout: 'rules',
    title: 'Edit chances',
    body: 'You can change your plan, but not endlessly.',
    rows: [
      ['Free', 'Adding a new Task costs nothing.'],
      ['Costs 1', `Editing, moving or deleting a Task uses 1 of your ${weeklyTaskChangeLimit} weekly changes.`],
      ['Refills', 'Every Monday (India time).'],
      ['Good to know', 'Changes start tomorrow. Many edits to one Task still cost 1.'],
    ],
  },
  {
    icon: 'users',
    layout: 'rules',
    title: 'Compete with friends',
    body: 'Invite friends, climb the Leaderboard and show off your Rank.',
    rows: [
      ['Leaderboard', 'See Level, XP and streak on the Overall, Discipline and XP boards.'],
      ['Higher Rank', `Up to ${topRankMultiplier.toFixed(1)}x XP, a bigger daily XP limit (${lowestDailyXpCap.toLocaleString('en-US')} to ${highestDailyXpCap.toLocaleString('en-US')}) and bigger DP rewards.`],
      ['Show off', 'Your Rank badge and score appear when you choose to share them.'],
    ],
    invite: true,
  },
  {
    icon: 'sunrise',
    layout: 'finish',
    title: 'Start today.',
    quote: 'Progress is built, not given.',
    body: 'One small Task done today beats a perfect plan tomorrow.',
  },
];
