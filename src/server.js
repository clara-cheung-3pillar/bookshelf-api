const { createApp } = require('./app');
const store = require('./store');

store.seed();
const port = Number(process.env.PORT ?? 3000);
createApp().listen(port, () => console.log(`bookshelf-api listening on ${port}`));
