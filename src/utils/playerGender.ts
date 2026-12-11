import { PlayerGender, SpouseType } from '../types/game';

const FEMALE_NAMES = new Set([
  'ada', 'afife', 'ahsen', 'ajda', 'alev', 'aleyna', 'almila', 'arzu', 'asli', 'aslihan',
  'asude', 'asuman', 'ayla', 'aylin', 'aynur', 'aysel', 'aysen', 'aysu', 'aysun', 'ayse',
  'aysegul', 'ayten', 'azra', 'bahar', 'banu', 'basak', 'begum', 'belgin', 'belkis', 'bengu',
  'beril', 'berna', 'berrak', 'beste', 'betul', 'beyza', 'bihter', 'bilge', 'birgul', 'bircan',
  'buket', 'burcu', 'burcin', 'buse', 'busra', 'canan', 'cansel', 'cansu', 'cemile', 'cemre',
  'ceren', 'ceyda', 'ceylan', 'cigdem', 'damla', 'defne', 'demet', 'deniz', 'derya', 'didem',
  'dilara', 'dilay', 'dilek', 'doga', 'done', 'duygu', 'ebru', 'ece', 'ecem', 'eda', 'efsun',
  'ela', 'elif', 'elmas', 'elvan', 'emel', 'emine', 'esma', 'esra', 'eylem', 'eylul', 'ezgi',
  'fadime', 'fatma', 'fatos', 'feray', 'ferda', 'feride', 'feyza', 'fidan', 'figen', 'filiz',
  'fulya', 'funda', 'gamze', 'gizem', 'gonca', 'gozde', 'gul', 'gulay', 'gulbahar', 'gulcan',
  'gulden', 'guler', 'gulfem', 'gulhan', 'gulin', 'gulistan', 'gulizar', 'gullu', 'gulnaz',
  'gulnur', 'gulsah', 'gulsen', 'gulten', 'gulsum', 'gunay', 'gunes', 'hacer', 'hafize', 'hale',
  'halide', 'halime', 'handan', 'hande', 'hanife', 'hasibe', 'hatice', 'havva', 'hayal',
  'hayriye', 'hazal', 'hazan', 'hilal', 'hulya', 'humeyra', 'icim', 'iklim', 'ilayda', 'ilknur',
  'inci', 'ipek', 'irem', 'irmak', 'jale', 'julide', 'kader', 'kamile', 'kardelen', 'kevser',
  'kymet', 'kiymet', 'kubra', 'lale', 'latife', 'leman', 'leyla', 'makbule', 'mehtap', 'melahat',
  'melda', 'melek', 'meliha', 'melike', 'melis', 'melisa', 'meltem', 'menekse', 'meral',
  'merve', 'meryem', 'mihriban', 'mine', 'miray', 'mualla', 'muazzez', 'muge', 'mukaddes',
  'munevver', 'muzeyyen', 'naciye', 'nalan', 'naz', 'nazan', 'nazife', 'nazli', 'nebahat',
  'necla', 'nefes', 'nehir', 'neriman', 'nermin', 'neslihan', 'nesrin', 'nese', 'neva', 'nevin',
  'nevra', 'nida', 'nigar', 'nihal', 'nihan', 'nil', 'nilay', 'nilgun', 'nilufer', 'nimet',
  'nisa', 'nur', 'nuran', 'nuray', 'nurcan', 'nurdan', 'nurgul', 'nurhan', 'nursel', 'nursen',
  'nurten', 'oyku', 'ozge', 'ozlem', 'oznur', 'pakize', 'pelin', 'pelinsu', 'perihan', 'pinar',
  'piril', 'rabia', 'rahime', 'rana', 'raziye', 'remziye', 'reyhan', 'rukiye', 'ruya', 'saadet',
  'sabiha', 'sabriye', 'sadiye', 'safiye', 'sahra', 'saliha', 'sanem', 'sebnem', 'secil',
  'seda', 'sedef', 'seher', 'selda', 'selen', 'selin', 'selma', 'selvi', 'sema', 'semiha',
  'semra', 'sena', 'serap', 'serpil', 'sevcan', 'sevda', 'sevgi', 'sevil', 'sevilay', 'sevim',
  'sevval', 'seyma', 'sezen', 'sezin', 'sibel', 'sila', 'simge', 'sinem', 'solmaz', 'songul',
  'su', 'sude', 'sudem', 'suheyla', 'sukran', 'sule', 'sultana', 'sumeyye', 'sunay', 'suzanne',
  'suzan', 'tansu', 'tuba', 'tugba', 'tugce', 'tulay', 'turkan', 'ulku', 'ummu', 'ummugulsum',
  'unze', 'vildan', 'yagmur', 'yaren', 'yasemin', 'yelda', 'yeliz', 'yesim', 'yeter', 'yildiz',
  'yonca', 'yuksel', 'zehra', 'zeliha', 'zerrin', 'zeynep', 'zuhal', 'zumra', 'zumrut',
]);

const MALE_NAMES = new Set([
  'abdullah', 'abdurrahman', 'adem', 'adil', 'adnan', 'ahmet', 'akif', 'akin', 'alaattin',
  'ali', 'alican', 'alihan', 'alp', 'alpaslan', 'alper', 'alperen', 'altan', 'altay', 'anil',
  'arda', 'arif', 'arman', 'arslan', 'asaf', 'asim', 'aslan', 'ata', 'atakan', 'atila',
  'atilla', 'aybars', 'ayberk', 'aydin', 'ayhan', 'aykut', 'aytac', 'azem', 'aziz', 'azmi',
  'bahadir', 'bahattin', 'bahtiyar', 'baki', 'barbaros', 'baris', 'bartu', 'batuhan', 'bayram',
  'bedirhan', 'behcet', 'bekir', 'berat', 'berk', 'berkan', 'berkay', 'besim', 'beytullah',
  'bilal', 'birol', 'bora', 'bulent', 'bunyamin', 'burak', 'burhan', 'cafer', 'cahit', 'can',
  'caner', 'celal', 'celil', 'cem', 'cemal', 'cemil', 'cengiz', 'cengizhan', 'cevdet', 'ceyhun',
  'cihan', 'cihat', 'coskun', 'cuma', 'cumhur', 'cuneyt', 'cagatay', 'cagdas', 'caglar',
  'cagri', 'cetin', 'davut', 'demir', 'dervis', 'devlet', 'devrim', 'dogan', 'dogukan', 'doruk',
  'duran', 'durmus', 'dursun', 'ebubekir', 'ecvet', 'edip', 'efe', 'efekan', 'egemen', 'ekrem',
  'emin', 'emir', 'emirhan', 'emrah', 'emre', 'emrullah', 'ender', 'enes', 'engin', 'enver',
  'eray', 'ercan', 'ercument', 'erdal', 'erdem', 'erdi', 'erdinc', 'erdogan', 'eren', 'ergun',
  'erhan', 'erkan', 'erman', 'erol', 'ersin', 'ertan', 'ertugrul', 'esat', 'esref', 'ethem',
  'evren', 'eyup', 'fahrettin', 'fahri', 'faik', 'faruk', 'fatih', 'fehmi', 'ferdi', 'ferhat',
  'feridun', 'ferit', 'fethi', 'fevzi', 'feyyaz', 'fikret', 'fikri', 'firat', 'fuat', 'furkan',
  'galip', 'gazi', 'gencay', 'giray', 'gokhan', 'gokmen', 'goksel', 'gokturk', 'gungor',
  'gurcan', 'gurhan', 'gurkan', 'guven', 'habib', 'haci', 'hakan', 'hakki', 'haldun', 'halil',
  'halim', 'halis', 'halit', 'haluk', 'hamdi', 'hamdullah', 'hamit', 'hamza', 'hanifi',
  'harun', 'hasan', 'hasim', 'hayati', 'haydar', 'hayrettin', 'hayri', 'hidayet', 'hikmet',
  'hilmi', 'huseyin', 'husnu', 'ibrahim', 'idris', 'ihsan', 'ilhan', 'ilker', 'ilyas', 'imran',
  'inanc', 'irfan', 'isa', 'ishak', 'iskender', 'islam', 'ismail', 'ismet', 'izzet', 'kaan',
  'kadir', 'kadri', 'kahraman', 'kamil', 'kasim', 'kaya', 'kazim', 'kemal', 'kenan', 'kerem',
  'kerim', 'kilic', 'kivanc', 'koray', 'korkut', 'koksal', 'kubilay', 'kudret', 'kursat',
  'levent', 'lokman', 'lutfi', 'lutfullah', 'mahir', 'mahmut', 'malik', 'mazhar', 'mecit',
  'mehmet', 'melih', 'memduh', 'menderes', 'mert', 'mertcan', 'mesut', 'mete', 'metehan',
  'metin', 'mevlut', 'mikail', 'mithat', 'muammer', 'muhammed', 'muhammet', 'muharrem',
  'muhsin', 'muhtesem', 'murat', 'musa', 'mustafa', 'muzaffer', 'mucahit', 'mumin', 'munir',
  'muslum', 'naci', 'nadir', 'naim', 'namik', 'nazim', 'necati', 'necdet', 'necip', 'nedim',
  'nehat', 'nihat', 'niyazi', 'nuh', 'numan', 'nurettin', 'nuri', 'nusret', 'oguz', 'oguzhan',
  'okan', 'oktay', 'olcay', 'omer', 'omur', 'onur', 'orhan', 'orkun', 'osman', 'ozan',
  'ozcan', 'ozgur', 'ozkan', 'poyraz', 'ragip', 'rahim', 'rahmi', 'ramazan', 'rasim', 'rasit',
  'rauf', 'recai', 'recep', 'refik', 'reha', 'remzi', 'resat', 'resul', 'ridvan', 'rifat',
  'riza', 'ruhi', 'rustu', 'sabahattin', 'sabri', 'sadik', 'sadi', 'sadullah', 'saffet',
  'said', 'sait', 'salih', 'salim', 'samet', 'sami', 'savas', 'sebahattin', 'sedat', 'sefa',
  'sefer', 'selahattin', 'selcuk', 'selim', 'semih', 'sercan', 'serdar', 'serhat', 'serkan',
  'servet', 'seyfettin', 'seyfi', 'seyit', 'sezai', 'sezgin', 'siddik', 'sinan', 'soner',
  'suat', 'suha', 'suleyman', 'saban', 'safak', 'sahin', 'sakir', 'sener', 'senol', 'seref',
  'sukru', 'taha', 'tahir', 'tahsin', 'talat', 'talha', 'tamer', 'taner', 'tarik', 'tarkan',
  'tayfun', 'taylan', 'tekin', 'temel', 'teoman', 'tevfik', 'timur', 'tolga', 'tolgahan',
  'tufan', 'tugrul', 'tuna', 'tunc', 'tuncay', 'turan', 'turgay', 'turgut', 'turkay', 'ufuk',
  'ugur', 'ugurcan', 'ulas', 'ulvi', 'umit', 'umut', 'unal', 'vahap', 'vahdet', 'vedat',
  'vehbi', 'veli', 'veysel', 'volkan', 'yahya', 'yakup', 'yalcin', 'yalin', 'yaman', 'yasin',
  'yasar', 'yavuz', 'yekta', 'yener', 'yigit', 'yilmaz', 'yunus', 'yusuf', 'zafer', 'zeki',
  'zihni', 'ziya', 'zubeyir', 'zulfu',
]);

function normalizeTurkishAscii(input: string): string {
  return input
    .toLocaleLowerCase('tr-TR')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/i̇/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z\s]/g, ' ')
    .trim();
}

export function inferGenderFromTurkishName(rawName: string): PlayerGender {
  const normalized = normalizeTurkishAscii(rawName);
  if (!normalized) return 'male';

  const tokens = normalized.split(/\s+/).filter(Boolean);
  for (const token of tokens) {
    if (FEMALE_NAMES.has(token)) return 'female';
    if (MALE_NAMES.has(token)) return 'male';
  }

  const first = tokens[0] ?? '';
  if (
    first.endsWith('gul') ||
    first.endsWith('nur') ||
    first.endsWith('naz') ||
    first.endsWith('su') ||
    first.endsWith('nisa') ||
    first.endsWith('iye')
  ) {
    return 'female';
  }
  if (
    first.endsWith('han') ||
    first.endsWith('bey') ||
    first.endsWith('alp') ||
    first.endsWith('can') ||
    first.endsWith('emir')
  ) {
    return 'male';
  }

  return 'male';
}

export function getAllowedSpouseForGender(gender: PlayerGender): SpouseType {
  return gender === 'female' ? 'kumarbaz' : 'kokos';
}
