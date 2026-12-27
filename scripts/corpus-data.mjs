// 单一真源：《薄伽梵歌》核心偈颂、词义、速查参考数据
// 所有天城体由 scripts/build-web-data.mjs 调用 docs/iast.js 自动转写校验

export const VERSES_RAW = [
  {
    id: '1.1',
    speaker: 'dhṛtarāṣṭra uvāca',
    speakerZh: '持国王问',
    meter: 'Anuṣṭubh · 4×8',
    lines: [
      'dharmakṣetre kurukṣetre samavetā yuyutsavaḥ |',
      'māmakāḥ pāṇḍavāś caiva kim akurvata sañjaya ||'
    ],
    padaccheda: [
      { iast: 'dharma-kṣetre', gloss: '法之原野，处格单数（kṣetra 中性 -e）' },
      { iast: 'kuru-kṣetre', gloss: '俱卢之野，处格单数（-e）' },
      { iast: 'samavetāḥ', gloss: '云集者，主格复数阳性（sam-ava-√i 过去分词）' },
      { iast: 'yuyutsavaḥ', gloss: '欲战者，主格复数阳性（√yudh 意欲词干 yuyutsu）' },
      { iast: 'māmakāḥ', gloss: '我之子辈，主格复数阳性' },
      { iast: 'pāṇḍavāḥ', gloss: '般度族诸子，主格复数阳性（pāṇḍava）' },
      { iast: 'ca', gloss: '与、及（不变词，与 eva 连声成 caiva）' },
      { iast: 'eva', gloss: '亦、正（强调不变词）' },
      { iast: 'kim', gloss: '何、什么（疑问代词宾格中性）' },
      { iast: 'akurvata', gloss: '作了、行了（√kṛ 过去未完成时 3pl. 中间态）' },
      { iast: 'sañjaya', gloss: '三阇耶啊！（呼格单数，结尾无 -ḥ）' }
    ],
    rhythm: '前句 8+8：dharma-kṣetre / kuru-kṣetre ｜ samavetā / yuyutsavaḥ；后句 8+8：māmakāḥ pāṇḍavāś caiva ｜ kim akurvata sañjaya。「kṣetre」连押，起势庄重。',
    summaryZh: '持国王问三阇耶：我军与般度诸子齐集法野俱卢之野，意欲交战，究竟做了何事？'
  },
  {
    id: '1.2',
    speaker: 'sañjaya uvāca',
    speakerZh: '三阇耶答',
    meter: 'Anuṣṭubh · 4×8',
    lines: [
      'dṛṣṭvā tu pāṇḍavānīkaṃ vyūḍhaṃ duryodhanas tadā |',
      'ācāryam upasaṅgamya rājā vacanam abravīt ||'
    ],
    padaccheda: [
      { iast: 'dṛṣṭvā', gloss: '见已、看过（√dṛś 绝对分词 -tvā）' },
      { iast: 'tu', gloss: '而、于是（不变词）' },
      { iast: 'pāṇḍava-anīkam', gloss: '般度军阵，宾格单数中性' },
      { iast: 'vyūḍham', gloss: '已布列者，宾格单数（vi-√vah/√ūh）' },
      { iast: 'duryodhanaḥ', gloss: '难敌，主格单数（在 t 前变 duryodhanas）' },
      { iast: 'tadā', gloss: '彼时（时间副词）' },
      { iast: 'ācāryam', gloss: '师长（德罗纳），宾格单数' },
      { iast: 'upasaṅgamya', gloss: '趋近已（upa-sam-√gam 绝对分词 -ya）' },
      { iast: 'rājā', gloss: '王，主格单数（rājan 词干）' },
      { iast: 'vacanam', gloss: '言语，宾格单数中性' },
      { iast: 'abravīt', gloss: '说道（√brū 过去未完成时 3sg.）' }
    ],
    rhythm: '前句落点在 duryodhanas tadā，后句两个长音 ācāryam / rājā 撑起仪仗感，收于 abravīt。',
    summaryZh: '三阇耶答：彼时难敌见般度军阵严整，趋近师长德罗纳，出言禀告。'
  },
  {
    id: '1.3',
    speaker: '',
    speakerZh: '（难敌语）',
    meter: 'Anuṣṭubh · 4×8',
    lines: [
      'paśyaitāṃ pāṇḍuputrāṇām ācārya mahatīṃ camūm |',
      'vyūḍhāṃ drupadaputreṇa tava śiṣyeṇa dhīmatā ||'
    ],
    padaccheda: [
      { iast: 'paśya', gloss: '请看！（√paś 命令语气 2sg.）' },
      { iast: 'etām', gloss: '这支，宾格单数阴性（paśya + etām → paśyaitām）' },
      { iast: 'pāṇḍu-putrāṇām', gloss: '般度诸子之，属格复数阳性' },
      { iast: 'ācārya', gloss: '师长啊！（呼格单数）' },
      { iast: 'mahatīm', gloss: '庞大的，宾格单数阴性' },
      { iast: 'camūm', gloss: '大军，宾格单数阴性（-ū 结尾）' },
      { iast: 'vyūḍhām', gloss: '布阵严整的，宾格单数阴性' },
      { iast: 'drupada-putreṇa', gloss: '由木柱王之子（猛光），具格单数' },
      { iast: 'tava', gloss: '您的（代词属格 2sg.）' },
      { iast: 'śiṣyeṇa', gloss: '由弟子，具格单数' },
      { iast: 'dhīmatā', gloss: '由聪慧者，具格单数（dhīmat）' }
    ],
    rhythm: '阴性长音 -īm / -ām 贯穿上句，下句三个具格 -eṇa / -eṇa / -tā 节奏铿锵，点出「您的弟子」。',
    summaryZh: '难敌对德罗纳说：师长请看，这支般度大军正是您那位聪慧弟子——木柱王之子——亲手布列的。'
  },
  {
    id: '1.4',
    speaker: '',
    speakerZh: '（难敌列举敌将）',
    meter: 'Anuṣṭubh · 4×8',
    lines: [
      'atra śūrā maheṣvāsā bhīmārjunasamā yudhi |',
      'yuyudhāno virāṭaś ca drupadaś ca mahārathaḥ ||'
    ],
    padaccheda: [
      { iast: 'atra', gloss: '在此处（不变词）' },
      { iast: 'śūrāḥ', gloss: '勇士们，主格复数（在浊音 m 前 visarga 脱落）' },
      { iast: 'mahā-iṣu-āsāḥ', gloss: '大弓手们（a+i→e，三层复合）' },
      { iast: 'bhīma-arjuna-samāḥ', gloss: '与怖军、阿周那匹敌者' },
      { iast: 'yudhi', gloss: '于战阵中，处格单数阴性（yudh）' },
      { iast: 'yuyudhānaḥ', gloss: '战者（萨蒂亚基），主格单数（-o 浊化）' },
      { iast: 'virāṭaḥ', gloss: '毗罗陀王，主格单数（c 前变 -aś）' },
      { iast: 'ca', gloss: '及' },
      { iast: 'drupadaḥ', gloss: '木柱王，主格单数（c 前变 -aś）' },
      { iast: 'ca', gloss: '及' },
      { iast: 'mahā-rathaḥ', gloss: '大车勇士，主格单数' }
    ],
    rhythm: '双 ca 领衔下句排比（virāṭaś ca / drupadaś ca），气口短促有力，适合体会 -aś ca 连声。',
    summaryZh: '此间勇士云集，皆为大弓手，战力堪比怖军与阿周那：有萨蒂亚基、毗罗陀王与大车战将木柱王。'
  },
  {
    id: '1.5',
    speaker: '',
    speakerZh: '（难敌续举敌将）',
    meter: 'Anuṣṭubh · 4×8',
    lines: [
      'dhṛṣṭaketuś cekitānaḥ kāśirājaś ca vīryavān |',
      'purujit kuntibhojaś ca śaibyaś ca narapuṅgavaḥ ||'
    ],
    padaccheda: [
      { iast: 'dhṛṣṭaketuḥ', gloss: '刚幢，主格单数（c 前变 -uś）' },
      { iast: 'cekitānaḥ', gloss: '明察者，主格单数' },
      { iast: 'kāśi-rājaḥ', gloss: '迦尸王，主格单数（c 前变 -aś）' },
      { iast: 'ca', gloss: '及' },
      { iast: 'vīryavān', gloss: '英武者，主格单数（vīryavat）' },
      { iast: 'purujit', gloss: '胜众者，主格单数' },
      { iast: 'kuntibhojaḥ', gloss: '贡蒂波阇，主格单数（c 前变 -aś）' },
      { iast: 'ca', gloss: '及' },
      { iast: 'śaibyaḥ', gloss: '希毗王，主格单数（c 前变 -aś）' },
      { iast: 'ca', gloss: '及' },
      { iast: 'nara-puṅgavaḥ', gloss: '人中豪杰（依主释），主格单数' }
    ],
    rhythm: '全偈密集出现四次 -ś ca（-uś ce / -aś ca ×3），是练腭化 visarga 极佳的绕口句。',
    summaryZh: '还有刚幢、明察者、英武的迦尸王，以及胜众者、贡蒂波阇与人中豪杰希毗王。'
  },
  {
    id: '2.1',
    speaker: 'sañjaya uvāca',
    speakerZh: '三阇耶启述',
    meter: 'Anuṣṭubh · 4×8',
    lines: [
      'taṃ tathā kṛpayāviṣṭam aśrupūrṇākulekṣaṇam |',
      'viṣīdantam idaṃ vākyam uvāca madhusūdanaḥ ||'
    ],
    padaccheda: [
      { iast: 'tam', gloss: '向他（阿周那），宾格单数' },
      { iast: 'tathā', gloss: '如此（不变词）' },
      { iast: 'kṛpayā', gloss: '被悲悯（所侵），具格单数阴性（kṛpā）' },
      { iast: 'āviṣṭam', gloss: '充满/笼罩的，宾格单数（ā-√viś 过去分词）' },
      { iast: 'aśru-pūrṇa-ākula-īkṣaṇam', gloss: '泪满昏蒙双目者（长复合词，宾格）' },
      { iast: 'viṣīdantam', gloss: '正沉溺悲沮者，宾格现在分词（-nt）' },
      { iast: 'idam', gloss: '这段、此，宾格单数中性' },
      { iast: 'vākyam', gloss: '话语，宾格单数中性' },
      { iast: 'uvāca', gloss: '说道（√vac 完成时 3sg.）' },
      { iast: 'madhu-sūdanaḥ', gloss: '灭蜜魔者（黑天），主格单数' }
    ],
    rhythm: '上句后半 aśrupūrṇākulekṣaṇam 一口气 8 音节连绵而下，状写泪眼模糊；下句收于 uvāca madhusūdanaḥ。',
    summaryZh: '三阇耶说：见他如此为悲悯所侵，泪水盈眶、心神迷茫，黑天向这位消沉者说出了这番话。'
  },
  {
    id: '2.2',
    speaker: 'śrībhagavān uvāca',
    speakerZh: '世尊黑天开示',
    meter: 'Anuṣṭubh · 4×8',
    lines: [
      'kutas tvā kaśmalam idaṃ viṣame samupasthitam |',
      'anāryajuṣṭam asvargyam akīrtikaram arjuna ||'
    ],
    padaccheda: [
      { iast: 'kutaḥ', gloss: '从何而来？（疑问不变词）' },
      { iast: 'tvā', gloss: '你（宾格短形，tvām 的古雅形）' },
      { iast: 'kaśmalam', gloss: '垢污、迷惘怯懦，主格单数中性' },
      { iast: 'idam', gloss: '此，主格单数中性' },
      { iast: 'viṣame', gloss: '于危急关头，处格单数（-e）' },
      { iast: 'samupasthitam', gloss: '骤然降临的，主格单数中性（-ta）' },
      { iast: 'anārya-juṣṭam', gloss: '非雅士所为的，主格单数中性' },
      { iast: 'asvargyam', gloss: '不导升天的，主格单数中性' },
      { iast: 'akīrti-karam', gloss: '招致恶名的，主格单数中性' },
      { iast: 'arjuna', gloss: '阿周那啊！（呼格单数）' }
    ],
    rhythm: '下句三个否定前缀 a- 排比：anārya- / asvargyam / akīrtikaram，连声如锤，末字呼名 arjuna。',
    summaryZh: '世尊说：阿周那啊，危难当头，这般迷惘怯懦从何袭来？此乃非君子所行、有违天道、有损令名之举。'
  },
  {
    id: '2.3',
    speaker: '',
    speakerZh: '（世尊续）',
    meter: 'Anuṣṭubh · 4×8',
    lines: [
      'klaibyaṃ mā sma gamaḥ pārtha naitat tvayy upapadyate |',
      'kṣudraṃ hṛdayadaurbalyaṃ tyaktvottiṣṭha parantapa ||'
    ],
    padaccheda: [
      { iast: 'klaibyam', gloss: '懦弱、无能，宾格单数中性' },
      { iast: 'mā sma', gloss: '切莫、不可（配指令式表禁止）' },
      { iast: 'gamaḥ', gloss: '走向/陷入（√gam 不定过去指令式 2sg.）' },
      { iast: 'pārtha', gloss: '普莉塔之子（呼格）' },
      { iast: 'na', gloss: '不（与 etat 成 naitat）' },
      { iast: 'etat', gloss: '此事，主格单数中性' },
      { iast: 'tvayi', gloss: '在你身上（处格，在 u 前成 tvayy）' },
      { iast: 'upapadyate', gloss: '相称、合宜（upa-√pad 现在时 3sg.）' },
      { iast: 'kṣudram', gloss: '卑微的，宾格单数中性' },
      { iast: 'hṛdaya-daurbalyam', gloss: '心志之软弱（依主释），宾格单数' },
      { iast: 'tyaktvā', gloss: '抛下已（√tyaj 绝对分词）' },
      { iast: 'uttiṣṭha', gloss: '站起来！（ud-√sthā 命令语气 2sg.）' },
      { iast: 'parantapa', gloss: '制敌者啊！（呼格）' }
    ],
    rhythm: 'tyaktvottiṣṭha（tyaktvā + uttiṣṭha，ā+u→o）是全偈转折点，一扬一顿，收尾呼名极具号召力。',
    summaryZh: '普莉塔之子，切莫堕入懦弱，这与你不相称！舍弃这卑微的心志软弱，起身而战吧，制敌者！'
  },
  {
    id: '2.4',
    speaker: 'arjuna uvāca',
    speakerZh: '阿周那疑难',
    meter: 'Anuṣṭubh · 4×8',
    lines: [
      'kathaṃ bhīṣmam ahaṃ saṅkhye droṇaṃ ca madhusūdana |',
      'iṣubhiḥ pratiyotsyāmi pūjārhāv arisūdana ||'
    ],
    padaccheda: [
      { iast: 'katham', gloss: '如何？（疑问副词）' },
      { iast: 'bhīṣmam', gloss: '毗湿摩，宾格单数' },
      { iast: 'aham', gloss: '我，主格单数' },
      { iast: 'saṅkhye', gloss: '于战场中，处格单数（-e）' },
      { iast: 'droṇam', gloss: '德罗纳，宾格单数' },
      { iast: 'ca', gloss: '与' },
      { iast: 'madhusūdana', gloss: '黑天啊！（呼格）' },
      { iast: 'iṣubhiḥ', gloss: '以箭矢，具格复数（iṣu）' },
      { iast: 'pratiyotsyāmi', gloss: '我将还击（prati-√yudh 将来时 1sg.）' },
      { iast: 'pūjā-arhau', gloss: '堪受敬拜之二位（宾格双数 -au → -āv）' },
      { iast: 'arisūdana', gloss: '灭敌者啊！（呼格）' }
    ],
    rhythm: '上下句末分别以 madhusūdana / arisūdana 对押呼应，中段 pratiyotsyāmi 齿音连击显出阿周那的痛切迟疑。',
    summaryZh: '阿周那说：灭蜜魔者啊，毗湿摩与德罗纳皆堪受礼敬，我如何在战场上以箭相向？'
  },
  {
    id: '2.5',
    speaker: '',
    speakerZh: '（阿周那续，长格律）',
    meter: 'Upajāti · 4×11',
    lines: [
      'gurūn ahatvā hi mahānubhāvān śreyo bhoktuṃ bhaikṣyam apīha loke |',
      'hatvārthakāmāṃs tu gurūn ihaiva bhuñjīya bhogān rudhirapradigdhān ||'
    ],
    padaccheda: [
      { iast: 'gurūn', gloss: '师长们，宾格复数阳性（guru）' },
      { iast: 'ahatvā', gloss: '不杀害（否定 a- + √han 绝对分词）' },
      { iast: 'hi', gloss: '诚然、毕竟（不变词）' },
      { iast: 'mahā-anubhāvān', gloss: '崇高尊贵者们，宾格复数' },
      { iast: 'śreyaḥ', gloss: '更善、更佳（在 b 前变 śreyo）' },
      { iast: 'bhoktum', gloss: '享用、以食（√bhuj 不定式 -tum）' },
      { iast: 'bhaikṣyam', gloss: '乞食，宾格单数中性' },
      { iast: 'api', gloss: '即使（与 iha 合并成 apīha）' },
      { iast: 'iha', gloss: '在此（不变词）' },
      { iast: 'loke', gloss: '于世间，处格单数（-e）' },
      { iast: 'hatvā', gloss: '杀害之后（√han 绝对分词）' },
      { iast: 'artha-kāmān', gloss: '贪求利欲之师长（多财释，宾格复数）' },
      { iast: 'tu', gloss: '然而' },
      { iast: 'gurūn', gloss: '师长们，宾格复数' },
      { iast: 'ihaiva', gloss: '即在此生（iha + eva）' },
      { iast: 'bhuñjīya', gloss: '我将享用（√bhuj 愿求式 1sg.）' },
      { iast: 'bhogān', gloss: '享乐，宾格复数' },
      { iast: 'rudhira-pradigdhān', gloss: '浸染鲜血的，宾格复数' }
    ],
    rhythm: '转为 4×11 音节的 Upajāti（优波阇底）格律，节奏更沉郁悠长；末词 rudhirapradigdhān 收束沉痛。',
    summaryZh: '不杀这般尊贵的师长，宁可在世乞食维生；若杀贪求利欲的师长，即在此世所享之乐也染满鲜血。'
  },
  {
    id: '2.11',
    speaker: 'śrībhagavān uvāca',
    speakerZh: '世尊正论启篇',
    meter: 'Anuṣṭubh · 4×8',
    lines: [
      'aśocyān anvaśocas tvaṃ prajñāvādāṃś ca bhāṣase |',
      'gatāsūn agatāsūṃś ca nānuśocanti paṇḍitāḥ ||'
    ],
    padaccheda: [
      { iast: 'aśocyān', gloss: '不当哀伤者，宾格复数' },
      { iast: 'anvaśocaḥ', gloss: '你曾哀悼（anu-√śuc 过去未完成 2sg.）' },
      { iast: 'tvam', gloss: '你，主格单数' },
      { iast: 'prajñā-vādān', gloss: '智者之言，宾格复数（c 前变 -ṃś）' },
      { iast: 'ca', gloss: '却、且' },
      { iast: 'bhāṣase', gloss: '你说（√bhāṣ 现在时 2sg. 中间态）' },
      { iast: 'gata-asūn', gloss: '气已绝者（死者），多财释宾格复数' },
      { iast: 'agata-asūn', gloss: '气未绝者（生者），多财释宾格复数' },
      { iast: 'ca', gloss: '与' },
      { iast: 'na', gloss: '不（与 anu- 成 nānu-）' },
      { iast: 'anuśocanti', gloss: '哀悼（anu-√śuc 3pl.）' },
      { iast: 'paṇḍitāḥ', gloss: '智者们，主格复数' }
    ],
    rhythm: '前句 aśocyān / anvaśocas 同根复沓；下句 gatāsūn / agatāsūṃś 对偶呼应，开示沉静有力。',
    summaryZh: '世尊说：你为不当哀伤之事而悲伤，口中却说着高妙之辞；真正的智者，既不哀死者，也不哀生者。'
  },
  {
    id: '2.12',
    speaker: '',
    speakerZh: '',
    meter: 'Anuṣṭubh · 4×8',
    lines: [
      'na tv evāhaṃ jātu nāsaṃ na tvaṃ neme janādhipāḥ |',
      'na caiva na bhaviṣyāmaḥ sarve vayam ataḥ param ||'
    ],
    padaccheda: [
      { iast: 'na', gloss: '非、无' },
      { iast: 'tu', gloss: '然则' },
      { iast: 'eva', gloss: '绝、正（eva + aham → evāham）' },
      { iast: 'aham', gloss: '我，主格单数' },
      { iast: 'jātu', gloss: '曾于何时（不变词）' },
      { iast: 'na āsam', gloss: '不存在（√as 过去未完成时 1sg.）' },
      { iast: 'na tvam', gloss: '亦非你' },
      { iast: 'na ime', gloss: '亦非这些（na + ime → neme）' },
      { iast: 'jana-adhipāḥ', gloss: '万民之主/诸王（依主释，主格复数）' },
      { iast: 'na caiva', gloss: '且亦非（ca + eva）' },
      { iast: 'na bhaviṣyāmaḥ', gloss: '我将不复存在（√bhū 将来时 1pl.）' },
      { iast: 'sarve vayam', gloss: '吾等众人，主格复数' },
      { iast: 'ataḥ param', gloss: '此后、将来' }
    ],
    rhythm: '全偈六次否定词 na 交错排布，构成「从未不存在，今后也不会不存在」的雄辩韵律。',
    summaryZh: '我从未曾不存在，你与诸王亦然；此后吾等众人，亦绝无不复存在之时。'
  },
  {
    id: '2.13',
    speaker: '',
    speakerZh: '',
    meter: 'Anuṣṭubh · 4×8',
    lines: [
      'dehino \'smin yathā dehe kaumāraṃ yauvanaṃ jarā |',
      'tathā dehāntaraprāptir dhīras tatra na muhyati ||'
    ],
    padaccheda: [
      { iast: 'dehinaḥ', gloss: '有身者（灵魂）之，属格单数（dehin）' },
      { iast: 'asmin', gloss: '在此（指示代词处格）' },
      { iast: 'yathā', gloss: '正如（与 tathā 呼应）' },
      { iast: 'dehe', gloss: '于此身中，处格单数（-e）' },
      { iast: 'kaumāram', gloss: '童年，主格单数中性' },
      { iast: 'yauvanam', gloss: '壮年，主格单数中性' },
      { iast: 'jarā', gloss: '衰老，主格单数阴性' },
      { iast: 'tathā', gloss: '亦复如是' },
      { iast: 'deha-antara-prāptiḥ', gloss: '另得新身（三层依主释）' },
      { iast: 'dhīraḥ', gloss: '沉毅智者，主格单数（t 前变 dhīras）' },
      { iast: 'tatra', gloss: '于此处' },
      { iast: 'na muhyati', gloss: '不迷惘（√muh 3sg.）' }
    ],
    rhythm: 'kaumāraṃ / yauvanaṃ / jarā 三个生命阶段逐拍推进，后句以 dhīras tatra na muhyati 稳稳收束。',
    summaryZh: '正如灵魂在此身中历经童年、壮年与衰老，其换入他身亦复如是；沉毅之人于此毫不迷惘。'
  },
  {
    id: '2.14',
    speaker: '',
    speakerZh: '',
    meter: 'Anuṣṭubh · 4×8',
    lines: [
      'mātrāsparśās tu kaunteya śītoṣṇasukhaduḥkhadāḥ |',
      'āgamāpāyino \'nityās tāṃs titikṣasva bhārata ||'
    ],
    padaccheda: [
      { iast: 'mātrā-sparśāḥ', gloss: '感官触缘（依主释），主格复数' },
      { iast: 'tu', gloss: '而' },
      { iast: 'kaunteya', gloss: '贡蒂之子（呼格）' },
      { iast: 'śīta-uṣṇa-sukha-duḥkha-dāḥ', gloss: '生冷热苦乐者（内含相违释）' },
      { iast: 'āgama-apāyinaḥ', gloss: '有来有去者，主格复数' },
      { iast: 'anityāḥ', gloss: '无常者，主格复数' },
      { iast: 'tān', gloss: '它们，宾格复数（t 前变 tāṃs）' },
      { iast: 'titikṣasva', gloss: '忍耐吧！（√tij 意欲命令 2sg.）' },
      { iast: 'bhārata', gloss: '婆罗多后裔啊！（呼格）' }
    ],
    rhythm: '上句后半八字连成一个相违释复合词 śītoṣṇasukhaduḥkhadāḥ，诵读如寒暑轮转；下句 titikṣasva 干脆坚定。',
    summaryZh: '贡蒂之子，感官触缘带来冷热苦乐，有来有去而无常；忍耐它们吧，婆罗多后裔！'
  },
  {
    id: '2.15',
    speaker: '',
    speakerZh: '',
    meter: 'Anuṣṭubh · 4×8',
    lines: [
      'yaṃ hi na vyathayanty ete puruṣaṃ puruṣarṣabha |',
      'samaduḥkhasukhaṃ dhīraṃ so \'mṛtatvāya kalpate ||'
    ],
    padaccheda: [
      { iast: 'yam', gloss: '那位（关系代词宾格）' },
      { iast: 'hi', gloss: '诚然' },
      { iast: 'na vyathayanti', gloss: '不能扰乱（√vyath 使役 3pl.）' },
      { iast: 'ete', gloss: '这些（触缘），主格复数' },
      { iast: 'puruṣam', gloss: '士夫、人，宾格单数' },
      { iast: 'puruṣa-ṛṣabha', gloss: '人中公牛/人杰（呼格，a+ṛ→ar）' },
      { iast: 'sama-duḥkha-sukham', gloss: '苦乐平等者（多财释，宾格）' },
      { iast: 'dhīram', gloss: '坚定者，宾格单数' },
      { iast: 'saḥ', gloss: '他（在 a 前变 so \'）' },
      { iast: 'amṛtatvāya', gloss: '为不死/解脱，为格单数（-āya）' },
      { iast: 'kalpate', gloss: '堪当、成就（√kḷp 3sg.）' }
    ],
    rhythm: 'puruṣaṃ puruṣarṣabha 同词相接如重锤敲响；末句 so \'mṛtatvāya kalpate 舒展上扬。',
    summaryZh: '人中豪杰啊，凡不被此等触缘动摇、苦乐如一而心志坚定之人，便堪当不死之境。'
  },
  {
    id: '2.16',
    speaker: '',
    speakerZh: '',
    meter: 'Anuṣṭubh · 4×8',
    lines: [
      'nāsato vidyate bhāvo nābhāvo vidyate sataḥ |',
      'ubhayor api dṛṣṭo \'ntas tv anayos tattvadarśibhiḥ ||'
    ],
    padaccheda: [
      { iast: 'na', gloss: '不（与 asataḥ 成 nāsataḥ）' },
      { iast: 'asataḥ', gloss: '非实有者之，属格单数（asat）' },
      { iast: 'vidyate', gloss: '存在、可得（√vid 3sg. 被动态）' },
      { iast: 'bhāvaḥ', gloss: '存在/常住，主格单数（v 前成 -o）' },
      { iast: 'na abhāvaḥ', gloss: '无非存在（na + abhāvaḥ → nābhāvaḥ）' },
      { iast: 'vidyate sataḥ', gloss: '实有者之（sat 属格）' },
      { iast: 'ubhayoḥ', gloss: '两者之，属格双数' },
      { iast: 'api', gloss: '亦' },
      { iast: 'dṛṣṭaḥ', gloss: '被看穿/洞察（√dṛś 过去分词）' },
      { iast: 'antaḥ', gloss: '终局/界限，主格单数' },
      { iast: 'tu anayoḥ', gloss: '于此二者，属格双数' },
      { iast: 'tattva-darśibhiḥ', gloss: '由真如照见者，具格复数' }
    ],
    rhythm: '上句对称极工：nāsato vidyate bhāvo / nābhāvo vidyate sataḥ，是梵语哲学箴言典范。',
    summaryZh: '非实有者无常存，实有者无断灭；此二者之究竟，已为照见真如者彻观。'
  },
  {
    id: '2.17',
    speaker: '',
    speakerZh: '',
    meter: 'Anuṣṭubh · 4×8',
    lines: [
      'avināśi tu tad viddhi yena sarvam idaṃ tatam |',
      'vināśam avyayasyāsya na kaścit kartum arhati ||'
    ],
    padaccheda: [
      { iast: 'avināśi', gloss: '不灭者，主格/宾格单数中性' },
      { iast: 'tu', gloss: '而' },
      { iast: 'tat', gloss: '彼（在 v 前同化为 tad）' },
      { iast: 'viddhi', gloss: '当知（√vid 命令语气 2sg.）' },
      { iast: 'yena', gloss: '借由彼（关系代词具格）' },
      { iast: 'sarvam idam', gloss: '这一切' },
      { iast: 'tatam', gloss: '周遍、弥漫（√tan 过去分词）' },
      { iast: 'vināśam', gloss: '毁灭，宾格单数' },
      { iast: 'avyayasya', gloss: '不可坏者之，属格单数' },
      { iast: 'asya', gloss: '此之，属格单数' },
      { iast: 'na kaścit', gloss: '无任何人' },
      { iast: 'kartum', gloss: '去作（√kṛ 不定式）' },
      { iast: 'arhati', gloss: '能够（√arh 3sg.）' }
    ],
    rhythm: '下句 avyayasyāsya 长元音 ā 衔接紧凑，末拍 kartum arhati 平稳落音。',
    summaryZh: '当知周遍一切者乃不灭之体；此不可坏者之毁灭，无任何人所能为。'
  },
  {
    id: '2.18',
    speaker: '',
    speakerZh: '',
    meter: 'Anuṣṭubh · 4×8',
    lines: [
      'antavanta ime dehā nityasyoktāḥ śarīriṇaḥ |',
      'anāśino \'prameyasya tasmād yudhyasva bhārata ||'
    ],
    padaccheda: [
      { iast: 'antavantaḥ', gloss: '有终结者，主格复数（antavat）' },
      { iast: 'ime dehāḥ', gloss: '这些躯体，主格复数' },
      { iast: 'nityasya', gloss: '永恒者之，属格单数' },
      { iast: 'uktāḥ', gloss: '被称为（√vac 过去分词复数）' },
      { iast: 'śarīriṇaḥ', gloss: '有身之我之，属格单数（śarīrin）' },
      { iast: 'anāśinaḥ', gloss: '不灭者之，属格单数' },
      { iast: 'aprameyasya', gloss: '不可量者之，属格单数' },
      { iast: 'tasmāt', gloss: '因此（代词从格，d 前成 tasmād）' },
      { iast: 'yudhyasva', gloss: '战斗吧！（√yudh 命令语气 2sg.）' },
      { iast: 'bhārata', gloss: '婆罗多后裔啊！（呼格）' }
    ],
    rhythm: 'tasmād yudhyasva bhārata——「是故奋战」，语势骤然挺立。',
    summaryZh: '彼永恒、不灭、不可思量之灵体，其所寄诸身皆有尽期；是故奋战吧，婆罗多后裔！'
  },
  {
    id: '2.19',
    speaker: '',
    speakerZh: '',
    meter: 'Anuṣṭubh · 4×8',
    lines: [
      'ya enaṃ vetti hantāraṃ yaś cainaṃ manyate hatam |',
      'ubhau tau na vijānīto nāyaṃ hanti na hanyate ||'
    ],
    padaccheda: [
      { iast: 'yaḥ', gloss: '凡……者（关系代词主格）' },
      { iast: 'enam', gloss: '此（灵体），宾格单数' },
      { iast: 'vetti', gloss: '认作/知晓（√vid 3sg.）' },
      { iast: 'hantāram', gloss: '杀者，宾格单数（hantṛ）' },
      { iast: 'yaś ca enam', gloss: '以及认为他……者（cainaṃ）' },
      { iast: 'manyate', gloss: '以为（√man 3sg.）' },
      { iast: 'hatam', gloss: '被杀者（√han 过去分词）' },
      { iast: 'ubhau tau', gloss: '此二人，主格双数' },
      { iast: 'na vijānītaḥ', gloss: '俱不知晓（vi-√jñā 3du.）' },
      { iast: 'na ayam', gloss: '此不（nāyam）' },
      { iast: 'hanti', gloss: '杀（主动 3sg.）' },
      { iast: 'na hanyate', gloss: '被杀（被动 3sg.）' }
    ],
    rhythm: '末句 nāyaṃ hanti na hanyate 主动与被动仅差一音，读来如钟磐回响。',
    summaryZh: '视之为杀者者，视之为被杀者者，二人俱不知真谛：此既不杀，亦不被杀。'
  },
  {
    id: '2.20',
    speaker: '',
    speakerZh: '',
    meter: 'Upajāti · 4×11',
    lines: [
      'na jāyate mriyate vā kadācin nāyaṃ bhūtvā bhavitā vā na bhūyaḥ |',
      'ajo nityaḥ śāśvato \'yaṃ purāṇo na hanyate hanyamāne śarīre ||'
    ],
    padaccheda: [
      { iast: 'na jāyate', gloss: '不生（√jan 3sg.）' },
      { iast: 'mriyate', gloss: '死（√mṛ 3sg.）' },
      { iast: 'vā', gloss: '或' },
      { iast: 'kadācit', gloss: '曾于何时（t 在 n 前变 kadācin）' },
      { iast: 'na ayam', gloss: '亦非此' },
      { iast: 'bhūtvā', gloss: '既成之后（√bhū 绝对分词）' },
      { iast: 'bhavitā vā na bhūyaḥ', gloss: '或将不复存在（词序古雅）' },
      { iast: 'ajaḥ', gloss: '无生者，主格单数（n 前成 ajo）' },
      { iast: 'nityaḥ', gloss: '恒常者，主格单数' },
      { iast: 'śāśvataḥ', gloss: '永恒者，主格单数（a 前成 śāśvato \'）' },
      { iast: 'ayam', gloss: '此' },
      { iast: 'purāṇaḥ', gloss: '太古常存者，主格单数' },
      { iast: 'na hanyate', gloss: '不被杀' },
      { iast: 'hanyamāne śarīre', gloss: '当此身被杀之时（独立处格）' }
    ],
    rhythm: 'Upajāti 4×11 长拍；ajo / nityaḥ / śāśvato \'yaṃ / purāṇo 连珠颂叹，末句独立处格回环收束。',
    summaryZh: '它从未生，亦从未死；既已存在，便不复湮灭。无生、常住、恒久、太古——纵身躯被杀，它亦不被杀。'
  },
  {
    id: '2.21',
    speaker: '',
    speakerZh: '',
    meter: 'Anuṣṭubh · 4×8',
    lines: [
      'vedāvināśinaṃ nityaṃ ya enam ajam avyayam |',
      'kathaṃ sa puruṣaḥ pārtha kaṃ ghātayati hanti kam ||'
    ],
    padaccheda: [
      { iast: 'veda', gloss: '知晓（√vid 完成式现在义 3sg.）' },
      { iast: 'avināśinam', gloss: '不灭者，宾格单数（veda + avināśinam）' },
      { iast: 'nityam', gloss: '恒常者，宾格单数' },
      { iast: 'yaḥ enam', gloss: '凡将此……者' },
      { iast: 'ajam', gloss: '无生者，宾格单数' },
      { iast: 'avyayam', gloss: '不坏者，宾格单数' },
      { iast: 'katham', gloss: '如何' },
      { iast: 'saḥ puruṣaḥ', gloss: '彼士夫，主格单数' },
      { iast: 'pārtha', gloss: '普莉塔之子（呼格）' },
      { iast: 'kam', gloss: '何人？（宾格）' },
      { iast: 'ghātayati', gloss: '使人杀（√han 使役式 3sg.）' },
      { iast: 'hanti kam', gloss: '杀何人？' }
    ],
    rhythm: '末句 kathaṃ ... kaṃ ghātayati hanti kam，双 kam 前呼后应，设问凌厉。',
    summaryZh: '普莉塔之子，既知它不灭、恒常、无生、不坏，这样的人又怎会杀谁，或使人杀谁？'
  },
  {
    id: '2.22',
    speaker: '',
    speakerZh: '',
    meter: 'Upajāti · 4×11',
    lines: [
      'vāsāṃsi jīrṇāni yathā vihāya navāni gṛhṇāti naro \'parāṇi |',
      'tathā śarīrāṇi vihāya jīrṇāny anyāni saṃyāti navāni dehī ||'
    ],
    padaccheda: [
      { iast: 'vāsāṃsi', gloss: '衣裳，宾格复数中性（vāsas）' },
      { iast: 'jīrṇāni', gloss: '破旧的，宾格复数中性' },
      { iast: 'yathā', gloss: '正如' },
      { iast: 'vihāya', gloss: '脱弃已（vi-√hā 绝对分词）' },
      { iast: 'navāni', gloss: '崭新的，宾格复数中性' },
      { iast: 'gṛhṇāti', gloss: '取穿（√grah 3sg.）' },
      { iast: 'naraḥ', gloss: '人，主格单数（a 前成 naro \'）' },
      { iast: 'aparāṇi', gloss: '其他的，宾格复数中性' },
      { iast: 'tathā', gloss: '同理' },
      { iast: 'śarīrāṇi', gloss: '躯体，宾格复数中性' },
      { iast: 'jīrṇāni', gloss: '朽坏的（在 a 前成 jīrṇāny）' },
      { iast: 'anyāni', gloss: '其余的，宾格复数中性' },
      { iast: 'saṃyāti', gloss: '入往、投身（sam-√yā 3sg.）' },
      { iast: 'navāni', gloss: '新的，宾格复数中性' },
      { iast: 'dehī', gloss: '有身者（灵魂），主格单数（dehin）' }
    ],
    rhythm: '全书最脍炙人口的 Upajāti 譬喻偈：jīrṇāni / navāni / vihāya 在上下两联精准镜像。',
    summaryZh: '正如人弃旧衣而取新裳，有身之灵亦弃旧躯而入新体。'
  },
  {
    id: '2.23',
    speaker: '',
    speakerZh: '',
    meter: 'Anuṣṭubh · 4×8',
    lines: [
      'nainaṃ chindanti śastrāṇi nainaṃ dahati pāvakaḥ |',
      'na cainaṃ kledayanty āpo na śoṣayati mārutaḥ ||'
    ],
    padaccheda: [
      { iast: 'na enam', gloss: '不……它（nainam）' },
      { iast: 'chindanti', gloss: '斩裂（√chid 3pl.）' },
      { iast: 'śastrāṇi', gloss: '兵器，主格复数中性' },
      { iast: 'dahati', gloss: '焚烧（√dah 3sg.）' },
      { iast: 'pāvakaḥ', gloss: '烈火，主格单数' },
      { iast: 'na ca enam', gloss: '亦不……它（cainam）' },
      { iast: 'kledayanti', gloss: '浸润（√klid 使役 3pl.）' },
      { iast: 'āpaḥ', gloss: '众水（复数阴性，a 前成 āpo；此处在 n 前为浊音前 -o，或原式 āpo）' },
      { iast: 'na śoṣayati', gloss: '不吹干/枯槁（√śuṣ 使役 3sg.）' },
      { iast: 'mārutaḥ', gloss: '疾风，主格单数' }
    ],
    rhythm: '刀兵、烈火、流水、疾风四象并排，四个 na 领起四拍，朗诵宜抑扬渐进。',
    summaryZh: '兵器不能斩断它，火焰不能焚烧它；清水不能浸润它，疾风不能吹干它。'
  },
  {
    id: '2.24',
    speaker: '',
    speakerZh: '',
    meter: 'Anuṣṭubh · 4×8',
    lines: [
      'acchedyo \'yam adāhyo \'yam akledyo \'śoṣya eva ca |',
      'nityaḥ sarvagataḥ sthāṇur acalo \'yaṃ sanātanaḥ ||'
    ],
    padaccheda: [
      { iast: 'acchedyaḥ', gloss: '不可斩者' },
      { iast: 'ayam', gloss: '此（前接 -o \'）' },
      { iast: 'adāhyaḥ', gloss: '不可焚者' },
      { iast: 'akledyaḥ', gloss: '不可濡者' },
      { iast: 'aśoṣyaḥ', gloss: '不可枯者' },
      { iast: 'eva ca', gloss: '且亦如是' },
      { iast: 'nityaḥ', gloss: '常住' },
      { iast: 'sarva-gataḥ', gloss: '遍行一切者' },
      { iast: 'sthāṇuḥ', gloss: '岿然不动之柱' },
      { iast: 'acalaḥ', gloss: '不动摇者' },
      { iast: 'sanātanaḥ', gloss: '远古永存者' }
    ],
    rhythm: '一连串 -yo \'yam（avagraha 吞 a）与五个阳性主格颂词，读来如碑铭篆刻。',
    summaryZh: '此不可斩、不可焚、不可濡、不可枯；它恒常、遍在、岿然、不动、远古永存。'
  },
  {
    id: '2.25',
    speaker: '',
    speakerZh: '',
    meter: 'Anuṣṭubh · 4×8',
    lines: [
      'avyakto \'yam acintyo \'yam avikāryo \'yam ucyate |',
      'tasmād evaṃ viditvainaṃ nānuśocitum arhasi ||'
    ],
    padaccheda: [
      { iast: 'avyaktaḥ', gloss: '未显者（不显于感官）' },
      { iast: 'acintyaḥ', gloss: '不可思议者' },
      { iast: 'avikāryaḥ', gloss: '不可变异者' },
      { iast: 'ucyate', gloss: '被称为（√vac 被动 3sg.）' },
      { iast: 'tasmāt', gloss: '是故' },
      { iast: 'evam', gloss: '如此' },
      { iast: 'viditvā', gloss: '知晓已（√vid 绝对分词）' },
      { iast: 'enam', gloss: '它（a+e→ai，viditvainam）' },
      { iast: 'na anuśocitum', gloss: '不可哀悼（不定式）' },
      { iast: 'arhasi', gloss: '你应当（√arh 2sg.）' }
    ],
    rhythm: '前三词延续 2.24 的 -o \'yam 排比，末句转为平缓劝勉。',
    summaryZh: '据说它未显于形、不可思议、不可变异；是故既如此了知，便不当再为之哀伤。'
  },
  {
    id: '2.26',
    speaker: '',
    speakerZh: '',
    meter: 'Anuṣṭubh · 4×8',
    lines: [
      'atha cainaṃ nityajātaṃ nityaṃ vā manyase mṛtam |',
      'tathāpi tvaṃ mahābāho nainaṃ śocitum arhasi ||'
    ],
    padaccheda: [
      { iast: 'atha', gloss: '再者、若' },
      { iast: 'ca enam', gloss: '而将它（cainam）' },
      { iast: 'nitya-jātam', gloss: '常生者，宾格单数' },
      { iast: 'nityaṃ vā', gloss: '或恒常地' },
      { iast: 'manyase', gloss: '你以为（√man 2sg.）' },
      { iast: 'mṛtam', gloss: '已死者（√mṛ 过去分词）' },
      { iast: 'tathāpi', gloss: '即便如此（tathā + api）' },
      { iast: 'tvam', gloss: '你' },
      { iast: 'mahā-bāho', gloss: '巨臂勇士啊！（多财释呼格）' },
      { iast: 'na enam', gloss: '亦不……它（nainam）' },
      { iast: 'śocitum arhasi', gloss: '应当哀伤' }
    ],
    rhythm: '退一步假设的论辩节奏：atha cainaṃ ... tathāpi tvaṃ ... 舒缓却毫无回旋余地。',
    summaryZh: '纵使你以为它不断出生、不断死去，巨臂者啊，即便如此你也不当为之哀伤。'
  },
  {
    id: '2.27',
    speaker: '',
    speakerZh: '',
    meter: 'Anuṣṭubh · 4×8',
    lines: [
      'jātasya hi dhruvo mṛtyur dhruvaṃ janma mṛtasya ca |',
      'tasmād aparihārye \'rthe na tvaṃ śocitum arhasi ||'
    ],
    padaccheda: [
      { iast: 'jātasya', gloss: '已生者之，属格单数（-asya）' },
      { iast: 'hi', gloss: '因为、诚然' },
      { iast: 'dhruvaḥ', gloss: '必然的（主格单数阳性）' },
      { iast: 'mṛtyuḥ', gloss: '死亡，主格单数（d 前成 mṛtyur）' },
      { iast: 'dhruvam', gloss: '必然的（主格单数中性，修饰 janma）' },
      { iast: 'janma', gloss: '出生，主格单数中性（janman）' },
      { iast: 'mṛtasya ca', gloss: '而死者之，属格单数' },
      { iast: 'tasmāt', gloss: '因此' },
      { iast: 'aparihārye', gloss: '无可避免的，处格单数' },
      { iast: 'arthe', gloss: '于此事中，处格单数' },
      { iast: 'na tvaṃ śocitum arhasi', gloss: '你不当哀伤' }
    ],
    rhythm: 'jātasya / mṛtasya 与 dhruvo / dhruvaṃ 交叉对仗，回环如宿命。',
    summaryZh: '生者必死，死者必生；面对此无可挽回之事，你不应当哀伤。'
  },
  {
    id: '2.47',
    speaker: '',
    speakerZh: '（全书枢机之偈）',
    meter: 'Anuṣṭubh · 4×8',
    lines: [
      'karmaṇy evādhikāras te mā phaleṣu kadācana |',
      'mā karmaphalahetur bhūr mā te saṅgo \'stv akarmaṇi ||'
    ],
    padaccheda: [
      { iast: 'karmaṇi', gloss: '于行为中，处格单数中性（karman，i→y）' },
      { iast: 'eva', gloss: '唯独、仅（与 adhikāraḥ 合并）' },
      { iast: 'adhikāraḥ', gloss: '权责、本分，主格单数（t 前成 -as）' },
      { iast: 'te', gloss: '你的（代词属格/为格 2sg.）' },
      { iast: 'mā', gloss: '切莫、不要（禁止不变词）' },
      { iast: 'phaleṣu', gloss: '于果实之中，处格复数中性（-eṣu）' },
      { iast: 'kadācana', gloss: '绝不、在任何时候' },
      { iast: 'mā', gloss: '切莫' },
      { iast: 'karma-phala-hetuḥ', gloss: '行为之果的动因/追求者（三层依主释）' },
      { iast: 'bhūḥ', gloss: '成为（√bhū 不定过去指令式 2sg.，在 m 前变 bhūr）' },
      { iast: 'mā te', gloss: '莫令你……' },
      { iast: 'saṅgaḥ', gloss: '执着、滞恋，主格单数（a 前变 saṅgo \'）' },
      { iast: 'astu', gloss: '有、存在（√as 命令语气 3sg.，a 前成 \'stv）' },
      { iast: 'akarmaṇi', gloss: '于不作为中，处格单数中性' }
    ],
    rhythm: '前句落于 kadācana，后句三个 mā 排比斩钉截铁，连声密度极高（i→y、a+a→ā、-aḥ→-as/-o \'、-uḥ→-ur、u→v）。',
    summaryZh: '你的本分唯在行事，绝不在果报；莫以果报为行事之因，亦莫执着于不为。'
  },
  {
    id: '2.48',
    speaker: '',
    speakerZh: '（结业推荐偈）',
    meter: 'Anuṣṭubh · 4×8',
    lines: [
      'yogasthaḥ kuru karmāṇi saṅgaṃ tyaktvā dhanañjaya |',
      'siddhyasiddhyoḥ samo bhūtvā samatvaṃ yoga ucyate ||'
    ],
    padaccheda: [
      { iast: 'yoga-sthaḥ', gloss: '安住于瑜伽者，主格单数' },
      { iast: 'kuru', gloss: '去作、履行（√kṛ 命令语气 2sg.）' },
      { iast: 'karmāṇi', gloss: '诸行为，宾格复数中性（karman）' },
      { iast: 'saṅgam', gloss: '执着，宾格单数' },
      { iast: 'tyaktvā', gloss: '舍弃已（√tyaj 绝对分词）' },
      { iast: 'dhanañjaya', gloss: '胜财者（阿周那），呼格' },
      { iast: 'siddhi-asiddhyoḥ', gloss: '于成败二者之中，处格双数（i→y）' },
      { iast: 'samaḥ', gloss: '平等者，主格单数（b 前成 samo）' },
      { iast: 'bhūtvā', gloss: '成为之后（√bhū 绝对分词）' },
      { iast: 'samatvam', gloss: '平等心，主格单数中性' },
      { iast: 'yogaḥ', gloss: '瑜伽（u 前 visarga 脱落成 yoga）' },
      { iast: 'ucyate', gloss: '被称为（√vac 被动 3sg.）' }
    ],
    rhythm: '前句 kuru karmāṇi 明快有劲；后句 samatvaṃ yoga ucyate 宽和如止水，为 2.47 作注。',
    summaryZh: '胜财者啊，舍弃执着、安住瑜伽以行事；于成败之间保持平等，这平等心便称为瑜伽。'
  }
];

export const WORD_GLOSSES = {
  // 块 1
  dharma: '法、正道、本分（阳性 a 结尾）',
  kṣetra: '田野、场域（中性 a 结尾）',
  arjuna: '阿周那（阳性，白净者）',
  kṛṣṇa: '黑天（阳性，深黑者）',
  karma: '行为、业（中性 -an 词干 karman）',
  guru: '师长、尊者（阳性 u 结尾）',
  gaja: '象（阳性）',
  kāka: '乌鸦（阳性）',
  nara: '人（阳性）',
  jñāna: '知、智慧（中性）',
  jala: '水（中性）',
  citta: '心意（中性）',
  deva: '天神（阳性）',
  dāna: '布施、赠予（中性）',
  tvam: '你（代词主格 2sg.）',
  phala: '果实、果报（中性）',
  putra: '儿子（阳性）',
  bhakti: '虔信、奉献（阴性 i 结尾）',
  yoga: '相应、瑜伽（阳性）',
  loka: '世间、世界（阳性）',
  śoka: '忧愁、悲伤（阳性）',
  'devaḥ': '天神（主格单数 -aḥ）',
  devam: '天神（宾格单数 -am）',
  'kṣetre': '在场域中（处格单数 -e）',
  'kṣ': '连写：k + ṣ（क्ष）',
  'jñ': '连写：j + ñ（ज्ञ）',
  'śr': '连写：ś + r（श्र）',

  // 块 2
  'arjunaḥ': '阿周那（主格单数 -aḥ）',
  'kṛṣṇaḥ': '黑天（主格单数 -aḥ）',
  dharmam: '法（宾格单数 -am）',
  phalam: '果实（中性主/宾格 -am）',
  devena: '由天神（具格单数 -ena）',
  yogena: '借由瑜伽（具格单数 -ena）',
  'dharmeṇa': '依法（具格，受 r 影响变 -eṇa）',
  devasya: '天神的（属格单数 -asya）',
  dharmasya: '法的（属格单数 -asya）',
  arjunasya: '阿周那的（属格单数 -asya）',
  deve: '在天神之中（处格单数 -e）',
  dharmakṣetre: '在法之原野中（处格 -e）',
  asti: '是、在（√as 3sg.）',
  santi: '是、在（√as 3pl.）',
  asmi: '我是（√as 1sg.）',
  bhavati: '成为、发生（√bhū 3sg.）',
  bhavanti: '成为、发生（√bhū 3pl.）',
  'bhūḥ': '成为（√bhū 指令式 2sg.；2.47 作 bhūr）',
  ca: '与、及（不变词）',
  eva: '正、唯独（不变词）',
  iti: '引语收束词「如是」（不变词）',

  // 块 3
  'devī': '女神（阴性 -ī）',
  'nadī': '河流（阴性 -ī）',
  'kathā': '故事、宣说（阴性 -ā）',
  agni: '火（阳性 -i）',
  'vāyu': '风（阳性 -u）',
  madhu: '蜜（中性 -u）',
  'jñānam': '智慧（中性主/宾格 -am）',
  kurukṣetra: '俱卢之野（中性复合词）',
  dharmakṣetra: '法之原野（中性复合词）',
  karmaphala: '行为之果（依主释复合词）',
  'jñānayoga': '智慧瑜伽（依主释复合词）',
  bhaktiyoga: '虔信瑜伽（依主释复合词）',
  'samavetāḥ': '已云集者（主格复数）',
  'yuyutsavaḥ': '欲战者（主格复数）',
  'māmakāḥ': '我之子辈（主格复数）',
  'pāṇḍavāḥ': '般度诸子（主格复数）',
  'sañjaya': '三阇耶啊！（呼格单数）',
  kurukṣetre: '在俱卢之野中（处格单数）',

  // 块 4–10 精选建议词
  'karmaṇi': '于行为中（处格单数中性）',
  'adhikāraḥ': '权责、本分（主格单数）',
  'te': '你的（属格/为格 2sg.）',
  'mā': '切莫（禁止不变词）',
  'phaleṣu': '于果报中（处格复数）',
  'kadācana': '绝不、在任何时候',
  'karmaphalahetuḥ': '行为之果的动因（三层复合）',
  'saṅgaḥ': '执着（主格单数）',
  'astu': '愿有、存在（√as 命令式 3sg.）',
  'akarmaṇi': '于不作为中（处格单数）',
  'kṛpayā': '出于悲悯（具格单数阴性）',
  'āviṣṭam': '被笼罩者（宾格过去分词）',
  'viṣīdantam': '沮丧者（宾格现在分词）',
  'uvāca': '说道（√vac 完成时 3sg.）',
  'madhusūdanaḥ': '黑天（灭蜜魔者，主格）',
  'kutaḥ': '从何而来（疑问不变词）',
  'kaśmalam': '迷惘、怯懦（中性主格）',
  'viṣame': '于危急处（处格单数）',
  'klaibyam': '懦弱（宾格单数中性）',
  'tyaktvā': '舍弃已（√tyaj 绝对分词）',
  'uttiṣṭha': '站起来！（ud-√sthā 命令式）',
  'bhīṣmam': '毗湿摩（宾格单数）',
  'saṅkhye': '于战场中（处格单数）',
  'pūjārhau': '堪受敬拜之二位（双数）',
  'gurūn': '师长们（宾格复数）',
  'bhaikṣyam': '乞食（宾格单数中性）',
  'bhogān': '享乐（宾格复数）',
  'aśocyān': '不当哀伤者（宾格复数）',
  'paṇḍitāḥ': '智者们（主格复数）',
  'gatāsūn': '死者/气绝者（宾格复数）',
  'janādhipāḥ': '诸王/万民之主（依主释）',
  'bhaviṣyāmaḥ': '我们将存在（√bhū 将来时）',
  'āsam': '我曾存在（√as 未完成时）',
  'dehinaḥ': '有身者之（属格单数）',
  'dehāntaraprāptiḥ': '另得新身（三层复合）',
  'dhīraḥ': '沉毅智者（主格单数）',
  'mātrāsparśāḥ': '感官触缘（依主释）',
  'anityāḥ': '无常者（主格复数）',
  'titikṣasva': '忍耐吧！（命令式）',
  'puruṣarṣabha': '人中豪杰（呼格）',
  'samaduḥkhasukham': '苦乐平等者（多财释）',
  'amṛtatvāya': '为不死之境（为格单数）',
  'asataḥ': '非实有者之（属格）',
  'sataḥ': '实有者之（属格）',
  'tattvadarśibhiḥ': '由真如照见者（具格复数）',
  'avināśi': '不灭者（中性）',
  'tatam': '周遍（过去分词）',
  'kartum': '去作（√kṛ 不定式）',
  'antavantaḥ': '有尽期者（主格复数）',
  'śarīriṇaḥ': '有身者之（属格）',
  'yudhyasva': '战斗吧！（命令式）',
  'hantāram': '杀者（宾格单数）',
  'hanyate': '被杀（√han 被动 3sg.）',
  'vijānītaḥ': '二人知晓（双数）',
  'jāyate': '出生（√jan 3sg.）',
  'śāśvataḥ': '永恒者（主格单数）',
  'purāṇaḥ': '太古常存者（主格单数）',
  'avyayam': '不坏者（宾格单数）',
  'ghātayati': '使人杀（使役 3sg.）',
  'vāsāṃsi': '衣裳（复数中性）',
  'jīrṇāni': '破旧的（复数中性）',
  'navāni': '崭新的（复数中性）',
  'chindanti': '斩裂（√chid 3pl.）',
  'pāvakaḥ': '烈火（主格单数）',
  'mārutaḥ': '疾风（主格单数）',
  'acchedyaḥ': '不可斩者（主格）',
  'sthāṇuḥ': '岿然之柱（主格）',
  'sanātanaḥ': '远古永存者（主格）',
  'avyaktaḥ': '未显者（主格）',
  'acintyaḥ': '不可思议者（主格）',
  'viditvā': '知晓已（绝对分词）',
  'nityajātam': '常生者（宾格）',
  'mahābāho': '巨臂者啊！（呼格）',
  'mṛtam': '已死者（宾格过去分词）',
  'jātasya': '已生者之（属格）',
  'dhruvaḥ': '必然的（主格）',
  'aparihārye': '无可避免者中（处格）',
  'dṛṣṭvā': '见已（√dṛś 绝对分词）',
  'yogasthaḥ': '安住于瑜伽者（主格）',
  'kuru': '去做！（√kṛ 命令式 2sg.）',
  'karmāṇi': '诸行为（复数中性）',
  'samatvam': '平等心（中性主格）',
  'siddhyasiddhyoḥ': '于成败二者中（处格双数）',
  'ucyate': '被称为（√vac 被动 3sg.）',
  'caiva': '亦正（ca + eva）',
  'evādhikāraḥ': '唯独权责（eva + adhikāraḥ）',
  'pāṇḍavāś': '般度诸子（c 前腭化形）',
  'karoti': '作、行（√kṛ 3sg.）',
  'kurvanti': '作、行（√kṛ 3pl.）',
  'bhūtvā': '成为之后（√bhū 绝对分词）',
  'samavetā': '已云集（连声形）',
  'dhanañjaya': '胜财者/阿周那（呼格）'
};

export const REFERENCE_RAW = {
  vowels: [
    { iast: 'a', dev: 'अ', matra: '—（自带）', kind: '短元音', tip: '短「阿」，喉部放松；辅音默认自带' },
    { iast: 'ā', dev: 'आ', matra: 'ा', kind: '长元音', tip: '长「阿」，时长为短音两倍' },
    { iast: 'i', dev: 'इ', matra: 'ि', kind: '短元音', tip: '短「伊」，附标写在辅音左侧' },
    { iast: 'ī', dev: 'ई', matra: 'ी', kind: '长元音', tip: '长「伊」，附标写在辅音右侧' },
    { iast: 'u', dev: 'उ', matra: 'ु', kind: '短元音', tip: '短「乌」，圆唇短促' },
    { iast: 'ū', dev: 'ऊ', matra: 'ू', kind: '长元音', tip: '长「乌」，圆唇拉长' },
    { iast: 'ṛ', dev: 'ऋ', matra: 'ृ', kind: '短元音', tip: '卷舌元音，近似短「日/ri」舌尖上卷' },
    { iast: 'ṝ', dev: 'ॠ', matra: 'ॄ', kind: '长元音', tip: '长卷舌元音（经典中罕见）' },
    { iast: 'ḷ', dev: 'ऌ', matra: 'ॢ', kind: '短元音', tip: '边音元音，近似「lri」（仅见于 √kḷp 等词）' },
    { iast: 'e', dev: 'ए', matra: 'े', kind: '复合长元音', tip: '长「诶」，永为长音（无短 e）' },
    { iast: 'ai', dev: 'ऐ', matra: 'ै', kind: '复合长元音', tip: '「艾」，长复合音（a+i）' },
    { iast: 'o', dev: 'ओ', matra: 'ो', kind: '复合长元音', tip: '长「欧」，永为长音（无短 o）' },
    { iast: 'au', dev: 'औ', matra: 'ौ', kind: '复合长元音', tip: '「奥」，长复合音（a+u）' },
    { iast: 'ḹ', dev: 'ॡ', matra: 'ॣ', kind: '补表长元音', tip: '传统 48+ 体系对称补位（实战极少出现）' }
  ],
  stopGroups: [
    {
      name: '喉音（软腭）',
      tip: '舌根抵软腭发声',
      items: [
        { iast: 'k', dev: 'क', role: '清', tip: '不送气「歌」' },
        { iast: 'kh', dev: 'ख', role: '清送气', tip: '送气「科」' },
        { iast: 'g', dev: 'ग', role: '浊', tip: '声带震动 g' },
        { iast: 'gh', dev: 'घ', role: '浊送气', tip: '浊 g 带强呼气' },
        { iast: 'ṅ', dev: 'ङ', role: '鼻音', tip: '英语 sing 的 ng' }
      ]
    },
    {
      name: '腭音（硬腭）',
      tip: '舌面贴硬腭（非英语 ch）',
      items: [
        { iast: 'c', dev: 'च', role: '清', tip: '不送气「鸡/基」偏轻' },
        { iast: 'ch', dev: 'छ', role: '清送气', tip: '送气「七」偏轻' },
        { iast: 'j', dev: 'ज', role: '浊', tip: '浊音「j」' },
        { iast: 'jh', dev: 'झ', role: '浊送气', tip: '浊 j 带呼气' },
        { iast: 'ñ', dev: 'ञ', role: '鼻音', tip: '西语 ñ / 近似「尼」鼻化' }
      ]
    },
    {
      name: '卷舌音（顶音）',
      tip: '舌尖上卷抵硬腭顶部',
      items: [
        { iast: 'ṭ', dev: 'ट', role: '清', tip: '卷舌不送气 t' },
        { iast: 'ṭh', dev: 'ठ', role: '清送气', tip: '卷舌送气 t' },
        { iast: 'ḍ', dev: 'ड', role: '浊', tip: '卷舌浊 d' },
        { iast: 'ḍh', dev: 'ढ', role: '浊送气', tip: '卷舌浊送气 d' },
        { iast: 'ṇ', dev: 'ण', role: '鼻音', tip: '卷舌鼻音 n（舌尖顶上腭）' }
      ]
    },
    {
      name: '齿音',
      tip: '舌尖轻抵上齿背（中文 d/t 靠前）',
      items: [
        { iast: 't', dev: 'त', role: '清', tip: '不送气「得」' },
        { iast: 'th', dev: 'थ', role: '清送气', tip: '送气「特」（非英语 th）' },
        { iast: 'd', dev: 'द', role: '浊', tip: '浊音 d' },
        { iast: 'dh', dev: 'ध', role: '浊送气', tip: '浊 d 带强呼气（如 dharma）' },
        { iast: 'n', dev: 'न', role: '鼻音', tip: '普通齿鼻音「呢」' }
      ]
    },
    {
      name: '唇音',
      tip: '双唇开合（ph 绝不是 f）',
      items: [
        { iast: 'p', dev: 'प', role: '清', tip: '不送气「波」' },
        { iast: 'ph', dev: 'फ', role: '清送气', tip: '双唇爆破送气「泼」，绝非 f' },
        { iast: 'b', dev: 'ब', role: '浊', tip: '浊音 b' },
        { iast: 'bh', dev: 'भ', role: '浊送气', tip: '浊 b 带强呼气（如 bhakti）' },
        { iast: 'm', dev: 'म', role: '鼻音', tip: '双唇鼻音「摸」' }
      ]
    }
  ],
  semivowels: [
    { iast: 'y', dev: 'य', role: '腭半元音', tip: '同「伊」滑音，如 yoga' },
    { iast: 'r', dev: 'र', role: '卷舌半元音', tip: '舌尖轻颤一下 r' },
    { iast: 'l', dev: 'ल', role: '齿边音', tip: '普通 l，如 loka' },
    { iast: 'v', dev: 'व', role: '唇齿半元音', tip: '介于 w 与轻 v 之间，如 deva' }
  ],
  sibilants: [
    { iast: 'ś', dev: 'श', role: '腭咝音', tip: '舌面贴硬腭「希」，如 śoka' },
    { iast: 'ṣ', dev: 'ष', role: '卷舌咝音', tip: '舌尖上卷「师」，如 kṣetra' },
    { iast: 's', dev: 'स', role: '齿咝音', tip: '舌尖抵齿「丝」，如 sañjaya' },
    { iast: 'h', dev: 'ह', role: '浊喉擦音', tip: '轻吐带声呼气 h' }
  ],
  marks: [
    { iast: 'ṃ', dev: 'ं', role: 'anusvāra（随韵）', tip: '鼻音共鸣点，按后接辅音部位轻带鼻音' },
    { iast: 'ḥ', dev: 'ः', role: 'visarga（止声）', tip: '元音后轻吐一口气息并略回响前一元音' },
    { iast: "'", dev: 'ऽ', role: 'avagraha（省音符）', tip: '标记此处吞掉了词首短 a（如 saṅgo \'stu）' },
    { iast: 'virāma', dev: '्', role: '去元音符', tip: '杀掉辅音自带的 a，或标示词尾纯辅音' },
    { iast: '| / ||', dev: '। / ॥', role: 'daṇḍa（竖线句读）', tip: '। 半偈停顿，॥ 全偈收束' }
  ],
  conjuncts: [
    { iast: 'kṣ', dev: 'क्ष', parts: 'k + ṣ', tip: '如 kṣetra（原野）' },
    { iast: 'jñ', dev: 'ज्ञ', parts: 'j + ñ', tip: '古读 jñ，今常读 gyã；如 jñāna' },
    { iast: 'śr', dev: 'श्र', parts: 'ś + r', tip: '如 śrī（吉祥）' },
    { iast: 'tr', dev: 'त्र', parts: 't + r', tip: '如 putra / kṣetra' },
    { iast: 'pr', dev: 'प्र', parts: 'p + r', tip: '如 prajñā' },
    { iast: 'dr', dev: 'द्र', parts: 'd + r', tip: '如 droṇa' }
  ],
  declensions: [
    { stem: 'deva', gender: '阳性 -a', nom: 'devaḥ', acc: 'devam', ins: 'devena', gen: 'devasya', loc: 'deve' },
    { stem: 'dharma', gender: '阳性 -a', nom: 'dharmaḥ', acc: 'dharmam', ins: 'dharmeṇa*', gen: 'dharmasya', loc: 'dharme' },
    { stem: 'kṣetra', gender: '中性 -a', nom: 'kṣetram', acc: 'kṣetram', ins: 'kṣetreṇa*', gen: 'kṣetrasya', loc: 'kṣetre' },
    { stem: 'loka', gender: '阳性 -a', nom: 'lokaḥ', acc: 'lokam', ins: 'lokena', gen: 'lokasya', loc: 'loke' },
    { stem: 'arjuna', gender: '阳性 -a', nom: 'arjunaḥ', acc: 'arjunam', ins: 'arjunena', gen: 'arjunasya', loc: 'arjune' }
  ],
  extraDeclensions: [
    { label: '阴性 -ā（kathā 故事）', forms: '主 kathā · 宾 kathām · 具 kathayā · 属 kathāyāḥ · 处 kathāyām' },
    { label: '阴性 -ī（devī 女神）', forms: '主 devī · 宾 devīm · 具 devyā · 属 devyāḥ · 处 devyām' },
    { label: '中性 -a（phala 果实）', forms: '主/宾 phalam（同形）· 具 phalena · 属 phalasya · 处 phale · 复处 phaleṣu' },
    { label: '中性 -an（karman 行为）', forms: '主/宾 karma · 具 karmaṇā · 属 karmaṇaḥ · 处 karmaṇi · 复主宾 karmāṇi' }
  ],
  verbRoots: [
    { root: '√as', meaning: '是、在', forms: 'asti（3sg.）· santi（3pl.）· asmi（1sg.）· astu（命令 3sg.）' },
    { root: '√bhū', meaning: '成为、存在', forms: 'bhavati（3sg.）· bhavanti（3pl.）· bhūḥ/bhūr（指令 2sg.）· bhūtvā（已成）' },
    { root: '√kṛ', meaning: '作、行', forms: 'karoti（3sg.）· kurvanti（3pl.）· kuru（命令 2sg.）· akurvata（过去 3pl.）· kṛtam（已作）' }
  ],
  sandhiRules: [
    { day: 71, rule: '-aḥ 在浊音前 → -o', example: 'saṅgaḥ + astu → saṅgo \'stu；bhāvaḥ + nābhāvaḥ → bhāvo nābhāvaḥ', ref: '2.47 / 2.16' },
    { day: 72, rule: '-aḥ 在 c 前 → -aś', example: 'pāṇḍavāḥ + caiva → pāṇḍavāś caiva', ref: '1.1' },
    { day: 73, rule: 'a / ā + e → ai', example: 'ca + eva → caiva；paśya + etām → paśyaitām', ref: '1.1 / 1.3' },
    { day: 74, rule: 'a / ā + a / ā → ā', example: 'eva + adhikāraḥ → evādhikāraḥ；kṛpayā + āviṣṭam → kṛpayāviṣṭam', ref: '2.47 / 2.1' },
    { day: 75, rule: 'i 在异元音前 → y；u → v', example: 'karmaṇi + eva → karmaṇy eva；astu + akarmaṇi → astv akarmaṇi', ref: '2.47' },
    { day: 76, rule: '-aḥ 在短 a 前 → -o \'（avagraha）', example: 'saṅgaḥ + astu → saṅgo \'stu；saḥ + amṛta → so \'mṛta', ref: '2.47 / 2.15' },
    { day: 77, rule: 'a 结尾阳性五格总览', example: 'devaḥ / devam / devena / devasya / deve', ref: '块 2 卡' },
    { day: 78, rule: '中性主宾同形', example: 'phalam / kṣetram / jñānam（主格宾格同形）', ref: 'Day 23' },
    { day: 79, rule: '-ta / -nt 分词构成', example: '-ta：samavetāḥ / hatam；-nt：viṣīdantam', ref: 'Day 51–52' },
    { day: 80, rule: '综合回灌：-aḥ 在 t 前 → -as；-uḥ 在浊音前 → -ur', example: 'adhikāraḥ + te → adhikāras te；hetuḥ + bhūḥ → hetur bhūr', ref: '1.1 + 2.47' }
  ],
  compounds: [
    { name: '依主释', skt: 'tatpuruṣa', pattern: 'X 的 Y / 于 X 的 Y（中心在后）', example: 'dharma-kṣetra（法之原野）· karma-phala（行为之果）' },
    { name: '多财释', skt: 'bahuvrīhi', pattern: '具有……的（中心在词外）', example: 'gata-asūn（气已绝之人）· mahā-bāho（巨臂者）' },
    { name: '相违释', skt: 'dvandva', pattern: 'A 和 B（并列相加）', example: 'śīta-uṣṇa-sukha-duḥkha（冷热苦乐）· siddhi-asiddhi（成败）' },
    { name: '副词性', skt: 'avyayībhāva', pattern: '不变词打头，整词作副词', example: 'yathā-śakti（依力）· anu-kṣaṇam（刹那不停）' }
  ],
  sixColExamples: [
    { form: 'kurukṣetre', root: 'kuru + kṣetra（中性）', grammar: '处格 · 单数 · 依主释', func: '地点状语', gloss: '俱卢之野', draft: '在俱卢之野上' },
    { form: 'pāṇḍavāḥ', root: 'pāṇḍava（< pāṇḍu）', grammar: '主格 · 复数 · 阳性', func: '主语（与 māmakāḥ 并列）', gloss: '般度族诸子', draft: '般度诸子' },
    { form: 'adhikāraḥ', root: 'adhi-√kṛ', grammar: '主格 · 单数 · 阳性', func: '主语', gloss: '权责、本分、管辖权', draft: '你的本分' },
    { form: 'karmaphalahetuḥ', root: 'karman + phala + hetu', grammar: '主格 · 单数 · 阳性 · 三层依主释', func: '表语（配 mā bhūḥ）', gloss: '业果之动因', draft: '以果报为行事之因' }
  ]
};
