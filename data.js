// Initial recipes embedded to avoid CORS when opening file locally
const RECIPES = [
  {
    id: 'm1',
    title: 'Virgin Mojito',
    type: 'mocktail',
    ingredients: ['Fresh mint (10 leaves)', 'Juice of 1 lime', '2 tsp sugar', 'Soda water', 'Crushed ice'],
    steps: ['Muddle mint, lime juice and sugar', 'Fill glass with crushed ice', 'Top with soda water and stir gently', 'Garnish with a sprig of mint and lime wheel'],
    notes: 'Light, refreshing and family-friendly.'
  },
  {
    id: 'm2',
    title: 'Cucumber Cooler',
    type: 'mocktail',
    ingredients: ['1/2 cucumber, sliced', 'Juice of 1 lemon', '1 tbsp honey', 'Sparkling water', 'Ice'],
    steps: ['Blend cucumber with lemon and honey, strain', 'Pour over ice and top with sparkling water', 'Stir and garnish with cucumber ribbon'],
    notes: 'Cool and crisp — great on hot days.'
  },
  {
    id: 'w1',
    title: 'Classic Mulled Red Wine',
    type: 'wine',
    ingredients: ['1 bottle red wine', '1/4 cup sugar', '3 cinnamon sticks', '3 star anise', 'Peel of 1 orange'],
    steps: ['Combine all ingredients in a pot', 'Heat gently — do not boil — for 20 minutes', 'Strain and serve warm'],
    notes: 'Perfect for cozy evenings. Use a fruity red like Merlot or Zinfandel.'
  },
  {
    id: 'w2',
    title: 'Simple Sangria',
    type: 'wine',
    ingredients: ['1 bottle red wine', '1 orange sliced', '1 apple chopped', '2 tbsp sugar', 'Splash of brandy (optional)', 'Club soda (to taste)'],
    steps: ['Combine fruit, sugar and brandy; macerate 30 minutes', 'Add wine and chill for at least 2 hours', 'Top with club soda before serving'],
    notes: 'Make ahead for parties. Adjust sweetness to taste.'
  }
];
