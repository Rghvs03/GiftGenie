import { normalizeQuery } from '@/features/search/services/normalizeQuery';

const testQueries = [
  'I want a gift for my mother',
  'show me birthday gift for dad',
  'Please find me personalized gift for friend',
  'can you suggest housewarming gift',
  'gift for mom',
];

for (const query of testQueries) {
  console.log(`Raw: ${query}`);
  console.log(`Normalized: ${normalizeQuery(query)}`);
  console.log('---');
}
