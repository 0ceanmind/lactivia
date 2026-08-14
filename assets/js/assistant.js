/* ==========================================================================
   LAACTIVA — project assistant

   Runs entirely in the browser against a curated knowledge base built from
   the LAACTIVA pitch document. No API key ships to the client and no network
   call is made, so it cannot fail or leak a secret during a live pitch.
   It answers questions about this project only; anything else gets a polite
   redirect back to the topics it does cover.
   ========================================================================== */
(function () {
  'use strict';

  /* ----------------------------------------------------------------------
     Knowledge base — every fact here comes from the LAACTIVA document
     ---------------------------------------------------------------------- */
  var KB = [
    {
      id: 'about',
      kw: ['laactiva', 'لاكتيفا', 'مشروع', 'project', 'فكرة', 'idea', 'تعريف', 'نبذة', 'startup', 'venture'],
      q: { ar: 'ما هو مشروع LAACTIVA؟', en: 'What is LAACTIVA?' },
      a: {
        ar: 'LAACTIVA مشروع عُماني يحوّل مخلفات الطعام إلى حمض اللاكتيك L(+) عالي القيمة عبر التخمير. الشعار: «From Waste to the Worth» — من النفايات إلى القيمة. الفكرة تعالج مشكلتين في وقت واحد: تراكم النفايات العضوية في السلطنة، والاعتماد الكامل على استيراد المواد الكيميائية الصناعية.',
        en: 'LAACTIVA is an Omani venture that converts food waste into high-value L(+)-Lactic Acid through fermentation. The motto is "From Waste to the Worth". It tackles two problems at once: organic waste piling up in the Sultanate, and total dependence on imported industrial chemicals.'
      }
    },
    {
      id: 'problem',
      kw: ['مشكلة', 'مشاكل', 'problem', 'problems', 'issue', 'تحدي', 'challenge', 'الحاجة'],
      q: { ar: 'ما المشكلة التي يحلها المشروع؟', en: 'What problem does it solve?' },
      a: {
        ar: 'مشكلتان متوازيتان: أولاً، تستقبل سلطنة عُمان أكثر من 3 ملايين طن من النفايات سنوياً، وتمثل مخلفات الطعام جزءاً كبيراً منها وتُدفن في المكبات بلا قيمة. ثانياً، تستورد الشركات في عُمان أكثر من 16 ألف طن من المواد الصناعية والبلاستيكية بقيمة تقارب 15 مليون ريال عُماني سنوياً. نفايات غير مستغلة + اعتماد على الاستيراد = فرصة استراتيجية لم تُستغل بعد.',
        en: 'Two parallel problems. First, Oman receives more than 3 million tons of waste a year, and food waste is a large share of it — buried in landfill with no value recovered. Second, companies in Oman import over 16,000 tons of industrial and plastic materials worth nearly 15 million OMR every year. Unused waste plus import dependence equals a strategic opportunity nobody has captured yet.'
      }
    },
    {
      id: 'waste',
      kw: ['نفايات', 'مخلفات', 'waste', 'landfill', 'مكبات', '3 ملايين', 'ملايين طن', 'garbage', 'trash', 'عضوية', 'organic'],
      q: { ar: 'كم حجم النفايات في عُمان؟', en: 'How much waste does Oman produce?' },
      a: {
        ar: 'تستقبل سلطنة عُمان أكثر من 3 ملايين طن من النفايات سنوياً، وتمثل مخلفات الطعام جزءاً كبيراً من هذا الرقم. اليوم تُدفن هذه المخلفات في المكبات، بينما تُعد بالنسبة لـ LAACTIVA مادة خام مجانية تقريباً.',
        en: 'Oman receives more than 3 million tons of waste per year, and food waste makes up a large share of it. Today that waste is landfilled — for LAACTIVA it is an almost free raw material.'
      }
    },
    {
      id: 'imports',
      kw: ['استيراد', 'مستورد', 'import', 'imports', '16 الف', '16000', '15 مليون', 'خارج', 'abroad', 'foreign'],
      q: { ar: 'ما حجم الاستيراد الذي يستهدفه المشروع؟', en: 'What imports does the project replace?' },
      a: {
        ar: 'تستورد الشركات في عُمان أكثر من 16 ألف طن من المواد الصناعية والبلاستيكية بقيمة تقارب 15 مليون ريال عُماني سنوياً، كما تستورد السلطنة حمض اللاكتيك وأملاحه ومشتقاته بالكامل من الخارج. الفرصة الأكبر هي استبدال هذه الـ16 ألف طن بمنتجات حيوية محلية.',
        en: 'Companies in Oman import more than 16,000 tons of industrial and plastic materials worth close to 15 million OMR a year, and the Sultanate imports lactic acid, its salts and derivatives entirely from abroad. The biggest opportunity is replacing those 16,000 tons with locally made bio-based products.'
      }
    },
    {
      id: 'solution',
      kw: ['حل', 'الحل', 'solution', 'solve', 'approach', 'معالجة', 'تعالجون'],
      q: { ar: 'ما هو الحل الذي تقدمه LAACTIVA؟', en: 'What is the solution?' },
      a: {
        ar: 'الحل ثلاثي: (1) تحويل مخلفات الطعام إلى L(+)-Lactic Acid عالي القيمة بدل التخلص منها في المكبات؛ (2) خدمة قطاعات B2B بمادة خام حيوية مُنتَجة محلياً للمنظفات والتجميل والكيماويات والتغليف الحيوي؛ (3) بناء اقتصاد مستدام: نفايات ← مادة كيميائية ثمينة ← صناعة مستدامة.',
        en: 'Three moves: (1) convert food waste into high-value L(+)-Lactic Acid instead of landfilling it; (2) serve B2B sectors with a locally produced bio-based raw material for detergents, cosmetics, chemicals and bio-packaging; (3) build a sustainable economy — waste becomes a valuable chemical, which becomes sustainable industry.'
      }
    },
    {
      id: 'product',
      kw: ['منتج', 'المنتج', 'product', 'حمض اللاكتيك', 'lactic acid', 'lactic', 'تنتجون', 'تبيعون', 'sell', 'عبوة', 'pack', 'container'],
      q: { ar: 'ما هو المنتج بالضبط؟', en: 'What exactly is the product?' },
      a: {
        ar: 'المنتج هو LAACTIVA L(+)-Lactic Acid بدرجة Technical Grade، بنقاوة ضوئية 99.7% L(+) وتركيز 702 g/L، يُباع في عبوات صناعية سعة 25 كجم. سعر البيع 0.720 ريال عُماني للكيلوجرام، أي 18 ريالاً عُمانياً للعبوة الواحدة. الصنع في سلطنة عُمان.',
        en: 'The product is LAACTIVA L(+)-Lactic Acid, Technical Grade, at 99.7% L(+) optical purity and 702 g/L concentration, sold in 25 kg industrial packs. The selling price is 0.720 OMR per kilogram, which is 18 OMR per pack. Made in the Sultanate of Oman.'
      }
    },
    {
      id: 'purity',
      kw: ['نقاوة', 'نقاء', 'purity', 'pure', '99.7', 'جودة', 'quality', 'ضوئية', 'optical', 'grade', 'درجة'],
      q: { ar: 'ما نقاوة المنتج؟', en: 'What is the purity?' },
      a: {
        ar: 'النقاوة الضوئية 99.7% L(+) — وهي أعلى من Galactic (97% كحد أدنى) وأعلى من Corbion (95% كحد أدنى). الدرجة هي Technical Grade. النقاوة الضوئية العالية مهمة لأن المتصاور L(+) هو الشكل النشط بيولوجياً والمطلوب صناعياً.',
        en: 'Optical purity is 99.7% L(+) — higher than Galactic (97% minimum) and Corbion (95% minimum). The grade is Technical Grade. High optical purity matters because the L(+) enantiomer is the biologically active form and the one industry wants.'
      }
    },
    {
      id: 'price',
      kw: ['سعر', 'اسعار', 'price', 'pricing', 'cost', 'تكلفة', 'كم يكلف', 'كم سعر', '0.720', '18', 'ريال', 'omr', 'كيلو', 'kg'],
      q: { ar: 'كم سعر المنتج؟', en: 'How is the product priced?' },
      a: {
        ar: 'سعر البيع 0.720 ريال عُماني للكيلوجرام، و18 ريالاً عُمانياً لعبوة 25 كجم. للمقارنة، سعر Galactic هو 0.920 ريال/كجم، أي أن LAACTIVA أرخص بنحو 22%. أما Corbion فسعره يعتمد على تكاليف الاستيراد. وتتراوح قيمة الكيلو في السوق بين 3.7 و9.4 ريال عُماني.',
        en: 'The selling price is 0.720 OMR per kilogram, or 18 OMR for a 25 kg pack. For comparison, Galactic sells at 0.920 OMR/kg, making LAACTIVA about 22% cheaper. Corbion pricing depends on import costs. Market value per kilogram ranges from 3.7 to 9.4 OMR.'
      }
    },
    {
      id: 'concentration',
      kw: ['تركيز', 'concentration', '702', 'g/l', 'كثافة'],
      q: { ar: 'ما تركيز المنتج؟', en: 'What is the concentration?' },
      a: {
        ar: 'تركيز المنتج 702 جرام/لتر (702 g/L)، بدرجة Technical Grade ونقاوة ضوئية 99.7% L(+).',
        en: 'The concentration is 702 g/L, at Technical Grade with 99.7% L(+) optical purity.'
      }
    },
    {
      id: 'molecule',
      kw: ['جزيء', 'molecule', 'صيغة', 'formula', 'c3h6o3', 'كيمياء', 'chemistry', 'متصاور', 'enantiomer', 'كتلة', 'molar', '90.08'],
      q: { ar: 'ما هو حمض اللاكتيك كيميائياً؟', en: 'What is lactic acid chemically?' },
      a: {
        ar: 'حمض اللاكتيك صيغته C₃H₆O₃ وكتلته المولية 90.08 جرام/مول. له متصاوران، وLAACTIVA تنتج المتصاور L(+) وهو الشكل النشط بيولوجياً، بنقاوة ضوئية 99.7%. يمكنك تدوير نموذج الجزيء ثلاثي الأبعاد في قسم «الجزيء» في هذا الموقع.',
        en: 'Lactic acid has the formula C₃H₆O₃ and a molar mass of 90.08 g/mol. It has two enantiomers, and LAACTIVA produces the L(+) form — the biologically active one — at 99.7% optical purity. You can rotate the 3D model of the molecule in the Molecule section of this site.'
      }
    },
    {
      id: 'process',
      kw: ['عملية', 'انتاج', 'إنتاج', 'process', 'production', 'مراحل', 'خطوات', 'steps', 'stages', 'تصنيع', 'manufacturing', 'كيف تنتجون'],
      q: { ar: 'كيف تتم عملية الإنتاج؟', en: 'How does production work?' },
      a: {
        ar: 'ست مراحل: (1) جمع مخلفات الطعام من المطاعم والفنادق والكافيتيريات؛ (2) الفرز والتحضير بإزالة البلاستيك والمعادن ثم الوزن؛ (3) الطحن والخلط بالماء لتكوين خليط قابل للتخمير؛ (4) التخمير حيث تحوّل البكتيريا السكريات والنشا إلى حمض اللاكتيك داخل المفاعل الحيوي؛ (5) الترشيح والتنقية لفصل المواد الصلبة والأملاح والشوائب؛ (6) الفحص والتعبئة في عبوات 25 كجم.',
        en: 'Six stages: (1) collect food waste from restaurants, hotels and cafeterias; (2) sort and prepare — remove plastics and metals, then weigh; (3) grind and mix with water into a fermentable slurry; (4) ferment, where bacteria convert sugars and starch into lactic acid inside the bioreactor; (5) filter and purify to separate solids, salts and impurities; (6) test and pack into 25 kg containers.'
      }
    },
    {
      id: 'fermentation',
      kw: ['تخمير', 'fermentation', 'بكتيريا', 'bacteria', 'مفاعل', 'bioreactor', 'حيوي', 'microbial'],
      q: { ar: 'كيف يتم التخمير؟', en: 'How does the fermentation work?' },
      a: {
        ar: 'في مرحلة التخمير تحوّل البكتيريا السكريات والنشا الموجودة في مخلفات الطعام إلى حمض اللاكتيك داخل المفاعل الحيوي. يسبق ذلك طحن المخلفات وخلطها بالماء لتكوين خليط قابل للتخمير، ويليها الترشيح والتنقية لتركيز الحمض وفصل الشوائب.',
        en: 'During fermentation, bacteria convert the sugars and starch in the food waste into lactic acid inside the bioreactor. Before that the waste is ground and mixed with water into a fermentable slurry; afterwards it goes through filtration and purification to concentrate the acid and remove impurities.'
      }
    },
    {
      id: 'feedstock',
      kw: ['مادة خام', 'مصدر', 'feedstock', 'raw material', 'مطاعم', 'فنادق', 'restaurants', 'hotels', 'من اين', 'source', 'تجمعون', 'تجيبون', 'تحصلون', 'collect', 'اين تجمعون'],
      q: { ar: 'من أين تحصلون على المادة الخام؟', en: 'Where does the raw material come from?' },
      a: {
        ar: 'المادة الخام هي مخلفات الطعام، وتُجمع من المطاعم والفنادق والكافيتيريات. موردو مخلفات الطعام هؤلاء هم أحد الشركاء الرئيسيين في نموذج العمل، وهذا ما يجعل تكلفة المادة الخام منخفضة جداً مقارنة بالمنافسين الذين يستخدمون كربوهيدرات مشتراة.',
        en: 'The feedstock is food waste, collected from restaurants, hotels and cafeterias. Those waste suppliers are one of the key partners in the business model, which is what keeps raw material cost very low compared with competitors buying purchased carbohydrates.'
      }
    },
    {
      id: 'market',
      kw: ['سوق', 'السوق', 'market', 'حجم السوق', 'market size', 'نمو', 'growth', '2.8', '5.0', 'مليار', 'billion', '2033', '2025'],
      q: { ar: 'ما حجم السوق؟', en: 'How big is the market?' },
      a: {
        ar: 'السوق العالمي لحمض اللاكتيك يُقدّر بـ2.8 مليار دولار في 2025، ومن المتوقع أن يصل إلى 5.0 مليار دولار في 2033. محلياً، تستورد عُمان حمض اللاكتيك وأملاحه ومشتقاته بالكامل، وقيمة الكيلو في السوق تتراوح بين 3.7 و9.4 ريال عُماني — سوق محتمل عالي القيمة.',
        en: 'The global lactic acid market is estimated at $2.8 billion in 2025 and is expected to reach $5.0 billion by 2033. Locally, Oman imports lactic acid, its salts and derivatives entirely, and market value per kilogram runs from 3.7 to 9.4 OMR — a high-value addressable market.'
      }
    },
    {
      id: 'demand',
      kw: ['طلب', 'demand', 'oq', 'mazoon', 'مزون', 'areej', 'اريج', 'api oils', 'api', 'شركات', 'شركة', 'company', 'companies', 'b2b', '10500', 'طن سنويا'],
      q: { ar: 'من هي الشركات التي تمثل الطلب؟', en: 'Which companies represent the demand?' },
      a: {
        ar: 'الشركات العُمانية الكبرى تمثل طلباً صناعياً ضخماً: OQ أكثر من 3000 طن سنوياً، Areej 3000 طن سنوياً، API Oils 2500 طن سنوياً، وMazoon 2000 طن سنوياً — أي أكثر من 10,500 طن سنوياً من الطلب المحلي المعروف. هدف LAACTIVA هو أخذ حصة تدريجية من هذا السوق.',
        en: 'Major Omani companies represent enormous industrial demand: OQ over 3,000 tons a year, Areej 3,000 tons, API Oils 2,500 tons and Mazoon 2,000 tons — more than 10,500 tons a year of identified local demand. LAACTIVA aims to capture a gradual share of that market.'
      }
    },
    {
      id: 'customers',
      kw: ['عملاء', 'زبائن', 'customers', 'clients', 'قطاعات', 'segments', 'من يشتري', 'who buys', 'target', 'مستهدف'],
      q: { ar: 'من هم عملاؤكم المستهدفون؟', en: 'Who are the target customers?' },
      a: {
        ar: 'أربعة قطاعات: مصانع المنظفات والكيماويات، شركات التجميل والعناية الشخصية، شركات التغليف الحيوي، وموزعو المواد الكيميائية. العلاقة معهم تقوم على عقود توريد طويلة الأجل، ودعم فني متخصص، وشراكات استراتيجية.',
        en: 'Four segments: detergent and chemical plants, cosmetics and personal care companies, bio-packaging companies, and chemical distributors. Relationships are built on long-term supply contracts, specialised technical support and strategic partnerships.'
      }
    },
    {
      id: 'uses',
      kw: ['استخدام', 'استخدامات', 'uses', 'application', 'تطبيقات', 'فائدة', 'منظفات', 'detergent', 'تجميل', 'cosmetic', 'تغليف', 'packaging', 'plastic', 'بلاستيك'],
      q: { ar: 'ما استخدامات حمض اللاكتيك؟', en: 'What is lactic acid used for?' },
      a: {
        ar: 'حمض اللاكتيك مادة خام حيوية تخدم: صناعة المنظفات، مستحضرات التجميل والعناية، الصناعات الكيميائية، والتغليف الحيوي. الفرصة الأكبر محلياً هي استبدال 16 ألف طن من المنتجات البلاستيكية المستوردة بمنتجات حيوية مصنوعة من هذا الحمض.',
        en: 'Lactic acid is a bio-based raw material serving detergents, cosmetics and personal care, chemical industries, and bio-packaging. The biggest local opportunity is replacing 16,000 tons of imported plastic products with bio-based ones made from it.'
      }
    },
    {
      id: 'competitors',
      kw: ['منافس', 'منافسين', 'competitor', 'competitors', 'competition', 'galactic', 'corbion', 'مقارنة', 'comparison', 'ميزة', 'advantage', 'تنافسية', 'لماذا انتم'],
      q: { ar: 'من هم منافسوكم وما ميزتكم؟', en: 'Who are the competitors and what is your edge?' },
      a: {
        ar: 'المنافسان العالميان هما Galactic (بلجيكا) وCorbion (هولندا). LAACTIVA تتفوق في ثلاثة أمور: النقاوة الضوئية 99.7% مقابل 97% لـGalactic و95% لـCorbion؛ السعر 0.720 ريال/كجم مقابل 0.920 لـGalactic (أرخص بـ22%)؛ والإنتاج محلي داخل السلطنة بدل الاستيراد. كما أن مصدرنا هو النفايات الغذائية بينما تعتمد Corbion على تخمير الكربوهيدرات المشتراة.',
        en: 'The global competitors are Galactic (Belgium) and Corbion (Netherlands). LAACTIVA wins on three fronts: 99.7% optical purity versus 97% for Galactic and 95% for Corbion; a price of 0.720 OMR/kg versus 0.920 for Galactic — about 22% cheaper; and local production inside the Sultanate instead of importing. Our feedstock is food waste, while Corbion ferments purchased carbohydrates.'
      }
    },
    {
      id: 'model',
      kw: ['نموذج العمل', 'business model', 'canvas', 'bmc', 'نموذج', 'model', 'كيف تربحون', 'تجاري'],
      q: { ar: 'ما هو نموذج العمل التجاري؟', en: 'What is the business model?' },
      a: {
        ar: 'نموذج العمل مبني على Business Model Canvas كامل: الشركاء (موردو مخلفات الطعام، مراكز الأبحاث والجامعات، الجهات الحكومية والبيئية)، الأنشطة (جمع ومعالجة النفايات، إنتاج حمض اللاكتيك، البحث والتطوير)، القيمة المقدَّمة (منتج محلي مستدام بنقاوة 99.7% يقلل الاعتماد على الاستيراد)، القنوات (المبيعات المباشرة، الموزعون الصناعيون، المنصات الرقمية B2B)، والإيرادات (بيع عبوات 25 كجم، عقود توريد شهرية، باقات جملة، وبيع المشتقات).',
        en: 'The model is laid out as a full Business Model Canvas: partners (food-waste suppliers, research centres and universities, government and environmental bodies), activities (waste collection and processing, lactic acid production, R&D), value proposition (a local sustainable product at 99.7% purity that cuts import dependence), channels (direct sales, industrial distributors, digital B2B platforms), and revenue (25 kg pack sales, monthly supply contracts, bulk corporate packages, and by-product sales).'
      }
    },
    {
      id: 'revenue',
      kw: ['ايرادات', 'إيرادات', 'revenue', 'دخل', 'income', 'مصادر الدخل', 'streams', 'تكسبون', 'earn', 'monetiz'],
      q: { ar: 'ما مصادر الإيرادات؟', en: 'What are the revenue streams?' },
      a: {
        ar: 'أربعة مصادر: بيع عبوات 25 كجم، عقود توريد شهرية، باقات جملة للشركات، وبيع المشتقات القابلة للاستفادة الناتجة عن العملية.',
        en: 'Four streams: sales of 25 kg packs, monthly supply contracts, bulk corporate packages, and the sale of usable by-products from the process.'
      }
    },
    {
      id: 'costs',
      kw: ['تكاليف', 'مصاريف', 'costs', 'cost structure', 'هيكل التكاليف', 'expenses', 'تشغيل', 'operating'],
      q: { ar: 'ما هيكل التكاليف؟', en: 'What is the cost structure?' },
      a: {
        ar: 'أربعة بنود: تكاليف المواد الخام (النفايات)، تكاليف التشغيل والصيانة، تكاليف البحث والتطوير، وتكاليف التسويق والتوزيع. ميزة المشروع أن المادة الخام نفايات، فتكلفتها منخفضة جداً مقارنة بالمنافسين.',
        en: 'Four lines: raw material (waste), operations and maintenance, research and development, and marketing and distribution. The project\'s advantage is that the raw material is waste, so its cost is very low compared with competitors.'
      }
    },
    {
      id: 'partners',
      kw: ['شركاء', 'شراكة', 'partners', 'partnership', 'جامعات', 'universities', 'حكومة', 'government', 'ابحاث', 'research'],
      q: { ar: 'من هم الشركاء الرئيسيون؟', en: 'Who are the key partners?' },
      a: {
        ar: 'ثلاث فئات: موردو مخلفات الطعام (المطاعم والفنادق)، مراكز الأبحاث والجامعات، والجهات الحكومية والبيئية.',
        en: 'Three groups: food-waste suppliers (restaurants and hotels), research centres and universities, and government and environmental bodies.'
      }
    },
    {
      id: 'channels',
      kw: ['قنوات', 'channels', 'توزيع', 'distribution', 'كيف تبيعون', 'موزعين', 'distributors'],
      q: { ar: 'ما قنوات البيع والتوزيع؟', en: 'What are the sales channels?' },
      a: {
        ar: 'ثلاث قنوات: المبيعات المباشرة، الموزعون الصناعيون، والمنصات الرقمية (B2B).',
        en: 'Three channels: direct sales, industrial distributors, and digital B2B platforms.'
      }
    },
    {
      id: 'resources',
      kw: ['موارد', 'resources', 'معدات', 'equipment', 'تقنيات', 'technology', 'كوادر'],
      q: { ar: 'ما الموارد الرئيسية؟', en: 'What are the key resources?' },
      a: {
        ar: 'ثلاثة موارد رئيسية: رأس المال البشري، التقنيات الحيوية، والمعدات الصناعية.',
        en: 'Three key resources: human capital, biotechnology, and industrial equipment.'
      }
    },
    {
      id: 'investment',
      kw: ['استثمار', 'تمويل', 'investment', 'funding', 'راس المال', 'رأس المال', 'capital', 'كم تحتاجون', '93453', '81453', '12000', 'طوارئ', 'contingency', 'ask'],
      q: { ar: 'كم التمويل المطلوب؟', en: 'How much funding is required?' },
      a: {
        ar: 'إجمالي التمويل المطلوب 93,453 ريالاً عُمانياً، موزّعة على استثمار أساسي قدره 81,453 ريالاً عُمانياً وصندوق طوارئ قدره 12,000 ريال عُماني.',
        en: 'Total funding required is 93,453 OMR: a base investment of 81,453 OMR plus a 12,000 OMR contingency fund.'
      }
    },
    {
      id: 'funds',
      kw: ['استخدام الاموال', 'use of funds', 'اين تصرف', 'spend', 'مفاعل', 'شراء', 'تجهيزات', 'ترشيح', 'تعبئة'],
      q: { ar: 'أين ستُصرف الأموال؟', en: 'How will the funds be used?' },
      a: {
        ar: 'سبعة بنود: معدات الجمع والفرز، معدات الطحن والخلط، المفاعل الحيوي، وحدة الترشيح والتنقية، معدات اختبار الجودة، التعبئة والتخزين، والتثبيت والسلامة ورأس المال العامل.',
        en: 'Seven items: collection and sorting equipment, grinding and mixing equipment, the bioreactor, the filtration and purification unit, quality testing equipment, packing and storage, and installation, safety and working capital.'
      }
    },
    {
      id: 'financials',
      kw: ['مالية', 'ارباح', 'أرباح', 'ربح', 'financial', 'financials', 'profit', 'ebitda', 'توقعات', 'projection', 'projections', 'خسارة', 'loss', 'اهلاك', 'depreciation'],
      q: { ar: 'ما التوقعات المالية؟', en: 'What are the financial projections?' },
      a: {
        ar: 'تُظهر التوقعات انتقال المشروع من خسارة أولية في السنة الأولى إلى نمو ربحي قوي خلال خمس سنوات، مع تحسّن EBITDA تدريجياً واستقرار صافي الإيراد. تقييم الشركة في السنة الخامسة يبلغ 765,000 ريال عُماني.',
        en: 'The projections show the project moving from an initial loss in year one to strong profitable growth over five years, with EBITDA improving steadily and net income stabilising. The company valuation in year five is 765,000 OMR.'
      }
    },
    {
      id: 'valuation',
      kw: ['تقييم', 'valuation', '765000', '765', 'قيمة الشركة', 'عائد', 'return', 'roi', 'مضاعف', 'multiple', 'worth', 'السنة الخامسة', 'السنة 5', 'year 5', 'خمس سنوات', 'five years', 'exit'],
      q: { ar: 'ما تقييم الشركة والعائد المتوقع؟', en: 'What is the valuation and expected return?' },
      a: {
        ar: 'تقييم الشركة في السنة الخامسة يبلغ 765,000 ريال عُماني، مقابل تمويل مطلوب قدره 93,453 ريالاً عُمانياً — أي مضاعف يقارب 8.2 أضعاف على إجمالي التمويل خلال خمس سنوات.',
        en: 'The company valuation in year five is 765,000 OMR against total funding of 93,453 OMR — roughly an 8.2× multiple on the total funding over five years.'
      }
    },
    {
      id: 'sustainability',
      kw: ['استدامة', 'مستدام', 'sustainability', 'sustainable', 'بيئة', 'بيئي', 'environment', 'اقتصاد مستدام', 'اخضر', 'green', 'كربون', 'carbon'],
      q: { ar: 'ما الأثر البيئي للمشروع؟', en: 'What is the environmental impact?' },
      a: {
        ar: 'المشروع يبني اقتصاداً مستداماً: نفايات ← مادة كيميائية ثمينة ← صناعة مستدامة. بدل دفن مخلفات الطعام في المكبات، تتحول إلى مادة خام صناعية، ما يقلل حجم النفايات ويقلل في الوقت نفسه الاعتماد على استيراد المواد الكيميائية والبلاستيكية.',
        en: 'The project builds a sustainable economy: waste becomes a valuable chemical, which becomes sustainable industry. Instead of landfilling food waste, it becomes an industrial raw material — cutting waste volumes and import dependence on chemicals and plastics at the same time.'
      }
    },
    {
      id: 'oman',
      kw: ['عمان', 'عُمان', 'oman', 'سلطنة', 'محلي', 'local', 'وطني', 'اين', 'where', 'موقع', 'location'],
      q: { ar: 'أين يقع المشروع؟', en: 'Where is the project based?' },
      a: {
        ar: 'المشروع في سلطنة عُمان، والمنتج يحمل «صنع في سلطنة عُمان». هذه هي الميزة الأساسية: أول سلسلة قيمة محلية لحمض اللاكتيك في السلطنة، تقلل الاعتماد على الاستيراد وتحتفظ بالقيمة داخل الاقتصاد المحلي.',
        en: 'The project is based in the Sultanate of Oman, and the product is labelled "Made in the Sultanate of Oman". That is the core advantage: the Sultanate\'s first local lactic acid value chain, cutting import dependence and keeping the value inside the local economy.'
      }
    },
    {
      id: 'contact',
      kw: ['تواصل', 'اتصال', 'contact', 'هاتف', 'phone', 'رقم', 'number', 'ايميل', 'إيميل', 'بريد', 'email', 'mail', 'reach', 'call', 'تكلم'],
      q: { ar: 'كيف أتواصل معكم؟', en: 'How can I contact you?' },
      a: {
        ar: 'يمكنك التواصل مع فريق LAACTIVA على:\n📞 7664 9944\n📞 9331 7733\n✉️ laactiva@gmail.com',
        en: 'You can reach the LAACTIVA team at:\n📞 7664 9944\n📞 9331 7733\n✉️ laactiva@gmail.com'
      }
    },
    {
      id: 'name',
      kw: ['اسم', 'تسمية', 'name', 'meaning', 'معنى', 'شعار', 'logo', 'لماذا الاسم'],
      q: { ar: 'ماذا يعني اسم LAACTIVA وشعارها؟', en: 'What do the name and logo mean?' },
      a: {
        ar: 'الاسم مشتق من Lactic Acid، والشعار نفسه هو التركيب البنائي لجزيء حمض اللاكتيك (CH₃–CHOH–COOH): السلسلة الكربونية بالأخضر الداكن، وذرات الأكسجين بالأخضر الفاتح. أي أن هوية العلامة هي المنتج نفسه.',
        en: 'The name comes from Lactic Acid, and the logo is literally the skeletal structure of the lactic acid molecule (CH₃–CHOH–COOH): the carbon chain in deep green, the oxygen atoms in leaf green. The brand identity is the product itself.'
      }
    }
  ];

  /* Small talk, handled separately from the knowledge base */
  var SMALL = {
    greet: {
      kw: ['مرحبا', 'السلام', 'اهلا', 'أهلا', 'هلا', 'صباح', 'مساء', 'hi', 'hello', 'hey', 'salam'],
      a: {
        ar: 'أهلاً بك 👋 أنا مساعد LAACTIVA. اسألني عن المشكلة، الحل، المنتج، عملية الإنتاج، السوق، المنافسين، نموذج العمل، أو الاستثمار.',
        en: 'Hello 👋 I am the LAACTIVA assistant. Ask me about the problem, the solution, the product, the production process, the market, competitors, the business model, or the investment.'
      }
    },
    thanks: {
      kw: ['شكرا', 'شكراً', 'مشكور', 'thanks', 'thank you', 'thx', 'ممتاز', 'رائع'],
      a: {
        ar: 'على الرحب والسعة 🌿 هل لديك سؤال آخر عن المشروع؟',
        en: 'You are very welcome 🌿 Any other question about the project?'
      }
    },
    who: {
      kw: ['من انت', 'مين انت', 'who are you', 'what are you', 'انت مين', 'مساعد'],
      a: {
        ar: 'أنا المساعد الذكي لمشروع LAACTIVA. أعرف كل ما ورد في ملف المشروع — الأرقام، المنتج، السوق، والاستثمار — وأجيب عن أسئلة هذا المشروع فقط.',
        en: 'I am the assistant for the LAACTIVA project. I know everything in the project document — the figures, the product, the market and the investment — and I answer questions about this project only.'
      }
    }
  };

  var FALLBACK = {
    ar: 'أعتذر، أنا مخصص للإجابة عن أسئلة مشروع LAACTIVA فقط ولم أجد إجابة لهذا السؤال في ملف المشروع. جرّب أن تسألني عن: المشكلة، الحل، المنتج ومواصفاته، عملية الإنتاج، حجم السوق، المنافسين، نموذج العمل، التمويل المطلوب، أو معلومات التواصل.',
    en: 'Sorry — I only answer questions about the LAACTIVA project, and I could not find this in the project document. Try asking about: the problem, the solution, the product and its specifications, the production process, market size, competitors, the business model, the funding required, or contact details.'
  };

  var CHIPS = ['about', 'product', 'investment', 'market', 'competitors', 'process', 'contact', 'valuation'];

  /* ----------------------------------------------------------------------
     Text handling — Arabic needs normalising before anything can match
     ---------------------------------------------------------------------- */
  var STOP = ['من', 'في', 'على', 'عن', 'الى', 'إلى', 'ما', 'هو', 'هي', 'هل', 'كم', 'كيف', 'ماذا',
    'لماذا', 'متى', 'ان', 'أن', 'التي', 'الذي', 'مع', 'او', 'أو', 'و', 'يا', 'لي', 'ايش',
    'the', 'is', 'are', 'a', 'an', 'of', 'to', 'in', 'on', 'for', 'and', 'or', 'what', 'how',
    'much', 'many', 'do', 'does', 'you', 'your', 'i', 'me', 'can', 'tell', 'about', 'please', 'it'];

  function norm(s) {
    return String(s).toLowerCase()
      .replace(/[ً-ْٰـ]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/[^\p{L}\p{N}\s%.+]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function tokens(s) {
    return norm(s).split(' ').filter(function (t) {
      return t.length > 1 && STOP.indexOf(t) === -1;
    });
  }

  // pre-normalise the knowledge base once
  KB.forEach(function (e) {
    e._kw = e.kw.map(norm);
    e._q = norm(e.q.ar) + ' ' + norm(e.q.en);
    e._a = norm(e.a.ar).slice(0, 400) + ' ' + norm(e.a.en).slice(0, 400);
  });
  Object.keys(SMALL).forEach(function (k) { SMALL[k]._kw = SMALL[k].kw.map(norm); });

  /* A keyword shared by many entries says little about which one is meant.
     Weight each keyword by how rare it is across the knowledge base. */
  var DF = {};
  KB.forEach(function (e) {
    var seen = {};
    e._kw.forEach(function (kw) {
      if (seen[kw]) return;
      seen[kw] = 1;
      DF[kw] = (DF[kw] || 0) + 1;
    });
  });
  function spec(kw) { return 1 / Math.sqrt(DF[kw] || 1); }

  function scoreEntry(entry, toks, raw) {
    var score = 0, direct = 0;
    toks.forEach(function (t) {
      var best = 0;
      entry._kw.forEach(function (kw) {
        var w = spec(kw), hit = 0;
        if (kw === t) hit = 3.4;
        else if (t.length >= 3 && kw.indexOf(t) !== -1) hit = 2.4;
        else if (kw.length >= 3 && t.indexOf(kw) !== -1) hit = 2.2;
        if (hit) { best = Math.max(best, hit * w); direct = 1; }
      });
      if (!best && t.length >= 4) {
        if (entry._q.indexOf(t) !== -1) best = 1.2;
        else if (entry._a.indexOf(t) !== -1) best = 0.7;
      }
      score += best;
    });
    // a distinctive multi-word keyword appearing verbatim is a strong signal
    entry._kw.forEach(function (kw) {
      if (kw.length >= 6 && kw.indexOf(' ') !== -1 && raw.indexOf(kw) !== -1) score += 2.2 * spec(kw);
    });
    return { score: score / Math.sqrt(Math.max(toks.length, 1)), direct: direct };
  }

  function smallTalk(raw, toks) {
    // whole-word match so "who are your competitors" is not read as "who are you"
    for (var k in SMALL) {
      var s = SMALL[k];
      for (var i = 0; i < s._kw.length; i++) {
        var kw = s._kw[i];
        var re = new RegExp('(^|\\s)' + kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(\\s|$)');
        if (re.test(raw)) return s.a;
      }
    }
    return null;
  }

  function answer(text, lang) {
    var raw = norm(text);
    var toks = tokens(text);
    if (!toks.length) return { text: FALLBACK[lang], hit: false };

    var best = null, bestScore = 0, bestDirect = 0;
    KB.forEach(function (e) {
      var r = scoreEntry(e, toks, raw);
      if (r.score > bestScore) { bestScore = r.score; best = e; bestDirect = r.direct; }
    });

    // a real project question always wins over small talk
    if (best && bestDirect && bestScore >= 1.15) {
      return { text: best.a[lang], hit: true, id: best.id };
    }

    var st = toks.length <= 5 ? smallTalk(raw, toks) : null;
    if (st) return { text: st[lang], hit: true };

    if (best && bestDirect && bestScore >= 0.85) {
      return { text: best.a[lang], hit: true, id: best.id };
    }
    return { text: FALLBACK[lang], hit: false };
  }

  /* ----------------------------------------------------------------------
     UI
     ---------------------------------------------------------------------- */
  var fab = document.getElementById('aiFab');
  var panel = document.getElementById('aiPanel');
  var log = document.getElementById('aiLog');
  var chips = document.getElementById('aiChips');
  var form = document.getElementById('aiForm');
  var input = document.getElementById('aiInput');
  var closeBtn = document.getElementById('aiClose');
  if (!fab || !panel) return;

  function lang() { return document.documentElement.lang === 'en' ? 'en' : 'ar'; }

  function bubble(who, text) {
    var el = document.createElement('div');
    el.className = 'ai__msg ai__msg--' + who;
    var body = document.createElement('div');
    body.className = 'ai__bubble';
    text.split('\n').forEach(function (line, i) {
      if (i) body.appendChild(document.createElement('br'));
      body.appendChild(document.createTextNode(line));
    });
    el.appendChild(body);
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
    return el;
  }

  function typing() {
    var el = document.createElement('div');
    el.className = 'ai__msg ai__msg--bot ai__typing';
    el.innerHTML = '<div class="ai__bubble"><i></i><i></i><i></i></div>';
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
    return el;
  }

  function ask(text) {
    if (!text.trim()) return;
    bubble('me', text.trim());
    input.value = '';
    var t = typing();
    var res = answer(text, lang());
    setTimeout(function () {
      t.remove();
      bubble('bot', res.text);
    }, 380 + Math.min(res.text.length * 3, 620));
  }

  function renderChips() {
    var l = lang();
    chips.innerHTML = '';
    CHIPS.forEach(function (id) {
      var e = KB.filter(function (x) { return x.id === id; })[0];
      if (!e) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'ai__chip';
      b.textContent = e.q[l];
      b.addEventListener('click', function () { ask(e.q[l]); });
      chips.appendChild(b);
    });
    input.placeholder = input.getAttribute('data-ph-' + l) || '';
  }

  function greet() {
    log.innerHTML = '';
    bubble('bot', SMALL.greet.a[lang()]);
  }

  var opened = false;
  function toggle(open) {
    var on = open === undefined ? !panel.classList.contains('is-open') : open;
    panel.classList.toggle('is-open', on);
    fab.classList.toggle('is-open', on);
    fab.setAttribute('aria-expanded', String(on));
    panel.setAttribute('aria-hidden', String(!on));
    if (on) {
      if (!opened) { opened = true; renderChips(); greet(); }
      setTimeout(function () { input.focus(); }, 350);
    }
  }

  fab.addEventListener('click', function () { toggle(); });
  closeBtn.addEventListener('click', function () { toggle(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && panel.classList.contains('is-open')) toggle(false);
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    ask(input.value);
  });

  // follow the site language switch
  new MutationObserver(function () {
    if (!opened) return;
    renderChips();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  // nudge the visitor once, after they have seen some of the deck
  var nudged = false;
  window.addEventListener('scroll', function () {
    if (nudged || opened) return;
    if (window.scrollY > window.innerHeight * 1.5) {
      nudged = true;
      fab.classList.add('is-nudging');
      setTimeout(function () { fab.classList.remove('is-nudging'); }, 5000);
    }
  }, { passive: true });
})();
