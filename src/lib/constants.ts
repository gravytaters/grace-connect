export const DENOMINATIONS = [
  'United Church of Christ (UCC)',
  'Episcopal',
  'ELCA (Lutheran)',
  'Presbyterian (PCUSA)',
  'United Methodist',
  'Disciples of Christ',
  'American Baptist',
  'Quaker / Friends',
  'Unitarian Universalist',
  'Anglican',
  'Reformed Church in America',
  'Mennonite',
  'Progressive Catholic',
  'Non-denominational',
  'Interdenominational',
  'Other',
]

export const AFFIRMATION_BADGES = [
  { id: 'lgbtq_affirming', label: 'LGBTQ+ Affirming', emoji: '🏳️‍🌈' },
  { id: 'anti_racist', label: 'Anti-Racist', emoji: '✊' },
  { id: 'climate_conscious', label: 'Climate Conscious', emoji: '🌿' },
  { id: 'pro_choice', label: 'Pro-Choice', emoji: '💜' },
  { id: 'feminist', label: 'Feminist', emoji: '♀️' },
  { id: 'immigrant_welcoming', label: 'Immigrant Welcoming', emoji: '🤝' },
  { id: 'disability_inclusive', label: 'Disability Inclusive', emoji: '♿' },
  { id: 'interfaith_open', label: 'Interfaith Open', emoji: '☮️' },
  { id: 'social_justice', label: 'Social Justice', emoji: '⚖️' },
  { id: 'deconstructor', label: 'Deconstructing', emoji: '🔓' },
]

export const THEOLOGICAL_PROMPTS = [
  { id: 'scripture', prompt: 'How do you approach scripture?' },
  { id: 'justice', prompt: 'What does justice mean to you in your faith?' },
  { id: 'doubt', prompt: 'How do you hold doubt and faith together?' },
  { id: 'community', prompt: 'What role does faith community play in your life?' },
  { id: 'prayer', prompt: 'What does your spiritual practice look like?' },
  { id: 'action', prompt: 'Where does your faith call you to act in the world?' },
]

export const CHURCH_INVOLVEMENT_OPTIONS = [
  { id: 'inactive', label: 'Not currently attending', description: 'Faith is personal, not tied to a congregation' },
  { id: 'occasional', label: 'Occasional attender', description: 'A few times a year or on holidays' },
  { id: 'regular', label: 'Regular member', description: 'Weekly or near-weekly involvement' },
  { id: 'leader', label: 'Leader / Minister', description: 'Ordained, lay leader, or staff' },
]

export const GENDER_OPTIONS = [
  { id: 'man', label: 'Man' },
  { id: 'woman', label: 'Woman' },
  { id: 'non_binary', label: 'Non-binary' },
  { id: 'other', label: 'Other / Self-describe' },
]

export const DEFAULT_FILTERS = {
  minAge: 18,
  maxAge: 80,
  denominations: [] as string[],
  requiredBadges: [] as string[],
  churchInvolvement: [] as string[],
}
