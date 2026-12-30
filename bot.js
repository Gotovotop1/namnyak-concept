// Помічник клініки: розуміє українську, російську, румунську, угорську та англійську,
// трансліт і друкарські помилки. Відповідає лише фактами з сайту клініки.
function createBot(PRICES){
const ALL=Object.values(PRICES).flat().reduce((m,[n,p])=>(m[n]=p,m),{});
const PHONE='+38 (098) 646 58 83';

// ---- нормалізація
const fold=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[їіыи]/g,'и').replace(/[єэ]/g,'е').replace(/ґ/g,'г').replace(/[ъь'’ʼ`]/g,'')
 .normalize('NFD').replace(/[\u0300-\u0305\u0307-\u036f]/g,'').normalize('NFC').replace(/(.)\1{2,}/g,'$1');
function dist(a,b){ // Дамерау-Левенштейн
 const d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){const c=a[i-1]===b[j-1]?0:1;d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+c);
  if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}
 return d[a.length][b.length]}
// "слово" = точне слово, "корін*" = початок слова, "дві основи" через пробіл = фраза
function compile(list){return list.split('|').map(x=>{const exact=!x.endsWith('*');return {parts:fold(x.replace(/\*/g,'')).split(' '),stars:x.split(' ').map(p=>p.endsWith('*'))}})}
function hit(pat,words){
 const {parts,stars}=pat;
 for(let i=0;i+parts.length<=words.length;i++){
  if(parts.every((p,k)=>{const w=words[i+k];if(w===p)return true;if(!stars[k])return p.length>=7&&w.length>=6&&dist(w,p)<=1;
    if(w.startsWith(p))return true;
    if(p.length<5||w.length<p.length-1||w[0]!==p[0])return false;
    return Math.min(dist(w.slice(0,p.length),p),dist(w.slice(0,p.length+1),p),w.length===p.length-1?dist(w,p):9)<=1}))return true}
 return false}
const has=(pats,words)=>pats.some(p=>hit(p,words));

// ---- наміри
const I={
 emergency:'не можу дихати|важко дихати|тяжко дихати|трудно дышать|тяжело дышать|не могу дышать|задихаюс*|задыхаюс*|важко ковтати|трудно глотать|не можу ковтати|не могу глотать|кров не зупиня*|кровь не останавлива*|сильна кровотеч*|сильное кровотеч*|непритомн*|потерял сознание|cant breathe|cannot breathe|trouble breathing|hard to breathe|cant swallow|bleeding wont stop|nu pot respira|nu pot inghiti|nem kapok levegot|nem tudok nyelni',
 meds:'таблет*|антибиотик*|антибіотик*|знеболюва*|обезболива*|обезболи*|что выпить|що випити|чим зняти|чем снять|ибупрофен|нурофен|кетанов|нимесил|найз|дозу*|pill*|painkiller*|antibiotic*|medicament*|antibiotic*|gyogyszer*|fajdalomcsillapit*',
 pain:'болит|боли|болить|боль|бил|бол*ят|болю*|ноет|ние|ныть|ные|набряк*|опух*|отек*|отечн*|флюс|температур*|воспал*|запален*|кровоточ*|чутлив*|чувствител*|bolit|bolyt|pain*|hurt*|ache*|toothache|swollen|swelling|bleed*|doare|durere*|dureri|umflat*|faj|faja|fajdal*|dagad*|duzzad*',
 fear:'боюс*|боиус*|боимос*|боится|боиться|страшн*|страх|фобия|нервнича*|переживаю|boius*|strashno|afraid|scared|fear*|nervous|anxious|frica|teama|mi e frica|felek|felel*|rettege*',
 kids:'дит*|дет|дети|детей|детям|ребен*|ребят*|малыш*|донь*|дочк*|дочер*|син|сину|сыну|сын|child*|kid|kids|baby|son|daughter|copil*|gyerek*|gyermek*|dytyn*',
 address:'адрес*|де ви|где вы|де знаходи*|где находи*|як доихати|як дибратися|как доехать|как добраться|куда ехать|куди ихати|филия|филии|филиал*|тяч*|водян*|локац*|карта|карту|на карти|на карте|де клиник*|где клиник*|address|location|where are|where is|direction*|adresa|unde|locatie|cim|hol vagytok|hol talalhato|hol van|adres|de vy',
 hours:'график|график|годин роботи|часы работы|режим роботи|режим работы|працюе*|працюет*|работает*|работаете|видчинен*|открыт*|закрит*|закрыт*|вихидн*|выходн*|субот*|суббот*|недил*|воскресен*|до скольки|до котрои|о котрий|hours|open|close|closed|schedule|weekend|sunday|saturday|orar*|program de lucru|deschis*|nyitva*|nyitvatart*',
 book:'брон*|запис*|запиш*|прийом*|прием*|прийти|приити|приихати|приехать|вильн* час|свободн* врем*|талон*|визит*|візит*|appointment*|book*|visit|programare|programa|programez|idopont*|bejelentkez*|foglal*|zapys*|zapis*',
 phone:'телефон*|номер|подзвонити|позвонить|звязок|связь|связат*|контакт*|админ*|менеджер*|оператор*|людин*|человек*|живо*|phone|call|contact|human|operator|telefon*|suna|szam|telefonszam',
 doctors:'ликар|ликари|ликарив|ликаря|врач*|доктор*|специалист*|фахивец*|фахивц*|стоматолог*|хирург*|ортодонт*|хто лику*|кто лечит|doctor*|dentist*|surgeon|medic|medici|orvos*|fogorvos*',
 price:'цин*|цен*|вартис*|вартост*|стоим*|стоит|стоят|кошту*|коштув*|скильк*|скольк*|почем|почём|прайс*|дорог*|дешев*|гривн*|грн|заплатить|price*|cost*|how much|fee*|pret|preturi|cat costa|costa|mennyi|mennyibe|ar|ara|arak|kerul|skilk*|skolko|cina|tsina|cena|koshtu*|stoit',
 payment:'оплат*|картою|картой|готивк*|наличн*|розстрочк*|рассрочк*|частинами|частями|кредит*|страхов*|знижк*|скидк*|акци*|безкоштовн*|бесплатн*|discount*|insurance|installment*|card|cash|reducere|asigurare|kartya*|reszlet*|kedvezmeny*|biztositas*',
 services:'послуг*|услуг*|що робите|что делаете|що лику*|что лечите|чим займа*|чем занима*|service*|servicii|szolgaltatas*|what do you do',
 duration:'скильки часу|сколько времени|як довго|как долго|довго|долго|тривае|длится|how long|cat dureaza|mennyi ido',
 greet:'привит*|привет*|доброго дня|добрий день|добрий вечир|добрий ранок|добрый день|добрый вечер|доброе утро|здравству*|здраст*|здоров|вита*|хай|салют|прывит|hello|hi|hey|good morning|good evening|good afternoon|buna|salut|neata|szia|hello|jo napot|jo reggelt|udv*|pryvit|privet|dobryi',
 thanks:'дяку*|спасиб*|спс|дякс|благодар*|thank*|thx|multumesc|mersi|koszon*|dyaku*|spasib*',
 bye:'до побачення|до свидания|бувай*|пока|допобачення|bye|goodbye|la revedere|viszlat|viszontlatasra',
 sinus:'синус*|лифтинг*|лифт*|гингивопласт*|sinus*|gingivoplast*',
 health:'беремен*|вагитн*|диабет*|діабет*|алерги*|алергі*|аллерги*|давлени*|тиск|серце|сердц*|pregnan*|diabet*|allerg*|insarcinat*|terhes*|cukorbeteg*',
 smile:'улибк*|усмишк*|посмишк*|smile|zambet*|mosoly*',
 yes:'так|да|ага|угу|добре|хорошо|ок|окей|давай|хочу|yes|ok|okay|sure|da|igen'
};
// ---- процедури: назви позицій прайсу
const C=n=>Object.keys(ALL).filter(k=>n.test(k));
const E=[
 ['wisdom','мудрост*|мудрости|восьмерк*|висимк*|wisdom|de minte|bolcsesseg*',C(/мудрості/)],
 ['cyst','киста|кисту|кисти|резекц*|верхивк* корен*|cyst|chist|ciszta',C(/кісти/)],
 ['frenulum','уздечк*|вуздечк*|frenul*|fren|frenum',C(/вуздечки/)],
 ['implant','имплант*|implant*|вживити зуб|вставить зуб|вставити зуб|нема зуба|немае зуба|нет зуба|выпал зуб|випав зуб|missing tooth|hianyzik|lipsa dinte|поставить зуб|поставити зуб',C(/Імплантація/)],
 ['veneer','винир*|винер*|veneer*|fateta|fatete|hej',C(/Вінір/)],
 ['crown','коронк*|crown*|coroana|coroane|korona|koronk*',C(/[Кк]оронк/)],
 ['braces','брекет*|прикус*|риви зуби|нериви|крив*|ровные зуби|виривн*|выровн*|braces|bracket*|aparat dentar|fogszabalyz*|breket*|breket*',C(/брекети/)],
 ['trainer','трейнер*|trainer',C(/Трейнер/)],
 ['guard','капа|капу|капы|capa|gutiera|mouth guard',C(/^Капа/)],
 ['dentures','протез*|denture*|proteza|proteze|fogsor*|щелеп* вставн*|вставн* челюст*',C(/протез/i)],
 ['whitening','видбил*|отбел*|билиш*|белее|белизн*|whiten*|bleach*|albire|albi|fogfeherit*|vidbil*|otbel*',C(/Відбілювання/)],
 ['cleaning','чист*|гигиен*|гигиен*|камин*|камен*|налет*|наліт*|airflow|air flow|clean*|hygiene|scaling|detartraj|curatare|igieniz*|fogko*|fogtisztit*|chystk*|chistk*',C(/Чистка/)],
 ['jewelry','скайс*|стрази|стразы|прикрас*|украшен*|камушек|каминчик|swarovski|сваровск*|skyce|gem|bijuter*|fogekszer*',C(/Swarovski|Фіаніт|Золоті/)],
 ['sedation','седац*|наркоз*|закис|закиси|закису|веселящ*|звеселя*|уснуть|заснути|во сне|уви сни|sedat*|laughing gas|anesthesia|anesthetic|sedare|anestez*|altatas|kejgaz',C(/Седація|маска/)],
 ['canal','канал*|нерв*|пульпит*|периодонт*|ендодонт*|эндодонт*|root canal|endodont*|de canal|pulpit*|gyokerkezel*',C(/Ендодонтія|тимчасове лікування каналу|Пульпотомія|Білд/)],
 ['extraction','видал*|удал*|вирва*|вырва*|видерти|выдрать|вирвати|extract*|remove|removal|pull out|extractie|extrag|scoate|huzas|kihuz*|foghuzas|vydal*|udalit',C(/Видалення (молочного|постійного|зуба)/)],
 ['filling','пломб*|кариес*|кариес*|дирк*|дырк*|дупло|реставрац*|сколол*|отколол*|видколов*|зламав*|сломал*|filling*|cavity|caries|chipped|broken tooth|plomba|carie|obturatie|restaurare|tomes|szuvas*|lyuk*|letort|plomb*',C(/[Рр]еставрація|Пломбування/)],
 ['ct','томограф*|кт|3d снимок|3д|cbct|ct scan|tomograf*',C(/КТ/)],
 ['opg','панорам*|ортопантом*|опг|всих зубив снимок|снимок всех|panoramic|panorama*',C(/Ортопантомограма/)],
 ['xray','рентген*|снимок|снимки|снимка|знимок|знимки|знимка|xray|x ray|radiograf*|rontgen*',C(/Прицільний|Ортопантомограма|КТ/)],
 ['consult','консультац*|проверить|проверка|проверку|перевірити|перевірка|осмотр*|огляд*|подивитис*|посмотреть зуб|consult*|checkup|check up|konzultac*|vizsgalat',C(/Консультація/)]
];
const INT=Object.fromEntries(Object.entries(I).map(([k,v])=>[k,compile(v)]));
const ENT=E.map(([id,p,items])=>({id,pats:compile(p),items}));

// ---- мови
function detect(raw,prev){
 const t=raw.toLowerCase();
 if(/[а-яіїєґё]/.test(t)){
  const ru=(t.match(/[ыэъё]|(^|[^а-яіїєґё])(сколько|где|цена|стоит|можно|болит|здравствуйте|привет|спасибо|записаться|зуб болит|как|что|есть|ли|вы|у вас|мне|хочу записаться|ребенок|ребенку|больно|делаете|работаете)(?=$|[^а-яіїєґё])/g)||[]).length;
  const uk=(t.match(/[іїєґ]|(^|[^а-яіїєґё])(скільки|де|що|чи|як|ви|у вас|мені|дякую|болить|коштує|дитині|хочу записатись)(?=$|[^а-яіїєґё])/g)||[]).length;
  if(!uk&&/(ая|яя|ое|ые|ете|ите|тесь|юсь)(?=$|[^а-яіїєґё])|какие|какой|услуг|соедини|есть |нужн|лся|десн|меня|мне |зовут|красив|сегодня|пятниц|беремен|можно|длится|прием/.test(t))return 'ru';
  if(uk>ru)return 'uk';if(ru>uk)return 'ru';return prev==='ru'?'ru':'uk'}
 const n=' '+t.normalize('NFD').replace(/[\u0300-\u036f]/g,'')+' ';
 const score={ro:(n.match(/ (cat|pret|preturi|costa|unde|doare|dinte|dinti|buna|programare|vreau|multumesc|mersi|aveti|sunteti|pentru|copil|imi|ma|este|sunt|salut|adresa) /g)||[]).length+(/[ăâîșşțţ]/.test(t)?2:0),
  hu:(n.match(/ (mennyi|mennyibe|hol|fog|fogam|faj|szia|jo|napot|idopont|kerul|koszonom|vagytok|van|nem|egy|gyerek|arak|szeretnek|orvos) /g)||[]).length+(/[őűö]/.test(t)?2:0),
  en:(n.match(/ (the|is|are|how|much|where|what|my|i|do|you|price|tooth|teeth|hello|hi|please|can|have|want|book|thanks|thank|hurts|open) /g)||[]).length,
  tr:(n.match(/ (skilky|skilki|skolko|koshtu\w*|cina|tsina|bolyt|bolit|zub|zuby|pryvit|privet|zapys\w*|zapis\w*|adres|chystka|chistka|dyakuyu|spasibo|de vy|gde) /g)||[]).length};
 const best=Object.entries(score).sort((a,b)=>b[1]-a[1])[0];
 if(best[1]===0)return prev||(/^[a-z\s?!.,]+$/.test(t)?'en':'uk');
 return best[0]==='tr'?'uk':best[0]}

// ---- тексти
const T={
 uk:{cur:'грн',hi:'Вітаю! Чим допомогти: ціни, запис, адреси чи щось болить?',thx:'Будь ласка! Якщо буде ще запитання, пишіть.',bye:'До зустрічі! Гарного дня.',
  emergency:'Це може бути небезпечно. Телефонуйте 103 просто зараз, не чекайте відповіді в чаті.',
  meds:`Ліки та дози я не підказую: це має вирішувати лікар або фармацевт. Зателефонуйте нам: ${PHONE}. Якщо важко дихати чи ковтати, телефонуйте 103.`,
  pain:`Співчуваю. Діагноз у чаті поставити не можу, потрібен огляд. Найкраще зателефонувати: ${PHONE}. Якщо набрякло обличчя чи піднялася температура, не відкладайте.`,
  fear:'Це нормально, ви не одні. У клініці є поверхнева седація закисом азоту, а чи підійде вона вам, скаже лікар.',
  kids:'Так, дітей приймають дитячі стоматологи: Вахламова Дарія Олександрівна та Попович Селія Василівна.',
  address:'Маємо дві філії:\n• Верхнє Водяне, вул. Центральна, 3\n• Тячів, вул. Пруниці Андрія, 28, ЖК Skay Citi',
  hours:`Графік роботи не вказаний на сайті, тому краще уточнити: ${PHONE}.`,
  book:'Натисніть кнопку нижче: оберете філію, лікаря та зручний час.',
  phone:`Адміністратор: ${PHONE}. Також можна написати в Telegram.`,
  doctors:'Наші лікарі:\n• Намняк Іван Іванович: головний лікар, хірург-імплантолог\n• Намняк Андріана Михайлівна: ортодонт\n• Кіцера Руслана Юріївна: ендодонтист-терапевт\n• Ткач Тарас Йосипович: терапевт\n• Вахламова Дарія Олександрівна: терапевт, дитячий стоматолог\n• Попович Селія Василівна: терапевт, дитячий стоматолог',
  payment:`Умови оплати, знижок і розстрочки краще уточнити в адміністратора: ${PHONE}.`,
  services:'Робимо діагностику, гігієну, лікування під мікроскопом і каналів, хірургію та імплантацію, протезування, ортодонтію, лікування під седацією та скайси. Що вас цікавить?',
  duration:`Тривалість залежить від випадку, лікар скаже після огляду. Уточнити: ${PHONE}.`,
  which:'Залежить від процедури. Оберіть розділ нижче або напишіть, що потрібно: наприклад, «чистка», «пломба», «імплант».',
  after:'Точну вартість лікар назве після огляду.',
  unknown:`Не впевнений, що правильно зрозумів. Напишіть трохи інакше, оберіть тему нижче або зателефонуйте: ${PHONE}.`,
  sinus:`Так, клініка робить синус-ліфтинг і гінгівопластику. Ціни на сайті не вказані, уточніть: ${PHONE}.`,health:`Обов’язково скажіть про це лікарю ще до лікування. Зателефонуйте, щоб обговорити: ${PHONE}.`,smile:`Для гарної усмішки є чистка, відбілювання, вініри, брекети та скайси. Що вам ближче?`,
  b:{book:'Записатися',call:'Подзвонити',map1:'Маршрут: Верхнє Водяне',map2:'Маршрут: Тячів',tg:'Telegram',price:'Ціни',pain:'Болить зуб',addr:'Адреси',clean:'Чистка',fill:'Пломба',impl:'Імплант',rem:'Видалення',braces:'Брекети',crown:'Коронка'}},
 ru:{cur:'грн',hi:'Здравствуйте! Чем помочь: цены, запись, адреса или что-то болит?',thx:'Пожалуйста! Если будут вопросы, пишите.',bye:'До встречи! Хорошего дня.',
  emergency:'Это может быть опасно. Звоните 103 прямо сейчас, не ждите ответа в чате.',
  meds:`Лекарства и дозы я не подсказываю: это решает врач или фармацевт. Позвоните нам: ${PHONE}. Если трудно дышать или глотать, звоните 103.`,
  pain:`Сочувствую. Диагноз в чате поставить нельзя, нужен осмотр. Лучше позвонить: ${PHONE}. Если отекло лицо или поднялась температура, не откладывайте.`,
  fear:'Это нормально, вы не одни. В клинике есть поверхностная седация закисью азота, а подойдёт ли она вам, скажет врач.',
  kids:'Да, детей принимают детские стоматологи: Вахламова Дарья Александровна и Попович Селия Васильевна.',
  address:'У нас два филиала:\n• Верхнее Водяное, ул. Центральная, 3\n• Тячев, ул. Пруницы Андрея, 28, ЖК Skay Citi',
  hours:`График работы на сайте не указан, лучше уточнить: ${PHONE}.`,
  book:'Нажмите кнопку ниже: выберете филиал, врача и удобное время.',
  phone:`Администратор: ${PHONE}. Также можно написать в Telegram.`,
  doctors:'Наши врачи:\n• Намняк Иван Иванович: главный врач, хирург-имплантолог\n• Намняк Андриана Михайловна: ортодонт\n• Кицера Руслана Юрьевна: эндодонтист-терапевт\n• Ткач Тарас Иосифович: терапевт\n• Вахламова Дарья Александровна: терапевт, детский стоматолог\n• Попович Селия Васильевна: терапевт, детский стоматолог',
  payment:`Условия оплаты, скидки и рассрочку лучше уточнить у администратора: ${PHONE}.`,
  services:'Делаем диагностику, гигиену, лечение под микроскопом и каналов, хирургию и имплантацию, протезирование, ортодонтию, лечение под седацией и скайсы. Что вас интересует?',
  duration:`Длительность зависит от случая, врач скажет после осмотра. Уточнить: ${PHONE}.`,
  which:'Зависит от процедуры. Выберите раздел ниже или напишите, что нужно: например, «чистка», «пломба», «имплант».',
  after:'Точную стоимость врач назовёт после осмотра.',
  unknown:`Не уверен, что правильно понял. Напишите немного иначе, выберите тему ниже или позвоните: ${PHONE}.`,
  sinus:`Да, клиника делает синус-лифтинг и гингивопластику. Цены на сайте не указаны, уточните: ${PHONE}.`,health:`Обязательно скажите об этом врачу ещё до лечения. Позвоните, чтобы обсудить: ${PHONE}.`,smile:`Для красивой улыбки есть чистка, отбеливание, виниры, брекеты и скайсы. Что вам ближе?`,
  b:{book:'Записаться',call:'Позвонить',map1:'Маршрут: Верхнее Водяное',map2:'Маршрут: Тячев',tg:'Telegram',price:'Цены',pain:'Болит зуб',addr:'Адреса',clean:'Чистка',fill:'Пломба',impl:'Имплант',rem:'Удаление',braces:'Брекеты',crown:'Коронка'}},
 en:{cur:'UAH',hi:'Hello! How can I help: prices, booking, addresses, or does something hurt?',thx:'You are welcome! Ask me anything else.',bye:'See you! Have a nice day.',
  emergency:'This can be dangerous. Call 112 (or 103) right now, do not wait for a chat reply.',
  meds:`I can't advise on medicines or doses: ask a doctor or pharmacist. Call us: ${PHONE}. If it is hard to breathe or swallow, call 112.`,
  pain:`Sorry to hear that. I can't diagnose in a chat, you need an examination. Please call ${PHONE}. If your face is swollen or you have a fever, don't wait.`,
  fear:"That's normal. The clinic offers light sedation with nitrous oxide; a doctor will say whether it suits you.",
  kids:'Yes, two paediatric dentists see children: Dariia Vakhlamova and Seliia Popovych.',
  address:'We have two clinics:\n• Verkhnie Vodiane, 3 Tsentralna St\n• Tiachiv, 28 Prunytsi Andriia St, Skay Citi',
  hours:`Opening hours are not listed on the website. Please call ${PHONE}.`,
  book:'Tap the button below to choose a clinic, a doctor and a time.',
  phone:`Reception: ${PHONE}. You can also write on Telegram.`,
  doctors:'Our doctors:\n• Ivan Namniak: head doctor, implant surgeon\n• Andriana Namniak: orthodontist\n• Ruslana Kitsera: endodontist\n• Taras Tkach: general dentist\n• Dariia Vakhlamova: general and paediatric dentist\n• Seliia Popovych: general and paediatric dentist',
  payment:`Please ask reception about payment, discounts and instalments: ${PHONE}.`,
  services:'Diagnostics, hygiene, microscope and root canal treatment, surgery and implants, prosthetics, orthodontics, sedation and tooth jewellery. What are you interested in?',
  duration:`It depends on the case; the doctor will tell you after an examination. Call ${PHONE}.`,
  which:'It depends on the treatment. Choose below or type what you need, e.g. "cleaning", "filling", "implant".',
  after:'The doctor confirms the exact price after an examination.',
  unknown:`I'm not sure I understood. Try other words, pick a topic below or call ${PHONE}.`,
  sinus:`Yes, the clinic does sinus lifts and gingivoplasty. Prices are not listed, please call ${PHONE}.`,health:`Be sure to tell the doctor before any treatment. Call to discuss: ${PHONE}.`,smile:`For your smile: cleaning, whitening, veneers, braces and tooth jewellery. What suits you?`,
  b:{book:'Book a visit',call:'Call',map1:'Route: Verkhnie Vodiane',map2:'Route: Tiachiv',tg:'Telegram',price:'Prices',pain:'Toothache',addr:'Addresses',clean:'Cleaning',fill:'Filling',impl:'Implant',rem:'Extraction',braces:'Braces',crown:'Crown'}},
 ro:{cur:'UAH',hi:'Bună ziua! Cu ce vă ajut: prețuri, programare, adrese sau vă doare ceva?',thx:'Cu plăcere! Mai întrebați-mă orice.',bye:'La revedere! O zi frumoasă.',
  emergency:'Poate fi periculos. Sunați acum la 112 (sau 103), nu așteptați răspunsul din chat.',
  meds:`Nu pot recomanda medicamente sau doze: întrebați medicul sau farmacistul. Sunați-ne: ${PHONE}. Dacă respirați sau înghițiți greu, sunați la 112.`,
  pain:`Îmi pare rău. Nu pot pune un diagnostic în chat, e nevoie de un consult. Sunați la ${PHONE}. Dacă fața e umflată sau aveți febră, nu amânați.`,
  fear:'E normal. Clinica oferă sedare ușoară cu protoxid de azot; medicul vă spune dacă vi se potrivește.',
  kids:'Da, copiii sunt primiți de doi stomatologi pediatri: Daria Vahlamova și Selia Popovîci.',
  address:'Avem două clinici:\n• Verhnie Vodiane, str. Țentralna, 3\n• Teaciv, str. Prunîți Andria, 28, Skay Citi',
  hours:`Programul nu este afișat pe site. Sunați la ${PHONE}.`,
  book:'Apăsați butonul de mai jos pentru a alege clinica, medicul și ora.',
  phone:`Recepție: ${PHONE}. Ne puteți scrie și pe Telegram.`,
  doctors:'Medicii noștri:\n• Ivan Namniak: medic-șef, chirurg implantolog\n• Andriana Namniak: ortodont\n• Ruslana Chițera: endodont\n• Taras Tkaci: stomatolog\n• Daria Vahlamova: stomatolog, pediatru\n• Selia Popovîci: stomatolog, pediatru',
  payment:`Despre plată, reduceri și rate întrebați la recepție: ${PHONE}.`,
  services:'Diagnostic, igienizare, tratament la microscop și de canal, chirurgie și implanturi, protetică, ortodonție, sedare și bijuterii dentare. Ce vă interesează?',
  duration:`Depinde de caz; medicul vă spune după consult. Sunați la ${PHONE}.`,
  which:'Depinde de procedură. Alegeți mai jos sau scrieți ce aveți nevoie: „detartraj”, „plombă”, „implant”.',
  after:'Prețul exact îl spune medicul după consult.',
  unknown:`Nu sunt sigur că am înțeles. Reformulați, alegeți o temă sau sunați la ${PHONE}.`,
  sinus:`Da, clinica face sinus lifting și gingivoplastie. Prețurile nu sunt afișate, sunați la ${PHONE}.`,health:`Spuneți neapărat medicului înainte de tratament. Sunați: ${PHONE}.`,smile:`Pentru un zâmbet frumos: detartraj, albire, fațete, aparat dentar și bijuterii dentare. Ce vă interesează?`,
  b:{book:'Programare',call:'Sună',map1:'Traseu: Verhnie Vodiane',map2:'Traseu: Teaciv',tg:'Telegram',price:'Prețuri',pain:'Mă doare un dinte',addr:'Adrese',clean:'Detartraj',fill:'Plombă',impl:'Implant',rem:'Extracție',braces:'Aparat dentar',crown:'Coroană'}},
 hu:{cur:'UAH',hi:'Jó napot! Miben segíthetek: árak, időpont, címek, vagy fáj valami?',thx:'Szívesen! Kérdezzen bátran.',bye:'Viszontlátásra!',
  emergency:'Ez veszélyes lehet. Hívja most a 112-t (vagy 103), ne várjon a chat válaszára.',
  meds:`Gyógyszert és adagot nem javasolhatok: kérdezzen orvost vagy gyógyszerészt. Hívjon minket: ${PHONE}. Ha nehezen lélegzik vagy nyel, hívja a 112-t.`,
  pain:`Sajnálom. A chatben nem állíthatok fel diagnózist, vizsgálat kell. Hívja: ${PHONE}. Ha feldagadt az arca vagy lázas, ne várjon.`,
  fear:'Ez természetes. A rendelőben enyhe nitrogén-oxidulos szedáció is elérhető; az orvos megmondja, alkalmas-e Önnek.',
  kids:'Igen, két gyermekfogorvos fogadja a gyerekeket: Darija Vahlamova és Szelija Popovics.',
  address:'Két rendelőnk van:\n• Felsőapsa (Verhnye Vodjane), Centralna u. 3\n• Técső (Tyacsiv), Prunyici Andrija u. 28, Skay Citi',
  hours:`A nyitvatartás nem szerepel az oldalon. Hívja: ${PHONE}.`,
  book:'Az alábbi gombbal választhat rendelőt, orvost és időpontot.',
  phone:`Recepció: ${PHONE}. Telegramon is írhat.`,
  doctors:'Orvosaink:\n• Ivan Namnyak: vezető orvos, implantológus sebész\n• Andriana Namnyak: fogszabályozó szakorvos\n• Ruszlana Kicera: endodontus\n• Tarasz Tkacs: fogorvos\n• Darija Vahlamova: fogorvos, gyermekfogorvos\n• Szelija Popovics: fogorvos, gyermekfogorvos',
  payment:`A fizetésről, kedvezményről és részletfizetésről a recepción érdeklődjön: ${PHONE}.`,
  services:'Diagnosztika, fogtisztítás, mikroszkópos és gyökérkezelés, sebészet és implantáció, fogpótlás, fogszabályozás, szedáció és fogékszer. Mi érdekli?',
  duration:`Az esettől függ; az orvos a vizsgálat után megmondja. Hívja: ${PHONE}.`,
  which:'A kezeléstől függ. Válasszon lent, vagy írja le: „fogtisztítás”, „tömés”, „implantátum”.',
  after:'A pontos árat az orvos a vizsgálat után mondja meg.',
  unknown:`Nem biztos, hogy jól értettem. Fogalmazza meg másként, válasszon témát, vagy hívja: ${PHONE}.`,
  sinus:`Igen, a rendelő végez arcüregemelést és ínyplasztikát. Az ár nincs feltüntetve, hívja: ${PHONE}.`,health:`Kezelés előtt mindenképpen mondja el az orvosnak. Hívjon: ${PHONE}.`,smile:`A szép mosolyért: fogtisztítás, fehérítés, héj, fogszabályozó és fogékszer. Melyik érdekli?`,
  b:{book:'Időpontfoglalás',call:'Hívás',map1:'Útvonal: Felsőapsa',map2:'Útvonal: Técső',tg:'Telegram',price:'Árak',pain:'Fáj a fogam',addr:'Címek',clean:'Fogtisztítás',fill:'Tömés',impl:'Implantátum',rem:'Húzás',braces:'Fogszabályzó',crown:'Korona'}}
};
const L={ // назви процедур
 wisdom:['Видалення зуба мудрості','Удаление зуба мудрости','Wisdom tooth removal','Extracția molarului de minte','Bölcsességfog eltávolítása'],
 cyst:['Видалення кісти','Удаление кисты','Cyst removal','Îndepărtarea chistului','Ciszta eltávolítása'],
 frenulum:['Корекція вуздечки','Коррекция уздечки','Frenulum correction','Corectarea frenului','Fogínyfék korrekció'],
 implant:['Імплантація','Имплантация','Implant','Implant','Implantátum'],veneer:['Вініри','Виниры','Veneer','Fațetă','Héj'],
 crown:['Коронки','Коронки','Crown','Coroană','Korona'],braces:['Брекети (1 щелепа)','Брекеты (1 челюсть)','Braces (1 jaw)','Aparat dentar (1 arcadă)','Fogszabályzó (1 állcsont)'],
 trainer:['Трейнер','Трейнер','Trainer','Trainer ortodontic','Tréner'],guard:['Капа','Капа','Mouth guard','Gutieră','Fogvédő sín'],
 dentures:['Протези','Протезы','Dentures','Proteză','Fogsor'],whitening:['Відбілювання','Отбеливание','Whitening','Albire','Fogfehérítés'],
 cleaning:['Професійна чистка','Профессиональная чистка','Professional cleaning','Igienizare profesională','Professzionális fogtisztítás'],
 jewelry:['Скайси','Скайсы','Tooth jewellery','Bijuterii dentare','Fogékszer'],sedation:['Седація','Седация','Sedation','Sedare','Szedáció'],
 canal:['Лікування каналів','Лечение каналов','Root canal treatment','Tratament de canal','Gyökérkezelés'],extraction:['Видалення зуба','Удаление зуба','Tooth extraction','Extracție','Foghúzás'],
 filling:['Пломба та реставрація','Пломба и реставрация','Filling and restoration','Plombă și restaurare','Tömés és restaurálás'],
 ct:['КТ-томографія','КТ-томография','CT scan','Tomografie CT','CT felvétel'],opg:['Панорамний знімок','Панорамный снимок','Panoramic X-ray','Radiografie panoramică','Panorámaröntgen'],
 xray:['Рентген','Рентген','X-ray','Radiografie','Röntgen'],consult:['Консультація','Консультация','Consultation','Consultație','Konzultáció']};
const LI={uk:0,ru:1,en:2,ro:3,hu:4};
const num=s=>s.split('–').map(x=>+x.replace(/\D/g,''));
const fmt=x=>String(x).replace(/\B(?=(\d{3})+$)/g,' ');
function priceText(e,lang,words){
 const t=T[lang];let items=e.items;
 // уточнення в тому ж повідомленні
 const q=words.join(' ').normalize('NFC');
 const narrow=(re,word)=>{if(re.test(q)){const f=items.filter(k=>word.test(k));if(f.length)items=f}};
 narrow(/молочн|milk|baby tooth|de lapte|tejfog/,/молочн/i);
 narrow(/циркон|zircon|cirkon/,/[Цц]ирконі/);narrow(/керамич|ceramic|keramia/,e.id==='braces'?/керамічні/:/керам/);
 narrow(/металокерам|metalloceram/,/Металокерам/);narrow(/металев|металлич|metal/,e.id==='braces'?/металеві/:/Метал/);
 narrow(/сапфир|sapphire|safir|zafir/,/сапфір/);narrow(/straumann|штрауман/,/Straumann/);narrow(/neodent|неодент/,/Neodent/);
 narrow(/моляр|molar|жувальн|жевательн/,/моляра/);narrow(/премоляр|premolar/,/премоляра/);narrow(/передн|front|frontal/,/[Пп]ередні|різця/);
 const label=L[e.id][LI[lang]];
 if(lang==='uk'||items.length===1)return (lang==='uk'?items.map(k=>`• ${k}: ${ALL[k]} грн`).join('\n'):`${label}: ${ALL[items[0]]} ${t.cur}`);
 const v=items.flatMap(k=>num(ALL[k])),a=Math.min(...v),b=Math.max(...v);
 return `${label}: ${a===b?fmt(a):fmt(a)+'–'+fmt(b)} ${t.cur}`}

const U={
 uk:[`Набряк або температура потребують уваги одразу. Зателефонуйте зараз: ${PHONE}. Якщо важко дихати чи ковтати, телефонуйте 103.`,`Щоб скасувати чи перенести запис, зателефонуйте: ${PHONE}.`,`Про паркування на сайті нічого не сказано, уточніть телефоном: ${PHONE}.`,`Зламаний зуб краще показати лікарю якнайшвидше, зателефонуйте: ${PHONE}.`],
 ru:[`Отёк или температура требуют внимания сразу. Позвоните сейчас: ${PHONE}. Если трудно дышать или глотать, звоните 103.`,`Чтобы отменить или перенести запись, позвоните: ${PHONE}.`,`О парковке на сайте ничего не сказано, уточните по телефону: ${PHONE}.`,`Сломанный зуб лучше показать врачу как можно скорее, позвоните: ${PHONE}.`],
 en:[`Swelling or fever needs attention right away. Please call now: ${PHONE}. If it is hard to breathe or swallow, call 103 or 112.`,`To cancel or move a visit, please call ${PHONE}.`,`The website says nothing about parking, please ask by phone: ${PHONE}.`,`A broken tooth should be seen as soon as possible, please call ${PHONE}.`],
 ro:[`Umflătura sau febra cer atenție imediată. Sunați acum: ${PHONE}. Dacă respirați sau înghițiți greu, sunați la 112.`,`Pentru a anula sau muta programarea, sunați la ${PHONE}.`,`Site-ul nu spune nimic despre parcare, întrebați la telefon: ${PHONE}.`,`Un dinte rupt trebuie văzut cât mai repede, sunați la ${PHONE}.`],
 hu:[`A duzzanat vagy láz azonnali figyelmet igényel. Hívjon most: ${PHONE}. Ha nehezen lélegzik vagy nyel, hívja a 112-t.`,`Az időpont lemondásához vagy módosításához hívja: ${PHONE}.`,`A parkolásról a honlap nem ír, kérdezze meg telefonon: ${PHONE}.`,`A törött fogat minél előbb meg kell mutatni, hívja: ${PHONE}.`]};
const ctx={lang:null,ent:null};
function reply(raw){
 const lang=detect(raw,ctx.lang);ctx.lang=lang;const t=T[lang],b=t.b;
 const words=fold(raw).replace(/[^a-zа-я0-9]+/g,' ').trim().split(' ').filter(Boolean);
 // «не болить», «не боюсь», «doesn't hurt»: заперечення знімає біль і страх
 const NEG=/^(не|not|no|dont|doesnt|nu|nem|ne)$/;let negated=false;
 const plain=words.filter((w,i)=>{const neg=NEG.test(words[i-1]||'')&&(has(INT.pain,[w])||has(INT.fear,[w]));if(neg)negated=true;return !neg});
 const is=k=>has(INT[k],k==='pain'||k==='fear'?plain:words);
 const low=raw.toLowerCase();
 const chip=(k,say)=>({type:'say',label:b[k],say:say||b[k]});
 const book={type:'book',label:b.book},call={type:'call',label:b.call};
 const out=(text,actions=[],extra={})=>({text,actions,lang,...extra});
 const menu=[chip('price'),chip('pain'),chip('addr'),book];
 if(!words.length)return out(t.unknown,menu,{unknown:true});
 if(is('emergency'))return out(t.emergency,[{type:'sos',label:'103'},call]);
 // набряк чи температура: спершу дзвонити, без прайсу
 if(/температур|лихоман|жар\b|опух|отек|отёк|набряк|флюс|fever|swollen|swelling|febr|umflat|l[aá]z|dagad|duzzad/.test(low)&&!/(^|\s)(не|нет|нема|немає|no|not)\s+(температур|опух|отек|набряк|fever|swell)/.test(low))return out(U[lang][0],[call]);
 if(/отмен|скасу|відмін|перенес|cancel|reschedul|anula|lemond/.test(low))return out(U[lang][1],[call]);
 if(/парков|паркінг|parking|parcare|parkol/.test(low))return out(U[lang][2],[call]);
 let ents=ENT.filter(e=>has(e.pats,words));
 if(negated&&!ents.length)ents=ENT.filter(e=>e.id==='consult');
 const ids=ents.map(e=>e.id);
 // «видалити зуб мудрості», «видалити кісту»: вужча процедура важливіша
 if(ids.includes('wisdom')||ids.includes('cyst'))ents=ents.filter(e=>e.id!=='extraction');
 if(ids.includes('filling')&&/випал|выпал|отпал|відпал/i.test(raw))ents=ents.filter(e=>e.id!=='extraction'&&e.id!=='implant');
 if(ids.includes('canal'))ents=ents.filter(e=>e.id!=='filling');
 if(ids.includes('opg')||ids.includes('ct'))ents=ents.filter(e=>e.id!=='xray');
 ents=ents.slice(0,3);
 const price=is('price')&&!is('hours')&&!is('duration');
 if(is('meds'))return out(t.meds,[call,book]);
 const parts=[];let actions=[];
 if(is('health')){parts.push(t.health);actions=[call,book]}
 if(is('sinus')){parts.push(t.sinus);actions=[call,book]}
 if(is('smile')&&!ents.length){parts.push(t.smile);actions=[chip('clean'),chip('braces'),book]}
 if(/сломал|зламав|зламал|отколол|відколол|видколов|сколол|выбил|вибив|broke|chipped|knocked out|rupt|letort|eltort/.test(low)){parts.push(U[lang][3]);actions=[call,book]}
 if(is('pain')){parts.push(t.pain);actions=[call,book]}
 if(is('fear')){parts.push(t.fear);ents=ents.filter(e=>e.id!=='sedation');parts.push(priceText(ENT.find(e=>e.id==='sedation'),lang,[]));actions=[book,call]}
 if(ents.length){ctx.ent=ents[0];parts.push(ents.map(e=>priceText(e,lang,words)).join('\n'));parts.push(t.after);actions=[book,call]}
 else if(price&&!parts.length){
  if(ctx.ent&&words.length<=3&&!is('services')){parts.push(priceText(ctx.ent,lang,words),t.after);actions=[book,call]}
  else return out(t.which,[chip('clean'),chip('fill'),chip('impl'),chip('rem'),chip('braces'),chip('crown')])}
 if(is('kids')&&!price&&!ents.length){parts.push(t.kids);actions=[book,call]}
 if(is('address')){parts.push(t.address);actions=[{type:'link',label:b.map1,href:'https://goo.gl/maps/VqTLWfmrYcXVM89u8'},{type:'link',label:b.map2,href:'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent('Тячів, вул. Пруниці Андрія, 28')}]}
 if(is('payment')){parts.push(t.payment);actions=[call]}
 else if(is('hours')&&!(is('doctors')&&!/график|графік|скольк|скільк|выходн|вихідн|суббот|субот|недел|неділ/i.test(raw))){parts.push(t.hours);actions=[call]}
 if(is('duration')&&!parts.includes(t.hours)){parts.push(t.duration);actions=[call,book]}
 if(is('doctors')&&!parts.length){parts.push(t.doctors);actions=[book]}
 if(is('book')&&!parts.includes(t.kids)){parts.push(t.book);actions=[book,call]}
 if(is('phone')&&!parts.length){parts.push(t.phone);actions=[call,{type:'link',label:b.tg,href:'https://t.me/namnyakdentaloffice'}]}
 if(is('services')&&!parts.length){parts.push(t.services);actions=[chip('price'),book]}
 if(parts.length)return out([...new Set(parts)].join('\n\n'),actions);
 if(is('thanks'))return out(t.thx);
 if(is('bye'))return out(t.bye);
 if(is('greet'))return out(t.hi,menu);
 if(is('yes')&&words.length<=2)return out(t.book,[book,call]);
 return out(t.unknown,menu,{unknown:true});
}
return {reply,reset(){ctx.lang=null;ctx.ent=null}};
}
if(typeof module!=='undefined')module.exports=createBot;
