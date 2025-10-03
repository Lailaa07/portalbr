// Temporary script to list all article slugs in the database
const { Article } = require('./src/models');
(async () => {
  const articles = await Article.findAll();
  console.log('List of article slugs:');
  articles.forEach(a => console.log(a.slug));
  process.exit(0);
})();
