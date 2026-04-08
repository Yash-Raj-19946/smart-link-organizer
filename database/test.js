const mongoose = require('mongoose');
const seedDatabase = require('./seed');
const { getLinksByTag, getUserTags, getFilteredLinks } = require('./queries');
const { User, Collection, Link } = require('./schema');

async function testDatabase() {
  try {
    await mongoose.connect('mongodb://localhost:27017/smart_link_organizer');
    console.log('✓ Connected to MongoDB');

    await User.deleteMany({});
    await Collection.deleteMany({});
    await Link.deleteMany({});
    console.log('✓ Cleared existing data');

    await seedDatabase();
    console.log('✓ Seeded database');

    const user = await User.findOne({ email: 'john.doe@example.com' });
    console.log('\n--- User ---');
    console.log(`Name: ${user.name}, Email: ${user.email}`);

    const tags = await getUserTags(user._id);
    console.log('\n--- All Tags ---');
    console.log(tags);

    const devLinks = await getLinksByTag(user._id, 'Development');
    console.log('\n--- Links with "Development" tag ---');
    devLinks.forEach(link => console.log(`${link.title} - ${link.url}`));

    const filtered = await getFilteredLinks(user._id, { search: 'react' });
    console.log('\n--- Search "react" ---');
    filtered.forEach(link => console.log(`${link.title} - ${link.url}`));

    await mongoose.connection.close();
    console.log('\n✓ Test completed');
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

testDatabase();
