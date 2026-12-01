import { main } from './cli.js';
await main({input:'links.txt',outputBase:'output/bookmarks-'+new Date().toISOString().replace(/[:.]/g,'-'),group:'vk'});
