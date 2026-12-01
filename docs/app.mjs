import { parse, transform, serialize, decodeInput, MAX_INPUT_BYTES, buildPreviewTree } from './converter.mjs';
const $=id=>document.getElementById(id);
const dict={
 en:{stripUtm:'Remove UTM tracking parameters',cleaned:n=>n+' links cleaned of UTM parameters',issues:'Input problems',issueCount:n=>n+' affected records',record:'Record',inputValue:'Original input',badURL:'URL of affected record',locate:'Find line in input',extra:n=>n+' invalid URL candidates in this line — expand to inspect',fatal:'Input format error',prev:'Previous',next:'Next',page:(from,to,total)=>from+'–'+to+' of '+total,folderCount:n=>n+' bookmarks on this page',reasons:{"missingURL":"Missing URL","scheme":"Unsupported protocol (HTTP, HTTPS and FTP only)","urlFormat":"Malformed URL or missing host","urlChars":"URL contains whitespace, invisible characters or invalid symbols","credentials":"URL contains embedded credentials","invalidTitle":"Invalid title (expected text without invalid characters)","invalidFolder":"Invalid folder path (expected an array of text names)","folderDepth":"Folder depth exceeds 100 levels","noURL":"No supported URL found in the line","unclosedAnchor":"HTML bookmark has no closing anchor tag","truncatedAnchor":"Incomplete HTML anchor opening","jsonRecord":"Expected a URL string or bookmark object","jsonSyntax":"Invalid JSON syntax; check brackets, commas and quotes","jsonArray":"JSON must contain an array of bookmarks","csvQuote":"Invalid or unclosed CSV quotes","csvDuplicate":"Duplicate CSV column names","csvHeader":"CSV must contain a url column","csvColumns":"Number of fields differs from CSV header","csvFolder":"Folder column must contain a JSON array","error":"Unable to parse the input. Check the format."},converter:'Converter',language:'Language',theme:'Theme',auto:'Auto',light:'Light',dark:'Dark',eyebrow:'FREE · OPEN SOURCE · LOCAL',heading:'Your links, organized.',subtitle:'Turn a list of links into browser bookmarks — or convert them back. No uploads, no accounts.',input:'Input',output:'Output',preview:'Preview',example:'Example',clear:'Clear',inputFormat:'Input format',outputFormat:'Output format',text:'Plain text',html:'Bookmarks HTML',paste:'Paste your links or file contents',upload:'Choose file',hint:'One URL per line; optional title after a tab.',hintOther:'Paste contents or choose a file.',local:'LOCAL',dedupe:'Remove duplicates within folders',sort:'Sort alphabetically',extract:'Extract URLs from text',group:'Grouping',keep:'Keep original folders',domain:'By domain',vk:'VK posts by owner ID',download:'Download',copy:'Copy output',empty:'Add some links to see your bookmarks here.',privacy:'Your data stays in your browser.',source:'Source code · MIT',stats:(n,d)=>n+' bookmarks · '+d+' duplicates removed',invalid:n=>n+' invalid or unsupported input records.',rejectedDetail:(kind,ids,more)=>'Affected '+kind+': '+ids+(more?'…':'')+'.',recordNames:{text:'lines',html:'anchors',json:'items',csv:'CSV records (including header)'},strict:'Require all records to be valid',strictWarning:'Strict mode: export disabled until invalid records are corrected or this option is turned off.',error:'Unable to parse the input. Check the format.',large:'File or input is too large (10 MiB limit).',more:n=>'Showing first 100 of '+n+' bookmarks.',copied:'Copied to clipboard.',copyError:'Clipboard unavailable. Use Download instead.',downloaded:'Download requested.',downloadError:'Could not prepare the download.',loading:'Reading file…',noLinks:'No valid bookmarks found.',processing:'Processing…',regroupWarning:'Grouping replaces original folder paths.',previousInput:'Previous input retained.',previewClipped:'Long preview values are shortened only on screen.',metadataWarning:'HTML import retains URLs, titles and folder paths, not dates, icons, empty folders or browser-specific metadata.',expanded:'The imported folder structure expands beyond the 32 MiB safety limit.',records:'Too many records or CSV columns/cells (maximum 100,000 records, 128 columns, 500,000 cells).',encoding:'Unsupported or damaged file encoding. Save it as UTF-8 or UTF-16 with BOM.',csvWarning:'CSV prefixes potentially dangerous formula-like titles with an apostrophe. Use JSON for exact titles.',flatWarning:'Plain text exports URLs only, without titles or folders.'},
 ru:{stripUtm:'Удалять UTM-метки из ссылок',cleaned:n=>'Ссылок очищено от UTM: '+n,issues:'Проблемные записи',issueCount:n=>'Проблемных записей: '+n,record:'Запись',inputValue:'Исходные данные',badURL:'URL проблемной записи',locate:'Найти строку во вводе',extra:n=>'Некорректных ссылок в этой строке: '+n+' — раскрыть список',fatal:'Ошибка формата ввода',prev:'Назад',next:'Далее',page:(from,to,total)=>from+'–'+to+' из '+total,folderCount:n=>'Закладок на этой странице: '+n,reasons:{"missingURL":"Ссылка отсутствует","scheme":"Неподдерживаемый протокол (только HTTP, HTTPS и FTP)","urlFormat":"Неверный формат URL или отсутствует адрес сайта","urlChars":"URL содержит пробелы, невидимые или недопустимые символы","credentials":"URL содержит встроенный логин или пароль","invalidTitle":"Некорректное название: требуется текст без недопустимых символов","invalidFolder":"Некорректный путь папки: требуется массив текстовых названий","folderDepth":"Вложенность папок превышает 100 уровней","noURL":"В строке не найдено поддерживаемых ссылок","unclosedAnchor":"У HTML-закладки нет закрывающего тега ссылки","truncatedAnchor":"Незавершённый открывающий тег HTML-ссылки","jsonRecord":"Требуется строка URL или объект закладки","jsonSyntax":"Некорректный синтаксис JSON: проверьте скобки, запятые и кавычки","jsonArray":"JSON должен содержать массив закладок","csvQuote":"Некорректные или незакрытые кавычки CSV","csvDuplicate":"Повторяющиеся названия столбцов CSV","csvHeader":"В CSV должен быть столбец url","csvColumns":"Количество полей отличается от заголовка CSV","csvFolder":"Столбец папки должен содержать JSON-массив","error":"Не удалось разобрать данные. Проверьте формат."},converter:'Конвертер',language:'Язык',theme:'Тема',auto:'Авто',light:'Светлая',dark:'Тёмная',eyebrow:'БЕСПЛАТНО · OPEN SOURCE · ЛОКАЛЬНО',heading:'Все ссылки по полочкам.',subtitle:'Превращайте списки ссылок в закладки браузера и обратно. Без загрузки данных и регистрации.',input:'Ввод',output:'Результат',preview:'Предпросмотр',example:'Пример',clear:'Очистить',inputFormat:'Формат ввода',outputFormat:'Формат вывода',text:'Обычный текст',html:'HTML-закладки',paste:'Вставьте ссылки или содержимое файла',upload:'Выбрать файл',hint:'Одна ссылка на строку; название после табуляции.',hintOther:'Вставьте содержимое или выберите файл.',local:'ЛОКАЛЬНО',dedupe:'Удалить дубликаты внутри папок',sort:'Сортировать по алфавиту',extract:'Извлечь ссылки из текста',group:'Группировка',keep:'Сохранить исходные папки',domain:'По домену',vk:'Посты VK по ID автора',download:'Скачать',copy:'Копировать',empty:'Добавьте ссылки для предпросмотра закладок.',privacy:'Ваши данные остаются в браузере.',source:'Исходный код · MIT',stats:(n,d)=>'Закладок: '+n+' · Дубликатов удалено: '+d,invalid:n=>'Некорректных записей во вводе: '+n+'.',rejectedDetail:(kind,ids,more)=>'Проблемные '+kind+': '+ids+(more?'…':'')+'.',recordNames:{text:'строки',html:'ссылки (по порядку)',json:'элементы',csv:'записи CSV (с заголовком)'},strict:'Требовать корректности всех записей',strictWarning:'Строгий режим: экспорт отключён до исправления записей или выключения этой опции.',error:'Не удалось разобрать данные. Проверьте формат.',large:'Файл или текст слишком большой (лимит 10 МиБ).',more:n=>'Показаны первые 100 из '+n+' закладок.',copied:'Скопировано в буфер обмена.',copyError:'Буфер недоступен. Используйте скачивание.',downloaded:'Скачивание запрошено.',downloadError:'Не удалось подготовить файл.',loading:'Чтение файла…',noLinks:'Не найдено корректных закладок.',processing:'Обработка…',regroupWarning:'Группировка заменяет исходную структуру папок.',previousInput:'Предыдущие данные сохранены.',previewClipped:'Длинные значения сокращены только в предпросмотре.',metadataWarning:'При импорте HTML сохраняются ссылки, названия и пути папок, но не даты, иконки, пустые папки и другие метаданные браузера.',expanded:'Развёрнутая структура папок превышает безопасный лимит 32 МиБ.',records:'Слишком много записей или ячеек CSV (до 100 000 записей, 128 столбцов, 500 000 ячеек).',encoding:'Кодировка файла не поддерживается или повреждена. Сохраните его в UTF-8 или UTF-16 с BOM.',csvWarning:'CSV добавляет апостроф к потенциально опасным названиям-формулам. Для точных названий используйте JSON.',flatWarning:'Текстовый экспорт содержит только URL, без названий и папок.'}
};
const readPref=(key,fallback)=>{try{return localStorage.getItem(key)||fallback;}catch{return fallback;}};
const savePref=(key,value)=>{try{localStorage.setItem(key,value);}catch{}};
let lang=readPref('bookmarks-language',navigator.language.toLowerCase().startsWith('ru')?'ru':'en');
if(!Object.hasOwn(dict,lang))lang='en';
let theme=readPref('bookmarks-theme','auto');
if(!['auto','light','dark'].includes(theme))theme='auto';
const MAX=MAX_INPUT_BYTES;
let entries=[],issues=[],previewPage=0,issuePage=0,revision=0,fileRequest=0,loading=false,importedSource=null,exportBlocked=false;
const PREVIEW_SIZE=100,ISSUE_SIZE=50;
const t=key=>dict[lang][key];
function setTheme(){if(theme==='auto')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=theme;$('theme').value=theme;}
function translate(){document.documentElement.lang=lang;$('language').value=lang;document.querySelectorAll('[data-i]').forEach(el=>{el.textContent=t(el.dataset.i);});document.querySelectorAll('[data-label]').forEach(el=>el.setAttribute('aria-label',t(el.dataset.label)));document.title=lang==='ru'?'Конвертер закладок':'Plain Text to Bookmarks';}
function status(message=''){$('status').textContent=message;}
function errorMessage(error){return t(({EXPANSION_LIMIT:'expanded',RECORD_LIMIT:'records',INPUT_LIMIT:'large',ENCODING:'encoding'})[error?.code]||'error');}
function clip(s,n){if(s.length<=n)return s;const end=/[\uD800-\uDBFF]/.test(s[n-1])?n-1:n;return s.slice(0,end)+'…';}
function element(tag,className,text){const el=document.createElement(tag);if(className)el.className=className;if(text!==undefined)el.textContent=text;return el;}
function paging(prefix,total,page,size){
  $(prefix+'Nav').hidden=total<=size;
  $(prefix+'Prev').disabled=page===0;$(prefix+'Next').disabled=(page+1)*size>=total;
  $(prefix+'Range').textContent=total?t('page')(page*size+1,Math.min((page+1)*size,total),total):'';
}
function renderPreview(){
  const target=$('results');target.replaceChildren();target.hidden=!entries.length;
  const tree=buildPreviewTree(entries.slice(previewPage*PREVIEW_SIZE,(previewPage+1)*PREVIEW_SIZE));
  function append(node,list,depth=0){
    for(const child of node.items){
      const li=element('li',child.kind==='folder'?'folder-row':'bookmark-row');
      if(child.kind==='folder'){
        const details=element('details'),summary=element('summary','folder-summary');
        details.open=true;
        const icon=element('span','folder-icon','📁');icon.setAttribute('aria-hidden','true');
        const name=element('span','folder-name',clip(child.name,500));
        const count=element('span','folder-count',String(child.count));count.title=t('folderCount')(child.count);
        summary.append(icon,name,count);
        const nested=element('ul',depth>=8?'folder-children compact':'folder-children');append(child,nested,depth+1);details.append(summary,nested);li.append(details);
      }else{
        const item=child.entry,icon=element('span','bookmark-icon','◇');icon.setAttribute('aria-hidden','true');
        const body=element('div','bookmark-body');
        body.append(element('span','result-title',clip(item.title,500)),element('span','result-url',clip(item.url,1000)));
        li.append(icon,body);
      }
      list.append(li);
    }
  }
  append(tree,target);paging('preview',entries.length,previewPage,PREVIEW_SIZE);
}
function renderIssues(){
  $('issuePanel').hidden=!issues.length;$('issueCount').textContent=t('issueCount')(issues.length);
  const target=$('issueList');target.replaceChildren();
  for(const issue of issues.slice(issuePage*ISSUE_SIZE,(issuePage+1)*ISSUE_SIZE)){
    const row=element('li','issue-row');
    const label=issue.record==null?t('fatal'):t('record')+' '+issue.record+' ('+t('recordNames')[$('from').value]+')';
    row.append(element('strong','issue-heading',label+' · '+(t('reasons')[issue.code]||errorMessage(issue))));
    if(issue.candidates){
      const candidates=element('details','candidate-details'),summary=element('summary','',t('extra')(issue.candidates.length));candidates.append(summary);
      // Keep even very large malformed lines inspectable without creating thousands of DOM nodes.
      candidates.addEventListener('toggle',()=>{
        if(!candidates.open||candidates.children.length!==1)return;
        let page=0;
        const list=element('ul','candidate-list'),nav=element('div','page-nav'),prev=element('button','',t('prev')),next=element('button','',t('next')),range=element('span','muted');
        prev.type=next.type='button';nav.append(prev,range,next);candidates.append(list,nav);
        function show(){list.replaceChildren();for(const candidate of issue.candidates.slice(page*ISSUE_SIZE,(page+1)*ISSUE_SIZE)){const li=element('li','candidate-row');li.append(element('strong','',t('reasons')[candidate.code]),element('code','issue-value',candidate.value));list.append(li);}prev.disabled=page===0;next.disabled=(page+1)*ISSUE_SIZE>=issue.candidates.length;range.textContent=t('page')(page*ISSUE_SIZE+1,Math.min((page+1)*ISSUE_SIZE,issue.candidates.length),issue.candidates.length);nav.hidden=issue.candidates.length<=ISSUE_SIZE;}
        prev.addEventListener('click',()=>{if(page>0){page--;show();}});next.addEventListener('click',()=>{if((page+1)*ISSUE_SIZE<issue.candidates.length){page++;show();}});show();
      });
      row.append(candidates);
    }else if(issue.value)row.append(element('span','muted',t('badURL')),element('code','issue-value',issue.value));
    if(issue.source&&(issue.source!==issue.value||issue.candidates))row.append(element('span','muted',t('inputValue')),element('code','issue-value',issue.source));

    if($('from').value==='text'&&issue.record!=null){
      const locate=element('button','locate-line',t('locate'));locate.type='button';
      locate.addEventListener('click',()=>{
        const source=$('source');let start=0,line=1;
        while(line<issue.record){const next=source.value.indexOf('\n',start);if(next<0)return;start=next+1;line++;}
        const end=source.value.indexOf('\n',start);source.focus();source.setSelectionRange(start,end<0?source.value.length:end);
      });row.append(locate);
    }
    target.append(row);
  }
  paging('issue',issues.length,issuePage,ISSUE_SIZE);
}
function render(){
  clearTimeout(timer);
  const rev=++revision;status();$('results').setAttribute('aria-busy','false');entries=[];$('results').replaceChildren();$('notice').hidden=true;$('more').hidden=true;
  $('extractRow').hidden=$('from').value!=='text';$('hint').textContent=t($('from').value==='text'?'hint':'hintOther');
  let rejected=0,duplicates=0,cleaned=0,notice=[];exportBlocked=false;issues=[];previewPage=issuePage=0;
  // Textarea normalizes CRLF and CR to LF. Preserve original file bytes after decoding until edited.
  const input=importedSource??$('source').value;
  try{
    if(input.length>MAX)throw Object.assign(new Error('Input too large'),{code:'INPUT_LIMIT'});
    if(input.trim()){
      const parsed=parse(input,$('from').value,{extract:$('extract').checked});
      rejected=parsed.rejected.length;issues=parsed.issues||[];
      if($('from').value==='html'&&parsed.entries.length)notice.push(t('metadataWarning'));
      if($('group').value!=='none'&&parsed.entries.some(x=>x.folder.length))notice.push(t('regroupWarning'));
      const result=transform(parsed.entries,{dedupe:$('dedupe').checked,sort:$('sort').checked,group:$('group').value,stripUtm:$('stripUtm').checked});
      entries=result.entries;duplicates=result.duplicates;cleaned=result.cleaned;
      if(rejected){
        notice.push(t('invalid')(rejected));
        if($('strict').checked){exportBlocked=true;notice.push(t('strictWarning'));}
      }
    }
  }catch(error){entries=[];exportBlocked=true;issues=[{record:error.record??null,code:error.code||'error',source:error.source||'',value:''}];notice.push(t('reasons')[error.code]||errorMessage(error));}
  if(input.trim()&&!entries.length&&!notice.length)notice.push(t('noLinks'));
  if(entries.some(item=>item.title.length>500||item.url.length>1000||item.folder.some(name=>name.length>500)))notice.push(t('previewClipped'));
  if(entries.length&&$('to').value==='csv')notice.push(t('csvWarning'));
  if(entries.length&&$('to').value==='text'&&entries.some(x=>x.folder.length||x.title!==x.url))notice.push(t('flatWarning'));
  $('notice').textContent=notice.join(' ');$('notice').hidden=!notice.length;
  $('stats').textContent=t('stats')(entries.length,duplicates)+(cleaned?' · '+t('cleaned')(cleaned):'');
  $('empty').hidden=!!entries.length;$('results').hidden=!entries.length;
  $('download').disabled=$('copy').disabled=loading||exportBlocked||!entries.length;
  if(loading)status(t('loading'));
  renderPreview();renderIssues();
  return rev;
}
let timer;
function schedule(){clearTimeout(timer);revision++;entries=[];$('download').disabled=$('copy').disabled=true;$('results').replaceChildren();$('results').hidden=true;$('results').setAttribute('aria-busy','true');$('empty').hidden=true;$('notice').hidden=true;$('more').hidden=true;$('previewNav').hidden=true;$('issuePanel').hidden=true;$('stats').textContent=t('processing');status();timer=setTimeout(render,120);}
function cancelFile(){fileRequest++;loading=false;}
$('source').addEventListener('input',()=>{importedSource=null;cancelFile();schedule();});
for(const id of ['from','to','dedupe','sort','extract','group','strict','stripUtm'])$(id).addEventListener('change',()=>{if(id==='from')cancelFile();clearTimeout(timer);render();});
$('previewPrev').addEventListener('click',()=>{if(previewPage>0){previewPage--;renderPreview();}});
$('previewNext').addEventListener('click',()=>{if((previewPage+1)*PREVIEW_SIZE<entries.length){previewPage++;renderPreview();}});
$('issuePrev').addEventListener('click',()=>{if(issuePage>0){issuePage--;renderIssues();}});
$('issueNext').addEventListener('click',()=>{if((issuePage+1)*ISSUE_SIZE<issues.length){issuePage++;renderIssues();}});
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
