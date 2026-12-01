import { parse, transform, serialize, decodeInput, MAX_INPUT_BYTES } from './converter.mjs';
const $=id=>document.getElementById(id);
const dict={
 en:{converter:'Converter',language:'Language',theme:'Theme',auto:'Auto',light:'Light',dark:'Dark',eyebrow:'FREE · OPEN SOURCE · LOCAL',heading:'Your links, organized.',subtitle:'Turn a list of links into browser bookmarks — or convert them back. No uploads, no accounts.',input:'Input',output:'Output',preview:'Preview',example:'Example',clear:'Clear',inputFormat:'Input format',outputFormat:'Output format',text:'Plain text',html:'Bookmarks HTML',paste:'Paste your links or file contents',upload:'Choose file',hint:'One URL per line; optional title after a tab.',hintOther:'Paste contents or choose a file.',local:'LOCAL',dedupe:'Remove duplicates within folders',sort:'Sort alphabetically',extract:'Extract URLs from text',group:'Grouping',keep:'Keep original folders',domain:'By domain',vk:'VK posts by owner ID',download:'Download',copy:'Copy output',empty:'Add some links to see your bookmarks here.',privacy:'Your data stays in your browser.',source:'Source code · MIT',stats:(n,d)=>n+' bookmarks · '+d+' duplicates removed',invalid:n=>n+' invalid or unsupported input records.',rejectedDetail:(kind,ids,more)=>'Affected '+kind+': '+ids+(more?'…':'')+'.',recordNames:{text:'lines',html:'anchors',json:'items',csv:'CSV records (including header)'},strict:'Require all records to be valid',strictWarning:'Strict mode: export disabled until invalid records are corrected or this option is turned off.',error:'Unable to parse the input. Check the format.',large:'File or input is too large (10 MiB limit).',more:n=>'Showing first 100 of '+n+' bookmarks.',copied:'Copied to clipboard.',copyError:'Clipboard unavailable. Use Download instead.',downloaded:'Download requested.',downloadError:'Could not prepare the download.',loading:'Reading file…',noLinks:'No valid bookmarks found.',processing:'Processing…',regroupWarning:'Grouping replaces original folder paths.',previousInput:'Previous input retained.',previewClipped:'Long preview values are shortened only on screen.',metadataWarning:'HTML import retains URLs, titles and folder paths, not dates, icons, empty folders or browser-specific metadata.',expanded:'The imported folder structure expands beyond the 32 MiB safety limit.',records:'Too many records or CSV columns/cells (maximum 100,000 records, 128 columns, 500,000 cells).',encoding:'Unsupported or damaged file encoding. Save it as UTF-8 or UTF-16 with BOM.',csvWarning:'CSV prefixes potentially dangerous formula-like titles with an apostrophe. Use JSON for exact titles.',flatWarning:'Plain text exports URLs only, without titles or folders.'},
 ru:{converter:'Конвертер',language:'Язык',theme:'Тема',auto:'Авто',light:'Светлая',dark:'Тёмная',eyebrow:'БЕСПЛАТНО · OPEN SOURCE · ЛОКАЛЬНО',heading:'Все ссылки по полочкам.',subtitle:'Превращайте списки ссылок в закладки браузера и обратно. Без загрузки данных и регистрации.',input:'Ввод',output:'Результат',preview:'Предпросмотр',example:'Пример',clear:'Очистить',inputFormat:'Формат ввода',outputFormat:'Формат вывода',text:'Обычный текст',html:'HTML-закладки',paste:'Вставьте ссылки или содержимое файла',upload:'Выбрать файл',hint:'Одна ссылка на строку; название после табуляции.',hintOther:'Вставьте содержимое или выберите файл.',local:'ЛОКАЛЬНО',dedupe:'Удалить дубликаты внутри папок',sort:'Сортировать по алфавиту',extract:'Извлечь ссылки из текста',group:'Группировка',keep:'Сохранить исходные папки',domain:'По домену',vk:'Посты VK по ID автора',download:'Скачать',copy:'Копировать',empty:'Добавьте ссылки для предпросмотра закладок.',privacy:'Ваши данные остаются в браузере.',source:'Исходный код · MIT',stats:(n,d)=>'Закладок: '+n+' · Дубликатов удалено: '+d,invalid:n=>'Некорректных записей во вводе: '+n+'.',rejectedDetail:(kind,ids,more)=>'Проблемные '+kind+': '+ids+(more?'…':'')+'.',recordNames:{text:'строки',html:'ссылки (по порядку)',json:'элементы',csv:'записи CSV (с заголовком)'},strict:'Требовать корректности всех записей',strictWarning:'Строгий режим: экспорт отключён до исправления записей или выключения этой опции.',error:'Не удалось разобрать данные. Проверьте формат.',large:'Файл или текст слишком большой (лимит 10 МиБ).',more:n=>'Показаны первые 100 из '+n+' закладок.',copied:'Скопировано в буфер обмена.',copyError:'Буфер недоступен. Используйте скачивание.',downloaded:'Скачивание запрошено.',downloadError:'Не удалось подготовить файл.',loading:'Чтение файла…',noLinks:'Не найдено корректных закладок.',processing:'Обработка…',regroupWarning:'Группировка заменяет исходную структуру папок.',previousInput:'Предыдущие данные сохранены.',previewClipped:'Длинные значения сокращены только в предпросмотре.',metadataWarning:'При импорте HTML сохраняются ссылки, названия и пути папок, но не даты, иконки, пустые папки и другие метаданные браузера.',expanded:'Развёрнутая структура папок превышает безопасный лимит 32 МиБ.',records:'Слишком много записей или ячеек CSV (до 100 000 записей, 128 столбцов, 500 000 ячеек).',encoding:'Кодировка файла не поддерживается или повреждена. Сохраните его в UTF-8 или UTF-16 с BOM.',csvWarning:'CSV добавляет апостроф к потенциально опасным названиям-формулам. Для точных названий используйте JSON.',flatWarning:'Текстовый экспорт содержит только URL, без названий и папок.'}
};
const readPref=(key,fallback)=>{try{return localStorage.getItem(key)||fallback;}catch{return fallback;}};
const savePref=(key,value)=>{try{localStorage.setItem(key,value);}catch{}};
let lang=readPref('bookmarks-language',navigator.language.toLowerCase().startsWith('ru')?'ru':'en');
if(!Object.hasOwn(dict,lang))lang='en';
let theme=readPref('bookmarks-theme','auto');
if(!['auto','light','dark'].includes(theme))theme='auto';
const MAX=MAX_INPUT_BYTES;
let entries=[],revision=0,fileRequest=0,loading=false,importedSource=null,exportBlocked=false;
const t=key=>dict[lang][key];
function setTheme(){if(theme==='auto')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=theme;$('theme').value=theme;}
function translate(){document.documentElement.lang=lang;$('language').value=lang;document.querySelectorAll('[data-i]').forEach(el=>{el.textContent=t(el.dataset.i);});document.querySelectorAll('[data-label]').forEach(el=>el.setAttribute('aria-label',t(el.dataset.label)));document.title=lang==='ru'?'Конвертер закладок':'Plain Text to Bookmarks';}
function status(message=''){$('status').textContent=message;}
function errorMessage(error){return t(({EXPANSION_LIMIT:'expanded',RECORD_LIMIT:'records',INPUT_LIMIT:'large',ENCODING:'encoding'})[error?.code]||'error');}
function render(){
  clearTimeout(timer);
  const rev=++revision;status();$('results').setAttribute('aria-busy','false');entries=[];$('results').replaceChildren();$('notice').hidden=true;$('more').hidden=true;
  $('extractRow').hidden=$('from').value!=='text';$('hint').textContent=t($('from').value==='text'?'hint':'hintOther');
  let rejected=0,duplicates=0,notice=[];exportBlocked=false;
  // Textarea normalizes CRLF and CR to LF. Preserve original file bytes after decoding until edited.
  const input=importedSource??$('source').value;
  try{
    if(input.length>MAX)throw Object.assign(new Error('Input too large'),{code:'INPUT_LIMIT'});
    if(input.trim()){
      const parsed=parse(input,$('from').value,{extract:$('extract').checked});
      rejected=parsed.rejected.length;
      if($('from').value==='html'&&parsed.entries.length)notice.push(t('metadataWarning'));
      if($('group').value!=='none'&&parsed.entries.some(x=>x.folder.length))notice.push(t('regroupWarning'));
      const result=transform(parsed.entries,{dedupe:$('dedupe').checked,sort:$('sort').checked,group:$('group').value});
      entries=result.entries;duplicates=result.duplicates;
      if(rejected){
        notice.push(t('invalid')(rejected),t('rejectedDetail')(t('recordNames')[$('from').value],parsed.rejected.slice(0,10).join(', '),rejected>10));
        if($('strict').checked){exportBlocked=true;notice.push(t('strictWarning'));}
      }
    }
  }catch(error){notice.push(errorMessage(error));}
  if(input.trim()&&!entries.length&&!notice.length)notice.push(t('noLinks'));
  const clip=(s,n)=>{if(s.length<=n)return s;const end=/[\uD800-\uDBFF]/.test(s[n-1])?n-1:n;return s.slice(0,end)+'…';};
  const preview=entries.slice(0,100).map(item=>({title:(item.folder.length?item.folder.join(' / ')+' / ':'')+item.title,url:item.url}));
  if(preview.some(item=>item.title.length>500||item.url.length>1000))notice.push(t('previewClipped'));
  if(entries.length&&$('to').value==='csv')notice.push(t('csvWarning'));
  if(entries.length&&$('to').value==='text'&&entries.some(x=>x.folder.length||x.title!==x.url))notice.push(t('flatWarning'));
  $('notice').textContent=notice.join(' ');$('notice').hidden=!notice.length;
  $('stats').textContent=t('stats')(entries.length,duplicates);
  $('empty').hidden=!!entries.length;$('results').hidden=!entries.length;
  $('download').disabled=$('copy').disabled=loading||exportBlocked||!entries.length;
  if(loading)status(t('loading'));
  const fragment=document.createDocumentFragment();
  for(const item of preview){
    const li=document.createElement('li'),title=document.createElement('span'),url=document.createElement('span');
    title.className='result-title';title.textContent=clip(item.title,500);
    url.className='result-url';url.textContent=clip(item.url,1000);li.append(title,url);fragment.append(li);
  }
  $('results').append(fragment);
  if(entries.length>100){$('more').textContent=t('more')(entries.length);$('more').hidden=false;}
  return rev;
}
let timer;
function schedule(){clearTimeout(timer);revision++;entries=[];$('download').disabled=$('copy').disabled=true;$('results').replaceChildren();$('results').hidden=true;$('results').setAttribute('aria-busy','true');$('empty').hidden=true;$('notice').hidden=true;$('more').hidden=true;$('stats').textContent=t('processing');status();timer=setTimeout(render,120);}
function cancelFile(){fileRequest++;loading=false;}
$('source').addEventListener('input',()=>{importedSource=null;cancelFile();schedule();});
for(const id of ['from','to','dedupe','sort','extract','group','strict'])$(id).addEventListener('change',()=>{if(id==='from')cancelFile();clearTimeout(timer);render();});
$('theme').addEventListener('change',()=>{theme=$('theme').value;savePref('bookmarks-theme',theme);setTheme();});
$('language').addEventListener('change',()=>{lang=$('language').value;savePref('bookmarks-language',lang);translate();render();});
$('clear').addEventListener('click',()=>{importedSource=null;cancelFile();$('source').value='';$('file').value='';render();$('source').focus();});
$('example').addEventListener('click',()=>{importedSource=null;cancelFile();const sample=[{url:'https://github.com/',title:'GitHub',folder:[]},{url:'https://example.com/',title:'Example',folder:[]},{url:'https://github.com/',title:'GitHub',folder:[]}];$('source').value=$('from').value==='text'?sample.map(x=>x.url+'\t'+x.title).join('\n'):serialize(sample,$('from').value);render();});
$('file').addEventListener('change',async()=>{
  const file=$('file').files[0];$('file').value='';if(!file)return;
  const request=++fileRequest;clearTimeout(timer);loading=false;
  if(file.size>MAX){render();status(t('large')+' '+t('previousInput'));return;}
  loading=true;revision++;$('download').disabled=$('copy').disabled=true;status(t('loading'));
  try{
    const bytes=await file.arrayBuffer();if(request!==fileRequest)return;
    const content=decodeInput(bytes);
    const formats=new Map([['html','html'],['htm','html'],['json','json'],['csv','csv'],['txt','text']]);
    $('from').value=formats.get(file.name.split('.').pop().toLowerCase())||$('from').value;
    importedSource=content;loading=false;$('source').value=content;render();
  }catch(error){if(request===fileRequest){loading=false;render();status(errorMessage(error)+' '+t('previousInput'));}}
});
$('download').addEventListener('click',()=>{
  if(loading||exportBlocked||!entries.length)return;const format=$('to').value;
  let url,link;
  try{
    const blob=new Blob([serialize(entries,format)],{type:({html:'text/html',text:'text/plain',csv:'text/csv',json:'application/json'})[format]+';charset=utf-8'});
    url=URL.createObjectURL(blob);link=document.createElement('a');link.href=url;link.download='bookmarks.'+(format==='text'?'txt':format);document.body.append(link);link.click();status(t('downloaded'));
  }catch{status(t('downloadError'));}
  finally{link?.remove();if(url)setTimeout(()=>URL.revokeObjectURL(url),30000);}
});
$('copy').addEventListener('click',async()=>{
  if(loading||exportBlocked||!entries.length)return;const rev=revision;
  try{await navigator.clipboard.writeText(serialize(entries,$('to').value));if(rev===revision)status(t('copied'));}
  catch{if(rev===revision)status(t('copyError'));}
});
setTheme();translate();render();
