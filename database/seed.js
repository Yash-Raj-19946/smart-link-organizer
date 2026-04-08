const { User, Collection, Link } = require('./schema');

async function seedDatabase() {
  const user = await User.create({
    name: 'John Doe',
    email: 'john.doe@example.com',
    passwordHash: '$2b$10$placeholder_hash_value'
  });

  const collections = await Collection.insertMany([
    { userId: user._id, name: 'Work Projects', description: 'Links related to active work projects', createdAt: new Date('2026-01-15') },
    { userId: user._id, name: 'Learning Resources', description: 'Educational content and tutorials', createdAt: new Date('2026-02-10') },
    { userId: user._id, name: 'UI Components', description: 'Component libraries and design systems', createdAt: new Date('2026-01-20') },
    { userId: user._id, name: 'Developer Tools', description: 'Useful tools and utilities', createdAt: new Date('2026-03-01') }
  ]);

  await Link.insertMany([
    { userId: user._id, collectionId: collections[1]._id, url: 'https://css-tricks.com', title: 'CSS-Tricks - Tips, Tricks, and Techniques', domain: 'css-tricks.com', tags: ['Articles', 'Tutorial'], opens: 23, createdAt: new Date('2026-02-20') },
    { userId: user._id, collectionId: collections[1]._id, url: 'https://developer.mozilla.org', title: 'MDN Web Docs', domain: 'developer.mozilla.org', tags: ['Development', 'Documentation'], opens: 89, createdAt: new Date('2026-02-23') },
    { userId: user._id, collectionId: collections[2]._id, url: 'https://react.dev', title: 'React Documentation - Getting Started', domain: 'react.dev', tags: ['Development', 'Documentation'], opens: 78, createdAt: new Date('2026-02-26') },
    { userId: user._id, collectionId: collections[3]._id, url: 'https://tailwindcss.com', title: 'Tailwind CSS - Rapidly build modern websites', domain: 'tailwindcss.com', tags: ['Development', 'Tools'], opens: 32, createdAt: new Date('2026-02-25') }
  ]);

  console.log('Database seeded successfully');
}

module.exports = seedDatabase;
