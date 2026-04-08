const { Link } = require('./schema');

// Get all links for a user filtered by tag
async function getLinksByTag(userId, tagName) {
  return await Link.find({ 
    userId, 
    tags: tagName 
  }).sort({ createdAt: -1 });
}

// Get all unique tags for a user
async function getUserTags(userId) {
  const links = await Link.find({ userId }, 'tags');
  const allTags = links.flatMap(link => link.tags);
  return [...new Set(allTags)];
}

// Get links with multiple filters
async function getFilteredLinks(userId, filters = {}) {
  const query = { userId };
  
  if (filters.tag) query.tags = filters.tag;
  if (filters.collectionId) query.collectionId = filters.collectionId;
  if (filters.search) {
    query.$or = [
      { title: new RegExp(filters.search, 'i') },
      { url: new RegExp(filters.search, 'i') },
      { domain: new RegExp(filters.search, 'i') }
    ];
  }
  
  return await Link.find(query).sort({ createdAt: -1 });
}

module.exports = { getLinksByTag, getUserTags, getFilteredLinks };
