import { DAY, HOUR, MINUTE } from './time';

/**
 * Health timeline. Wording follows public NHS (Better Health, "Quit smoking")
 * and CDC quit-smoking guidance, kept general on purpose. Items marked
 * `smokers` describe what is known about stopping cigarettes; the others apply
 * to stopping nicotine in any form. Review against the live sources before release.
 */
export type HealthStep = {
  id: string;
  at: number;
  label: string;
  title: string;
  body: string;
  smokers?: boolean;
  source: 'NHS' | 'CDC';
};

export const HEALTH_TIMELINE: HealthStep[] = [
  {
    id: '20m',
    at: 20 * MINUTE,
    label: '20 minutes',
    title: 'Pulse settling',
    body: 'If you smoked, your pulse rate is already starting to return to normal.',
    smokers: true,
    source: 'NHS',
  },
  {
    id: '8h',
    at: 8 * HOUR,
    label: '8 hours',
    title: 'Oxygen recovering',
    body: 'If you smoked, oxygen levels are recovering and the carbon monoxide in your blood has roughly halved.',
    smokers: true,
    source: 'NHS',
  },
  {
    id: '1d',
    at: 1 * DAY,
    label: '1 day',
    title: 'First full day',
    body: 'Cravings and restlessness are common now. They are a sign your body is adjusting, and each one passes.',
    source: 'NHS',
  },
  {
    id: '2d',
    at: 2 * DAY,
    label: '2 days',
    title: 'Taste and smell',
    body: 'If you smoked, carbon monoxide has been flushed out, and your senses of taste and smell are starting to improve.',
    smokers: true,
    source: 'NHS',
  },
  {
    id: '3d',
    at: 3 * DAY,
    label: '3 days',
    title: 'Easier breathing',
    body: 'If you smoked, breathing usually feels easier and energy levels rise. For many people, withdrawal is strongest in this first week.',
    source: 'NHS',
  },
  {
    id: '2w',
    at: 14 * DAY,
    label: '2 weeks',
    title: 'Better circulation',
    body: 'Between 2 and 12 weeks after stopping smoking, circulation improves, so walking and exercise can feel easier.',
    smokers: true,
    source: 'NHS',
  },
  {
    id: '1m',
    at: 30 * DAY,
    label: '1 month',
    title: 'Withdrawal easing',
    body: 'Most nicotine withdrawal symptoms, like irritability and poor concentration, ease within 2 to 4 weeks.',
    source: 'NHS',
  },
  {
    id: '3m',
    at: 90 * DAY,
    label: '3 months',
    title: 'Lungs working better',
    body: 'Between 3 and 9 months after stopping smoking, coughs, wheezing and breathing problems improve.',
    smokers: true,
    source: 'NHS',
  },
  {
    id: '1y',
    at: 365 * DAY,
    label: '1 year',
    title: 'Heart risk halved',
    body: 'One year after stopping smoking, your risk of a heart attack falls to about half that of someone who smokes.',
    smokers: true,
    source: 'NHS',
  },
];

export const HEALTH_DISCLAIMER =
  'General information from the NHS and CDC, not medical advice. Talk to a doctor or pharmacist about your health or about stop-smoking medicines.';
