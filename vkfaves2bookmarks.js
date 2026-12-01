import { main } from './cli.js';
await main({input:'links.txt',output:'output/bookmarks-'+new Date().toISOString().replace(/[:.]/g,'-')+'.html',group:'vk'});
