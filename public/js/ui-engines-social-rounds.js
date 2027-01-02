/* CouchLobby 7.0 Social Engines: E01–E05 (56 games/variants)
 * Zero external CDN dependencies. 100% PG family-safe.
 * Zero third-party trademarks. Every visible label uses ctx.t(en, zh).
 * Worlds: noir-felt, moonlit-village, comedy-club, atelier-wood, brass-studio, broadcast-neon.
 */
(function () {
  'use strict';

  window.CL_ENGINES = window.CL_ENGINES || {};

  /* --------------------------------------------------------------------------
   * Shared Palettes, Banks & Procedural Assets
   * ------------------------------------------------------------------------ */
  const ENAMEL_SWATCHES = [
    '#0F172A', '#D94136', '#D97706', '#10B981',
    '#2563EB', '#7C3AED', '#EC4899', '#64748B'
  ];

  const PIXEL_PALETTE = [
    '#0F172A', '#FFFFFF', '#D94136', '#F07C2E',
    '#F4C35C', '#10B981', '#2563EB', '#7C3AED'
  ];

  const MARKER_COLORS = ['#D94136', '#2563EB', '#10B981', '#D97706', '#7C3AED', '#EC4899'];

  const BUZZ_KEYS = [
    { key: 'a', label: 'A', color: '#D94136' },
    { key: 'f', label: 'F', color: '#2563EB' },
    { key: 'j', label: 'J', color: '#10B981' },
    { key: 'l', label: 'L', color: '#F4C35C' }
  ];

  const PLAQUE_SHAPES = [
    { sym: '▲', cls: 'cl-plaque-tri', key: '1' },
    { sym: '◆', cls: 'cl-plaque-dia', key: '2' },
    { sym: '●', cls: 'cl-plaque-cir', key: '3' },
    { sym: '✕', cls: 'cl-plaque-x',   key: '4' }
  ];

  const EMOJI_PALETTE = [
    '😀','😎','🤔','😱','🥳','😴','🤩','🥶','🥵','😂',
    '🐶','🐱','🦊','🐸','🐧','🦉','🐝','🦋','🐢','🐙',
    '🍕','🍔','🌮','🍜','🍣','🍩','🍦','🍎','🍓','☕',
    '🚗','🚀','🚲','⛵','✈️','🚂','🏠','🏰','🏝️','⛰️',
    '☀️','🌙','⭐','🌈','🔥','💧','⚡','❄️','🌸','🌳',
    '🎵','🎬','📚','🎨','🎮','⚽','🏆','🎁','🔑','💡',
    '❤️','⏰','🧭','🎉','✨','🧩','🎈','📷','🎸','🛸'
  ];

  const PRICE_ITEMS = [
    { name: 'Artisan Pour-Over Coffee Mug', nameZh: '手工手冲咖啡杯', price: 24, hint: 'Ceramic, 12 oz' },
    { name: 'Windproof Travel Umbrella', nameZh: '防风折叠雨伞', price: 29, hint: 'Compact folding' },
    { name: 'Classic Family Board Game Box', nameZh: '经典家庭桌游盒', price: 38, hint: '2–6 players' },
    { name: 'Insulated Stainless Water Bottle', nameZh: '不锈钢保温水杯', price: 34, hint: '32 oz bottle' },
    { name: 'Cast Iron Skillet (10-inch)', nameZh: '10英寸铸铁平底锅', price: 42, hint: 'Pre-seasoned' },
    { name: 'Cotton Throw Blanket', nameZh: '纯棉沙发盖毯', price: 48, hint: '50×60 inches' },
    { name: 'Paperback Cookbook', nameZh: '平装家常菜谱书', price: 26, hint: '220 pages' },
    { name: 'Digital Kitchen Timer', nameZh: '电子厨房计时器', price: 14, hint: 'Magnetic back' },
    { name: 'Wooden Salad Bowl Set', nameZh: '木质沙拉碗套装', price: 36, hint: 'Includes tongs' },
    { name: 'Scented Soy Jar Candle', nameZh: '大豆蜡香薰蜡烛', price: 22, hint: '40-hour burn' },
    { name: 'Canvas Tote Bag', nameZh: '加厚帆布托特包', price: 18, hint: 'Heavyweight cotton' },
    { name: 'Adjustable Bike Helmet', nameZh: '可调节骑行头盔', price: 54, hint: 'Adult size' },
    { name: 'Bluetooth Pocket Speaker', nameZh: '便携蓝牙小音箱', price: 45, hint: '10-hour battery' },
    { name: 'Two-Slice Pop-Up Toaster', nameZh: '双片自动烤面包机', price: 39, hint: 'Stainless trim' },
    { name: 'Desk Reading Lamp', nameZh: '桌面护眼阅读台灯', price: 32, hint: 'Warm LED bulb' },
    { name: 'Picnic Cooler Backpack', nameZh: '野餐保温双肩包', price: 46, hint: '24-can capacity' },
    { name: 'French Press Coffee Maker', nameZh: '法压壶咖啡器具', price: 31, hint: 'Borosilicate glass' },
    { name: 'Pair of Wool Hiking Socks', nameZh: '美利奴羊毛徒步袜', price: 21, hint: 'Mid-cushion' },
    { name: 'Ceramic Planter with Saucer', nameZh: '陶瓷花盆带托盘', price: 27, hint: '6-inch pot' },
    { name: 'Softcover Travel Journal', nameZh: '软皮旅行笔记本', price: 16, hint: 'Dot-grid pages' },
    { name: 'Stainless Steel Electric Kettle', nameZh: '不锈钢电热水壶', price: 49, hint: '1.7 L boil-dry' },
    { name: 'Bamboo Cutting Board', nameZh: '竹制切菜板', price: 23, hint: '15×10 inches' },
    { name: 'Noise-Reducing Sleep Mask', nameZh: '遮光睡眠眼罩', price: 19, hint: 'Memory foam' },
    { name: 'USB-C Braided Charging Cable', nameZh: '编织快充数据线', price: 15, hint: '6-foot cord' },
    { name: 'Foldable Step Stool', nameZh: '折叠便携踏脚凳', price: 28, hint: '9-inch height' },
    { name: 'Glass Food Storage Set (5-Pack)', nameZh: '玻璃保鲜盒五件套', price: 37, hint: 'Oven-safe' },
    { name: 'Rechargeable Book Light', nameZh: '充电夹式阅读灯', price: 20, hint: '3 warm modes' },
    { name: 'Heavyweight Bath Towel', nameZh: '加厚纯棉浴巾', price: 30, hint: '30×56 inches' },
    { name: 'Manual Pepper Grinder', nameZh: '手动陶瓷胡椒研磨器', price: 25, hint: 'Adjustable coarseness' },
    { name: 'Woven Laundry Hamper', nameZh: '编织脏衣收纳篮', price: 35, hint: 'Rope handles' },
    { name: 'Silicone Baking Mat (2-Pack)', nameZh: '硅胶烘焙垫两片装', price: 17, hint: 'Non-stick half-sheet' },
    { name: 'Ceramic Butter Dish', nameZh: '陶瓷带盖黄油盒', price: 22, hint: 'East/West sticks' },
    { name: 'Microfiber Cleaning Cloths (12-Pack)', nameZh: '超细纤维抹布12条装', price: 13, hint: 'Lint-free' },
    { name: 'Digital Meat Thermometer', nameZh: '数字瞬读食物温度计', price: 18, hint: 'Folding probe' },
    { name: 'Wooden Coat Hangers (10-Pack)', nameZh: '实木衣架10支装', price: 29, hint: 'Notched shoulders' },
    { name: 'Compact Hair Dryer', nameZh: '便携折迭吹风机', price: 41, hint: '1875 W ionic' },
    { name: 'Desktop Monitor Riser', nameZh: '木质显示器增高架', price: 39, hint: 'With drawer' },
    { name: 'Insulated Lunch Tote', nameZh: '保温手提午餐包', price: 24, hint: 'Leak-proof liner' },
    { name: 'Stainless Colander Strainer', nameZh: '不锈钢沥水篮', price: 21, hint: '5-quart bowl' },
    { name: 'Aromatic Essential Oil Diffuser', nameZh: '超声波香薰加湿器', price: 33, hint: '300 ml tank' },
    { name: 'Magnetic Fridge Dry-Erase Board', nameZh: '冰箱磁吸白板', price: 19, hint: 'Includes 4 markers' },
    { name: 'Non-Slip Yoga Mat', nameZh: '防滑加厚瑜伽垫', price: 34, hint: '6 mm TPE' },
    { name: 'Portable Luggage Scale', nameZh: '便携行李电子秤', price: 15, hint: '110 lb capacity' },
    { name: 'Ceramic Tea Pot with Infuser', nameZh: '陶瓷过滤茶壶', price: 36, hint: '34 oz spout' },
    { name: 'Plush Memory-Foam Slippers', nameZh: '记忆棉家居拖鞋', price: 27, hint: 'Rubber sole' },
    { name: 'LED Headlamp Flashlight', nameZh: '户外LED头灯', price: 23, hint: 'USB rechargeable' },
    { name: 'Adjustable Phone Desk Stand', nameZh: '铝合金桌面手机支架', price: 17, hint: 'Foldable angle' },
    { name: 'Glass Honey Dispenser Jar', nameZh: '玻璃蜂蜜按压罐', price: 20, hint: 'Drip-free spout' },
    { name: 'Thermal Insulated Carafe', nameZh: '真空不锈钢保温壶', price: 44, hint: '1.5 L lever' },
    { name: 'Stainless Herb Scissors', nameZh: '五刃不锈钢香草剪', price: 16, hint: 'With comb cover' },
    { name: 'Linen Throw Pillow Cover (2-Pack)', nameZh: '亚麻抱枕套两件装', price: 26, hint: '18×18 inches' },
    { name: 'Wall-Mounted Key Organizer', nameZh: '玄关壁挂钥匙收纳架', price: 28, hint: '6 hooks + mail slot' }
  ];

  const ODD_SETS = [
    { items: ['Mars', 'Venus', 'Jupiter', 'Orion'], odd: 3, why: 'Orion is a constellation, not a planet.', whyZh: '猎户座是星座，其余都是行星。' },
    { items: ['Violin', 'Cello', 'Flute', 'Harp'], odd: 2, why: 'Flute is a woodwind; the others are strings.', whyZh: '长笛是木管乐器，其余都是弦乐器。' },
    { items: ['Apple', 'Pear', 'Carrot', 'Peach'], odd: 2, why: 'Carrot is a root vegetable; the others are fruits.', whyZh: '胡萝卜是根茎蔬菜，其余都是水果。' },
    { items: ['Square', 'Circle', 'Triangle', 'Cube'], odd: 3, why: 'Cube is 3D; the others are 2D shapes.', whyZh: '立方体是立体图形，其余都是平面图形。' },
    { items: ['Whale', 'Dolphin', 'Shark', 'Seal'], odd: 2, why: 'Shark is a fish; the others are marine mammals.', whyZh: '鲨鱼是鱼类，其余都是海洋哺乳动物。' },
    { items: ['Paris', 'Tokyo', 'Rome', 'Alps'], odd: 3, why: 'Alps is a mountain range; the others are capitals.', whyZh: '阿尔卑斯是山脉，其余都是首都城市。' },
    { items: ['Gold', 'Silver', 'Iron', 'Amber'], odd: 3, why: 'Amber is fossilized resin; the others are metals.', whyZh: '琥珀是化石树脂，其余都是金属。' },
    { items: ['Oak', 'Maple', 'Pine', 'Fern'], odd: 3, why: 'Fern is a spore plant; the others are trees.', whyZh: '蕨类不是树木，其余都是乔木。' },
    { items: ['Soccer', 'Tennis', 'Chess', 'Volleyball'], odd: 2, why: 'Chess is a tabletop board game; no ball required.', whyZh: '国际象棋是桌面棋类，不需要用球。' },
    { items: ['Monday', 'Friday', 'Autumn', 'Sunday'], odd: 2, why: 'Autumn is a season; the others are weekdays.', whyZh: '秋天是季节，其余都是星期几。' },
    { items: ['Compass', 'Map', 'Binoculars', 'Pillow'], odd: 3, why: 'Pillow is for sleeping; the others are trail tools.', whyZh: '枕头是寝具，其余都是户外探索工具。' },
    { items: ['Baker', 'Chef', 'Pastry Cook', 'Pilot'], odd: 3, why: 'Pilot flies aircraft; the others work in kitchens.', whyZh: '飞行员开飞机，其余都在厨房工作。' },
    { items: ['Haiku', 'Sonnet', 'Limerick', 'Blueprint'], odd: 3, why: 'Blueprint is a technical plan; the others are poems.', whyZh: '蓝图是工程图纸，其余都是诗歌体裁。' },
    { items: ['Spade', 'Trowel', 'Rake', 'Spatula'], odd: 3, why: 'Spatula is a kitchen utensil; the others are garden tools.', whyZh: '锅铲是厨具，其余都是园艺工具。' },
    { items: ['Atlantic', 'Pacific', 'Indian', 'Nile'], odd: 3, why: 'Nile is a river; the others are oceans.', whyZh: '尼罗河是河流，其余都是大洋。' },
    { items: ['Ruby', 'Sapphire', 'Emerald', 'Marble'], odd: 3, why: 'Marble is metamorphic stone; the others are gemstones.', whyZh: '大理石是建筑石材，其余都是宝石。' },
    { items: ['Kayak', 'Canoe', 'Sailboat', 'Scooter'], odd: 3, why: 'Scooter travels on land; the others are watercraft.', whyZh: '滑板车在陆地行驶，其余都是水上交通工具。' }
  ];

  const SYLLABLES = [
    'TH','AN','ER','ST','IN','ON','AR','LE','CH','SP',
    'PL','GR','TR','CA','MO','LI','RE','CO','MA','BO',
    'LA','SH','PR','NE','AL','OR','EL','EN','RI','SE'
  ];

  /* Verified PG English word bank (1,000+ real everyday words) for Word Bomb strict validation */
  const WORD_BOMB_BANK = [
    'THEATER','THINK','EARTH','THUNDER','FEATHER','NORTH','SMOOTH','RHYTHM','CLOTH','PATHWAY','BOTH','MONTH','GROWTH','BREATH','WORTH','WEATHER','BROTHER','THERMOS',
    'ANCHOR','BANANA','CANDLE','LANTERN','PLANET','SANDWICH','ORANGE','DANCE','GIANT','BLANKET','FANTASY','OCEAN','CANVAS','PLAN','ANGLE','PANCAKE','CANYON',
    'BUTTER','FLOWER','WINTER','SUMMER','WATER','PAPER','RIVER','SILVER','DINNER','HAMMER','SPIDER','TIGER','LADDER','GARDEN','CORNER','BAKER','CAMERA','PERCH',
    'STARLIGHT','STORM','STORY','FOREST','CASTLE','MASTER','TOASTER','PISTON','MYSTERY','POSTER','ISLAND','CRYSTAL','ARTIST','LISTEN','FESTIVAL','HISTORY','PASTA',
    'WINDOW','RAINBOW','CABIN','PUMPKIN','VIOLIN','MUFFIN','DOLPHIN','PENGUIN','NAPKIN','CACTUS','SPINDLE','MINUTE','PRINCE','CRAYON','PICNIC','SPRINT',
    'DRAGON','MELON','LEMON','BALLOON','CARTOON','BUTTON','COTTON','PERSON','SEASON','REASON','FALCON','RIBBON','PIANO','ONION','MONKEY','WONDER','STATION','APRON',
    'MARKET','HARBOR','CARPET','MARBLE','GUITAR','PARADE','SPARKLE','SUGAR','CARROT','PARROT','STARRY','QUARTZ','CARGO','TARGET','SCARF','BARN','ARTWORK','STARFISH',
    'APPLE','TABLE','BUBBLE','PUZZLE','TURTLE','JUNGLE','CIRCLE','PEBBLE','BOTTLE','NOODLE','WAFFLE','FIDDLE','KETTLE','PICKLE','TEMPLE',
    'CHEESE','CHAIR','CHERRY','CHURCH','CHIMNEY','BEACH','PEACH','BENCH','TORCH','MARCH','ARCHER','SKETCH','LUNCH','CHALK','BRANCH','ORCHID','CHARM','PARCHMENT',
    'SPARK','SPACE','SPOON','SPONGE','SPRING','SPROUT','ASPIRE','WHISPER','DISPLAY','CRISP','SPICE','SPHERE','SPARROW','SPLASH','SPINACH','SPORTS','SPOOL',
    'PLATE','PLANT','PLAZA','PLAYFUL','MAPLE','PURPLE','SIMPLE','EXPLORE','SUPPLY','PLASTIC','PLUSH','PLUM','PLUCK','APPLAUSE','COMPASS','PLANTER',
    'GRAPE','GRASS','GREEN','GRILL','GROUND','GROOVE','BRIDGE','EAGLE','MAGNET','PILGRIM','PROGRAM','GRAVITY','GROVE','GRACIOUS','GRAIN',
    'TRAIN','TREE','TRAIL','TRAVEL','TROPHY','TRUMPET','METRIC','MATRIX','CITRUS','STRING','STRONG','CENTRE','EXTRA','PASTRY','ORBIT','TRACTOR','STREET','STREAM',
    'CAMEL','CATNIP','PECAN','PELICAN','VOLCANO','AVOCADO','CANOE','CARAMEL',
    'MOON','MORNING','MOUSE','MOUNTAIN','MOVIE','COMMON','HARMONY','DIAMOND','ALMOND','COMET','MOSAIC','MOSS','MOTOR','MOCHA','MEMORY','MOMENT','MOPED',
    'LION','LIGHT','LILY','LIBRARY','LIZARD','LIMIT','HOLIDAY','MELODY','SOLID','OLIVE','TULIP','GOBLIN','HELIUM','GLIDER','CLICK','SLICE','FLIGHT','SLIPPER',
    'READY','ROBOT','ROCKET','BREAD','CREAM','DREAM','TREASURE','MIRROR','CEREAL','FRIEND','PICTURE','BREEZE','FRESH','REMEDY',
    'COFFEE','COOKIE','CORAL','COSMOS','COCOA','ACORN','DISCO','SECOND','BECOME','UNICORN','SCOOTER','COAST','COBALT','COZY','COMPACT','COTTAGE',
    'MAGIC','MANGO','MASK','MATH','NOMAD','TOMATO','CINEMA','COMMA','ANIMAL','HAMMOCK','MANTIS','MAZE','MARINA',
    'BOAT','BOOK','BOWL','BOXER','BAMBOO','CARBON','ELBOW','SYMBOL','CABOOSE','TURBO','BOOTS','BOUQUET','BONFIRE',
    'LAMP','LAKE','LARK','LATER','SALAD','KOALA','PALACE','GALAXY','SOLAR','ATLAS','BLADE','LATCH','LAGOON','CLAP','FLAME',
    'SHELL','SHIP','SHIRT','SHOE','SHADOW','BRUSH','FLASH','RADISH','POLISH','BISHOP','MUSHROOM','SUNSHINE','WHISKER','SHELF','SHORT','SHERBET',
    'PRICE','PRIZE','PRISM','PRINT','PROUD','APRICOT','EXPRESS','IMPROVE','PROFIT','PRETZEL','PRINTER','PRIMARY',
    'NEST','NET','NEXT','NECTAR','NEEDLE','HONEST','RUNNER','TUNNEL','BANNER','PARTNER','SUNSET','NATURE','NEBULA','NERVOUS',
    'ALARM','ALBUM','ALPACA','ALPHABET','METAL','PETAL','SANDAL','PORTAL','CARNIVAL','WALNUT',
    'ORDER','ORGAN','ACTOR','FACTOR','VECTOR','DOCTOR','THORN',
    'ELDER','ELEMENT','ELEPHANT','BAGEL','PANEL','NOVEL','TOWEL','HOTEL','LEVEL','MODEL','JEWEL','VESSEL','WELDER','VELVET',
    'ENERGY','ENGINE','ENTRY','ENVELOPE','GOLDEN','WOODEN','KITTEN','MITTEN','CHICKEN','POCKET','PENCIL','TENNIS','KITCHEN',
    'RING','RIDGE','RICE','BRICK','DRINK','FRUIT','SPIRIT','BRIGHT','WRITER','RIPPLE','CRICKET',
    'SEAL','SEED','SECRET','SENSE','SERENE','SEVEN','CHASE','HOUSE','ROSE','DESERT','DESK','MOUSSE',
    /* Expanded everyday English vocabulary (3-10 letters, PG) */
    'ABLE','ABOUT','ABOVE','ACROSS','ACTIVE','ADD','ADORE','AFTER','AGAIN','AGE','AGENT','AGREE','AHEAD','AID','AIM','AIR','AIRPORT','ALERT','ALIVE','ALL','ALLOW','ALMOST','ALONE','ALONG','ALTER','AMAZE','AMBER','AMONG','AMOUNT','AMUSE','ANCIENT','ANGEL','ANGRY','ANIMAL','ANSWER','ANT','AUNT','ANVIL','APART','APPLES','APRIL','AREA','ARENA','ARGUE','ARM','ARMY','AROUND','ARROW','ART','ASIDE','ASK','ASLEEP','ATTIC','AUDIO','AUGUST','AUTHOR','AUTUMN','AWAKE','AWARD','AWARE','AWAY',
    'BABY','BACK','BADGE','BAG','BAKE','BAKER','BALANCE','BALL','BAND','BANK','BAR','BARK','BARN','BASE','BASIC','BASIN','BASKET','BAT','BATH','BEAM','BEAN','BEAR','BEAT','BEAUTY','BED','BEE','BEECH','BEEF','BEFORE','BEGIN','BEING','BELL','BELOW','BELT','BEND','BERRY','BEST','BETTER','BICYCLE','BIG','BIKE','BILL','BIN','BIRD','BIRTH','BITE','BLACK','BLANK','BLAST','BLAZE','BLEND','BLESS','BLIND','BLINK','BLOCK','BLOOM','BLOW','BLUE','BOARD','BODY','BOIL','BOLD','BONE','BONUS','BOOM','BORDER','BORN','BOSS','BOW','BOX','BOY','BRAIN','BRAVE','BREAK','BRICK','BRIDE','BRIEF','BRING','BROAD','BROKE','BROOK','BROOM','BROWN','BUILD','BULB','BUMP','BUNCH','BUNDLE','BURST','BUS','BUSH','BUSY','BUY',
    'CAFE','CAGE','CAKE','CALF','CALL','CALM','CAMP','CAN','CANDY','CAP','CAPE','CARD','CARE','CARGO','CARRY','CART','CASE','CASH','CAST','CAT','CATCH','CAUSE','CAVE','CEDAR','CELL','CENTER','CENT','CHAIN','CHALK','CHAMP','CHANCE','CHANGE','CHARGE','CHART','CHAT','CHEAP','CHECK','CHEEK','CHEER','CHEF','CHEST','CHIEF','CHILD','CHILL','CHIME','CHIN','CHIP','CHOICE','CHORD','CIDER','CITY','CLAIM','CLAMP','CLASS','CLAW','CLAY','CLEAN','CLEAR','CLERK','CLIFF','CLIMB','CLIP','CLOAK','CLOCK','CLOSE','CLOUD','CLOVE','CLUB','CLUE','COACH','COAL','COAT','CODE','COIN','COLD','COLOR','COMB','COME','COMET','COMFORT','COMIC','CONE','COOK','COOL','COPE','COPPER','COPY','CORD','CORE','CORK','CORN','COST','COUCH','COUGH','COUNT','COURT','COVER','COW','COZY','CRAB','CRACK','CRAFT','CRANE','CRASH','CRATE','CRAWL','CRAZY','CREEK','CREST','CREW','CRISP','CROP','CROSS','CROW','CROWD','CROWN','CRUISE','CRUMB','CRUSH','CRUST','CUBE','CUP','CURB','CURE','CURL','CURVE','CUTE','CYCLE',
    'DAD','DAFFODIL','DAILY','DAIRY','DAISY','DAM','DAMP','DARE','DARK','DART','DASH','DATA','DATE','DAWN','DAY','DEAL','DEAR','DECK','DEEP','DEER','DELAY','DELTA','DEMO','DEN','DENT','DEPTH','DEW','DIAL','DIARY','DICE','DIET','DIG','DIM','DIME','DINE','DIP','DIRT','DISH','DISK','DITCH','DIVE','DOCK','DOG','DOLL','DOME','DONE','DONOR','DONUT','DOOR','DOSE','DOT','DOUGH','DOVE','DOWN','DOZE','DRAFT','DRAG','DRAIN','DRAPE','DRAW','DRESS','DRIFT','DRILL','DRIVE','DROP','DROVE','DRUM','DRY','DUCK','DUET','DULL','DUNE','DUSK','DUST','DUTY',
    'EACH','EAR','EARLY','EARN','EASE','EAST','EASY','EAT','ECHO','EDGE','EDIT','EGG','EIGHT','EITHER','ELM','ELSE','EMBER','EMPTY','END','ENJOY','ENTER','EQUAL','EQUIP','ERASE','ERROR','ESCORT','EVENING','EVENT','EVER','EVERY','EXACT','EXAM','EXCEL','EXIST','EXIT','EYE',
    'FACE','FACT','FADE','FAIL','FAIR','FAITH','FALL','FALSE','FAME','FAMILY','FAN','FANCY','FAR','FARM','FAST','FAULT','FAVOR','FEAR','FEAST','FEAT','FED','FEED','FEEL','FEET','FELL','FELT','FENCE','FERN','FERRY','FETCH','FEVER','FEW','FIBER','FIELD','FIG','FILE','FILL','FILM','FIND','FINE','FIRE','FIRM','FIRST','FISH','FIT','FIVE','FIX','FLAG','FLAKE','FLAP','FLASK','FLAT','FLAVOR','FLEA','FLEET','FLESH','FLEX','FLICK','FLING','FLIP','FLOAT','FLOCK','FLOOD','FLOOR','FLORA','FLOUR','FLOW','FLU','FLUTE','FLY','FOAM','FOCUS','FOG','FOIL','FOLD','FOLK','FOND','FONT','FOOD','FOOL','FOOT','FOR','FORCE','FORK','FORM','FORT','FORUM','FOUND','FOUR','FOX','FRAME','FREE','FROST','FROG','FROM','FRONT','FROWN','FROZE','FUEL','FULL','FUN','FUND','FUNNY','FUR','FUSE','FUZZ',
    'GAIN','GAME','GAP','GARAGE','GAS','GATE','GATHER','GAZE','GEAR','GEM','GENE','GENTLE','GERM','GET','GIFT','GINGER','GIRL','GIVE','GLAD','GLANCE','GLARE','GLASS','GLAZE','GLEAM','GLIDE','GLINT','GLOBE','GLOOM','GLORY','GLOSS','GLOVE','GLOW','GLUE','GOAL','GOAT','GOLD','GOLF','GOOD','GOOSE','GOWN','GRAB','GRACE','GRADE','GRAND','GRANT','GRAPH','GRASP','GREAT','GREET','GREY','GRIEF','GRIN','GRIND','GRIP','GROAN','GROOM','GROUP','GROW','GRUB','GUARD','GUESS','GUEST','GUIDE','GUILT','GULF','GULL','GULP','GUM','GUST','GYM',
    'HABIT','HAIL','HAIR','HALF','HALL','HALT','HAND','HANG','HAPPY','HARD','HARM','HARP','HARSH','HAT','HATCH','HAVE','HAWK','HAY','HAZE','HEAD','HEAL','HEAP','HEAR','HEART','HEAT','HEAVY','HEDGE','HEEL','HELLO','HELP','HEM','HEN','HERB','HERD','HERE','HERO','HIDE','HIGH','HIKE','HILL','HINT','HIP','HIRE','HIT','HIVE','HOBBY','HOLD','HOLE','HOLLY','HOME','HOOD','HOOF','HOOK','HOOP','HOP','HOPE','HORN','HORSE','HOSE','HOST','HOT','HOUR','HOW','HOWL','HUB','HUG','HUGE','HUM','HUMOR','HUNT','HURRY','HURT','HUSH','HUT',
    'ICE','ICICLE','ICON','IDEA','IDEAL','IDLE','IDOL','IGLOO','IMAGE','INCH','INDEX','INK','INLET','INN','INNER','INPUT','INSECT','INTO','IRON','ISSUE','ITEM','IVORY','IVY',
    'JACK','JADE','JAIL','JAM','JAR','JAW','JAY','JAZZ','JEANS','JEEP','JELLY','JET','JIG','JOB','JOG','JOIN','JOINT','JOKE','JOLLY','JOY','JUDGE','JUICE','JUICY','JUMP','JUNE','JUNIOR','JUST',
    'KAYAK','KEEN','KEEP','KELP','KENNEL','KEY','KICK','KID','KIND','KING','KISS','KIT','KITE','KNEE','KNEEL','KNIT','KNOB','KNOT','KNOW',
    'LAB','LACE','LACK','LADY','LAMB','LAND','LANE','LAP','LARGE','LASER','LAST','LATE','LAUGH','LAWN','LAW','LAYER','LAZY','LEAD','LEAF','LEAK','LEAN','LEAP','LEARN','LEASH','LEAST','LEAVE','LEDGE','LEFT','LEG','LEND','LENS','LESS','LET','LETTER','LID','LIE','LIFE','LIFT','LIKE','LIME','LINE','LINK','LINT','LIP','LIST','LIVE','LLAMA','LOAD','LOAF','LOAN','LOBBY','LOCAL','LOCK','LODGE','LOFT','LOG','LOGIC','LONE','LONG','LOOK','LOOP','LOOSE','LORD','LOSE','LOSS','LOT','LOTUS','LOUD','LOVE','LOW','LUCK','LUCKY','LUMP','LUNAR','LUNG','LURE','LUSH','LYRIC',
    'MACE','MADE','MAIL','MAIN','MAJOR','MAKE','MALL','MALT','MAN','MANE','MANY','MAP','MARK','MARSH','MAST','MAT','MATCH','MATE','MAY','MAYBE','MEAL','MEAN','MEAT','MEDAL','MEDIA','MEEK','MEET','MELT','MEMO','MEND','MENU','MERCY','MERGE','MERIT','MERRY','MESH','MESS','METER','MICE','MID','MILE','MILK','MILL','MIME','MIND','MINE','MINI','MINT','MINUS','MIST','MIX','MOAT','MOB','MOCK','MODE','MOIST','MOLD','MOLE','MOM','MONK','MOOD','MOP','MORE','MOST','MOTH','MOVE','MUCH','MUD','MUG','MULE','MUSE','MUSIC','MUST','MUTE','MYTH',
    'NAIL','NAME','NAP','NAVY','NEAR','NEAT','NECK','NEED','NEON','NERVE','NEW','NEWS','NICE','NICK','NIGHT','NINE','NOD','NODE','NOISE','NOON','NORM','NOSE','NOTE','NOUN','NOW','NUMBER','NURSE','NUT','NYLON',
    'OAK','OAR','OAT','OATH','OBEY','OBJECT','ODD','ODOR','OFF','OFFER','OFFICE','OFTEN','OIL','OLD','OMEN','ONCE','ONE','ONLY','ONTO','OPAL','OPEN','OPERA','OPT','OPTIC','ORCHARD','OTTER','OUNCE','OUR','OUT','OVAL','OVEN','OVER','OWL','OWN','OXEN','OZONE',
    'PACE','PACK','PAD','PAGE','PAIL','PAIN','PAINT','PAIR','PAL','PALE','PALM','PAN','PANDA','PANE','PANIC','PARK','PART','PARTY','PASS','PAST','PAT','PATCH','PATH','PAUSE','PAVE','PAW','PAY','PEA','PEAK','PEAR','PEARL','PEEL','PEER','PEG','PEN','PENNY','PEP','PEPPER','PERK','PEST','PET','PHASE','PHONE','PHOTO','PICK','PIE','PIECE','PIER','PIG','PIKE','PILE','PILL','PILOT','PIN','PINCH','PINE','PINK','PIPE','PITCH','PITY','PIVOT','PIXEL','PIZZA','PLACE','PLAID','PLAIN','PLAY','PLEAD','PLOT','PLOW','PLUG','PLUS','POD','POEM','POET','POINT','POKE','POLE','POND','PONY','POOL','POOR','POP','POPPY','PORCH','PORK','PORT','POSE','POST','POT','POUND','POUR','POW','POWER','PRESS','PREY','PRIME','PRIOR','PROBE','PROM','PRONE','PROOF','PROP','PROSE','PROVE','PRUNE','PUFF','PUG','PULL','PULP','PULSE','PUMP','PUN','PUNCH','PUP','PUPIL','PUPPY','PURE','PURSE','PUSH','PUT',
    'QUACK','QUAIL','QUAKE','QUALM','QUARTER','QUEEN','QUERY','QUEST','QUEUE','QUICK','QUIET','QUILL','QUILT','QUINT','QUIP','QUIT','QUITE','QUIZ','QUOTE',
    'RABBIT','RACE','RACK','RADAR','RADIO','RAFT','RAG','RAGE','RAID','RAIL','RAIN','RAISE','RAKE','RALLY','RAM','RAMP','RAN','RANCH','RANGE','RANK','RAPID','RARE','RASH','RATE','RATIO','RAVE','RAW','RAY','RAZOR','REACH','READ','REAL','REAP','REAR','RED','REED','REEF','REEL','REIGN','RELAX','RELAY','RELIC','RENT','REPLY','RESET','REST','RETRO','RHINO','RIB','RICH','RIDE','RIFT','RIG','RIGHT','RIGID','RIM','RINSE','RIOT','RIPE','RISE','RISK','RITE','RIVAL','ROAD','ROAM','ROAR','ROAST','ROBE','ROBIN','ROCK','ROD','ROLE','ROLL','ROOF','ROOM','ROOT','ROPE','ROVER','ROW','ROYAL','RUB','RUBY','RUDDER','RUG','RUIN','RULE','RULER','RUN','RUNG','RUSH','RUST',
    'SACK','SAFE','SAG','SAGE','SAIL','SAINT','SAKE','SALE','SALT','SAME','SAND','SANE','SANG','SANK','SASH','SAT','SAUCE','SAVE','SAW','SAY','SCALE','SCALP','SCAN','SCARE','SCENE','SCENT','SCHOOL','SCOPE','SCORE','SCOUT','SCRAP','SCREW','SCRUB','SEA','SEAM','SEAT','SECT','SEEK','SEEM','SEEN','SELF','SELL','SEND','SENT','SERVE','SET','SETUP','SEW','SHADE','SHAFT','SHAKE','SHALL','SHAME','SHAPE','SHARE','SHARK','SHARP','SHAVE','SHAWL','SHED','SHEEP','SHEER','SHEET','SHIFT','SHINE','SHINY','SHOCK','SHOOK','SHOOT','SHOP','SHORE','SHOT','SHOUT','SHOVE','SHOW','SHRED','SHRUB','SHRUG','SHUN','SHUT','SHY','SICK','SIDE','SIFT','SIGH','SIGHT','SIGN','SILK','SILL','SILLY','SILO','SINCE','SING','SINK','SIP','SIR','SIT','SITE','SIX','SIZE','SKILL','SKIM','SKIN','SKIP','SKIRT','SKIT','SKY','SLAB','SLACK','SLANG','SLANT','SLAP','SLATE','SLAVE','SLED','SLEEK','SLEEP','SLEET','SLEPT','SLIDE','SLIM','SLIME','SLING','SLIP','SLOPE','SLOT','SLOW','SLUG','SLUMP','SMALL','SMART','SMASH','SMELL','SMILE','SMIRK','SMITH','SMOKE','SNACK','SNAG','SNAIL','SNAKE','SNAP','SNARE','SNARL','SNEAK','SNIFF','SNORE','SNOW','SNUG','SOAK','SOAP','SOAR','SOCK','SODA','SOFA','SOFT','SOIL','SOLE','SOLO','SOLVE','SOME','SON','SONG','SOON','SOOT','SORE','SORT','SOUL','SOUND','SOUP','SOUR','SOUTH','SOW','SPADE','SPAN','SPARE','SPAT','SPEAK','SPEAR','SPEC','SPEED','SPELL','SPEND','SPENT','SPICY','SPIKE','SPILL','SPIN','SPINE','SPIRE','SPIT','SPLIT','SPOKE','SPOOK','SPORT','SPOT','SPRAY','SPREAD','SPUR','SQUAD','SQUARE','SQUASH','SQUAT','SQUID','STACK','STAFF','STAGE','STAIN','STAIR','STAKE','STALE','STALK','STALL','STAMP','STAND','STARE','STARK','START','STASH','STATE','STAVE','STAY','STEAK','STEAL','STEAM','STEEL','STEEP','STEER','STEM','STEP','STERN','STEW','STICK','STIFF','STILL','STILT','STING','STINK','STIR','STOCK','STOKE','STOLE','STOMP','STONE','STOOD','STOOL','STOOP','STOP','STORE','STORK','STOUT','STOVE','STRAP','STRAW','STRAY','STRIP','STRUT','STUB','STUCK','STUD','STUDY','STUFF','STUMP','STUN','STUNG','STUNT','STYLE','SUCH','SUEDE','SUIT','SUITE','SULK','SUM','SUN','SUPER','SURE','SURF','SURGE','SWAB','SWAMP','SWAN','SWAP','SWARM','SWAY','SWEAR','SWEAT','SWEEP','SWEET','SWELL','SWEPT','SWIFT','SWIM','SWING','SWIPE','SWIRL','SWISH','SWISS','SWOON','SWOOP','SWORN',
    'TAB','TACK','TACO','TACT','TAG','TAIL','TAKE','TALE','TALK','TALL','TAME','TAN','TANK','TAP','TAPE','TART','TASK','TASTE','TASTY','TAXI','TEA','TEACH','TEAM','TEAR','TEASE','TECH','TEEN','TELL','TEMP','TEND','TENT','TERM','TEST','TEXT','THANK','THAT','THAW','THE','THEM','THEME','THEN','THERE','THESE','THICK','THIEF','THIN','THING','THIRD','THIS','THOSE','THREE','THREW','THROB','THROW','THUD','THUG','THUMB','THUMP','TIDE','TIDY','TIE','TIGHT','TILE','TILL','TILT','TIME','TIN','TINY','TIP','TIRE','TITLE','TOAD','TOAST','TODAY','TOE','TOFU','TOIL','TOKEN','TOLD','TOLL','TON','TONE','TONG','TONIC','TOOL','TOOTH','TOP','TOPAZ','TOPIC','TORN','TOSS','TOTAL','TOUCH','TOUGH','TOUR','TOW','TOWN','TOY','TRACE','TRACK','TRADE','TRAFFIC','TRAM','TRAP','TRASH','TRAY','TREAD','TREAT','TREND','TRIAD','TRIAL','TRIBE','TRICK','TRIED','TRIM','TRIO','TRIP','TROLLEY','TROT','TROUT','TRUCE','TRUCK','TRUE','TRULY','TRUNK','TRUST','TRUTH','TUB','TUBE','TUCK','TUFT','TUG','TUMMY','TUNA','TUNE','TURF','TURN','TUSK','TUTOR','TWIG','TWILL','TWIN','TWIRL','TWIST','TWO','TYPE','TYPO',
    'UGLY','ULTRA','UMBER','UMBRELLA','UNCLE','UNDER','UNIFY','UNION','UNIT','UNITE','UNITY','UNTIL','UPON','UPPER','UPSET','URBAN','URGE','URGED','URN','USAGE','USE','USED','USUAL','UTTER',
    'VAIN','VALE','VALID','VALUE','VALVE','VAN','VANE','VAPOR','VASE','VAST','VAT','VAULT','VEAL','VEER','VEIL','VEIN','VELD','VENT','VERB','VERGE','VERSE','VEST','VET','VEX','VIAL','VIBE','VICE','VIDEO','VIEW','VIGOR','VILLA','VINE','VINYL','VIOLA','VIPER','VIRAL','VISIT','VISOR','VITAL','VIVID','VIXEN','VOCAL','VOGUE','VOICE','VOID','VOLT','VOTE','VOW','VOWEL',
    'WADE','WAFER','WAG','WAGE','WAGON','WAIF','WAIST','WAIT','WAKE','WALK','WALL','WAND','WANT','WARD','WARE','WARM','WARN','WARP','WART','WASH','WASP','WASTE','WATCH','WAVE','WAVY','WAX','WAY','WEAK','WEAN','WEAR','WEARY','WEAVE','WEB','WED','WEDGE','WEED','WEEK','WEEP','WEIGH','WEIRD','WELL','WELT','WEST','WET','WHALE','WHARF','WHAT','WHEAT','WHEEL','WHEN','WHERE','WHEY','WHICH','WHILE','WHIM','WHIP','WHIR','WHISK','WHITE','WHO','WHOLE','WHOOP','WHOSE','WHY','WICK','WIDE','WIDTH','WIFE','WIG','WILD','WILL','WILT','WILY','WIN','WINCE','WINCH','WIND','WINE','WING','WINK','WIPE','WIRE','WIRY','WISE','WISH','WISP','WIT','WITH','WITTY','WIZARD','WOE','WOKE','WOLF','WOMAN','WOMB','WON','WOOD','WOOF','WOOL','WORD','WORE','WORK','WORLD','WORM','WORN','WORRY','WORSE','WORST','WRAP','WREN','WRIST','WRITE','WRONG','WROTE',
    'YACHT','YAK','YAM','YANK','YARD','YARN','YAWN','YEAR','YEAST','YELL','YET','YIELD','YOGA','YOGURT','YOKE','YOLK','YOU','YOUNG','YOUR','YOUTH','YUMMY',
    'ZAP','ZEAL','ZEBRA','ZERO','ZEST','ZINC','ZING','ZIP','ZONE','ZOOM'
  ];
  const WORD_BOMB_SET = new Set(WORD_BOMB_BANK);

  /* Verified real everyday words by starting letter A-Z for Category Sprint bots (zero gibberish!) */
  const LETTER_BANK = {
    A: ['Apple','Apricot','Avocado','Almond','Anchor','Antelope','Artist','Atlas','Autumn','Acorn'],
    B: ['Banana','Bread','Butter','Balloon','Bamboo','Bridge','Beetle','Basket','Buttercup','Breeze'],
    C: ['Cherry','Carrot','Cheese','Castle','Canyon','Candle','Compass','Cactus','Cookie','Clover'],
    D: ['Dolphin','Dragon','Desert','Daisy','Donut','Diamond','Drum','Dinner','Duck','Dahlia'],
    E: ['Eagle','Emerald','Engine','Elbow','Elephant','Eclair','Evening','Earth','Echo','Elm'],
    F: ['Forest','Falcon','Flower','Feather','Fiddle','Fudge','Fountain','Ferry','Fig','Fern'],
    G: ['Garden','Guitar','Grape','Ginger','Giraffe','Glacier','Garnet','Goose','Granola','Grove'],
    H: ['Harbor','Honey','Hammer','Helmet','Horizon','Heron','Hazelnut','Holiday','Harp','Holly'],
    I: ['Island','Iceberg','Iris','Ivory','Igloo','Indigo','Iguana','Ink','Iron','Icicle'],
    J: ['Jungle','Jasmine','Jacket','Jelly','Journal','Jewel','Jupiter','Juniper','Jazz','Jam'],
    K: ['Koala','Kayak','Kettle','Kiwi','Kitten','Kitchen','Kingdom','Kite','Kelp','Kale'],
    L: ['Lantern','Lemon','Lizard','Library','Lotus','Lavender','Lobster','Lark','Lagoon','Llama'],
    M: ['Mango','Marble','Meadow','Muffin','Mountain','Melody','Maple','Magnet','Mint','Moon'],
    N: ['Nectar','Noodle','Nutmeg','Nature','Nest','Nickel','Napkin','Night','Nebula','Navy'],
    O: ['Orange','Orchid','Otter','Olive','Ocean','Opal','Omelet','Osprey','Orchard','Owl'],
    P: ['Peach','Penguin','Planet','Pretzel','Pumpkin','Parrot','Puzzle','Pebble','Piano','Pine'],
    Q: ['Quartz','Quilt','Quinoa','Quail','Quiver','Quarry','Queen','Quest','Quill','Quiche'],
    R: ['Rainbow','River','Rocket','Ribbon','Radish','Robin','Ruby','Raisin','Ridge','Rose'],
    S: ['Silver','Sparrow','Sunset','Salmon','Saffron','Sandals','Scroll','Saddle','Storm','Star'],
    T: ['Tiger','Tulip','Teapot','Truffle','Timber','Turtle','Thistle','Ticket','Topaz','Trail'],
    U: ['Umbrella','Ukulele','Urchin','Upland','Unicorn','Umber','Upward','Udon','Utah','Unit'],
    V: ['Violin','Vanilla','Valley','Velvet','Voyage','Violet','Volcano','Vessel','Vine','Vista'],
    W: ['Walnut','Willow','Waffle','Window','Whistle','Wizard','Wonder','Wren','Wagon','Water'],
    X: ['Xylophone','Xenon','Xylem','Xerox','Xeric','Xanadu','Xylitol','Xiphoid','Xmas','Xylem'],
    Y: ['Yogurt','Yarrow','Yacht','Yellow','Yonder','Yucca','Yard','Yarn','Yew','Yearn'],
    Z: ['Zebra','Zephyr','Zinnia','Zinc','Zenith','Zigzag','Zucchini','Zest','Zone','Zither']
  };

  const BINGO_PROMPTS = [
    'Upbeat Summer Anthem','Whistling Intro','Piano Ballad','Clap-Along Chorus',
    'Acoustic Guitar Opening','1990s Throwback','Road Trip Sing-Along','Rainy Day Vibe',
    'Brass Horn Hook','Movie Soundtrack Theme','Kitchen Dance Track','Soft Lo-Fi Beat',
    'Drum Solo Moment','Harmony Group Chorus','Fast Rhythm Verse','Morning Coffee Tune',
    'Campfire Classic','Disco Synth Line','Animated Film Song','Ukulele Melody',
    'Chime Intro','Jazz Walking Bass','Stadium Chant','Two-Word Song Title',
    'Song About the Stars','Feel-Good Finale','Countdown Intro','Instrumental Bridge',
    'Echo Vocal Effect','Celebration Horn Drop'
  ];

  const DRAW_CONSTRAINTS = [
    { en: 'No circles allowed', zh: '不能画圆形' },
    { en: 'Straight lines only', zh: '只能用直线' },
    { en: 'Dots & dashes only', zh: '只能用点和短线' },
    { en: 'Non-dominant hand', zh: '使用非惯用手作画' },
    { en: 'Max 6 strokes total', zh: '最多只能画 6 笔' },
    { en: 'Keep top third blank', zh: '顶部三分之一留白' }
  ];

  const STORY_HOOKS = [
    { en: 'The neighborhood lighthouse started blinking Morse code for “BRING WAFFLES.”', zh: '社区灯塔突然用摩斯电码闪烁：“请送华夫饼。”' },
    { en: 'Inside the library return bin sat a parcel stamped FROM 2099.', zh: '图书馆还书箱里放着一个写着“来自2099年”的包裹。' },
    { en: 'Every pigeon on Main Street stopped at 8:00 AM and bowed toward the bakery.', zh: '早晨八点，主街上的每只鸽子都停下来向面包店鞠躬。' },
    { en: 'Our toaster started printing a tiny weather forecast on every slice of bread.', zh: '家里新买的烤面包机，会在每片吐司上印出天气预报。' },
    { en: 'A polite raccoon applied for the night-shift librarian job with a tiny tie.', zh: '一只礼貌的浣熊打着小领带，来应聘夜班图书管理员。' },
    { en: 'The elevator accidentally gained a floor called “3½: Snack Lounge.”', zh: '电梯按钮面板上突然多出一层：“3½楼：零食休息室”。' },
    { en: 'All the garden gnomes migrated to the front porch overnight holding umbrellas.', zh: '一夜之间，所有花园小矮人都撑着伞搬到了前廊。' },
    { en: 'My GPS rerouted us through a drive-thru because it insisted we looked hungry.', zh: '导航突然把我们导进得来速餐厅，还说我们看起来饿了。' },
    { en: 'A brass key washed up at the beach with a note saying “Do not open before Tuesday.”', zh: '海边冲上来一把黄铜钥匙，纸条写着“周二之前别打开”。' },
    { en: 'The town clock struck thirteen and every umbrella popped open at once.', zh: '镇上的大钟敲了十三下，全城的雨伞瞬间同时弹开。' },
    { en: 'Our Wi-Fi network renamed itself “I KNOW ABOUT THE COOKIES.”', zh: '家里的无线网名称自己改成了“我知道是谁偷吃了饼干”。' },
    { en: 'A miniature hot-air balloon landed right in the middle of the soccer field.', zh: '一只迷你热气球不偏不倚降落在了足球场正中央。' },
    { en: 'The vending machine started dispensing handwritten compliments instead of chips.', zh: '自动售货机不掉薯片了，开始掉手写夸夸纸条。' },
    { en: 'Someone planted a single glowing sunflower beside the bus stop.', zh: '有人在公交站旁种下了一株会在夜里发光的向日葵。' },
    { en: 'The neighbor’s parrot learned to mimic the exact chime of the ice cream truck.', zh: '邻居家的鹦鹉学会了模仿冰淇淋车一模一样的铃声。' },
    { en: 'At the flea market, a dusty teapot whispered its favorite karaoke song.', zh: '跳蚤市场上，一把蒙尘的茶壶小声哼起了它的拿手金曲。' },
    { en: 'The local duck pond froze into the shape of a giant winking emoji.', zh: '公园里的鸭子池塘结成了巨大的眨眼表情图案。' },
    { en: 'Every mailbox on Maple Lane received an invitation to a midnight pancake contest.', zh: '枫树街的每个信箱都收到了一张午夜松饼大赛邀请函。' },
    { en: 'Our vacuum robot taped a cardboard crown to itself and stopped taking orders.', zh: '扫地机器人给自己粘了顶纸王冠，宣布不再听指挥。' },
    { en: 'A stray golden map slipped out from behind the diner’s pancake menu.', zh: '一张金色藏宝图从小餐馆的松饼菜单后面滑了出来。' },
    { en: 'The subway announcer suddenly switched to rhyming couplets for rush hour.', zh: '早高峰的地铁播报员突然开始全程用押韵打油诗报站。' },
    { en: 'A suitcase rolled onto the carousel wearing sunglasses and a souvenir scarf.', zh: '一只戴着墨镜和纪念围巾的行李箱自己滑上了转盘。' },
    { en: 'Half the fireflies in the park blinked out the phone number of the pizza shop.', zh: '公园里的萤火虫竟然闪烁出了披萨店的订餐电话。' },
    { en: 'Our kitchen timer rang early and revealed a hidden compartment full of marbles.', zh: '厨房定时器提前响铃，竟弹出了一个装满玻璃珠的暗格。' }
  ];

  const STORY_TWISTS = [
    { en: 'Then the mayor arrived holding a tiny umbrella and a brass bell.', zh: '这时市长拿着一把小伞和铜铃赶到了。' },
    { en: 'Suddenly, a sleepy orange cat stepped forward as chief detective.', zh: '突然，一只困倦的橘猫走上前自称首席侦探。' },
    { en: 'The clue only appeared when someone hummed the birthday song.', zh: '线索只有在有人哼唱生日歌时才会浮现。' },
    { en: 'Everyone realized they had accidentally worn the exact same hat.', zh: '大家突然发现每个人竟然都戴了一模一样的帽子。' },
    { en: 'Out of nowhere, a confetti cannon misfired from the coat closet.', zh: '衣帽间里毫无征兆地炸出了一场礼花雨。' },
    { en: 'The security camera showed a squirrel carefully taking notes.', zh: '监控画面显示一只松鼠正在认真做笔记。' },
    { en: 'The secret password turned out to be the chef’s middle name.', zh: '通关密语竟然是大厨的中间名。' },
    { en: 'Just as panic began, a marching band rounded the corner.', zh: '就在大家不知所措时，一支铜管乐队拐过街角。' },
    { en: 'Every spoon in the drawer mysteriously pointed straight north.', zh: '抽屉里的所有勺子竟然都齐刷刷指向了正北。' },
    { en: 'A polite delivery driver handed over a box labeled “Plan B.”', zh: '一位礼貌的快递员递来一个写着“B计划”的箱子。' },
    { en: 'The lights flickered twice and everyone traded chairs.', zh: '灯光闪烁了两下，所有人莫名其妙互换了座位。' },
    { en: 'A tiny brass trophy dropped from the ceiling fan with a bow.', zh: '吊扇上竟飘下一座系着蝴蝶结的迷你铜奖杯。' }
  ];

  /* 6 rich whimsical inline SVG comic panels for Caption Clash */
  const CAPTION_SCENES = [
    {
      id: 'cat-call',
      labelEn: 'Cat hijacking a morning video call',
      labelZh: '猫咪接管早间视频会议',
      svg: `<svg viewBox="0 0 380 170" style="width:100%;max-width:440px;height:auto;border-radius:16px;border:1.5px solid rgba(255,255,255,0.18);background:linear-gradient(180deg,#F5EBD6,#E4D3B5);box-shadow:0 14px 28px -12px rgba(0,0,0,0.45);">
        <rect x="0" y="114" width="380" height="56" fill="#B58A62"/>
        <rect x="118" y="34" width="144" height="82" rx="10" fill="#1E293B" stroke="#0F172A" stroke-width="3"/>
        <rect x="128" y="44" width="124" height="62" rx="5" fill="#2A7B5F" opacity="0.28"/>
        <circle cx="190" cy="74" r="19" fill="#F59E0B" stroke="#1E1B18" stroke-width="2"/>
        <polygon points="173,63 178,44 188,57" fill="#F59E0B" stroke="#1E1B18" stroke-width="2"/>
        <polygon points="207,63 202,44 192,57" fill="#F59E0B" stroke="#1E1B18" stroke-width="2"/>
        <circle cx="183" cy="71" r="2.8" fill="#1E1B18"/><circle cx="197" cy="71" r="2.8" fill="#1E1B18"/>
        <path d="M184 81 Q190 86 196 81" fill="none" stroke="#1E1B18" stroke-width="2" stroke-linecap="round"/>
        <rect x="134" y="122" width="112" height="18" rx="4" fill="#FFFDF9" stroke="#1E1B18" stroke-width="2"/>
        <circle cx="292" cy="100" r="16" fill="#D94136" stroke="#1E1B18" stroke-width="2"/>
        <path d="M287 77 Q292 66 297 77" fill="none" stroke="#78350F" stroke-width="2"/>
        <rect x="52" y="88" width="44" height="32" rx="5" fill="#10B981" stroke="#1E1B18" stroke-width="2"/>
        <circle cx="74" cy="78" r="13" fill="#22C55E"/>
      </svg>`
    },
    {
      id: 'penguin-bus',
      labelEn: 'Penguin waiting for the 7 AM bus',
      labelZh: '企鹅在等早七点公交',
      svg: `<svg viewBox="0 0 380 170" style="width:100%;max-width:440px;height:auto;border-radius:16px;border:1.5px solid rgba(255,255,255,0.18);background:linear-gradient(180deg,#CBE3F0,#9EC4DB);box-shadow:0 14px 28px -12px rgba(0,0,0,0.45);">
        <rect x="0" y="126" width="380" height="44" fill="#64748B"/>
        <rect x="0" y="124" width="380" height="6" fill="#E2E8F0"/>
        <line x1="304" y1="24" x2="304" y2="128" stroke="#1E293B" stroke-width="5"/>
        <circle cx="304" cy="34" r="18" fill="#F59E0B" stroke="#1E293B" stroke-width="2.5"/>
        <text x="304" y="38" text-anchor="middle" font-size="11" font-weight="900" fill="#1E293B">BUS</text>
        <ellipse cx="156" cy="96" rx="25" ry="33" fill="#0F172A"/>
        <ellipse cx="156" cy="100" rx="15" ry="24" fill="#FFFFFF"/>
        <circle cx="156" cy="60" r="17" fill="#0F172A"/>
        <circle cx="150" cy="57" r="3" fill="#FFFFFF"/><circle cx="162" cy="57" r="3" fill="#FFFFFF"/>
        <polygon points="156,62 170,66 156,70" fill="#F59E0B"/>
        <rect x="180" y="98" width="28" height="22" rx="4" fill="#D94136" stroke="#0F172A" stroke-width="2"/>
        <circle cx="70" cy="36" r="15" fill="#FFFFFF" opacity="0.9"/>
        <circle cx="88" cy="32" r="19" fill="#FFFFFF" opacity="0.9"/>
        <circle cx="106" cy="38" r="13" fill="#FFFFFF" opacity="0.9"/>
      </svg>`
    },
    {
      id: 'robot-bakery',
      labelEn: 'Robot baking way too many croissants',
      labelZh: '机器人烤了一整桌牛角包',
      svg: `<svg viewBox="0 0 380 170" style="width:100%;max-width:440px;height:auto;border-radius:16px;border:1.5px solid rgba(255,255,255,0.18);background:linear-gradient(180deg,#FEF3C7,#FDE68A);box-shadow:0 14px 28px -12px rgba(0,0,0,0.45);">
        <rect x="18" y="114" width="344" height="46" rx="6" fill="#FFFFFF" stroke="#92400E" stroke-width="2.5"/>
        <rect x="156" y="42" width="68" height="50" rx="12" fill="#64748B" stroke="#1E293B" stroke-width="2.5"/>
        <line x1="190" y1="42" x2="190" y2="20" stroke="#1E293B" stroke-width="3.5"/>
        <circle cx="190" cy="17" r="7" fill="#D94136"/>
        <circle cx="176" cy="64" r="7" fill="#34D399" stroke="#1E293B" stroke-width="2"/>
        <circle cx="204" cy="64" r="7" fill="#34D399" stroke="#1E293B" stroke-width="2"/>
        <path d="M174 80 H206" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
        <ellipse cx="72" cy="108" rx="18" ry="9" fill="#D97706"/><ellipse cx="102" cy="108" rx="18" ry="9" fill="#F59E0B"/><ellipse cx="86" cy="95" rx="18" ry="9" fill="#B45309"/>
        <ellipse cx="276" cy="108" rx="18" ry="9" fill="#F59E0B"/><ellipse cx="308" cy="108" rx="18" ry="9" fill="#D97706"/><ellipse cx="292" cy="94" rx="18" ry="9" fill="#B45309"/>
      </svg>`
    },
    {
      id: 'dog-chef',
      labelEn: 'Golden retriever hosting a cooking show',
      labelZh: '金毛犬客串美食主厨',
      svg: `<svg viewBox="0 0 380 170" style="width:100%;max-width:440px;height:auto;border-radius:16px;border:1.5px solid rgba(255,255,255,0.18);background:linear-gradient(180deg,#FEE2E2,#FECACA);box-shadow:0 14px 28px -12px rgba(0,0,0,0.45);">
        <rect x="0" y="118" width="380" height="52" fill="#9A3412"/>
        <rect x="0" y="116" width="380" height="8" fill="#F59E0B"/>
        <circle cx="190" cy="84" r="28" fill="#D97706" stroke="#78350F" stroke-width="2"/>
        <ellipse cx="162" cy="90" rx="9" ry="18" fill="#B45309"/>
        <ellipse cx="218" cy="90" rx="9" ry="18" fill="#B45309"/>
        <path d="M168 58 Q168 24 190 26 Q212 24 212 58 Z" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2"/>
        <rect x="166" y="54" width="48" height="10" rx="4" fill="#FFFFFF" stroke="#94A3B8" stroke-width="1.5"/>
        <circle cx="180" cy="80" r="3" fill="#1E1B18"/><circle cx="200" cy="80" r="3" fill="#1E1B18"/>
        <ellipse cx="190" cy="92" rx="6" ry="4" fill="#1E1B18"/>
        <rect x="256" y="96" width="66" height="24" rx="6" fill="#475569"/>
        <path d="M276 86 Q280 72 284 86 M294 84 Q298 68 302 84" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: 'astronaut-coffee',
      labelEn: 'Astronaut trying to sip zero-gravity tea',
      labelZh: '宇航员在失重环境下喝茶',
      svg: `<svg viewBox="0 0 380 170" style="width:100%;max-width:440px;height:auto;border-radius:16px;border:1.5px solid rgba(255,255,255,0.18);background:linear-gradient(135deg,#0F172A,#312E81);box-shadow:0 14px 28px -12px rgba(0,0,0,0.45);">
        <circle cx="52" cy="36" r="2" fill="#FFFFFF"/><circle cx="322" cy="28" r="2.5" fill="#FDE68A"/><circle cx="290" cy="134" r="2" fill="#FFFFFF"/><circle cx="88" cy="128" r="1.8" fill="#BAE6FD"/>
        <circle cx="164" cy="84" r="34" fill="#F8FAFC" stroke="#94A3B8" stroke-width="3"/>
        <rect x="140" y="64" width="48" height="34" rx="14" fill="#0EA5E9" stroke="#0369A1" stroke-width="2"/>
        <circle cx="152" cy="74" r="5" fill="#FFFFFF" opacity="0.5"/>
        <rect x="242" y="76" width="26" height="24" rx="5" fill="#D94136" transform="rotate(-18 255 88)"/>
        <circle cx="218" cy="64" r="6" fill="#38BDF8"/><circle cx="228" cy="52" r="4.5" fill="#7DD3FC"/><circle cx="204" cy="56" r="3.5" fill="#BAE6FD"/>
        <circle cx="62" cy="128" r="28" fill="#10B981" opacity="0.8"/>
      </svg>`
    },
    {
      id: 'raccoon-picnic',
      labelEn: 'Raccoon politely joining a park picnic',
      labelZh: '浣熊礼貌地蹭了一顿野餐',
      svg: `<svg viewBox="0 0 380 170" style="width:100%;max-width:440px;height:auto;border-radius:16px;border:1.5px solid rgba(255,255,255,0.18);background:linear-gradient(180deg,#BBF7D0,#86EFAC);box-shadow:0 14px 28px -12px rgba(0,0,0,0.45);">
        <polygon points="40,170 96,102 290,102 344,170" fill="#D94136"/>
        <polygon points="90,170 128,102 184,102 162,170" fill="#FFFFFF" opacity="0.55"/>
        <polygon points="220,170 218,102 272,102 290,170" fill="#FFFFFF" opacity="0.55"/>
        <circle cx="190" cy="76" r="24" fill="#64748B"/>
        <polygon points="168,62 172,40 184,56" fill="#475569"/>
        <polygon points="212,62 208,40 196,56" fill="#475569"/>
        <rect x="170" y="66" width="40" height="14" rx="7" fill="#0F172A"/>
        <circle cx="181" cy="73" r="3" fill="#FFFFFF"/><circle cx="199" cy="73" r="3" fill="#FFFFFF"/>
        <rect x="234" y="106" width="52" height="32" rx="6" fill="#92400E"/>
        <rect x="114" y="114" width="38" height="18" rx="4" fill="#FDE68A" stroke="#B45309" stroke-width="2"/>
      </svg>`
    },
    ...[
      ['owl-dj','Owl spinning vinyl at a rooftop party','猫头鹰在屋顶派对当DJ','#312E81','#0F172A','🦉','🎧','🎶'],
      ['llama-taxi','Llama reading a map in a yellow cab','羊驼在黄色出租车里看地图','#FEF08A','#F59E0B','🦙','🗺️','🚕'],
      ['frog-ceo','Frog holding a tiny boardroom espresso','青蛙在会议室里端着浓缩咖啡','#D1FAE5','#34D399','🐸','☕','📊'],
      ['sloth-sprint','Sloth crossing the marathon finish line','树懒悠闲冲过马拉松终点线','#FFEDD5','#FB923C','🦥','🏁','🏅'],
      ['octo-juggle','Octopus juggling eight bowling pins','章鱼同时抛接八个保龄球瓶','#E0F2FE','#38BDF8','🐙','🎳','✨'],
      ['bear-kayak','Grizzly bear trying out a tiny kayak','棕熊试驾一艘迷你皮划艇','#BAE6FD','#0284C7','🐻','🛶','🌊'],
      ['duck-detective','Duck inspecting footprints with a loupe','鸭子拿放大镜勘察脚印','#FEF9C3','#EAB308','🦆','🔍','👣'],
      ['turtle-skate','Turtle carving a half-pipe on a board','乌龟踩着滑板飞跃U型池','#F3E8FF','#A855F7','🐢','🛹','🔥'],
      ['fox-baker','Fox frosting a six-tier wedding cake','小狐狸给六层蛋糕挤奶油','#FFE4E6','#FB7185','🦊','🎂','🍓'],
      ['pigeon-mail','Pigeon delivering a dramatic scroll','鸽子送来一卷戏剧性密信','#E2E8F0','#94A3B8','🕊️','📜','📮'],
      ['koala-yoga','Koala mastering a tree-pose stretch','考拉在树上练习高难度瑜伽','#DCFCE7','#22C55E','🐨','🧘','🌿'],
      ['crab-band','Crab drumming with both claws live','螃蟹用两只大钳子打架子鼓','#FEE2E2','#EF4444','🦀','🥁','🎵'],
      ['moose-selfie','Moose photobombing a mountain selfie','驼鹿抢镜雪山自拍合照','#DBEAFE','#3B82F6','🫎','📸','⛰️'],
      ['hamster-wheel','Hamster powering a living-room lamp','仓鼠狂跑发电点亮客厅台灯','#FEF3C7','#F59E0B','🐹','💡','⚡']
    ].map(([id, en, zh, c1, c2, e1, e2, e3]) => ({
      id, labelEn: en, labelZh: zh,
      svg: `<svg viewBox="0 0 380 170" style="width:100%;max-width:440px;height:auto;border-radius:16px;border:1.5px solid rgba(255,255,255,0.18);background:linear-gradient(135deg,${c1},${c2});box-shadow:0 14px 28px -12px rgba(0,0,0,0.45);"><rect x="18" y="18" width="344" height="134" rx="18" fill="rgba(255,255,255,0.22)" stroke="rgba(255,255,255,0.45)" stroke-width="2"/><circle cx="190" cy="86" r="46" fill="rgba(255,255,255,0.68)"/><text x="190" y="102" text-anchor="middle" font-size="56">${e1}</text><text x="86" y="100" text-anchor="middle" font-size="40">${e2}</text><text x="294" y="100" text-anchor="middle" font-size="40">${e3}</text></svg>`
    }))
  ];

  /* Bespoke silver-foil inline SVG tarot crests for Night Village (One-Night experience) */
  const TAROT_CRESTS = {
    shadow: `<svg viewBox="0 0 64 64" width="54" height="54"><circle cx="32" cy="32" r="28" fill="rgba(148,163,184,0.09)" stroke="rgba(226,232,240,0.45)" stroke-width="1.5" stroke-dasharray="3 3"/><path d="M22 40L24 22L31 28L36 18L42 29L43 40Z" fill="#CBD5E1" stroke="#E2E8F0" stroke-width="1.4" stroke-linejoin="round"/><path d="M31 12a10 10 0 0 0-3 19.5A8 8 0 1 1 31 12Z" fill="#F4C35C" opacity="0.88"/><circle cx="29" cy="32" r="1.8" fill="#0F172A"/><circle cx="38" cy="32" r="1.8" fill="#0F172A"/></svg>`,
    seer: `<svg viewBox="0 0 64 64" width="54" height="54"><circle cx="32" cy="32" r="28" fill="rgba(96,165,250,0.1)" stroke="rgba(147,197,253,0.48)" stroke-width="1.5"/><path d="M10 32C18 18 46 18 54 32C46 46 18 46 10 32Z" fill="rgba(15,23,42,0.55)" stroke="#BFDBFE" stroke-width="2.5"/><circle cx="32" cy="32" r="9.5" fill="#3B82F6" stroke="#DBEAFE" stroke-width="1.4"/><circle cx="32" cy="32" r="4" fill="#0F172A"/><circle cx="29" cy="29" r="1.8" fill="#FFFFFF"/><path d="M32 10v5M32 49v5M16 17l3 3M45 44l3 3M48 17l-3 3M19 44l-3 3" stroke="#F4C35C" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    medic: `<svg viewBox="0 0 64 64" width="54" height="54"><circle cx="32" cy="32" r="28" fill="rgba(52,211,153,0.1)" stroke="rgba(167,243,208,0.45)" stroke-width="1.5"/><path d="M32 10L50 18V33C50 44 42 51 32 55C22 51 14 44 14 33V18Z" fill="#065F46" stroke="#34D399" stroke-width="2.4"/><path d="M28 22h8v7h7v8h-7v7h-8v-7h-7v-8h7z" fill="#D1FAE5"/></svg>`,
    robber: `<svg viewBox="0 0 64 64" width="54" height="54"><circle cx="32" cy="32" r="28" fill="rgba(244,195,92,0.1)" stroke="rgba(244,195,92,0.45)" stroke-width="1.5"/><rect x="15" y="24" width="34" height="26" rx="6" fill="#78350F" stroke="#F4C35C" stroke-width="2.4"/><path d="M23 24v-6a9 9 0 0 1 18 0v6" fill="none" stroke="#F4C35C" stroke-width="3"/><circle cx="32" cy="36" r="4" fill="#F4C35C"/><path d="M30.5 39h3l1 6h-5z" fill="#F4C35C"/></svg>`,
    villager: `<svg viewBox="0 0 64 64" width="54" height="54"><circle cx="32" cy="32" r="28" fill="rgba(226,232,240,0.08)" stroke="rgba(226,232,240,0.4)" stroke-width="1.5"/><path d="M32 12L12 29H18V49H46V29H52Z" fill="#334155" stroke="#E2E8F0" stroke-width="2.2" stroke-linejoin="round"/><rect x="27" y="34" width="10" height="15" rx="2" fill="#F4C35C"/><circle cx="32" cy="26" r="3" fill="#FEF08A"/></svg>`
  };

  /* 12 charming, immediately recognizable multi-stroke illustrative recipes for Fake Stroke bots */
  const RECIPE_META = [
    { en: 'Cozy Cottage', zh: '温馨小屋' },
    { en: 'Smiling Cat', zh: '微笑小猫' },
    { en: 'Sailboat', zh: '小帆船' },
    { en: 'Coffee Cup', zh: '热咖啡杯' },
    { en: 'Rocket Ship', zh: '小火箭' },
    { en: 'Pine Tree', zh: '松树' },
    { en: 'Crescent Moon', zh: '弯月星空' },
    { en: 'Umbrella', zh: '雨伞' },
    { en: 'Birthday Cake', zh: '生日蛋糕' },
    { en: 'Sunny Flower', zh: '太阳花' },
    { en: 'Bicycle', zh: '自行车' },
    { en: 'Lighthouse', zh: '灯塔' }
  ];
  const VECTOR_RECIPES = [
    [ // 1. Cozy Cottage
      [[0.28,0.48],[0.72,0.48],[0.72,0.80],[0.28,0.80],[0.28,0.48]],
      [[0.22,0.50],[0.50,0.20],[0.78,0.50]],
      [[0.44,0.80],[0.44,0.62],[0.56,0.62],[0.56,0.80]],
      [[0.62,0.34],[0.62,0.18],[0.69,0.18],[0.69,0.40]],
      [[0.34,0.58],[0.42,0.58],[0.42,0.66],[0.34,0.66],[0.34,0.58]]
    ],
    [ // 2. Smiling Cat
      [[0.34,0.46],[0.36,0.24],[0.46,0.36],[0.54,0.36],[0.64,0.24],[0.66,0.46]],
      [[0.34,0.46],[0.32,0.64],[0.42,0.74],[0.58,0.74],[0.68,0.64],[0.66,0.46]],
      [[0.42,0.52],[0.44,0.52]],[[0.56,0.52],[0.58,0.52]],
      [[0.44,0.62],[0.50,0.66],[0.56,0.62]],
      [[0.22,0.56],[0.34,0.58]],[[0.66,0.58],[0.78,0.56]]
    ],
    [ // 3. Sailboat on Waves
      [[0.20,0.62],[0.80,0.62],[0.68,0.78],[0.32,0.78],[0.20,0.62]],
      [[0.50,0.62],[0.50,0.18]],
      [[0.50,0.20],[0.76,0.54],[0.50,0.54]],
      [[0.48,0.30],[0.30,0.54],[0.48,0.54]],
      [[0.16,0.84],[0.34,0.79],[0.50,0.85],[0.68,0.79],[0.84,0.84]]
    ],
    [ // 4. Steaming Coffee Cup
      [[0.30,0.38],[0.66,0.38],[0.61,0.76],[0.35,0.76],[0.30,0.38]],
      [[0.65,0.45],[0.78,0.46],[0.77,0.64],[0.63,0.66]],
      [[0.24,0.80],[0.72,0.80]],
      [[0.42,0.31],[0.39,0.22],[0.45,0.14]],
      [[0.54,0.31],[0.51,0.22],[0.57,0.14]]
    ],
    [ // 5. Rocket Ship
      [[0.41,0.70],[0.41,0.34],[0.50,0.14],[0.59,0.34],[0.59,0.70],[0.41,0.70]],
      [[0.41,0.56],[0.28,0.74],[0.41,0.70]],
      [[0.59,0.56],[0.72,0.74],[0.59,0.70]],
      [[0.45,0.40],[0.55,0.40],[0.55,0.50],[0.45,0.50],[0.45,0.40]],
      [[0.45,0.72],[0.50,0.88],[0.55,0.72]]
    ],
    [ // 6. Pine Tree
      [[0.46,0.82],[0.46,0.60],[0.54,0.60],[0.54,0.82]],
      [[0.28,0.62],[0.50,0.38],[0.72,0.62],[0.28,0.62]],
      [[0.32,0.46],[0.50,0.24],[0.68,0.46],[0.32,0.46]],
      [[0.38,0.30],[0.50,0.12],[0.62,0.30],[0.38,0.30]]
    ],
    [ // 7. Crescent Moon & Stars
      [[0.56,0.20],[0.42,0.26],[0.36,0.44],[0.42,0.66],[0.58,0.74],[0.48,0.58],[0.48,0.36],[0.56,0.20]],
      [[0.68,0.24],[0.72,0.36],[0.80,0.30],[0.66,0.30]],
      [[0.70,0.54],[0.74,0.66],[0.80,0.58],[0.68,0.58]]
    ],
    [ // 8. Open Umbrella
      [[0.22,0.48],[0.32,0.26],[0.50,0.18],[0.68,0.26],[0.78,0.48],[0.22,0.48]],
      [[0.50,0.18],[0.50,0.76],[0.44,0.84],[0.38,0.78]],
      [[0.38,0.48],[0.50,0.20]],[[0.62,0.48],[0.50,0.20]]
    ],
    [ // 9. Birthday Cake
      [[0.28,0.54],[0.72,0.54],[0.72,0.80],[0.28,0.80],[0.28,0.54]],
      [[0.28,0.64],[0.38,0.69],[0.50,0.63],[0.62,0.69],[0.72,0.64]],
      [[0.40,0.54],[0.40,0.36]],[[0.50,0.54],[0.50,0.32]],[[0.60,0.54],[0.60,0.36]],
      [[0.40,0.32],[0.40,0.25]],[[0.50,0.28],[0.50,0.20]],[[0.60,0.32],[0.60,0.25]]
    ],
    [ // 10. Sunny Flower
      [[0.50,0.84],[0.50,0.48]],
      [[0.50,0.70],[0.36,0.62],[0.42,0.72]],
      [[0.44,0.38],[0.56,0.38],[0.56,0.50],[0.44,0.50],[0.44,0.38]],
      [[0.50,0.20],[0.44,0.36],[0.56,0.36],[0.50,0.20]],
      [[0.30,0.44],[0.44,0.38],[0.44,0.50],[0.30,0.44]],
      [[0.70,0.44],[0.56,0.38],[0.56,0.50],[0.70,0.44]]
    ],
    [ // 11. Bicycle
      [[0.22,0.66],[0.28,0.56],[0.38,0.66],[0.28,0.76],[0.22,0.66]],
      [[0.62,0.66],[0.68,0.56],[0.78,0.66],[0.68,0.76],[0.62,0.66]],
      [[0.28,0.66],[0.46,0.46],[0.66,0.46],[0.68,0.66]],
      [[0.46,0.46],[0.50,0.66],[0.28,0.66]],
      [[0.64,0.38],[0.72,0.38]]
    ],
    [ // 12. Lighthouse
      [[0.40,0.82],[0.44,0.28],[0.56,0.28],[0.60,0.82],[0.40,0.82]],
      [[0.42,0.28],[0.50,0.16],[0.58,0.28]],
      [[0.43,0.46],[0.57,0.46]],[[0.41,0.64],[0.59,0.64]],
      [[0.58,0.24],[0.82,0.14]],[[0.58,0.26],[0.82,0.34]]
    ]
  ];

  const DECOY_STROKES = [
    [[0.20,0.24],[0.36,0.30],[0.28,0.46]],
    [[0.74,0.28],[0.82,0.42],[0.70,0.52]],
    [[0.24,0.72],[0.44,0.80],[0.32,0.88]]
  ];

  /* --------------------------------------------------------------------------
   * Shared Helpers & Contracts
   * ------------------------------------------------------------------------ */
  function createTracker() {
    const intervals = new Set();
    const timeouts = new Set();
    const roundIntervals = new Set();
    const roundTimeouts = new Set();
    const listeners = [];
    const subListeners = [];
    const liveUnsubs = [];
    let dead = false;

    return {
      isDead: () => dead,
      onLive(evt, fn, ctx) {
        try {
          const lv = (ctx && ctx.live) || (typeof window !== 'undefined' && window.CL_LIVE);
          if (!lv || typeof lv.on !== 'function') return null;
          const handler = (data) => { if (!dead) fn(data); };
          lv.on(evt, handler);
          const unsub = () => { try { if (typeof lv.off === 'function') lv.off(evt, handler); } catch (_) {} };
          liveUnsubs.push(unsub);
          return unsub;
        } catch (_) { return null; }
      },
      setInterval(fn, ms, roundScoped) {
        const id = window.setInterval(() => { if (!dead) fn(); }, ms);
        intervals.add(id);
        if (roundScoped) roundIntervals.add(id);
        return id;
      },
      clearInterval(id) {
        if (id != null) {
          window.clearInterval(id);
          intervals.delete(id);
          roundIntervals.delete(id);
        }
      },
      setTimeout(fn, ms, roundScoped) {
        const id = window.setTimeout(() => {
          timeouts.delete(id);
          roundTimeouts.delete(id);
          if (!dead) fn();
        }, ms);
        timeouts.add(id);
        if (roundScoped) roundTimeouts.add(id);
        return id;
      },
      on(target, ev, fn, opts) {
        target.addEventListener(ev, fn, opts);
        listeners.push({ target, ev, fn, opts });
      },
      onSub(target, ev, fn, opts) {
        target.addEventListener(ev, fn, opts);
        subListeners.push({ target, ev, fn, opts });
      },
      clearSubListeners() {
        while (subListeners.length) {
          const l = subListeners.pop();
          l.target.removeEventListener(l.ev, l.fn, l.opts);
        }
      },
      clearRoundTimers() {
        roundIntervals.forEach(id => { window.clearInterval(id); intervals.delete(id); });
        roundTimeouts.forEach(id => { window.clearTimeout(id); timeouts.delete(id); });
        roundIntervals.clear();
        roundTimeouts.clear();
      },
      cleanup() {
        dead = true;
        intervals.forEach(id => window.clearInterval(id));
        timeouts.forEach(id => window.clearTimeout(id));
        intervals.clear();
        timeouts.clear();
        roundIntervals.clear();
        roundTimeouts.clear();
        while (subListeners.length) {
          const l = subListeners.pop();
          l.target.removeEventListener(l.ev, l.fn, l.opts);
        }
        while (liveUnsubs.length) {
          const u = liveUnsubs.pop();
          try { u(); } catch (_) {}
        }
        listeners.forEach(l => l.target.removeEventListener(l.ev, l.fn, l.opts));
        listeners.length = 0;
      }
    };
  }

  function playersOf(ctx) {
    const raw = Array.isArray(ctx.players) && ctx.players.length ? ctx.players : ['Maya', 'Leo', 'Sam', 'Zoe'];
    return raw.map((p, i) => (typeof p === 'string' ? p : (p && p.name) || `P${i + 1}`));
  }

  function scoresOf(ctx, count) {
    const s = typeof ctx.getScores === 'function' ? ctx.getScores() : ctx.scores;
    if (Array.isArray(s)) return Array.from({ length: count }, (_, i) => Number(s[i] || 0));
    if (s && typeof s === 'object') return Array.from({ length: count }, (_, i) => Number(s[i] || 0));
    return Array(count).fill(0);
  }

  function sfx(ctx, name) {
    try {
      const f = ctx.SFX || (typeof window !== 'undefined' && window.CL_ART && window.CL_ART.SFX);
      if (!f) return;
      if (typeof f[name] === 'function') { f[name](); return; }
      const fb = {
        waxCrack: 'flip', stamp: 'tap', buzzer: 'buzz', correct: 'win',
        wrong: 'error', fanfare: 'win', pegTick: 'tick', heartbeat: 'tick',
        press: 'tap', cardSlap: 'flip', cardSnap: 'flip', crowdCheer: 'win',
        drumroll: 'tick', curtain: 'flip', woodDrop: 'tap',
        owlGavel: 'stamp', herdCheer: 'win', blackSheep: 'error', clashStrike: 'buzz', tileFlip: 'flip'
      }[name];
      if (fb && typeof f[fb] === 'function') f[fb]();
    } catch (_) {}
  }

  function haptic(ctx, pattern) {
    try {
      const f = ctx.SFX || (typeof window !== 'undefined' && window.CL_ART && window.CL_ART.SFX);
      if (f && typeof f.haptic === 'function') f.haptic(pattern);
    } catch (_) {}
  }

  function atmoOf(ctx) {
    return (ctx && ctx.atmo) || (typeof window !== 'undefined' && window.CL_ATMO) || null;
  }

  function setDanger(ctx, level) {
    try {
      const a = atmoOf(ctx);
      if (a && typeof a.setDanger === 'function') a.setDanger(clamp(Number(level) || 0, 0, 1));
    } catch (_) {}
  }

  function burst(ctx, target, preset, opts) {
    try {
      const a = atmoOf(ctx);
      if (target && a && typeof a.burstFromEl === 'function') { a.burstFromEl(target, preset || 'gold', opts); return; }
      if (ctx && typeof ctx.burstAt === 'function') { ctx.burstAt(null, preset || 'gold', opts); return; }
      if (a && typeof a.burstAt === 'function') { a.burstAt(null, null, preset || 'gold', opts); }
    } catch (_) {}
  }

  function hostQuip(ctx, mood, en, zh, vars) {
    try {
      let e = en, z = zh;
      if (vars && typeof vars === 'object') {
        Object.keys(vars).forEach(k => {
          const re = new RegExp('\\{' + k + '\\}', 'g');
          e = e.replace(re, String(vars[k]));
          z = z.replace(re, String(vars[k]));
        });
      }
      if (ctx && typeof ctx.hostQuip === 'function') { ctx.hostQuip(mood, e, z); return; }
      if (typeof window !== 'undefined' && window.CL_HOST && typeof window.CL_HOST.say === 'function') {
        window.CL_HOST.say(mood, e, z);
      }
    } catch (_) {}
  }

  function announceMoment(ctx, kind, en, zh) {
    try {
      if (ctx && typeof ctx.announceMoment === 'function') ctx.announceMoment(kind, en, zh);
    } catch (_) {}
  }

  function topWinnerName(ctx, names) {
    try {
      const sc = scoresOf(ctx, names.length);
      let best = 0;
      for (let i = 1; i < sc.length; i++) if (sc[i] > sc[best]) best = i;
      return names[best] || '';
    } catch (_) { return names[0] || ''; }
  }

  function liveInfo(ctx) {
    const lv = (ctx && ctx.live) || (typeof window !== 'undefined' && window.CL_LIVE) || null;
    const mode = (ctx && ctx.liveMode) || (lv && typeof lv.getStatus === 'function' && lv.getStatus().connected
      ? (lv.isHost && lv.isHost() ? 'host' : (lv.isTv && lv.isTv() ? 'tv' : (lv.isAudience && lv.isAudience() ? 'audience' : 'controller')))
      : 'local');
    const isLive = mode !== 'local' && !!lv;
    const isHost = mode === 'host';
    const isController = mode === 'controller';
    const isTv = mode === 'tv';
    const isAudience = mode === 'audience';
    const myId = (ctx && ctx.myId) || (lv && typeof lv.getMyId === 'function' ? lv.getMyId() : '') || '';
    const livePlayers = (isLive && Array.isArray(ctx && ctx.livePlayers) && ctx.livePlayers.length)
      ? ctx.livePlayers
      : (isLive && lv && typeof lv.getPlayers === 'function' ? lv.getPlayers() : []);
    return { lv, mode, isLive, isHost, isController, isTv, isAudience, myId, livePlayers };
  }

  function liveBroadcast(ctx, game, seq, publicState, privateByPlayer) {
    try {
      const li = liveInfo(ctx);
      if (!li.isHost || !li.lv || typeof li.lv.broadcastStage !== 'function') return;
      li.lv.broadcastStage(game.slug, Object.assign({ seq }, publicState || {}), privateByPlayer || undefined);
    } catch (_) {}
  }

  function liveSendInput(ctx, game, action, payload) {
    try {
      const li = liveInfo(ctx);
      if (!li.lv || typeof li.lv.sendControllerInput !== 'function') return;
      li.lv.sendControllerInput(game.slug, action, payload || {});
    } catch (_) {}
  }

  function liveSeatPlayers(li, fallbackNames) {
    const ps = (li.livePlayers || []).filter(p => !p.role || p.role === 'player' || p.role === 'host');
    return ps.length ? ps : (fallbackNames || []).map((n, i) => ({ id: 'local_' + i, name: n }));
  }

  function seatIndex(ctx, names, ev) {
    const seats = ctx.livePlayers || [];
    if (ev.fromId && seats.length) return seats.findIndex(p => p.id === ev.fromId);
    return names.indexOf(ev.fromName);
  }

  function ctrlShellHtml(li, ctx, title, subtitle, bodyHtml) {
    if (li.lv && typeof li.lv.renderControllerShell === 'function') {
      return li.lv.renderControllerShell({ title, subtitle: subtitle || '', bodyHtml: bodyHtml || '', lang: ctx.lang || 'en' });
    }
    return `<section class="cl-phone-ctrl"><h2>${ctx.esc(title)}</h2>${subtitle ? `<p>${ctx.esc(subtitle)}</p>` : ''}${bodyHtml || ''}</section>`;
  }

  function binaryPadsHtml(li, ctx, opts) {
    if (li.lv && typeof li.lv.renderBinaryPads === 'function') return li.lv.renderBinaryPads(opts);
    const o = opts || {};
    const dis = o.disabled ? ' disabled' : '';
    return `<div class="cl-binary-pads" role="group">
      <button type="button" class="cl-btn cl-btn-primary cl-btn-lg${o.picked === 'A' ? ' is-picked' : ''}" data-binary-pick="A"${dis}><strong>${ctx.esc(o.labelA || 'A')}</strong>${o.subA ? `<small style="display:block;font-weight:600;">${ctx.esc(o.subA)}</small>` : ''}</button>
      <button type="button" class="cl-btn cl-btn-danger cl-btn-lg${o.picked === 'B' ? ' is-picked' : ''}" data-binary-pick="B"${dis}><strong>${ctx.esc(o.labelB || 'B')}</strong>${o.subB ? `<small style="display:block;font-weight:600;">${ctx.esc(o.subB)}</small>` : ''}</button>
    </div>`;
  }

  function avatarVoteGridHtml(li, ctx, opts) {
    if (li.lv && typeof li.lv.renderAvatarVoteGrid === 'function') return li.lv.renderAvatarVoteGrid(opts);
    const o = opts || {};
    const list = Array.isArray(o.players) ? o.players : [];
    const dis = o.disabled ? ' disabled' : '';
    return `<div class="cl-vote-avatar-grid" role="group">${list.map(p => {
      if (o.excludeSelf !== false && o.myId && String(p.id) === String(o.myId)) return '';
      const pk = String(o.pickedId || '') === String(p.id);
      return `<button type="button" class="cl-ballot-card${pk ? ' is-selected is-picked' : ''}" data-vote-player="${ctx.esc(p.id)}"${dis}><strong>${ctx.esc(p.name)}</strong></button>`;
    }).join('')}</div>`;
  }

  function numpadHtml(li, ctx, opts) {
    if (li.lv && typeof li.lv.renderNumpadInput === 'function') return li.lv.renderNumpadInput(opts);
    const o = opts || {};
    const dis = o.submitted ? ' disabled' : '';
    return `<div class="cl-numpad-box">
      <div class="cl-soc-row"><input type="number" inputmode="numeric" class="cl-input" data-numpad-val value="${ctx.esc(o.value != null ? String(o.value) : '')}"${o.min !== undefined ? ` min="${o.min}"` : ''}${o.max !== undefined ? ` max="${o.max}"` : ''}${dis}/>${o.unit ? `<span>${ctx.esc(o.unit)}</span>` : ''}</div>
      ${o.showWager ? `<label class="cl-soc-row" style="margin-top:6px;"><span>${ctx.esc(ctx.t('Wager','下注'))}</span><input type="number" class="cl-input" data-numpad-wager value="${ctx.esc(o.wager != null ? String(o.wager) : '0')}" min="0" max="500" step="25"${dis} style="max-width:110px;"/></label>` : ''}
      <button type="button" class="cl-btn cl-btn-gold cl-btn-3d" data-numpad-submit${dis} style="margin-top:8px;">${ctx.esc(o.submitLabel || (o.submitted ? ctx.t('Locked In','已锁定') : ctx.t('Lock In','锁定')))}</button>
    </div>`;
  }

  function shake(ctx, px, ms) {
    try {
      if (ctx && typeof ctx.screenShake === 'function') { ctx.screenShake(px, ms); return; }
      const a = atmoOf(ctx);
      if (a && typeof a.screenShake === 'function') a.screenShake(px, ms);
    } catch (_) {}
  }

  function runSuspense(ctx, labelEn, labelZh, durationMs, onReveal) {
    try {
      const a = atmoOf(ctx);
      if (a && typeof a.suspenseReveal === 'function') {
        a.suspenseReveal({ labelEn, labelZh, durationMs: durationMs || 520, onReveal });
        return;
      }
      if (ctx && typeof ctx.suspenseReveal === 'function') {
        ctx.suspenseReveal({ labelEn, labelZh, durationMs: durationMs || 520, onReveal });
        return;
      }
    } catch (_) {}
    if (typeof onReveal === 'function') onReveal();
  }

  function popConfetti(ctx, el) {
    try { if (typeof ctx.confetti === 'function') ctx.confetti(el); } catch (_) {}
  }

  function ico(ctx, name) {
    return (ctx.UI_ICONS && ctx.UI_ICONS[name]) || '';
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function fmtClock(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function award(ctx, idx, pts) {
    if (typeof ctx.addScore === 'function' && idx >= 0 && pts !== 0) {
      ctx.addScore(idx, pts);
    }
  }

  function ruleVal(ctx, key, fallback) {
    if (ctx.houseRules && Object.prototype.hasOwnProperty.call(ctx.houseRules, key) && ctx.houseRules[key] !== undefined) {
      return ctx.houseRules[key];
    }
    return fallback;
  }

  function normText(s) {
    return String(s || '').toLowerCase().trim().replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '');
  }

  function voice(ctx, path, fallbackEn, fallbackZh, vars) {
    try {
      const v = ctx.voice || (typeof window !== 'undefined' ? window.CL_VOICE : null);
      if (v && typeof v.get === 'function') {
        const res = v.get(path, ctx.lang || 'en', vars);
        if (typeof res === 'string' && res && res !== path) return res;
      }
    } catch (_) {}
    let s = ctx.t(fallbackEn, fallbackZh);
    if (vars && typeof vars === 'object') {
      Object.keys(vars).forEach(k => { s = s.replace(new RegExp('\\{' + k + '\\}', 'g'), String(vars[k])); });
    }
    return s;
  }

  function avatar(ctx, player, idx, size) {
    const sz = size || 34;
    const name = typeof player === 'string' ? player : ((player && player.name) || `P${idx + 1}`);
    try {
      if (typeof ctx.avatarHtml === 'function') return ctx.avatarHtml(name, idx, sz);
      if (typeof window !== 'undefined' && window.CL_ART && typeof window.CL_ART.avatarHtml === 'function') {
        return window.CL_ART.avatarHtml(name, idx, sz);
      }
    } catch (_) {}
    const cols = ['#D94136', '#2563EB', '#10B981', '#D97706', '#7C3AED', '#EC4899'];
    const mono = (name.replace(/[^A-Za-z0-9\u4e00-\u9fa5]/g, '').slice(0, 2) || `P${idx + 1}`).toUpperCase();
    return `<span style="width:${sz}px;height:${sz}px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-weight:900;font-size:${Math.round(sz * 0.36)}px;background:${cols[idx % cols.length]};color:#FFFFFF;border:2px solid rgba(255,255,255,0.4);flex-shrink:0;">${ctx.esc(mono)}</span>`;
  }

  function hostMini(ctx, gameObj) {
    try {
      if (typeof ctx.renderHostMiniHtml === 'function') return ctx.renderHostMiniHtml(gameObj) || '';
    } catch (_) {}
    return '';
  }

  function isZh(ctx) {
    return ctx && ctx.lang === 'zh';
  }

  function customFirstPick(ctx, arr, key) {
    const list = Array.isArray(arr) ? arr : [];
    if (!list.length) return null;
    const prio = ctx && ctx.decks && ctx.decks._customPriority && ctx.decks._customPriority[key];
    if (Array.isArray(prio) && prio.length) {
      if (!ctx.decks._customCursor || typeof ctx.decks._customCursor !== 'object') {
        ctx.decks._customCursor = {};
      }
      const idx = ctx.decks._customCursor[key] || 0;
      ctx.decks._customCursor[key] = idx + 1;
      return prio[idx % prio.length];
    }
    if (typeof prio === 'number' && prio > 0) return ctx.pick(list.slice(0, Math.min(prio, list.length)));
    return ctx.pick(list);
  }

  const ENGINE_PG_UNSAFE_RE =
    /\b(?:(?:mother)?fuck(?:ing|ed|er|s)?|(?:bull|dip|horse)?shit(?:ty|ting|s)?|bitch(?:es|ing)?|asshole(?:s)?|bastard(?:s)?|cunt(?:s)?|dick(?:head|s)?|cock(?:sucker)?|pussy|whore(?:s)?|slut(?:s)?|porn(?:o|ography)?|nude(?:s)?|nsfw|fetish|bdsm|hentai|cocaine|heroin|methamphetamine|fentanyl|suicide|kill\s+yourself|self[\s-]?harm|rape|molest|nazi|hitler|faggot|retard(?:ed)?|nigger|chink|kike|spic)\b/gi;

  function maybePgScrub(ctx, rawText) {
    const str = String(rawText == null ? '' : rawText);
    const lv = (ctx && ctx.live) || (typeof window !== 'undefined' && window.CL_LIVE);
    const ctrl = lv && typeof lv.getHostControls === 'function' ? lv.getHostControls() : null;
    if (ctrl && ctrl.pgLock) return str.replace(ENGINE_PG_UNSAFE_RE, '[PG]');
    return str;
  }

  function bindHostControlEvent(tr, handler) {
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      tr.on(window, 'cl:host-control', (e) => {
        const detail = e && e.detail;
        if (detail && typeof detail === 'object') handler(detail);
      });
    }
  }

  function locPair(wp, zh) {
    if (!wp) return wp;
    if (!zh) return wp;
    return Object.assign({}, wp, {
      category: wp.categoryZh || wp.category,
      majority: wp.majorityZh || wp.majority,
      decoy: wp.decoyZh || wp.decoy,
      majClues: Array.isArray(wp.majCluesZh) && wp.majCluesZh.length ? wp.majCluesZh : wp.majClues,
      decClues: Array.isArray(wp.decCluesZh) && wp.decCluesZh.length ? wp.decCluesZh : wp.decClues
    });
  }

  function locLoc(loc, zh) {
    if (!loc || !zh) return loc;
    return Object.assign({}, loc, {
      name: loc.nameZh || loc.name,
      roles: Array.isArray(loc.rolesZh) && loc.rolesZh.length ? loc.rolesZh : loc.roles
    });
  }

  function locGrid(grid, zh) {
    if (!grid || !zh) return grid;
    return Object.assign({}, grid, {
      topic: grid.topicZh || grid.topic,
      words: Array.isArray(grid.wordsZh) && grid.wordsZh.length >= 16 ? grid.wordsZh : grid.words
    });
  }

  function locScale(sc, zh) {
    if (!sc || !zh) return sc;
    return Object.assign({}, sc, {
      left: sc.leftZh || sc.left,
      right: sc.rightZh || sc.right,
      clueBands: sc.clueBandsZh || sc.clueBands
    });
  }

  function locBluff(b, zh) {
    if (!b || !zh) return b;
    return Object.assign({}, b, {
      q: b.qZh || b.q,
      a: b.aZh || b.a,
      decoys: Array.isArray(b.decoysZh) && b.decoysZh.length ? b.decoysZh : b.decoys,
      houseLine: b.houseLineZh || b.houseLine
    });
  }

  function liveSync(ctx, slug, publicPatch, privateByPlayer) {
    try {
      const lv = ctx && (ctx.live || (typeof window !== 'undefined' && window.CL_LIVE));
      if (lv && typeof lv.getStatus === 'function' && lv.getStatus().connected && typeof lv.broadcastStage === 'function') {
        lv.broadcastStage(slug, publicPatch || {}, privateByPlayer || null);
      }
    } catch (_) {}
  }

  function liveEyesUp(ctx, headlineEn, headlineZh) {
    try {
      const lv = ctx && (ctx.live || (typeof window !== 'undefined' && window.CL_LIVE));
      if (lv && typeof lv.getStatus === 'function' && lv.getStatus().connected && typeof lv.sendEyesUp === 'function') {
        lv.sendEyesUp(headlineEn, headlineZh);
      }
    } catch (_) {}
  }

  function recordV10Match(ctx, game, info) {
    try {
      if (ctx && typeof ctx.recordMatch === 'function') {
        const names = playersOf(ctx);
        const sc = scoresOf(ctx, names.length);
        const myScore = Number(info && info.score !== undefined ? info.score : sc[0] || 0);
        const topScore = Math.max(...sc, myScore);
        ctx.recordMatch({
          slug: game && game.slug,
          engine: game && game.engine,
          won: info && info.won !== undefined ? !!info.won : myScore >= topScore,
          seconds: info && info.seconds,
          score: myScore,
          players: names
        });
      }
    } catch (_) {}
  }

  function triggerVictory(ctx, game, opts) {
    try {
      const o = opts || {};
      const names = playersOf(ctx);
      const sc = scoresOf(ctx, names.length);
      recordV10Match(ctx, game, { won: o.won, seconds: o.seconds, score: sc[0] });
      const fn = typeof ctx.openVictoryCeremony === 'function'
        ? ctx.openVictoryCeremony
        : (typeof window !== 'undefined' && window.CL_ART && typeof window.CL_ART.openVictoryCeremony === 'function'
          ? window.CL_ART.openVictoryCeremony : null);
      if (!fn) return;
      const v10 = ctx.v10 || (typeof window !== 'undefined' ? window.CL_V10 : null);
      let superlatives = o.superlatives;
      if (!superlatives && v10 && typeof v10.computeSuperlatives === 'function') {
        try { superlatives = v10.computeSuperlatives({ players: names, scores: sc, stats: o.stats || {}, lang: ctx.lang || 'en' }); } catch (_) {}
      }
      let challengeUrl = o.challengeUrl;
      if (!challengeUrl && v10 && v10.challenge && typeof v10.challenge.createUrl === 'function' && ['E04', 'E05'].includes(game && game.engine)) {
        try {
          challengeUrl = v10.challenge.createUrl({
            slug: game.slug,
            sender: names[0],
            score: sc[0],
            seconds: o.seconds,
            summary: o.statValue,
            labelEn: game.name,
            labelZh: game.nameZh || game.name
          });
        } catch (_) {}
      }
      fn(Object.assign({
        gameName: isZh(ctx) ? (game.nameZh || game.name) : game.name,
        subtitle: ctx.t('Session Complete', '本局结算'),
        players: names,
        scores: sc,
        lang: ctx.lang || 'en',
        superlatives,
        challengeUrl,
        onVoteNext: o.onVoteNext || ctx.openVoteNextGame
      }, o));
    } catch (_) {}
  }

  function levenshtein(a, b) {
    const s = normText(a), t = normText(b);
    if (!s.length) return t.length;
    if (!t.length) return s.length;
    const m = Array.from({ length: s.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= t.length; j++) m[0][j] = j;
    for (let i = 1; i <= s.length; i++) {
      for (let j = 1; j <= t.length; j++) {
        m[i][j] = Math.min(
          m[i - 1][j] + 1,
          m[i][j - 1] + 1,
          m[i - 1][j - 1] + (s[i - 1] === t[j - 1] ? 0 : 1)
        );
      }
    }
    return m[s.length][t.length];
  }

  function guessHeat(guess, target) {
    const ng = normText(guess), nt = normText(target);
    if (!ng) return { pct: 0, labelEn: 'Cold', labelZh: '偏冷', col: '#3B82F6' };
    if (ng === nt) return { pct: 100, labelEn: 'EXACT!', labelZh: '完全正确！', col: '#10B981' };
    const dist = levenshtein(ng, nt);
    const maxLen = Math.max(ng.length, nt.length, 1);
    const sim = 1 - dist / maxLen;
    if (sim >= 0.65 || nt.includes(ng) || ng.includes(nt)) {
      return { pct: 84, labelEn: 'So close!', labelZh: '非常接近！', col: '#D94136' };
    }
    if (sim >= 0.38) return { pct: 55, labelEn: 'Warm!', labelZh: '有点接近', col: '#F59E0B' };
    return { pct: 20, labelEn: 'Cold', labelZh: '还差得远', col: '#3B82F6' };
  }

  function animateOdometer(el, start, end, durationMs, fmtFn, tr) {
    if (!el) return;
    const t0 = Date.now();
    const fmt = fmtFn || (v => String(Math.round(v)));
    el.textContent = fmt(start);
    const id = tr.setInterval(() => {
      const p = clamp((Date.now() - t0) / Math.max(120, durationMs || 650), 0, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(start + (end - start) * eased);
      if (p >= 1) tr.clearInterval(id);
    }, 32, true);
  }

  function railStandingsHtml(ctx, highlightIdx, allowManual, titleOverride) {
    const names = playersOf(ctx);
    const sc = scoresOf(ctx, names.length);
    const ranked = names.map((n, i) => ({ name: n, idx: i, score: sc[i] })).sort((a, b) => b.score - a.score || a.idx - b.idx);
    return `<div class="cl-rail-block" data-role="rail-standings">
      <div class="cl-soc-between" style="margin-bottom:8px;">
        <span class="cl-rail-title">${ctx.esc(titleOverride || ctx.t('Table Standings', '全场积分榜'))}</span>
        <span style="font-size:11px;font-weight:700;color:var(--cl-muted, #94A3B8);">${names.length}</span>
      </div>
      <div style="display:grid;gap:6px;">
        ${ranked.map((p, r) => `
          <div class="cl-podium-row ${highlightIdx === p.idx ? 'is-active' : ''}">
            <span class="cl-podium-rank">#${r + 1}</span>
            ${avatar(ctx, p.name, p.idx, 28)}
            <strong style="flex:1;font-size:13px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${ctx.esc(p.name)}</strong>
            <span class="cl-podium-pts">${p.score}</span>
            ${allowManual ? `<button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-quick-pt="${p.idx}" style="padding:2px 6px;min-height:24px;font-size:11px;">+1</button>` : ''}
          </div>`).join('')}
      </div>
    </div>`;
  }

  function bindQuickScoreButtons(rootEl, ctx, rerenderScore) {
    rootEl.querySelectorAll('[data-quick-pt]').forEach(btn => {
      btn.addEventListener('click', () => {
        award(ctx, Number(btn.getAttribute('data-quick-pt')), 1);
        sfx(ctx, 'press');
        if (rerenderScore) rerenderScore();
      });
    });
  }

  function updateRailStandings(areaEl, ctx, highlightIdx, allowManual, titleOverride, onScore) {
    const el = areaEl.querySelector('[data-role="rail-standings"]');
    if (!el) return;
    el.outerHTML = railStandingsHtml(ctx, highlightIdx, allowManual, titleOverride);
    const fresh = areaEl.querySelector('[data-role="rail-standings"]');
    if (fresh) bindQuickScoreButtons(fresh, ctx, () => updateRailStandings(areaEl, ctx, highlightIdx, allowManual, titleOverride, onScore));
    if (onScore) onScore();
  }

  function arenaWrap(mainHtml, railHtml, ctx, gameObj, extraCls) {
    return `<div class="cl-arena-layout ${extraCls || ''}">
      <div class="cl-arena-main">${mainHtml}</div>
      <aside class="cl-arena-rail">${railHtml}${hostMini(ctx, gameObj)}</aside>
    </div>`;
  }

  function timerRingSvg(remaining, total, color) {
    const r = 34;
    const c = 2 * Math.PI * r;
    const frac = total > 0 ? clamp(remaining / total, 0, 1) : 1;
    const offset = c * (1 - frac);
    const urgent = total > 0 && remaining <= Math.min(5, total * 0.35);
    const stroke = urgent ? '#D94136' : (color || 'var(--eng-accent, #10B981)');
    return `<div class="cl-timer-ring" style="position:relative;display:inline-flex;align-items:center;justify-content:center;width:82px;height:82px;">
      <svg viewBox="0 0 82 82" width="82" height="82" style="transform:rotate(-90deg);">
        <circle cx="41" cy="41" r="${r}" fill="none" stroke="var(--cl-border, rgba(148,163,184,0.22))" stroke-width="7"/>
        <circle cx="41" cy="41" r="${r}" fill="none" stroke="${stroke}" stroke-width="7" stroke-linecap="round"
          stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}" style="transition:stroke-dashoffset 0.2s linear,stroke 0.2s ease;"/>
      </svg>
      <span style="position:absolute;font-weight:800;font-variant-numeric:tabular-nums;font-size:15px;color:${urgent ? '#D94136' : 'inherit'};">${total <= 10 ? remaining.toFixed(1) + 's' : fmtClock(remaining)}</span>
    </div>`;
  }

  function ensureFlipStyles() {
    if (document.getElementById('cl-social-inline-styles')) return;
    const st = document.createElement('style');
    st.id = 'cl-social-inline-styles';
    st.textContent = `
      .cl-flip-card { perspective: 900px; cursor: pointer; min-height: 244px; position: relative; }
      .cl-flip-inner { position: relative; width: 100%; height: 100%; min-height: 244px; transition: transform 0.45s cubic-bezier(.22,.68,.3,1.1); transform-style: preserve-3d; }
      .cl-flip-card.is-flipped .cl-flip-inner { transform: rotateY(180deg); }
      .cl-flip-front, .cl-flip-back { position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 14px; box-sizing: border-box; touch-action: none; user-select: none; }
      .cl-flip-back { transform: rotateY(180deg); }
      .cl-flip-card.cl-tilt-fan:nth-child(4n+1) { transform: rotate(-0.8deg); }
      .cl-flip-card.cl-tilt-fan:nth-child(4n+2) { transform: rotate(0.6deg); }
      .cl-flip-card.cl-tilt-fan:nth-child(4n+3) { transform: rotate(-0.5deg); }
      .cl-flip-card.cl-tilt-fan:nth-child(4n+4) { transform: rotate(0.9deg); }
      .cl-flip-card.cl-tilt-fan:hover, .cl-flip-card.cl-tilt-fan.is-flipped { transform: rotate(0deg) translateY(-4px); }
      .cl-flip-card.cl-tilt-fan { transition: transform 0.25s cubic-bezier(.22,.68,.3,1.1); }
      .cl-ballot-card.is-selected { outline: 3px solid var(--eng-accent, #D94136); outline-offset: 2px; transform: translateY(-2px); }
      .cl-vote-fill { transition: width 0.55s cubic-bezier(.2,.8,.2,1); }
      .cl-pixel-cell { touch-action: none; user-select: none; }
      .cl-draw-pad { touch-action: none; display: block; width: 100%; max-width: 760px; margin: 0 auto; }
      .cl-buzzer-dome { touch-action: manipulation; user-select: none; position: relative; transition: transform 0.08s ease, box-shadow 0.08s ease; }
      .cl-buzzer-dome:active, .cl-buzzer-dome.is-pressed { transform: translateY(6px) scale(0.97); }
      .cl-dial-svg { touch-action: none; user-select: none; width: 100%; max-width: 640px; height: auto; display: block; margin: 0 auto; }
      .cl-dial-shutter { transform-origin: 200px 186px; transition: transform 0.55s cubic-bezier(.22,.68,.2,1.08), opacity 0.35s ease; }
      .cl-dial-shutter.is-open { transform: rotate(-180deg); opacity: 0.08; pointer-events: none; }
      .cl-keycap { display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 22px; padding: 0 6px; font-size: 11px; font-weight: 800; font-family: ui-monospace, SFMono-Regular, monospace; border-radius: 6px; border: 1px solid rgba(255,255,255,0.28); box-shadow: 0 2px 0 rgba(0,0,0,0.35); line-height: 1; }
      .cl-paper-frame { padding: 12px; border-radius: 18px; background: var(--cl-card-alt, #EFE4CE); border: 1px solid var(--cl-border-strong, rgba(29,23,18,0.18)); box-shadow: 0 16px 34px -14px rgba(0,0,0,0.35); }
      .cl-endpoint-plaque { display: inline-flex; align-items: center; gap: 6px; padding: 8px 15px; border-radius: 12px; background: var(--cl-card, #FFFDF8); color: var(--cl-ink, #1D1712); border: 1px solid var(--cl-border-strong, rgba(29,23,18,0.16)); box-shadow: 0 8px 18px -8px rgba(0,0,0,0.22); font-weight: 800; font-size: 14px; }
      .cl-dossier-card { background: linear-gradient(165deg, #FAF3E3 0%, #EFE2C4 100%); color: #1D1712; border: 1px solid rgba(29,23,18,0.22); border-radius: 16px; box-shadow: 0 14px 30px -10px rgba(0,0,0,0.52), inset 0 1px 0 rgba(255,255,255,0.65); }
      .cl-tarot-card { background: linear-gradient(165deg, #1E293B 0%, #0F172A 100%); color: #E2E8F0; border: 1.5px solid rgba(196,214,242,0.45); border-radius: 16px; box-shadow: 0 16px 32px -12px rgba(0,0,0,0.65), inset 0 0 0 4px rgba(148,163,184,0.12); }
      .cl-dossier-stamp { display: inline-block; padding: 2px 8px; border: 1.5px solid rgba(155,44,44,0.68); border-radius: 4px; color: #9B2C2C; font-size: 9px; font-weight: 900; letter-spacing: 0.14em; text-transform: uppercase; transform: rotate(-2deg); }
      .cl-hold-ring { position: relative; width: 68px; height: 68px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; margin-top: 6px; padding: 3px; background: conic-gradient(#F4C35C calc(var(--hold-p, 0) * 1%), rgba(255,255,255,0.14) 0); transition: transform 0.14s ease; }
      .cl-wax-seal-btn { display: inline-flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; width: 62px; height: 62px; border-radius: 50%; background: radial-gradient(circle at 32% 28%, #E65D56, #9B1C1C 68%, #5D0E0E); color: #FFF8EE; font-size: 8.5px; font-weight: 800; letter-spacing: 0.04em; text-transform: uppercase; border: 1.5px dashed rgba(255,220,210,0.45); box-shadow: 0 6px 14px rgba(93,14,14,0.5); cursor: pointer; user-select: none; }
      .cl-phase-stepper { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin-bottom: 12px; }
      .cl-phase-step { display: inline-flex; align-items: center; gap: 5px; padding: 5px 11px; border-radius: 999px; font-size: 11px; font-weight: 800; background: rgba(247,240,228,0.08); color: rgba(247,240,228,0.62); border: 1px solid rgba(247,240,228,0.14); }
      .cl-phase-step.is-active { background: #F5ECD7; color: #1D1712; border-color: #D4A853; }
      .cl-phase-step.is-done { background: rgba(16,185,129,0.22); color: #A7F3D0; border-color: rgba(16,185,129,0.4); }
      .cl-turn-strip { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; align-items: center; margin: 10px 0; }
      .cl-turn-tile { display: inline-flex; align-items: center; gap: 7px; padding: 5px 11px 5px 6px; border-radius: 999px; background: rgba(20, 26, 46, 0.72); color: #E2E8F0; border: 1px solid rgba(202, 224, 255, 0.24); box-shadow: 0 8px 18px -8px rgba(0,0,0,0.5); font-weight: 800; font-size: 12px; backdrop-filter: blur(8px); }
      .cl-turn-tile small { font-size: 10px; opacity: 0.78; font-weight: 700; display: block; line-height: 1.05; }
      .cl-turn-tile.is-active { background: rgba(244, 195, 92, 0.24); border-color: #F4C35C; color: #FEF3C7; transform: translateY(-2px); box-shadow: 0 10px 22px -8px rgba(244,195,92,0.35); }
      .cl-turn-tile.is-done { background: rgba(23, 107, 83, 0.28); border-color: rgba(52, 211, 153, 0.45); color: #D1FAE5; }
      .cl-bomb-svg-spark { animation: clSparkFlicker 0.28s infinite alternate ease-in-out; transform-origin: center; }
      @keyframes clSparkFlicker { from { transform: scale(0.85) rotate(-8deg); opacity: 0.75; } to { transform: scale(1.22) rotate(12deg); opacity: 1; } }
      .cl-bomb-bubble { position: absolute; bottom: calc(100% + 4px); left: 50%; transform: translateX(-50%); background: #FFFDF7; color: #1B1525; font-size: 10.5px; font-weight: 800; padding: 2px 8px; border-radius: 999px; border: 1.5px solid #D97706; white-space: nowrap; box-shadow: 0 6px 14px rgba(0,0,0,0.38); pointer-events: none; z-index: 4; }
      .cl-comedy-card::before, .cl-comedy-card::after { content: ''; position: absolute; width: 14px; height: 14px; border-color: rgba(184, 134, 42, 0.55); border-style: solid; pointer-events: none; }
      .cl-comedy-card::before { top: 8px; left: 8px; border-width: 2px 0 0 2px; border-top-left-radius: 6px; }
      .cl-comedy-card::after { bottom: 8px; right: 8px; border-width: 0 2px 2px 0; border-bottom-right-radius: 6px; }
      .cl-e03-toolbar-row { display: flex; flex-wrap: nowrap; align-items: center; justify-content: center; gap: 5px; overflow-x: auto; padding: 6px 8px; margin-bottom: 8px; scrollbar-width: none; }
      .cl-e03-toolbar-row::-webkit-scrollbar { display: none; }
      .cl-e03-toolbar-row .cl-chip { padding: 4px 8px; font-size: 11px; white-space: nowrap; flex-shrink: 0; }
      .cl-e03-toolbar-row .cl-btn-sm { padding: 4px 8px; font-size: 11px; white-space: nowrap; flex-shrink: 0; }
      @media (max-width: 640px) { .cl-e03-toolbar-row { flex-wrap: wrap; overflow-x: visible; justify-content: center; } }
      .cl-hl-vs-crest { align-self: center; justify-self: center; width: 52px; height: 52px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-family: var(--font-display, Fraunces, Georgia, serif); font-size: 15px; font-weight: 900; color: #1B1208; background: radial-gradient(circle at 32% 28%, #FCE49A, #D99B2D 65%, #8A5A10); border: 2.5px solid rgba(255,248,220,0.85); box-shadow: 0 0 28px rgba(244,195,92,0.5), 0 10px 20px rgba(0,0,0,0.45); z-index: 2; }
      .cl-bot-thinking { display: inline-flex; gap: 4px; align-items: center; padding: 2px 6px; }
      .cl-bot-thinking i { width: 6px; height: 6px; border-radius: 50%; background: #9B2C2C; display: inline-block; animation: clDotPulse 0.9s infinite ease-in-out; }
      .cl-bot-thinking i:nth-child(2) { animation-delay: 0.16s; }
      .cl-bot-thinking i:nth-child(3) { animation-delay: 0.32s; }
      @keyframes clDotPulse { 0%,80%,100% { opacity: 0.25; transform: scale(0.75); } 40% { opacity: 1; transform: scale(1.1); } }
      .cl-verdict-card { padding: 22px 18px; border-radius: 18px; background: radial-gradient(circle at 50% 0%, rgba(244,195,92,0.24), #FAF3E3 65%, #EFE2C4 100%); color: #1D1712; border: 2px solid #D4A853; box-shadow: 0 22px 44px -14px rgba(0,0,0,0.58); }
      .cl-comedy-card { background: #FDF6E9; color: #1D1712; border: 1px solid rgba(29,23,18,0.16); border-radius: 18px; padding: 22px 16px; box-shadow: 0 14px 30px -12px rgba(0,0,0,0.45); position: relative; cursor: pointer; transition: transform 0.16s ease, box-shadow 0.2s ease; }
      .cl-comedy-card:hover { transform: translateY(-4px); box-shadow: 0 20px 36px -12px rgba(0,0,0,0.55); }
      .cl-vs-grid { display: grid; grid-template-columns: 1fr auto 1fr; gap: 12px; align-items: center; }
      @media (max-width: 640px) { .cl-vs-grid { grid-template-columns: 1fr; } }
      .cl-caption-overlay { position: relative; display: inline-block; width: 100%; max-width: 440px; }
      .cl-speech-bubble { position: absolute; top: 10px; left: 50%; transform: translateX(-50%); background: #FFFFFF; color: #1D1712; padding: 6px 14px; border-radius: 999px; font-weight: 800; font-size: 13px; max-width: 88%; box-shadow: 0 6px 16px rgba(0,0,0,0.28); border: 1.5px solid #1D1712; }
      .cl-dial-open-stage { width: 100%; max-width: 760px; margin: 0 auto; padding: 4px 8px 10px; }
      .cl-dial-open-stage .cl-dial-svg { max-width: 640px; width: 100%; filter: drop-shadow(0 24px 44px rgba(27,21,37,0.22)); }
      .cl-clue-marquee { font-family: var(--font-display, "Fraunces", Georgia, serif); font-size: clamp(22px, 3vw, 32px); font-weight: 700; text-align: center; margin: 6px 0 12px; color: var(--cl-ink, #1B1525); }
      .cl-score-medal { display: inline-flex; flex-direction: column; align-items: center; gap: 4px; padding: 14px 26px; border-radius: 18px; background: linear-gradient(145deg, #FEF3C7, #F4C35C); color: #181123; border: 2px solid #B45309; box-shadow: 0 16px 36px -10px rgba(217,119,6,0.45); font-weight: 900; }
      .cl-score-medal.is-miss { background: var(--cl-card-alt, #E2E8F0); color: var(--cl-ink, #1B1525); border-color: var(--cl-border-strong, rgba(27,21,37,0.2)); box-shadow: none; }
      .cl-numline { position: relative; height: 42px; margin: 16px 12px 24px; border-radius: 999px; background: var(--cl-card-alt, #EFE4CE); border: 1px solid var(--cl-border-strong, rgba(29,23,18,0.18)); }
      .cl-numline-pin { position: absolute; top: 50%; transform: translate(-50%, -50%); padding: 3px 7px; border-radius: 999px; font-size: 11px; font-weight: 800; white-space: nowrap; box-shadow: 0 4px 10px rgba(0,0,0,0.28); }
      .cl-rail-block { padding: 14px 2px; background: transparent; border: 0; border-radius: 0; box-shadow: none; color: var(--cl-ink, #F8FAFC); }
      .cl-rail-block + .cl-rail-block { border-top: 1px solid var(--cl-border, rgba(247,240,228,0.14)); }
      .cl-rail-title { font-family: var(--font-display, "Fraunces", Georgia, serif); font-size: 14px; font-weight: 700; color: var(--cl-ink, #F8FAFC); }
      .cl-podium-row { display: flex; align-items: center; gap: 7px; padding: 6px 4px; background: transparent; }
      .cl-podium-row + .cl-podium-row { border-top: 1px solid var(--cl-border, rgba(247,240,228,0.08)); }
      .cl-podium-row.is-active { background: rgba(244,195,92,0.14); border-radius: 8px; }
      .cl-podium-rank { font-size: 11px; font-weight: 900; min-width: 22px; color: var(--cl-muted, #94A3B8); font-variant-numeric: tabular-nums; }
      .cl-podium-pts { font-size: 15px; font-weight: 900; font-variant-numeric: tabular-nums; color: var(--eng-ink, var(--cl-ink, #F8FAFC)); }
      .cl-contestant-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 10px; margin-top: 18px; }
      .cl-contestant-podium { display: flex; flex-direction: column; align-items: center; gap: 7px; padding: 12px 10px; border-radius: 16px; background: var(--cl-card, #18213A); color: var(--cl-ink, #F8FAFC); border: 1.5px solid var(--cl-border-strong, rgba(255,255,255,0.16)); cursor: pointer; }
      .cl-contestant-podium.is-lit { box-shadow: 0 0 28px rgba(16,185,129,0.55); transform: translateY(-3px); }
      .cl-bomb-seat { position: absolute; transform: translate(-50%, -50%); display: flex; flex-direction: column; align-items: center; gap: 3px; text-align: center; min-width: 72px; padding: 6px; border-radius: 14px; background: rgba(15,23,42,0.78); color: #F8FAFC; border: 1.5px solid rgba(255,255,255,0.16); transition: transform 0.25s ease, box-shadow 0.25s ease; }
      .cl-bomb-seat.is-active { border-color: #F4C35C; box-shadow: 0 0 24px rgba(244,195,92,0.55); transform: translate(-50%, -50%) scale(1.08); }
      .cl-bomb-seat.is-out { opacity: 0.35; filter: grayscale(1); }
      .cl-die-roll { display: inline-flex; width: 64px; height: 64px; align-items: center; justify-content: center; font-size: 30px; font-weight: 900; border-radius: 16px; background: linear-gradient(145deg, #FEF3C7, #F4C35C); color: #181123; border: 2px solid #B45309; box-shadow: 0 10px 24px -6px rgba(217,119,6,0.5); }
      .cl-bot-ticker { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin-top: 8px; min-height: 26px; }
      .cl-ticker-chip { padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; background: var(--cl-card, #18213A); color: var(--cl-ink, #F8FAFC); border: 1px solid var(--cl-border-strong, rgba(255,255,255,0.16)); }
      .cl-soc-grid { display: grid; gap: 10px; grid-template-columns: repeat(auto-fit, minmax(145px, 1fr)); }
      .cl-soc-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: center; }
      .cl-soc-between { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: space-between; }
    `;
    document.head.appendChild(st);
  }

  /* ==========================================================================
   * ENGINE E01 — Deduction & Hidden Roles (12 games)
   * Includes smart wp.majClues/wp.decClues, 240ms radial hold wax seal,
   * and full One-Night Moonlit Village (Shadow/Seer/Medic/Robber + 3 center cards).
   * ========================================================================== */
  window.CL_ENGINES['E01'] = function (areaEl, game, ctx) {
    ensureFlipStyles();
    const tr = createTracker();
    const t = ctx.t;
    const esc = ctx.esc;
    const variant = (game.engineConfig && game.engineConfig.variant) || 'word_pair';
    const baseTimer = (game.engineConfig && game.engineConfig.timerSeconds) || 180;
    const isBotMode = ctx.botMode !== false && ctx.playMode !== 'pass';
    const li = liveInfo(ctx);
    const liveWm = li.isLive && variant === 'word_pair';
    const livePs = li.isLive && variant === 'location_spy';
    const liveNv = li.isLive && variant === 'micro_mafia';
    const liveOq = li.isLive && variant === 'odd_question';
    const liveIns = li.isLive && variant === 'timed_insider';
    const liveE01 = liveWm || livePs || liveNv || liveOq || liveIns;
    let liveSeq = 0;
    let wmRemoteState = null;
    let wmPrivate = null;
    let wmClueDraft = '';
    let wmVotedId = '';
    let wmPeekedIds = new Set();
    let wmVoteMap = {}; // host-only: { [fromId]: targetId }
    let wmPublicClues = []; // host-only/public: [{ fromId, name, text }]
    let wmPeekOpen = false;
    let wmLastCaught = false;
    let wmLastReveal = null;
    let wmForcedCategory = '';
    let psLocs16 = [];
    let psSpyGuess = null;
    let nvNightActs = {};
    let nvSeerResults = {};
    let nvDawnGazette = null;
    let nvActionTarget = '';
    let oqAnswerMap = {};
    let oqAnsDraft = '';
    let e01StartAt = Date.now();
    // Clockwork Spy (timed_insider) state: Master + Clockwork Insider + Commons
    let insMasterIdx = 0, insInsiderIdx = 1, insSecretWord = '', insQA = [], insQDraft = '', insGuessDraft = '', insGuessedRight = false, insTimeout = false;
    let names = playersOf(ctx);
    if (variant === 'micro_mafia' && isBotMode && names.length < 5) {
      const extras = ['Zoe', 'Noah', 'Mia', 'Eli', 'Ava'];
      names = names.slice();
      let ei = 0;
      while (names.length < 5 && ei < extras.length) {
        if (!names.includes(extras[ei])) names.push(extras[ei]);
        ei++;
      }
    }

    const VARIANT_META = {
      word_pair: { labelEn: 'Word Pair Deduction', labelZh: '双词卧底推理', hintEn: 'Most players share a secret word; the Mole holds a close decoy word.', hintZh: '多数人拿到相同密词，卧底拿到相近干扰词。', outsiderEn: 'Word Mole', outsiderZh: '卧底' },
      blank_role: { labelEn: 'Blank Card Insider', labelZh: '白板内鬼', hintEn: 'The Hidden Insider sees NO word at all — listen closely and blend in!', hintZh: '隐藏内鬼拿到的是一张白板，靠倾听混入人群！', outsiderEn: 'Hidden Insider', outsiderZh: '白板内鬼' },
      location_spy: { labelEn: 'Location & Role Spy', labelZh: '地点与身份追踪', hintEn: 'Citizens know the location and role; the Spy hunts the place using the checklist.', hintZh: '市民知晓地点和身份，间谍对照清单猜出地点。', outsiderEn: 'Location Spy', outsiderZh: '地点间谍' },
      grid_coordinate: { labelEn: '4×4 Grid Coordinate', labelZh: '4×4 坐标潜伏', hintEn: 'Insiders see the inverted secret coordinate on the 4×4 board; the Mimic fakes it.', hintZh: '知情者看到 4×4 面板上的反白坐标，模仿者需隐藏身份。', outsiderEn: 'Grid Mimic', outsiderZh: '网格模仿者' },
      two_truths: { labelEn: 'Two Facts, One Fib', labelZh: '两真一假', hintEn: 'One storyteller writes 2 truths and 1 fib. Vote on which statement is the fib!', hintZh: '讲述者写下两真一假，众人投票揪出假话！', outsiderEn: 'Storyteller', outsiderZh: '讲述者' },
      timed_insider: { labelEn: 'Timed Clockwork Spy', labelZh: '限时发条间谍', hintEn: 'Tighter clock! Ask sharp clues before the countdown rings.', hintZh: '更紧凑的倒计时！在铃响前快速提问推理。', outsiderEn: 'Clockwork Spy', outsiderZh: '发条间谍' },
      micro_mafia: { labelEn: 'One-Night Moonlit Village', labelZh: '月夜村庄一夜局', hintEn: 'Shadow, Seer, Medic & Robber act secretly under moonlight with 3 center cards.', hintZh: '暗影、先知、医者与怪盗在月夜秘密行动，另有3张中央牌。', outsiderEn: 'Shadow', outsiderZh: '暗影' },
      secret_traitor: { labelEn: 'Mission Saboteur', labelZh: '任务破坏者', hintEn: 'After peeking roles, players secretly submit Pass or Sabotage cards.', hintZh: '查看身份后，秘密提交通过或破坏任务卡。', outsiderEn: 'Saboteur', outsiderZh: '破坏者' },
      odd_question: { labelEn: 'Odd Question Out', labelZh: '异题出局', hintEn: 'Everyone answers a private prompt — then spot who held the odd question!', hintZh: '每人秘密看题并作答，揭晓谁拿到了不同问题！', outsiderEn: 'Odd Prompt', outsiderZh: '异题者' },
      decoy_pair: { labelEn: 'Decoy Twin Twist', labelZh: '双胞胎干扰词', hintEn: 'Multiple Decoy Twins can lurk with the decoy word!', hintZh: '可能有两名干扰双胞胎同时潜伏！', outsiderEn: 'Decoy Twin', outsiderZh: '干扰双胞胎' },
      team_signal: { labelEn: 'Signal Couriers', labelZh: '暗号信使', hintEn: 'Two Couriers share a secret word and must signal each other subtly.', hintZh: '两位信使共享暗号词，需在不被发现的情况下彼此确认。', outsiderEn: 'Courier', outsiderZh: '暗号信使' },
      alibi_court: { labelEn: 'Alibi Cross-Exam', labelZh: '不在场证明法庭', hintEn: 'Cross-examine suspects before the jury drops its verdict stamp.', hintZh: '质询嫌疑人后由陪审团落下裁决印章。', outsiderEn: 'Prime Suspect', outsiderZh: '头号嫌疑人' }
    };
    const meta = VARIANT_META[variant] || VARIANT_META.word_pair;

    let round = 1;
    let phase = 'deal';
    let flipped = new Set();
    let peeked = new Set();
    let timerLeft = baseTimer;
    let timerRunning = false;
    let timerId = null;
    let accusedIdx = -1;
    let winnerBanner = '';
    let roundData = {};
    let botVotes = {};
    let clueEntries = [];
    let humanClue = '';
    let botThinkingIdx = -1;
    let botsRunning = false;
    let missionCards = [];
    let crossedLocs = new Set();
    let fibState = { teller: 0, s: ['', '', ''], fibIdx: 1, hidden: true };
    let oddAnswers = {};
    // One-Night Moonlit Village state
    let nvState = { roleNow: [], origRoles: [], center: [], actionDone: false, actionLog: '', claims: [], shieldIdx: -1, peekedCenter: [], inspectedPlayer: -1, robbedPlayer: -1 };

    function stopTimer() {
      timerRunning = false;
      if (timerId != null) { tr.clearInterval(timerId); timerId = null; }
    }

    function toggleTimer() {
      if (timerRunning) { stopTimer(); render(); return; }
      if (timerLeft <= 0) timerLeft = baseTimer;
      timerRunning = true;
      sfx(ctx, 'press');
      timerId = tr.setInterval(() => {
        timerLeft = Math.max(0, timerLeft - 1);
        const ringEl = areaEl.querySelector('[data-role="e01-timer-ring"]');
        if (ringEl) ringEl.innerHTML = timerRingSvg(timerLeft, baseTimer, '#F4C35C');
        setDanger(ctx, timerLeft < 10 ? (10 - timerLeft) / 10 : 0);
        if (timerLeft <= 5 && timerLeft > 0) sfx(ctx, 'heartbeat');
        if (timerLeft === 0) { stopTimer(); setDanger(ctx, 0); sfx(ctx, 'buzzer'); render(); }
      }, 1000, true);
      render();
    }

    function dealRound() {
      stopTimer();
      tr.clearRoundTimers();
      phase = 'deal';
      flipped = new Set();
      peeked = new Set();
      timerLeft = baseTimer;
      accusedIdx = -1;
      winnerBanner = '';
      botVotes = {};
      clueEntries = [];
      humanClue = '';
      botThinkingIdx = -1;
      botsRunning = false;
      missionCards = [];
      crossedLocs = new Set();
      oddAnswers = {};

      const n = names.length;
      const order = ctx.shuffle(Array.from({ length: n }, (_, i) => i));
      const outsiders = new Set();
      const impRule = String(ruleVal(ctx, 'imposters', '1'));
      let impCount = 1;
      if (impRule === '2' && n >= 4) impCount = 2;
      else if (impRule === 'surprise' && n >= 4) impCount = Math.random() < 0.45 ? 2 : 1;
      else if (variant === 'decoy_pair' && n >= 5) impCount = 2;
      else if (variant === 'team_signal' && n >= 4) impCount = 2;
      for (let k = 0; k < Math.min(impCount, Math.max(1, n - 1)); k++) outsiders.add(order[k]);

      const zh = isZh(ctx);
      const wpPoolAll = ctx.decks.wordPairs || [{ category: 'Food', majority: 'Pizza', decoy: 'Flatbread', majClues: ['Arrives in a square box', 'Folded slice shortcut', 'Party triangle'], decClues: ['Brick-oven cousin', 'Tear-and-share base', 'Thin and crisp'] }];
      const wpFiltered = wmForcedCategory ? wpPoolAll.filter(p => (p.category || p.categoryZh) === wmForcedCategory) : [];
      const rawWp = customFirstPick(ctx, wpFiltered.length ? wpFiltered : wpPoolAll, 'wordPairs');
      const wp = locPair(rawWp, zh);
      const loc = locLoc(ctx.pick(ctx.decks.locations || [{ name: 'Space Station', roles: ['Commander', 'Pilot', 'Medic', 'Engineer'] }]), zh);
      const grid = locGrid(ctx.pick(ctx.decks.grids || [{ topic: 'Breakfast Table', words: ['Waffle','Pancake','Bacon','Toast','Oatmeal','Bagel','Butter','Syrup','Yogurt','Granola','Juice','Coffee','Muffin','Eggs','Fruit','Jam'] }]), zh);
      const alibiPool = (zh && Array.isArray(ctx.decks.alibisZh) && ctx.decks.alibisZh.length) ? ctx.decks.alibisZh : (ctx.decks.alibis || ['Missing golden trophy from the community center display case']);
      const alibi = ctx.pick(alibiPool);
      const rawOddQ = ctx.pick(ctx.decks.oddQuestions || [{ majority: 'How many cups of tea or coffee do you drink daily?', decoy: 'How many hours of sleep do you prefer each night?' }]);
      const oddQ = zh ? Object.assign({}, rawOddQ, { majority: rawOddQ.majorityZh || rawOddQ.majority, decoy: rawOddQ.decoyZh || rawOddQ.decoy }) : rawOddQ;
      const secretCell = Math.floor(Math.random() * 16);
      const rolePool = ctx.shuffle((loc.roles || ['Crew', 'Guest', 'Scout', 'Helper']).slice());
      const allLocs = ctx.shuffle((ctx.decks.locations || [loc]).slice()).slice(0, 16).map(l => locLoc(l, zh));
      if (!allLocs.some(l => l.name === loc.name)) allLocs[0] = loc;
      psLocs16 = allLocs.slice(0, 16);
      psSpyGuess = null;
      nvNightActs = {};
      nvSeerResults = {};
      nvDawnGazette = null;
      nvActionTarget = '';
      oqAnswerMap = {};
      oqAnsDraft = '';
      wmVoteMap = {};
      wmPublicClues = [];
      wmPeekedIds = new Set();
      e01StartAt = Date.now();
      if (variant === 'timed_insider') {
        timerLeft = Math.min(90, baseTimer || 90);
        insMasterIdx = (round - 1) % n;
        insInsiderIdx = (insMasterIdx + 1 + Math.floor(Math.random() * Math.max(1, n - 1))) % n;
        insSecretWord = wp.majority || 'Compass';
        insQA = []; insQDraft = ''; insGuessDraft = ''; insGuessedRight = false; insTimeout = false;
        outsiders.clear(); outsiders.add(insInsiderIdx);
      }
      if (variant === 'word_pair' && typeof window !== 'undefined') {
        window.__CL_ACTIVE_PRINT_PAYLOAD__ = { type: 'word-mole', category: (wp && wp.category) || '', count: names.length };
      }

      if (variant === 'micro_mafia') {
        const deck = ['shadow', 'seer', 'medic', 'robber', 'villager', 'villager', 'villager'];
        while (deck.length < n + 3) deck.push('villager');
        const dealt = ctx.shuffle(deck.slice(0, Math.max(n + 3, 7)));
        const origRoles = dealt.slice(0, n);
        const center = dealt.slice(n, n + 3);
        outsiders.clear();
        origRoles.forEach((r, i) => { if (r === 'shadow') outsiders.add(i); });
        nvState = {
          origRoles: origRoles.slice(),
          roleNow: origRoles.slice(),
          center,
          actionDone: false,
          actionLog: '',
          claims: [],
          shieldIdx: -1,
          peekedCenter: [],
          inspectedPlayer: -1,
          robbedPlayer: -1
        };
      }

      const missionList = [
        { en: 'Repair the Observatory Skylight', zh: '修复天文台天窗' },
        { en: 'Protect the Midnight Pie Delivery', zh: '守护午夜派送任务' },
        { en: 'Unlock the Lantern Festival Clock', zh: '校准灯会大钟' },
        { en: 'Guard the Golden Recipe Scroll', zh: '保管黄金食谱卷轴' }
      ];

      roundData = { wp, loc, grid, alibi, oddQ, secretCell, rolePool, allLocs, outsiders, mission: ctx.pick(missionList), leadIdx: order[n - 1] };
      if (variant === 'two_truths') {
        phase = 'setup_fib';
        fibState = {
          teller: (round - 1) % n,
          s: [
            t('I once baked a cake from scratch for a friend.', '我曾亲手为朋友烤过一个蛋糕。'),
            t('I have visited three different mountain parks.', '我去过三个不同的山地公园。'),
            t('I can juggle four oranges with my eyes closed.', '我可以闭着眼睛同时抛接四个橙子。')
          ],
          fibIdx: 2,
          hidden: true
        };
      }
      render();
    }

    function roleLabelOf(r) {
      const m = {
        shadow: { en: 'Shadow', zh: '暗影', col: '#D94136' },
        seer: { en: 'Seer', zh: '先知', col: '#3B82F6' },
        medic: { en: 'Medic', zh: '医者', col: '#10B981' },
        robber: { en: 'Robber', zh: '怪盗', col: '#F4C35C' },
        villager: { en: 'Villager', zh: '村民', col: '#94A3B8' }
      }[r] || { en: 'Villager', zh: '村民', col: '#94A3B8' };
      return m;
    }

    function roleCardBack(idx) {
      const { wp, loc, grid, alibi, oddQ, secretCell, rolePool, outsiders, mission, leadIdx } = roundData;
      const isOut = outsiders.has(idx);
      const showCat = ruleVal(ctx, 'showCategory', true) !== false;
      const coordLabel = `${['A', 'B', 'C', 'D'][Math.floor(secretCell / 4)]}${(secretCell % 4) + 1}`;

      if (variant === 'micro_mafia') {
        const r = nvState.origRoles[idx];
        const info = roleLabelOf(r);
        const tip = {
          shadow: t('Lone wolf? Peek 1 center card at night.', '孤狼可查验1张中央牌。'),
          seer: t('Inspect 1 player or 2 center cards.', '查验1名玩家或2张中央牌。'),
          medic: t('Shield 1 villager from accusations.', '守护1名村民免受怀疑。'),
          robber: t('Swap cards with 1 player & see new role.', '与1名玩家换牌并看新身份。'),
          villager: t('Read claims & spot the Shadow bluff.', '识破假发言揪出暗影。')
        }[r];
        return `${TAROT_CRESTS[r] || TAROT_CRESTS.villager}<span class="cl-badge" style="margin-top:6px;background:${info.col};color:${r === 'robber' ? '#181123' : '#FFFFFF'};">${esc(t(info.en, info.zh))}</span><small style="margin-top:6px;opacity:0.85;">${esc(tip)}</small>`;
      }
      if (variant === 'location_spy') {
        if (isOut) return `<span class="cl-badge" style="background:#D94136;color:#FFFFFF;">${esc(t(meta.outsiderEn, meta.outsiderZh))}</span><strong style="font-size:15px;margin-top:6px;">${esc(t('Unknown Location', '未知地点'))}</strong><small>${esc(t('Spot it on the checklist!', '对照清单猜出地点！'))}</small>`;
        return `<span class="cl-badge" style="background:#10B981;color:#FFFFFF;">${esc(t('Citizen', '市民'))}</span><strong style="font-size:16px;margin-top:6px;">${esc(loc.name)}</strong><small>${esc(t('Role: ', '身份：'))}${esc(rolePool[idx % rolePool.length])}</small>`;
      }
      if (variant === 'grid_coordinate') {
        if (isOut) return `<span class="cl-badge" style="background:#D94136;color:#FFFFFF;">${esc(t(meta.outsiderEn, meta.outsiderZh))}</span><strong style="font-size:15px;margin-top:6px;">${esc(grid.topic)}</strong><small>${esc(t('No coordinate — improvise smoothly.', '没有坐标，灵活伪装。'))}</small>`;
        return `<span class="cl-badge" style="background:#10B981;color:#FFFFFF;">${esc(t('Insider', '知情者'))}</span><strong style="font-size:18px;margin-top:6px;">${coordLabel} · ${esc(grid.words[secretCell])}</strong><small>${esc(grid.topic)}</small>`;
      }
      if (variant === 'blank_role') {
        if (isOut) return `<span class="cl-badge" style="background:#D94136;color:#FFFFFF;">${esc(t('Blank Card', '白板'))}</span><strong style="font-size:16px;margin-top:6px;">${esc(t('— NO WORD —', '— 无词 —'))}</strong><small>${esc(t('Listen closely to deduce it.', '靠倾听猜出秘密词。'))}</small>`;
        return `${showCat ? `<span class="cl-badge" style="background:#10B981;color:#FFFFFF;">${esc(wp.category)}</span>` : ''}<strong style="font-size:20px;margin-top:6px;">${esc(wp.majority)}</strong><small>${esc(t('Give one subtle clue.', '给出一条微妙线索。'))}</small>`;
      }
      if (variant === 'odd_question') {
        return `<span class="cl-badge" style="background:${isOut ? '#D97706' : '#2563EB'};color:#FFFFFF;">${esc(t('Private Prompt', '专属问题'))}</span><strong style="font-size:12.5px;margin-top:6px;line-height:1.35;">${esc(isOut ? oddQ.decoy : oddQ.majority)}</strong>`;
      }
      if (variant === 'secret_traitor') {
        return `<span class="cl-badge" style="background:${isOut ? '#D94136' : '#10B981'};color:#FFFFFF;">${esc(isOut ? t('Saboteur', '破坏者') : t('Crew Member', '队员'))}</span><strong style="font-size:13px;margin-top:6px;">${esc(t(mission.en, mission.zh))}</strong>`;
      }
      if (variant === 'alibi_court') {
        const roleLabel = isOut ? t('Prime Suspect', '头号嫌疑人') : (idx === leadIdx ? t('Judge', '法官') : t('Witness', '证人'));
        const col = isOut ? '#D94136' : (idx === leadIdx ? '#D97706' : '#10B981');
        return `<span class="cl-badge" style="background:${col};color:#FFFFFF;">${esc(roleLabel)}</span><strong style="font-size:12.5px;margin-top:6px;line-height:1.3;">${esc(alibi)}</strong>`;
      }
      if (variant === 'team_signal') {
        return `<span class="cl-badge" style="background:${isOut ? '#D97706' : '#2563EB'};color:#FFFFFF;">${esc(isOut ? t('Secret Courier', '暗号信使') : t('Watcher', '观察者'))}</span><strong style="font-size:19px;margin-top:6px;">${esc(isOut ? wp.decoy : wp.majority)}</strong>`;
      }
      if (variant === 'timed_insider') {
        const isMaster = idx === insMasterIdx, isIns = idx === insInsiderIdx;
        const lbl = isMaster ? t('Master', '主持人') : (isIns ? t('Clockwork Insider', '发条内鬼') : t('Commoner', '平民'));
        const col = isMaster ? '#2563EB' : (isIns ? '#D94136' : '#10B981');
        return `<span class="cl-badge" style="background:${col};color:#FFFFFF;">${esc(lbl)}</span><strong style="font-size:19px;margin-top:6px;">${isMaster || isIns ? esc(insSecretWord) : esc(t('??? (Ask Yes/No!)', '???（提问推理！）'))}</strong><small>${esc(isMaster ? t('Answer Yes / No / Close.', '回答 是/否/接近。') : isIns ? t('Steer guesses subtly!', '暗中引导但不暴露！') : t('Guess word, then unmask Insider.', '先猜词，再揪内鬼。'))}</small>`;
      }
      return `${showCat ? `<span class="cl-badge" style="background:${isOut ? '#D97706' : '#10B981'};color:#FFFFFF;">${esc(wp.category)}</span>` : ''}<strong style="font-size:21px;margin-top:6px;">${esc(isOut ? wp.decoy : wp.majority)}</strong><small>${esc(t('Keep it secret.', '切勿外泄。'))}</small>`;
    }

    function generateBotClues() {
      const { wp, loc, grid, outsiders, oddQ, alibi, mission } = roundData;
      const majPool = Array.isArray(wp.majClues) && wp.majClues.length ? wp.majClues.slice() : [t(`Clearly belongs to ${wp.category}.`, `明显属于${wp.category}。`), t('Easy to picture immediately.', '很容易想到画面。'), t('Classic favorite around here.', '非常经典的选择。')];
      const decPool = Array.isArray(wp.decClues) && wp.decClues.length ? wp.decClues.slice() : [t('A close cousin, slightly different vibe.', '很相似，但感觉略有不同。'), t('You see it on special evenings.', '偶尔会在特别的场合见到。')];
      const oddMaj = (oddQ && Array.isArray(oddQ.sampleRepliesMaj) && oddQ.sampleRepliesMaj.length) ? oddQ.sampleRepliesMaj : [t('Probably two on a busy morning.', '忙的时候大概两个吧。'), t('Usually around three times a week.', '大概一周三次左右。'), t('A single one is plenty for me.', '对我来说一个就够了。'), t('Four if everyone is over.', '大家都在的话就四个。')];
      const oddDec = (oddQ && Array.isArray(oddQ.sampleRepliesDecoy) && oddQ.sampleRepliesDecoy.length) ? oddQ.sampleRepliesDecoy : [t('Honestly maybe eight on weekends.', '老实说周末大概八个。'), t('Closer to ten if I can.', '可以的话尽量接近十。')];
      const missionGood = [t(`Checked the gear for ${t(mission.en, mission.zh)} — all clear.`, `检查了${t(mission.en, mission.zh)}装备，一切正常。`), t('Passed my section on time with full seal.', '我负责的部分已准时完成。'), t('Saw green lights across the console.', '控制台上全是绿灯。')];
      const missionBad = [t('Weird flicker happened right before I stepped out.', '我出门前仪表盘闪了一下。'), t('Everything looked fine… probably.', '看起来都还好……大概吧。')];
      const alibiGood = [t(`I was near the front hall when "${alibi}" broke.`, `“${alibi}”出事时我就在前厅。`), t('Two witnesses saw me holding my teacup at 8:15.', '两位证人8:15看见我端着茶杯。'), t('My badge scanned clean at the lobby desk.', '我的出入卡在大厅登记正常。')];
      const alibiSus = [t('I was totally upstairs… wait, maybe the kitchen?', '我一直在楼上……等等，好像在厨房？'), t('Nobody saw me, I left the lights off to relax.', '没人看到我，我关灯休息呢。')];
      const sigCourier = [t(`Sending a subtle nod toward ${wp.category}.`, `朝着${wp.category}的方向悄悄示意。`), t('Think crisp edges and classic timing.', '想想利落的轮廓和经典时机。')];
      const sigWatcher = [t('Listening closely for any hidden pairs.', '我在仔细听有没有隐秘暗号。'), t('That sounds slightly too specific…', '听起来有点太刻意了……')];
      let mi = 0, di = 0;
      return names.slice(1).map((n, off) => {
        const idx = off + 1;
        const isOut = outsiders.has(idx);
        let text = '';
        if (variant === 'location_spy') {
          text = isOut ? t('Feels lively when everyone checks in.', '感觉这里人来人往挺热闹。') : `${t('You would spot equipment for ', '能看到这里的专属工具：')}${(roundData.rolePool[idx % roundData.rolePool.length] || 'crew')}.`;
        } else if (variant === 'grid_coordinate') {
          text = isOut ? t('Somewhere near the outer edge of the board.', '大概在板子的边缘附近。') : `${t('Same row as ', '和这一项在同一行：')}${['A','B','C','D'][Math.floor(roundData.secretCell/4)]}.`;
        } else if (variant === 'blank_role') {
          text = isOut ? t('Sounds very familiar from everyday life.', '听起来是日常生活中常见的。') : majPool[mi++ % majPool.length];
        } else if (variant === 'odd_question') {
          text = isOut ? oddDec[di++ % oddDec.length] : oddMaj[mi++ % oddMaj.length];
        } else if (variant === 'secret_traitor') {
          text = isOut ? missionBad[di++ % missionBad.length] : missionGood[mi++ % missionGood.length];
        } else if (variant === 'alibi_court') {
          text = isOut ? alibiSus[di++ % alibiSus.length] : alibiGood[mi++ % alibiGood.length];
        } else if (variant === 'team_signal') {
          text = isOut ? sigCourier[di++ % sigCourier.length] : sigWatcher[mi++ % sigWatcher.length];
        } else {
          text = isOut ? decPool[di++ % decPool.length] : majPool[mi++ % majPool.length];
        }
        return { name: n, idx, text };
      });
    }

    function buildDawnClaims() {
      const claims = [];
      names.forEach((n, i) => {
        if (i === 0) return;
        const r = nvState.roleNow[i];
        if (r === 'shadow') {
          const fake = ctx.pick(['seer', 'medic', 'villager']);
          claims.push({ name: n, idx: i, text: fake === 'seer' ? t(`I checked Center Left — looked like a Villager.`, `我查验了左中央牌，像是村民。`) : t(`Quiet night on my end. Definitely Villager team.`, `我这边平安无事，绝对好人阵营。`) });
        } else if (r === 'seer') {
          const other = (i + 1) % names.length;
          const seenR = roleLabelOf(nvState.roleNow[other]);
          claims.push({ name: n, idx: i, text: `${t('Seer report: ', '先知查验：')}${names[other]} ${t('felt like ', '似乎是 ')}${t(seenR.en, seenR.zh)}.` });
        } else if (r === 'robber') {
          claims.push({ name: n, idx: i, text: t('I heard footsteps in the square — someone swapped seats!', '我听到广场有脚步声，有人换过牌！') });
        } else if (r === 'medic') {
          claims.push({ name: n, idx: i, text: t('My lantern stayed lit shielding a friend tonight.', '我的提灯一整晚都守护着同伴。') });
        } else {
          claims.push({ name: n, idx: i, text: t('I slept right through the moonlight. Watching closely.', '我在月光下睡得很香，现在仔细听发言。') });
        }
      });
      return claims;
    }

    function runBotClueSequence() {
      if (botsRunning) return;
      botsRunning = true;
      const list = variant === 'micro_mafia' ? nvState.claims : generateBotClues();
      const pending = list.filter(bc => !clueEntries.some(e => e.playerIdx === bc.idx));
      let k = 0;
      const stepNext = () => {
        if (tr.isDead() || phase !== 'discuss') { botsRunning = false; botThinkingIdx = -1; return; }
        if (k >= pending.length) { botThinkingIdx = -1; botsRunning = false; render(); return; }
        const bc = pending[k];
        botThinkingIdx = bc.idx;
        render();
        tr.setTimeout(() => {
          clueEntries.push({ playerIdx: bc.idx, name: bc.name, text: bc.text });
          botThinkingIdx = -1;
          sfx(ctx, 'press');
          k += 1;
          stepNext();
        }, 380, true);
      };
      stepNext();
    }

    function populateBotVotes(humanPick) {
      botVotes = {};
      names.forEach((_, i) => {
        if (i === 0) return;
        const pool = [];
        names.forEach((_, ti) => {
          if (ti === i) return;
          const isBad = variant === 'micro_mafia' ? nvState.roleNow[ti] === 'shadow' : roundData.outsiders.has(ti);
          const weight = isBad ? 3 : (ti === humanPick ? 2 : 1);
          for (let w = 0; w < weight; w++) pool.push(ti);
        });
        botVotes[i] = ctx.pick(pool.length ? pool : [0]);
      });
    }

    function renderGridBoard(showSecret) {
      const { grid, secretCell } = roundData;
      return `<div class="cl-dossier-card" style="margin-top:12px;padding:14px;">
        <div class="cl-soc-between" style="margin-bottom:10px;">
          <div style="display:flex;align-items:center;gap:8px;"><span class="cl-dossier-stamp">${esc(t('TOPIC DOSSIER', '绝密主题'))}</span><strong>${esc(grid.topic)}</strong></div>
          <span style="font-size:11px;font-weight:700;color:#4A3F35;">${showSecret ? esc(t('Secret cell inverted', '已反白秘密格')) : esc(t('16 entries', '16 项档案'))}</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;">
          ${grid.words.slice(0, 16).map((w, i) => {
            const coord = `${['A', 'B', 'C', 'D'][Math.floor(i / 4)]}${(i % 4) + 1}`;
            const lit = showSecret && i === secretCell;
            return `<div style="padding:10px 5px;border-radius:10px;border:1.5px solid ${lit ? '#D4A853' : 'rgba(29,23,18,0.22)'};text-align:center;font-size:12px;background:${lit ? '#0F3D34' : '#FAF3E3'};color:${lit ? '#F7F0E4' : '#1D1712'};font-weight:${lit ? '800' : '700'};">
              <div style="font-size:9px;opacity:0.65;">#${i + 1} · ${coord}</div><div>${esc(w)}</div>
            </div>`;
          }).join('')}
        </div>
      </div>`;
    }

    function renderNightVillageAction() {
      const myRole = nvState.origRoles[0];
      const info = roleLabelOf(myRole);
      const cLabels = [t('Center Left', '左中央'), t('Center Middle', '中中央'), t('Center Right', '右中央')];
      const canCenterPeek = ruleVal(ctx, 'centerPeek', true) !== false;
      return `<div class="cl-tarot-card" style="padding:18px;margin-bottom:12px;text-align:center;">
        <div style="display:flex;align-items:center;justify-content:center;gap:8px;margin-bottom:8px;">
          ${TAROT_CRESTS[myRole] || TAROT_CRESTS.villager}
          <div style="text-align:left;">
            <div style="font-size:11px;letter-spacing:0.12em;color:#93C5FD;font-weight:800;">${esc(t('ONE-NIGHT PHASE', '月夜行动'))}</div>
            <strong style="font-size:18px;">${esc(t(info.en, info.zh))}</strong>
          </div>
        </div>
        ${nvState.actionLog ? `<div style="margin:10px 0;padding:10px;border-radius:10px;background:rgba(244,195,92,0.16);border:1px solid #F4C35C;color:#FEF3C7;font-weight:700;">${esc(nvState.actionLog)}</div>` : ''}
        ${canCenterPeek ? `<div style="margin-top:10px;">
          <div style="font-size:11.5px;color:#CBD5E1;margin-bottom:6px;font-weight:700;">${esc(t('3 Center Cards', '3 张中央牌'))}</div>
          <div class="cl-soc-row">
            ${cLabels.map((lbl, ci) => {
              const rev = nvState.peekedCenter.includes(ci);
              const cr = roleLabelOf(nvState.center[ci]);
              return `<button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-nv-center="${ci}" ${nvState.actionDone && !rev ? 'disabled' : ''} style="border-color:rgba(196,214,242,0.45);color:#F8FAFC;">
                ${rev ? `${esc(lbl)}: <strong>${esc(t(cr.en, cr.zh))}</strong>` : esc(lbl)}
              </button>`;
            }).join('')}
          </div>
        </div>` : ''}
        ${myRole !== 'villager' ? `<div style="margin-top:12px;">
          <div style="font-size:11.5px;color:#CBD5E1;margin-bottom:6px;font-weight:700;">${esc(myRole === 'robber' ? t('Tap a player to swap cards:', '点击一名玩家交换身份：') : myRole === 'medic' ? t('Shield a player:', '守护一名玩家：') : myRole === 'seer' ? t('Or inspect a player:', '或查验一名玩家：') : t('Your pack:', '你的阵营：'))}</div>
          <div class="cl-soc-row">
            ${names.slice(1).map((n, off) => {
              const pi = off + 1;
              return `<button type="button" class="cl-chip ${nvState.inspectedPlayer === pi || nvState.shieldIdx === pi || nvState.robbedPlayer === pi ? 'is-active' : ''}" data-nv-player="${pi}" ${nvState.actionDone ? 'disabled' : ''}>${esc(n)}</button>`;
            }).join('')}
          </div>
        </div>` : ''}
        <div class="cl-soc-row" style="margin-top:14px;">
          <button type="button" class="cl-btn cl-btn-gold cl-btn-3d" data-action="nv-dawn">${esc(t('Open Dawn Report', '进入黎明报告'))}</button>
        </div>
      </div>`;
    }

    function renderPhaseStepper() {
      const steps = variant === 'micro_mafia'
        ? [{ k: 'deal', en: '1. Tarot', zh: '1. 塔罗' }, { k: 'night', en: '2. Moon Night', zh: '2. 月夜' }, { k: 'discuss', en: '3. Dawn', zh: '3. 黎明' }, { k: 'vote', en: '4. Vote', zh: '4. 投票' }, { k: 'reveal', en: '5. Verdict', zh: '5. 裁决' }]
        : [{ k: 'deal', en: '1. Briefing', zh: '1. 简报' }, { k: 'discuss', en: '2. Clues', zh: '2. 线索' }, { k: 'vote', en: '3. Accuse', zh: '3. 指认' }, { k: 'reveal', en: '4. Verdict', zh: '4. 裁决' }];
      const cur = Math.max(0, steps.findIndex(s => s.k === phase));
      return `<div class="cl-phase-stepper">${steps.map((s, idx) => `<span class="cl-phase-step ${idx === cur ? 'is-active' : (idx < cur ? 'is-done' : '')}">${idx < cur ? '✓ ' : ''}${esc(t(s.en, s.zh))}</span>`).join('')}</div>`;
    }

    function renderTurnStrip() {
      const doneSet = new Set(clueEntries.map(c => c.playerIdx));
      return `<div class="cl-turn-strip">
        ${names.map((n, i) => {
          const active = botThinkingIdx === i || (phase === 'discuss' && i === 0 && !doneSet.has(0));
          const status = active ? t('Speaking', '发言中') : (doneSet.has(i) ? t('Done ✓', '已发言') : (i === 0 ? t('You', '你') : t('Waiting', '等待中')));
          return `<span class="cl-turn-tile ${active ? 'is-active' : (doneSet.has(i) ? 'is-done' : '')}">${avatar(ctx, n, i, 26)}<span style="text-align:left;line-height:1.1;"><strong>${esc(n)}</strong><small>${esc(status)}</small></span></span>`;
        }).join('')}
      </div>`;
    }

    function renderTwoTruths() {
      const tellerName = names[fibState.teller];
      if (phase === 'setup_fib') {
        return `<div class="cl-dossier-card" style="padding:18px;">
          <span class="cl-dossier-stamp" style="margin-bottom:8px;">${esc(t('TWO FACTS, ONE FIB', '两真一假'))}</span>
          <p style="margin:4px 0 12px;font-weight:700;">${esc(tellerName)} — ${esc(t('Write 2 facts and 1 playful fib.', '写下 2 个真话与 1 个假话。'))}</p>
          ${[0, 1, 2].map(i => `
            <div class="cl-soc-row" style="justify-content:stretch;margin-bottom:8px;">
              <input class="cl-input" type="text" data-fib-in="${i}" value="${esc(fibState.s[i])}" style="flex:1;min-width:190px;background:#FFFBF0;color:#1D1712;border-color:rgba(29,23,18,0.28);"/>
              <button type="button" class="cl-chip ${!fibState.hidden && fibState.fibIdx === i ? 'is-active' : ''}" data-fib-mark="${i}">${!fibState.hidden && fibState.fibIdx === i ? esc(t('Fib ★', '假话 ★')) : esc(t('Mark #', '标记 #')) + (i + 1)}</button>
            </div>`).join('')}
          <div class="cl-soc-row" style="margin-top:10px;">
            <button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="fib-toggle-hide" style="color:#1D1712;border-color:rgba(29,23,18,0.28);">${fibState.hidden ? ico(ctx, 'eye') + ' ' + esc(t('Show Mark', '显示标记')) : ico(ctx, 'eyeOff') + ' ' + esc(t('Hide Mark', '隐藏标记'))}</button>
            <button type="button" class="cl-btn cl-btn-primary cl-btn-3d" data-action="fib-start-vote">${esc(t('Lock & Vote', '锁定并投票'))}</button>
          </div>
        </div>`;
      }
      const isRev = phase === 'reveal';
      return `<div class="cl-dossier-card" style="padding:18px;text-align:center;">
        <h3 style="margin:0 0 12px;">${esc(isRev ? t('The Fib Is Revealed!', '假话已揭晓！') : t('Tap Which Statement Is the Fib', '点击你认为的假话'))}</h3>
        <div class="cl-ballot-grid">
          ${fibState.s.map((st, i) => {
            const isFib = i === fibState.fibIdx;
            const bg = isRev ? (isFib ? '#D94136' : '#10B981') : '#FFFBF0';
            const fg = isRev ? '#FFFFFF' : '#1D1712';
            return `<button type="button" class="cl-ballot-card ${accusedIdx === i ? 'is-selected' : ''}" data-fib-vote="${i}" style="background:${bg};color:${fg};">
              <strong>#${i + 1} · ${esc(st)}</strong>
              ${isRev ? `<div style="margin-top:6px;font-weight:900;">${esc(isFib ? t('FIB!', '假话！') : t('TRUE', '真话'))}</div>` : ''}
            </button>`;
          }).join('')}
        </div>
        <div class="cl-soc-row" style="margin-top:12px;">
          ${!isRev ? `<button type="button" class="cl-btn cl-btn-gold cl-btn-3d" data-action="fib-reveal" ${accusedIdx < 0 ? 'disabled' : ''}>${esc(t('Reveal Truth', '揭晓真相'))}</button>` : `<button type="button" class="cl-btn cl-btn-primary cl-btn-3d" data-action="next-round">${esc(t('Next Storyteller', '下一位讲述者'))}</button>`}
        </div>
        ${winnerBanner ? `<div style="margin-top:10px;font-weight:900;color:#9B2C2C;">${esc(winnerBanner)}</div>` : ''}
      </div>`;
    }

    function render() {
      if (tr.isDead()) return;
      const { wp, loc, alibi, allLocs, outsiders, mission, oddQ } = roundData;
      const isTarot = variant === 'micro_mafia';
      let body = '';
      if (variant === 'two_truths') {
        body = renderTwoTruths();
      } else {
        const sealText = voice(ctx, 'announcer.E01.seal', 'Break Seal to Peek', '破封私密查看');
        const briefingLine = isTarot
          ? t('The moon rises over the village.', '月色笼罩村庄，暗影潜伏其中。')
          : voice(ctx, 'announcer.E01.briefing', 'Eyes down. Someone at this table is lying.', '闭眼静心，牌桌上有人在说谎。');
        const openFloorText = voice(ctx, 'announcer.E01.openFloor', 'Open the Floor', '开启质询');
        const holdEnabled = ruleVal(ctx, 'holdToPeek', true) !== false;
        body = `
          ${renderPhaseStepper()}
          <div style="text-align:center;margin-bottom:8px;">
            <span class="cl-badge" style="${isTarot ? 'background:rgba(147,197,253,0.16);border:1px solid rgba(196,220,255,0.42);color:#DBEAFE;letter-spacing:0.08em;' : ''}">${esc(t(meta.labelEn, meta.labelZh))} · ${esc(t(`Round ${round}`, `第 ${round} 轮`))}</span>
            <h2 style="font-family:var(--font-display,Fraunces,Georgia,serif);font-size:clamp(22px,2.8vw,30px);margin:6px 0 4px;">${esc(briefingLine)}</h2>
            <div style="font-size:13px;opacity:0.82;">${esc(t(meta.hintEn, meta.hintZh))}</div>
          </div>

          ${variant === 'alibi_court' ? `<div class="cl-prompt-card" style="margin-bottom:12px;"><span class="cl-pill">${esc(t('Case File', '案件档案'))}</span><h3 style="margin:6px 0 0;">${esc(alibi)}</h3></div>` : ''}
          ${variant === 'secret_traitor' ? `<div class="cl-prompt-card" style="margin-bottom:12px;"><span class="cl-pill">${esc(t('Mission', '当前任务'))}</span><h3 style="margin:6px 0 0;">${esc(t(mission.en, mission.zh))}</h3></div>` : ''}

          ${phase === 'deal' ? `
            <div class="cl-soc-between" style="margin-bottom:8px;">
              <small style="font-weight:700;opacity:0.86;">${esc(holdEnabled ? t('Press & hold wax seal to peek privately.', '按住红色火漆印私密查看。') : t('Tap a folder to peek privately.', '轻点档案查看身份。'))}</small>
              <span class="cl-pill" data-role="e01-peeked-pill">${isBotMode ? (peeked.has(0) ? 1 : 0) : peeked.size}/${isBotMode ? 1 : names.length} ${esc(t('peeked', '已查看'))}</span>
            </div>
            <div class="cl-flip-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:16px;padding-top:10px;">
              ${names.map((n, i) => {
                const waxSvg = (window.CL_ART && window.CL_ART.WAX_STAR_SVG) || ico(ctx, peeked.has(i) ? 'check' : 'lock');
                const cardCls = isTarot ? 'cl-tarot-card' : 'cl-dossier-card';
                const botSealed = isBotMode && i > 0;
                return `<div class="cl-flip-card cl-tilt-fan ${!botSealed && flipped.has(i) ? 'is-flipped' : ''}" ${botSealed ? 'data-bot-sealed="1" aria-disabled="true"' : `data-flip="${i}" role="button" tabindex="0"`} aria-label="${esc(n)} — ${esc(botSealed ? t('Sealed · Bot', '已封存 · 机器人') : sealText)}" style="${botSealed ? 'opacity:0.86;cursor:default;' : ''}">
                  <div class="cl-flip-inner">
                    <div class="cl-flip-front ${cardCls}" style="gap:6px;padding:18px 14px;">
                      <span class="cl-dossier-stamp" style="${isTarot ? 'border-color:#93C5FD;color:#DBEAFE;' : ''}">${esc(botSealed ? t('SEALED · BOT', '已封存 · 机器人') : isTarot ? t('ARCANA · MOONLIT', '月夜塔罗') : (peeked.has(i) ? t('VIEWED · SEALED', '已阅 · 密封') : t('CLASSIFIED · DO NOT SHARE', '绝密 · 切勿示人')))}</span>
                      ${avatar(ctx, n, i, 52)}
                      <strong style="font-family:var(--font-display,Fraunces,Georgia,serif);font-size:20px;color:${isTarot ? '#F8FAFC' : '#1D1712'};">${esc(n)}</strong>
                      ${botSealed ? `<span class="cl-pill" style="margin-top:8px;font-size:10.5px;background:rgba(15,23,42,0.55);color:#E2E8F0;border:1px solid rgba(255,255,255,0.22);">${ico(ctx, 'lock')} ${esc(t('Sealed · Bot', '已封存 · 机器人'))}</span>` : `<span class="cl-hold-ring" data-hold-ring="${i}" style="--hold-p:0;">
                        <span class="cl-wax-seal-btn">
                          <span style="width:17px;height:17px;display:inline-flex;align-items:center;justify-content:center;">${waxSvg}</span>
                          <span>${esc(peeked.has(i) ? t('Opened', '已启') : t('Break Seal', '破封'))}</span>
                        </span>
                      </span>`}
                    </div>
                    <div class="cl-flip-back ${cardCls}" style="padding:18px 14px;">${botSealed ? '' : roleCardBack(i)}</div>
                  </div>
                </div>`;
              }).join('')}
            </div>
            ${variant === 'grid_coordinate' ? renderGridBoard(false) : ''}
            <div class="cl-soc-row" style="margin-top:16px;">
              ${variant === 'word_pair' ? `<button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="wm-next-cat">${ico(ctx, 'refresh')} ${esc(t('Category: ','主题：'))}${esc((wp && wp.category) || t('All','全部'))}</button>` : ''}
              <button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="flip-all-back">${ico(ctx, 'eyeOff')} ${esc(t('Seal All', '全部密封'))}</button>
              <button type="button" class="cl-btn cl-btn-primary cl-btn-lg cl-btn-3d" data-action="start-discuss">${esc(isTarot ? t('Begin Moonlit Night', '进入月夜行动') : (variant === 'odd_question' ? t('Collect Answers', '收集回答') : openFloorText))}</button>
            </div>
          ` : ''}

          ${phase === 'night' && isTarot ? renderNightVillageAction() : ''}

          ${phase === 'discuss' ? `
            ${variant === 'timed_insider' ? `<div class="cl-dossier-card" style="margin-bottom:12px;padding:16px;">
              <div class="cl-soc-between" style="margin-bottom:8px;">
                <span class="cl-dossier-stamp">${esc(t('20-QUESTIONS Q&A LOG · MASTER: ','20问日志 · 主持人：'))}${esc(names[insMasterIdx])}</span>
                <span class="cl-pill" style="color:#1D1712;background:#FFFBF0;border-color:rgba(29,23,18,0.28);">${esc(t('Timer: ','计时：'))}${fmtClock(timerLeft)}</span>
              </div>
              <div class="cl-soc-row" style="margin-bottom:8px;">
                <input id="clInsQ" class="cl-input" type="text" value="${esc(insQDraft)}" style="flex:1;min-width:180px;background:#FFFBF0;color:#1D1712;" placeholder="${esc(t('Ask a Yes/No question…','提一个是/否问题…'))}"/>
                <button type="button" class="cl-btn cl-btn-primary cl-btn-sm" data-action="ins-ask">${esc(t('Ask','提问'))}</button>
                <button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="ins-bot-ask" style="color:#1D1712;background:#FFFBF0;border-color:rgba(29,23,18,0.28);">${esc(t('Bot Ask','机器人提问'))}</button>
              </div>
              <div class="cl-soc-row" style="margin-bottom:8px;">
                <button type="button" class="cl-chip is-active" data-ins-ans="yes" style="color:#FFFFFF;background:#10B981;border-color:#059669;">${esc(t('Yes','是'))}</button>
                <button type="button" class="cl-chip" data-ins-ans="no" style="color:#1D1712;background:#FFFBF0;border-color:rgba(29,23,18,0.28);">${esc(t('No','否'))}</button>
                <button type="button" class="cl-chip" data-ins-ans="close" style="color:#1D1712;background:#FFFBF0;border-color:rgba(29,23,18,0.28);">${esc(t('Close!','接近！'))}</button>
              </div>
              <div style="display:grid;gap:5px;max-height:150px;overflow-y:auto;margin-bottom:10px;">
                ${insQA.length ? insQA.map(q => `<div style="padding:6px 10px;border-radius:8px;background:rgba(29,23,18,0.06);font-size:13px;display:flex;justify-content:space-between;gap:8px;"><span><strong>${esc(q.name)}:</strong> ${esc(q.q)}</span><span class="cl-badge" style="background:${q.ans === 'yes' ? '#10B981' : q.ans === 'close' ? '#D97706' : q.ans === 'no' ? '#D94136' : '#64748B'};color:#FFFFFF;">${esc(q.ans ? q.ans.toUpperCase() : '?')}</span></div>`).join('') : `<div style="font-size:12px;opacity:0.65;">${esc(t('Ask sharp Yes/No questions before the clock hits 0!','在归零前快速提问并猜出秘密词！'))}</div>`}
              </div>
              <div class="cl-soc-row">
                <input id="clInsGuess" class="cl-input" type="text" value="${esc(insGuessDraft)}" style="flex:1;min-width:160px;background:#FFFBF0;color:#1D1712;" placeholder="${esc(t('Guess the secret word…','猜出秘密词…'))}"/>
                <button type="button" class="cl-btn cl-btn-gold cl-btn-sm cl-btn-3d" data-action="ins-guess">${esc(t('Guess Word','猜词'))}</button>
              </div>
            </div>` : ''}
            ${isTarot && nvDawnGazette ? `<div class="cl-village-dawn-gazette cl-dossier-card" style="margin-bottom:12px;padding:14px;text-align:center;"><span class="cl-dossier-stamp">${esc(t('MORNING VILLAGE GAZETTE','村庄晨报'))}</span><h3 style="margin:6px 0 2px;font-size:20px;">${esc(nvDawnGazette.headline)}</h3><p style="margin:0;font-size:13px;color:#4A3F35;">${esc(nvDawnGazette.summary)}</p></div>` : ''}
            <div class="cl-dossier-card" style="margin-bottom:12px;padding:14px;">
              <div class="cl-soc-between" style="margin-bottom:8px;">
                <span class="cl-dossier-stamp">${esc(isTarot ? t('DAWN REPORT', '黎明报告') : t('CLUE TRANSCRIPT', '线索笔录'))}</span>
                <span style="font-size:11px;font-weight:700;color:#4A3F35;">${clueEntries.length}/${names.length}</span>
              </div>
              ${!clueEntries.some(c => c.playerIdx === 0) ? `
                <div class="cl-soc-row" style="margin-bottom:10px;">
                  <input id="clE01ClueIn" class="cl-input" type="text" value="${esc(humanClue)}" style="flex:1;min-width:190px;background:#FFFBF0;color:#1D1712;border-color:rgba(29,23,18,0.28);" placeholder="${esc(t('Write one subtle clue…', '输入一条微妙线索…'))}"/>
                  <button type="button" class="cl-btn cl-btn-primary cl-btn-sm cl-btn-3d" data-action="e01-submit-clue">${esc(t('Submit Clue', '提交线索'))}</button>
                  <button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="e01-run-bots" style="color:#1D1712;border-color:rgba(29,23,18,0.28);">${esc(t('Let Bots Speak', '机器人发言'))}</button>
                </div>` : ''}
              <div style="display:grid;gap:6px;">
                ${clueEntries.map(c => `<div style="padding:7px 10px;border-radius:8px;background:rgba(29,23,18,0.06);color:#1D1712;font-size:13px;"><strong>${esc(c.name)}:</strong> “${esc(c.text)}”</div>`).join('')}
                ${botThinkingIdx >= 0 ? `<div style="padding:7px 10px;border-radius:8px;background:rgba(155,44,44,0.08);color:#1D1712;font-size:13px;display:flex;align-items:center;gap:6px;"><strong>${esc(names[botThinkingIdx])}</strong> ${esc(voice(ctx, 'cues.botThinking', 'The table is plotting...', '大家正在盘算…'))}<span class="cl-bot-thinking"><i></i><i></i><i></i></span></div>` : ''}
              </div>
            </div>
            ${variant === 'grid_coordinate' ? renderGridBoard(false) : ''}
            ${variant === 'location_spy' ? `<div class="cl-panel" style="margin-bottom:10px;"><strong style="display:block;margin-bottom:8px;">${esc(t('Location Checklist', '地点清单'))}</strong><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:6px;">${allLocs.map((l, idx) => `<button type="button" class="cl-chip ${crossedLocs.has(idx) ? '' : 'is-active'}" data-loc-toggle="${idx}" style="${crossedLocs.has(idx) ? 'text-decoration:line-through;opacity:0.5;' : ''}">${esc(l.name)}</button>`).join('')}</div></div>` : ''}
            ${variant === 'secret_traitor' ? `<div class="cl-panel" style="margin-bottom:10px;"><strong>${esc(t('Mission Ballot', '任务卡提交'))} (${missionCards.length}/${names.length})</strong><div class="cl-soc-row" style="margin-top:8px;"><button type="button" class="cl-btn cl-btn-primary cl-btn-sm" data-mission="pass">${esc(t('Pass', '通过'))}</button><button type="button" class="cl-btn cl-btn-danger cl-btn-sm" data-mission="fail">${esc(t('Sabotage', '破坏'))}</button><button type="button" class="cl-btn cl-btn-gold cl-btn-sm" data-action="mission-reveal" ${missionCards.length ? '' : 'disabled'}>${esc(t('Reveal', '揭晓'))}</button></div></div>` : ''}
            ${variant === 'odd_question' ? `<div class="cl-panel" style="margin-bottom:10px;"><div class="cl-soc-grid">${names.map((n, i) => `<div><label style="font-size:12px;font-weight:700;display:block;margin-bottom:3px;">${esc(n)}</label><input class="cl-input" type="text" data-odd-ans="${i}" value="${esc(oddAnswers[i] || '')}" placeholder="${esc(t('Answer...', '输入回答...'))}"/></div>`).join('')}</div></div>` : ''}
            <div class="cl-soc-row" style="margin-top:12px;">
              <button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="back-deal">${esc(t('Back to Cards', '返回看牌'))}</button>
              <button type="button" class="cl-btn cl-btn-gold cl-btn-3d" data-action="go-vote">${esc(t('Open Accusation Ballot', '开启指认投票'))}</button>
            </div>
          ` : ''}

          ${phase === 'vote' ? `
            <div class="cl-panel">
              <h3 style="text-align:center;margin:0 0 10px;">${esc(t('Who Is the ', '投票指认谁是'))}${esc(t(meta.outsiderEn, meta.outsiderZh))}?</h3>
              <div class="cl-ballot-grid">
                ${names.map((n, i) => {
                  const votersFor = Object.entries(botVotes).filter(([, tIdx]) => tIdx === i).map(([bIdx]) => names[Number(bIdx)]);
                  const cm = clueEntries.find(c => c.playerIdx === i);
                  return `<button type="button" class="cl-ballot-card ${accusedIdx === i ? 'is-selected' : ''}" data-accuse="${i}">
                    ${avatar(ctx, n, i, 40)}
                    <strong style="font-size:16px;display:block;margin-top:4px;">${esc(n)}</strong>
                    ${cm ? `<div style="font-size:11.5px;margin-top:4px;opacity:0.8;">“${esc(cm.text)}”</div>` : ''}
                    ${variant === 'odd_question' && oddAnswers[i] ? `<div style="font-size:12px;margin-top:4px;">“${esc(oddAnswers[i])}”</div>` : ''}
                    ${votersFor.length ? `<div class="cl-stamp-drop" style="margin-top:6px;display:inline-block;padding:2px 8px;border-radius:4px;border:1.5px solid #D94136;color:#D94136;font-size:10px;font-weight:900;">${esc(votersFor.join(', '))}</div>` : ''}
                  </button>`;
                }).join('')}
              </div>
              <div class="cl-soc-row" style="margin-top:14px;">
                <button type="button" class="cl-btn cl-btn-danger cl-btn-lg cl-btn-3d" data-action="reveal-role" ${accusedIdx < 0 ? 'disabled' : ''}>${esc(t('Deliver Verdict!', '宣布裁决！'))}</button>
              </div>
            </div>
          ` : ''}

          ${phase === 'reveal' ? `
            <div class="cl-verdict-card" style="text-align:center;">
              <span class="cl-dossier-stamp" style="margin-bottom:8px;">${esc(t('FINAL VERDICT · CASE CLOSED', '最终裁决 · 结案'))}</span>
              <h3 style="margin:6px 0 8px;font-size:24px;">${esc(winnerBanner)}</h3>
              <div style="font-size:13.5px;color:#4A3F35;margin-bottom:14px;">
                ${isTarot ? `${esc(t('Center Cards: ', '中央牌：'))}${nvState.center.map(r => esc(t(roleLabelOf(r).en, roleLabelOf(r).zh))).join(' · ')}`
                  : variant === 'location_spy' ? `${esc(t('Location: ', '真实地点：'))}<strong>${esc(loc.name)}</strong>`
                  : variant === 'odd_question' ? `${esc(t('Odd Question: ', '异题：'))}<strong>${esc(oddQ.decoy)}</strong>`
                  : variant === 'grid_coordinate' ? `${esc(t('Secret Cell: ', '秘密坐标：'))}<strong>${['A','B','C','D'][Math.floor(roundData.secretCell/4)]}${(roundData.secretCell%4)+1} · ${esc(roundData.grid.words[roundData.secretCell])}</strong>`
                  : variant === 'alibi_court' ? `${esc(t('Case: ', '案件：'))}${esc(alibi)}`
                  : variant === 'secret_traitor' ? `<strong>${missionCards.includes('fail') ? esc(t('SABOTAGED!', '已被破坏！')) : esc(t('PASSED!', '任务成功！'))}</strong>`
                  : `${esc(t('Majority: ', '平民词：'))}<strong>${esc(wp.majority)}</strong> · ${esc(t('Decoy: ', '卧底词：'))}<strong>${esc(wp.decoy)}</strong>`}
              </div>
              <div class="cl-soc-grid">
                ${names.map((n, i) => {
                  const rInfo = isTarot ? roleLabelOf(nvState.roleNow[i]) : { en: outsiders.has(i) ? meta.outsiderEn : 'Crew', zh: outsiders.has(i) ? meta.outsiderZh : '好人阵营', col: outsiders.has(i) ? '#D94136' : '#10B981' };
                  const votersFor = Object.entries(botVotes).filter(([, tIdx]) => tIdx === i).map(([bIdx]) => names[Number(bIdx)]);
                  return `<div style="padding:10px;border-radius:12px;background:#FFFBF0;border:1.5px solid ${rInfo.col};color:#1D1712;">
                    ${avatar(ctx, n, i, 34)}<div style="font-weight:800;margin-top:4px;">${esc(n)}</div>
                    <span class="cl-badge" style="margin-top:4px;background:${rInfo.col};color:${rInfo.en === 'Robber' ? '#181123' : '#FFFFFF'};">${esc(t(rInfo.en, rInfo.zh))}</span>
                    ${votersFor.length ? `<div class="cl-stamp-drop" data-wm-stamp="${i}" style="margin-top:6px;display:inline-block;padding:2px 6px;border-radius:4px;border:1.5px solid #D94136;color:#D94136;font-size:10px;font-weight:900;opacity:0;transition:opacity 0.2s ease;">${esc(votersFor.join(', '))}</div>` : ''}
                  </div>`;
                }).join('')}
              </div>
              ${variant === 'grid_coordinate' ? renderGridBoard(true) : ''}
              <div class="cl-soc-row" style="margin-top:16px;">
                <button type="button" class="cl-btn cl-btn-gold cl-btn-3d" data-action="open-victory">${ico(ctx, 'trophy')} ${esc(t('Victory Ceremony', '颁奖典礼'))}</button>
                <button type="button" class="cl-btn cl-btn-primary cl-btn-3d" data-action="next-round">${ico(ctx, 'refresh')} ${esc(t('Play Next Round', '再来一局'))}</button>
              </div>
            </div>
          ` : ''}
        `;
      }

      const e01Rail = `
        <div class="cl-rail-block" style="text-align:center;">
          <div class="cl-rail-title" style="margin-bottom:8px;">${esc(t('Case Timer', '案件倒计时'))}</div>
          <div style="display:flex;align-items:center;justify-content:center;gap:12px;">
            <div data-role="e01-timer-ring">${timerRingSvg(timerLeft, baseTimer, '#F4C35C')}</div>
            <div style="display:grid;gap:6px;">
              <button type="button" class="cl-btn cl-btn-gold cl-btn-sm cl-btn-3d" data-action="timer-toggle">${timerRunning ? esc(t('Pause', '暂停')) : esc(t('Start', '开始'))}</button>
              <button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="timer-plus">+30s</button>
            </div>
          </div>
        </div>
        <div class="cl-rail-block">
          <div class="cl-rail-title" style="margin-bottom:6px;">${esc(t('Table Chatter', '线索记录'))}</div>
          ${renderTurnStrip()}
          <div class="cl-bot-chatter" style="display:grid;gap:5px;margin-top:8px;">
            ${clueEntries.length ? clueEntries.slice(-4).map(c => `<div class="cl-bot-chatter-line" style="font-size:12px;"><strong>${esc(c.name)}:</strong> “${esc(c.text)}”</div>`).join('') : `<div style="font-size:12px;opacity:0.65;">${esc(t('Clues logged here live.', '线索将实时记录于此。'))}</div>`}
          </div>
        </div>
        ${railStandingsHtml(ctx, accusedIdx, false, t('Detective Table', '侦探积分榜'))}
      `;
      areaEl.innerHTML = arenaWrap(body, e01Rail, ctx, game);
      bindEvents();
    }

    function bindEvents() {
      tr.clearSubListeners();
      const holdEnabled = ruleVal(ctx, 'holdToPeek', true) !== false;
      let heldCard = null, heldIdx = -1, holdTimer = null, holdAnim = null, holdStart = 0;

      function syncPeekUi(card, i) {
        card.classList.toggle('is-flipped', flipped.has(i));
        const pill = areaEl.querySelector('[data-role="e01-peeked-pill"]');
        if (pill && phase === 'deal') pill.textContent = `${isBotMode ? (peeked.has(0) ? 1 : 0) : peeked.size}/${isBotMode ? 1 : names.length} ${t('peeked', '已查看')}`;
      }

      const stopHold = () => {
        if (holdTimer) { window.clearTimeout(holdTimer); holdTimer = null; }
        if (holdAnim) { tr.clearInterval(holdAnim); holdAnim = null; }
        if (heldCard) {
          const ring = heldCard.querySelector('[data-hold-ring]');
          if (ring) ring.style.setProperty('--hold-p', '0');
          if (Date.now() - holdStart > 220 && holdEnabled) {
            flipped.delete(heldIdx);
            syncPeekUi(heldCard, heldIdx);
            sfx(ctx, 'flip');
          }
          heldCard = null; heldIdx = -1;
        }
      };
      tr.onSub(window, 'pointerup', stopHold);

      areaEl.querySelectorAll('[data-flip]').forEach(card => {
        card.addEventListener('pointerdown', (e) => {
          if (e.button != null && e.button !== 0) return;
          const i = Number(card.getAttribute('data-flip'));
          if (!holdEnabled) {
            if (flipped.has(i)) flipped.delete(i); else { flipped.add(i); peeked.add(i); burst(ctx, card, 'wax', { minR: 54 }); haptic(ctx, 18); }
            sfx(ctx, 'waxCrack');
            syncPeekUi(card, i);
            return;
          }
          holdStart = Date.now();
          heldCard = card;
          heldIdx = i;
          if (flipped.has(i)) { flipped.delete(i); syncPeekUi(card, i); sfx(ctx, 'flip'); heldCard = null; return; }
          const ring = card.querySelector('[data-hold-ring]');
          // Instant flip on quick tap OR smooth 240ms radial hold fill
          holdAnim = tr.setInterval(() => {
            const p = clamp(((Date.now() - holdStart) / 240) * 100, 0, 100);
            if (ring) ring.style.setProperty('--hold-p', String(Math.round(p)));
          }, 30, true);
          holdTimer = tr.setTimeout(() => {
            flipped.add(i); peeked.add(i);
            sfx(ctx, 'waxCrack'); haptic(ctx, 18); burst(ctx, card, 'wax', { minR: 54 });
            syncPeekUi(card, i);
            if (holdAnim) { tr.clearInterval(holdAnim); holdAnim = null; }
            if (ring) ring.style.setProperty('--hold-p', '100');
          }, 240, true);
        });
        card.addEventListener('pointerleave', () => { if (heldCard === card) stopHold(); });
        card.addEventListener('click', () => {
          const i = Number(card.getAttribute('data-flip'));
          if (holdEnabled && Date.now() - holdStart < 240 && !flipped.has(i)) {
            flipped.add(i); peeked.add(i); sfx(ctx, 'waxCrack'); syncPeekUi(card, i);
          }
        });
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            const i = Number(card.getAttribute('data-flip'));
            if (flipped.has(i)) flipped.delete(i); else { flipped.add(i); peeked.add(i); }
            sfx(ctx, 'waxCrack'); syncPeekUi(card, i);
          }
        });
      });

      areaEl.querySelectorAll('[data-nv-center]').forEach(btn => btn.addEventListener('click', () => {
        const ci = Number(btn.getAttribute('data-nv-center'));
        const r = nvState.origRoles[0];
        if (r === 'seer' && nvState.peekedCenter.length < 2) {
          nvState.peekedCenter.push(ci);
          if (nvState.peekedCenter.length >= 2) nvState.actionDone = true;
          nvState.actionLog = `${t('Center card peeked: ', '查验中央牌：')}${t(roleLabelOf(nvState.center[ci]).en, roleLabelOf(nvState.center[ci]).zh)}`;
        } else if (!nvState.actionDone) {
          nvState.peekedCenter.push(ci);
          nvState.actionDone = true;
          nvState.actionLog = `${t('Moonlight revealed: ', '月光揭示：')}${t(roleLabelOf(nvState.center[ci]).en, roleLabelOf(nvState.center[ci]).zh)}`;
        }
        sfx(ctx, 'waxCrack'); render();
      }));
      areaEl.querySelectorAll('[data-nv-player]').forEach(btn => btn.addEventListener('click', () => {
        const pi = Number(btn.getAttribute('data-nv-player'));
        const r = nvState.origRoles[0];
        if (nvState.actionDone) return;
        if (r === 'robber') {
          const old = nvState.roleNow[0];
          nvState.roleNow[0] = nvState.roleNow[pi];
          nvState.roleNow[pi] = old;
          nvState.robbedPlayer = pi;
          const nr = roleLabelOf(nvState.roleNow[0]);
          nvState.actionLog = `${t('Swapped with ', '与 ')}${names[pi]}${t('! You are now ', ' 换牌！你的新身份：')}${t(nr.en, nr.zh)}`;
        } else if (r === 'medic') {
          nvState.shieldIdx = pi;
          nvState.actionLog = `${t('Lantern shields ', '提灯守护了 ')}${names[pi]}.`;
        } else {
          nvState.inspectedPlayer = pi;
          const sr = roleLabelOf(nvState.roleNow[pi]);
          nvState.actionLog = `${names[pi]} ${t('is secretly ', '暗中是 ')}${t(sr.en, sr.zh)}.`;
        }
        nvState.actionDone = true;
        sfx(ctx, 'flip'); render();
      }));

      areaEl.querySelectorAll('[data-loc-toggle]').forEach(b => b.addEventListener('click', () => {
        const idx = Number(b.getAttribute('data-loc-toggle'));
        if (crossedLocs.has(idx)) crossedLocs.delete(idx); else crossedLocs.add(idx);
        sfx(ctx, 'press'); render();
      }));
      areaEl.querySelectorAll('[data-odd-ans]').forEach(inp => inp.addEventListener('input', () => { oddAnswers[Number(inp.getAttribute('data-odd-ans'))] = inp.value; }));
      areaEl.querySelectorAll('[data-mission]').forEach(b => b.addEventListener('click', () => { missionCards.push(b.getAttribute('data-mission')); sfx(ctx, 'stamp'); render(); }));
      const e01ClueIn = areaEl.querySelector('#clE01ClueIn');
      if (e01ClueIn) {
        e01ClueIn.addEventListener('input', () => { humanClue = e01ClueIn.value; });
        e01ClueIn.addEventListener('keydown', e => { if (e.key === 'Enter') areaEl.querySelector('[data-action="e01-submit-clue"]')?.click(); });
      }
      const insQi = areaEl.querySelector('#clInsQ'); if (insQi) insQi.addEventListener('input', () => { insQDraft = insQi.value; });
      const insGi = areaEl.querySelector('#clInsGuess'); if (insGi) insGi.addEventListener('input', () => { insGuessDraft = insGi.value; });
      areaEl.querySelectorAll('[data-ins-ans]').forEach(b => b.addEventListener('click', () => {
        const ans = b.getAttribute('data-ins-ans');
        const pend = insQA.slice().reverse().find(q => !q.ans);
        if (pend) { pend.ans = ans; sfx(ctx, ans === 'yes' ? 'correct' : ans === 'close' ? 'flip' : 'wrong'); if (liveIns && li.isHost) broadcastWmHost(); render(); }
      }));
      areaEl.querySelectorAll('[data-accuse]').forEach(b => b.addEventListener('click', () => {
        accusedIdx = Number(b.getAttribute('data-accuse'));
        sfx(ctx, 'stamp'); render();
      }));
      areaEl.querySelectorAll('[data-fib-in]').forEach(i => i.addEventListener('input', () => { fibState.s[Number(i.getAttribute('data-fib-in'))] = i.value; }));
      areaEl.querySelectorAll('[data-fib-mark]').forEach(b => b.addEventListener('click', () => { fibState.fibIdx = Number(b.getAttribute('data-fib-mark')); fibState.hidden = false; sfx(ctx, 'press'); render(); }));
      areaEl.querySelectorAll('[data-fib-vote]').forEach(b => b.addEventListener('click', () => { if (phase !== 'reveal') { accusedIdx = Number(b.getAttribute('data-fib-vote')); sfx(ctx, 'stamp'); render(); } }));

      areaEl.querySelectorAll('[data-action]').forEach(btn => btn.addEventListener('click', () => {
        const act = btn.getAttribute('data-action');
        if (act === 'timer-toggle') toggleTimer();
        else if (act === 'timer-plus') { timerLeft += 30; sfx(ctx, 'press'); render(); }
        else if (act === 'flip-all-back') { flipped.clear(); sfx(ctx, 'flip'); render(); }
        else if (act === 'wm-next-cat') {
          const cats = Array.from(new Set((ctx.decks.wordPairs || []).map(p => p.category || p.categoryZh).filter(Boolean)));
          if (cats.length) {
            const ci = cats.indexOf(wmForcedCategory);
            wmForcedCategory = cats[(ci + 1) % cats.length];
            dealRound();
            if (liveE01 && li.isHost) broadcastWmHost();
            sfx(ctx, 'spin');
          }
        }
        else if (act === 'e01-submit-clue') {
          const val = (areaEl.querySelector('#clE01ClueIn')?.value || humanClue || '').trim();
          if (!val) return;
          humanClue = '';
          clueEntries.push({ playerIdx: 0, name: names[0], text: val });
          sfx(ctx, 'press'); runBotClueSequence();
        } else if (act === 'ins-ask') {
          const val = (areaEl.querySelector('#clInsQ')?.value || insQDraft || '').trim();
          if (!val) return;
          insQDraft = ''; insQA.push({ name: names[0], q: val, ans: '' }); sfx(ctx, 'press');
          if (liveIns && li.isHost) broadcastWmHost(); render();
        } else if (act === 'ins-bot-ask') {
          const bIdx = 1 + (insQA.length % Math.max(1, names.length - 1));
          const cat = (roundData.wp && roundData.wp.category) || 'everyday';
          const qPool = [
            t(`Can you hold it in one hand?`, '单手拿得起来吗？'),
            t(`Is it usually indoors?`, '通常在室内见到吗？'),
            t(`Does it connect to ${cat}?`, `它和${cat}有关吗？`),
            t(`Would a family keep one at home?`, '家里通常会备一个吗？')
          ];
          const isIns = bIdx === insInsiderIdx;
          const qTxt = isIns ? t(`Wait… does it relate to ${insSecretWord.slice(0,1)}…?`, '等等……和某个关键词有关吗？') : qPool[insQA.length % qPool.length];
          insQA.push({ name: names[bIdx] || 'Bot', q: qTxt, ans: ctx.pick(['yes','no','close']) });
          sfx(ctx, 'press'); if (liveIns && li.isHost) broadcastWmHost(); render();
        } else if (act === 'ins-guess') {
          const val = (areaEl.querySelector('#clInsGuess')?.value || insGuessDraft || '').trim();
          if (!val) return;
          insGuessDraft = '';
          const hit = normText(val) === normText(insSecretWord);
          if (hit) {
            insGuessedRight = true; stopTimer(); phase = 'vote';
            sfx(ctx, 'crowdCheer'); hostQuip(ctx, 'hype', 'Word found! Now unmask the Clockwork Insider!', '猜中词了！现在揪出发条内鬼！');
          } else {
            insQA.push({ name: names[0], q: `${t('Guess: ','猜测：')}${val}`, ans: 'no' });
            sfx(ctx, 'wrong');
          }
          if (liveIns && li.isHost) broadcastWmHost(); render();
        } else if (act === 'e01-run-bots') { sfx(ctx, 'press'); runBotClueSequence(); }
        else if (act === 'start-discuss') {
          flipped.clear();
          if (variant === 'micro_mafia') phase = 'night';
          else {
            phase = 'discuss';
            if (!timerRunning) toggleTimer();
            hostQuip(ctx, 'suspense', 'Clues out, eyes sharp. Someone here is already sweating.', '开始描述，擦亮眼睛。有人已经开始冒冷汗了。');
          }
          sfx(ctx, 'press'); render();
          if (liveE01 && li.isHost) broadcastWmHost();
        } else if (act === 'open-victory') {
          triggerVictory(ctx, game, {
            won: wmLastCaught,
            caughtMole: wmLastCaught,
            elapsedSec: Math.max(1, Math.round((Date.now() - e01StartAt) / 1000)),
            cluesGiven: clueEntries.length,
            winnerName: topWinnerName(ctx, names),
            headline: winnerBanner,
            statLabel: t('Accused', '被指认'),
            statValue: names[accusedIdx] || '—',
            awardTitle: wmLastCaught ? t('Master Sleuths', '神探拍档') : t('Silver Tongue', '巧舌如簧'),
            onPlayAgain: () => { round += 1; dealRound(); }
          });
        } else if (act === 'nv-dawn') {
          nvState.claims = buildDawnClaims();
          const shId = Object.keys(nvNightActs).find(k => nvNightActs[k].role === 'shadow');
          const gdId = Object.keys(nvNightActs).find(k => nvNightActs[k].role === 'guard');
          const victimId = shId && nvNightActs[shId].targetId;
          const saved = victimId && gdId && nvNightActs[gdId].targetId === victimId;
          const psLive = wmSeatPlayers();
          const victimName = (psLive.find(p => p.id === victimId) || {}).name || names[1] || t('a villager','一位村民');
          nvDawnGazette = saved
            ? { headline: t('LANTERN GUARD SAVED THE VILLAGE!', '提灯守卫力挽狂澜！'), summary: t(`${victimName} woke up safe after a midnight scare.`, `${victimName} 在午夜惊魂后安然无恙。`), saved: true }
            : { headline: victimId ? t(`WHISPERS OVER ${victimName.toUpperCase()}!`, `村口流传关于 ${victimName} 的流言！`) : t('A QUIET, EERIE DAWN IN THE VILLAGE', '村庄迎来寂静而诡秘的黎明'), summary: t('Study the claims and cast your village vote before dusk.', '仔细倾听证词，在黄昏前投出放逐票。'), saved: false };
          phase = 'discuss';
          sfx(ctx, 'owlGavel');
          hostQuip(ctx, 'suspense', nvDawnGazette.headline, nvDawnGazette.headline);
          render();
          if (liveNv && li.isHost) broadcastWmHost();
          else runBotClueSequence();
        } else if (act === 'back-deal') { phase = 'deal'; sfx(ctx, 'press'); render(); if (liveE01 && li.isHost) broadcastWmHost(); }
        else if (act === 'go-vote') { phase = 'vote'; sfx(ctx, 'press'); render(); if (liveE01 && li.isHost) broadcastWmHost(); }
        else if (act === 'mission-reveal') {
          stopTimer();
          const failed = missionCards.includes('fail');
          phase = 'reveal';
          winnerBanner = failed ? t('Saboteurs Derailed the Mission (+3)', '破坏者得手 (+3)') : t('Mission Passed — Crew Wins (+2)', '任务成功 — 队员胜 (+2)');
          names.forEach((_, i) => { if (failed && roundData.outsiders.has(i)) award(ctx, i, 3); if (!failed && !roundData.outsiders.has(i)) award(ctx, i, 2); });
          sfx(ctx, failed ? 'buzzer' : 'fanfare'); popConfetti(ctx, areaEl); render();
        } else if (act === 'reveal-role') {
          stopTimer();
          setDanger(ctx, 0);
          populateBotVotes(accusedIdx);
          const caught = variant === 'micro_mafia' ? nvState.roleNow[accusedIdx] === 'shadow' : roundData.outsiders.has(accusedIdx);
          wmLastCaught = caught;
          runSuspense(ctx, 'Unmasking the Mole…', '正在揭晓卧底真身…', 540, () => {
            if (tr.isDead()) return;
            phase = 'reveal';
            if (caught) {
              winnerBanner = voice(ctx, 'announcer.E01.verdictWon', 'Case Closed — The Table Caught the Mole.', '结案 — 牌桌成功揪出卧底。');
              names.forEach((_, i) => {
                const bad = variant === 'micro_mafia' ? nvState.roleNow[i] === 'shadow' : roundData.outsiders.has(i);
                if (!bad) award(ctx, i, 2);
              });
              sfx(ctx, 'crowdCheer'); popConfetti(ctx, areaEl); burst(ctx, null, 'gold', { minR: 60 });
              hostQuip(ctx, 'celebrate', 'Brilliant deduction! The Mole never stood a chance.', '精彩推理！卧底插翅难逃。');
            } else {
              winnerBanner = voice(ctx, 'announcer.E01.verdictLost', 'The Mole Walked Free.', '卧底全身而退。');
              names.forEach((_, i) => {
                const bad = variant === 'micro_mafia' ? nvState.roleNow[i] === 'shadow' : roundData.outsiders.has(i);
                if (bad) award(ctx, i, 3);
              });
              sfx(ctx, 'buzzer'); burst(ctx, null, 'crimson', { minR: 60 }); shake(ctx, 6, 260);
              hostQuip(ctx, 'shock', 'The Mole walked right past everyone!', '卧底竟然全身而退了！');
            }
            render();
            // Staggered 150ms ballot stamp slams on verdict cards
            const stampEls = areaEl.querySelectorAll('[data-wm-stamp]');
            stampEls.forEach((el, idx) => {
              tr.setTimeout(() => { el.style.opacity = '1'; sfx(ctx, 'stamp'); }, 150 * (idx + 1), true);
            });
            liveEyesUp(ctx, 'Eyes Up — Verdict Time!', '抬头看大屏 — 裁决揭晓！');
            if (liveE01 && li.isHost) broadcastWmHost();
            else liveSync(ctx, game.slug, { phase: 'reveal', caught, winnerBanner, accused: names[accusedIdx] || '' });
            if (typeof ctx.onRoundEnd === 'function') ctx.onRoundEnd({ variant, caught });
          });
        } else if (act === 'fib-toggle-hide') { fibState.hidden = !fibState.hidden; sfx(ctx, 'press'); render(); }
        else if (act === 'fib-start-vote') { phase = 'vote'; accusedIdx = -1; sfx(ctx, 'press'); render(); }
        else if (act === 'fib-reveal') {
          phase = 'reveal';
          const right = accusedIdx === fibState.fibIdx;
          if (right) { winnerBanner = t('Group spotted the fib! (+2 each)', '大家识破了假话！每人 +2'); names.forEach((_, i) => { if (i !== fibState.teller) award(ctx, i, 2); }); sfx(ctx, 'fanfare'); popConfetti(ctx, areaEl); }
          else { winnerBanner = `${names[fibState.teller]} ${t('fooled the room! (+3)', '成功骗过众人！+3')}`; award(ctx, fibState.teller, 3); sfx(ctx, 'buzzer'); }
          render();
        } else if (act === 'next-round') { round += 1; sfx(ctx, 'spin'); dealRound(); }
      }));
    }

    /* --- V12/V13 Live Multiplayer E01 (word-mole, place-sleuth, night-village, odd-question-out) --- */
    function wmSeatPlayers() {
      return liveSeatPlayers(li, names);
    }

    function heatMeterHtml(votesObj, totalVoters, playersArr) {
      const counts = {};
      Object.values(votesObj || {}).forEach(tid => { counts[tid] = (counts[tid] || 0) + 1; });
      const topEntry = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
      const topName = topEntry ? ((playersArr || []).find(p => p.id === topEntry[0]) || {}).name || '' : '';
      const heatPct = topEntry ? Math.min(100, Math.round((topEntry[1] / Math.max(1, totalVoters)) * 100)) : Math.min(100, Math.round((Object.keys(votesObj || {}).length / Math.max(1, totalVoters)) * 100));
      return `<div class="cl-heat-meter" data-role="heat-meter" style="max-width:560px;margin:10px auto;">
        <div class="cl-soc-between" style="font-size:11.5px;font-weight:800;margin-bottom:4px;"><span>${esc(t('Suspicion Heat','怀疑热度'))}</span><span>${topName ? esc(`${topName} · ${heatPct}%`) : `${heatPct}%`}</span></div>
        <div class="cl-vote-bar" style="height:10px;"><div class="cl-vote-fill" style="width:${Math.max(4, heatPct)}%;background:linear-gradient(90deg,#F4C35C,#D94136);"></div></div>
      </div>`;
    }

    function broadcastWmHost() {
      if (!liveE01 || !li.isHost) return;
      const wp = roundData.wp || {};
      const ps = wmSeatPlayers();
      const priv = {};
      const scArr = scoresOf(ctx, ps.length);
      liveSeq += 1;
      const basePub = {
        variant, phase, round,
        players: ps.map((p, idx) => ({ id: p.id, name: p.name, score: Number(scArr[idx] || 0) })),
        peekedIds: Array.from(wmPeekedIds),
        voteLockedIds: Object.keys(wmVoteMap)
      };

      if (livePs) {
        const loc = roundData.loc || { name: 'Library' };
        const locs16 = psLocs16.map(l => l.name);
        ps.forEach((p, idx) => {
          const isSpy = roundData.outsiders.has(idx);
          priv[p.id] = isSpy
            ? { isSpy: true, location: null, role: 'Location Spy', locations16: locs16 }
            : { isSpy: false, location: loc.name, role: (roundData.rolePool && roundData.rolePool[idx % roundData.rolePool.length]) || 'Citizen' };
        });
        basePub.locations16 = locs16;
        basePub.spyGuessed = !!psSpyGuess;
        basePub.reveal = phase === 'reveal' ? {
          caught: wmLastCaught,
          winnerBanner,
          location: loc.name,
          spyGuess: psSpyGuess,
          roles: ps.map((p, idx) => ({ id: p.id, name: p.name, isSpy: roundData.outsiders.has(idx) })),
          votes: wmVoteMap
        } : null;
      } else if (liveNv) {
        ps.forEach((p, idx) => {
          const rawR = nvState.origRoles[idx] || 'villager';
          const role = rawR === 'medic' ? 'guard' : (rawR === 'robber' ? 'villager' : rawR);
          priv[p.id] = { role, seerResult: nvSeerResults[p.id] || null };
        });
        basePub.nightActedIds = Object.keys(nvNightActs);
        basePub.dawnGazette = (phase !== 'deal' && phase !== 'night') ? nvDawnGazette : null;
        basePub.clues = wmPublicClues.slice();
        basePub.reveal = phase === 'reveal' ? {
          caught: wmLastCaught,
          winnerBanner,
          roles: ps.map((p, idx) => ({ id: p.id, name: p.name, role: nvState.roleNow[idx] === 'medic' ? 'guard' : nvState.roleNow[idx] })),
          votes: wmVoteMap
        } : null;
      } else if (liveIns) {
        ps.forEach((p, idx) => {
          const role = idx === insMasterIdx ? 'master' : (idx === insInsiderIdx ? 'insider' : 'common');
          priv[p.id] = { role, word: (role === 'master' || role === 'insider') ? insSecretWord : null };
        });
        basePub.qaLog = insQA.slice(-12);
        basePub.timerLeft = timerLeft;
        basePub.guessedRight = insGuessedRight;
        basePub.reveal = phase === 'reveal' ? { caught: wmLastCaught, winnerBanner, secretWord: insSecretWord, insiderName: names[insInsiderIdx] || '', votes: wmVoteMap } : null;
      } else if (liveOq) {
        const oddQ = roundData.oddQ || { majority: '', decoy: '' };
        ps.forEach((p, idx) => {
          const isOdd = roundData.outsiders.has(idx);
          priv[p.id] = { question: isOdd ? oddQ.decoy : oddQ.majority };
        });
        basePub.mainQuestion = (phase === 'discuss' || phase === 'vote' || phase === 'reveal') ? oddQ.majority : null;
        basePub.answers = Object.values(oqAnswerMap);
        basePub.answerLockedIds = Object.keys(oqAnswerMap);
        basePub.reveal = phase === 'reveal' ? {
          caught: wmLastCaught,
          winnerBanner,
          decoyQuestion: oddQ.decoy,
          roles: ps.map((p, idx) => ({ id: p.id, name: p.name, isOdd: roundData.outsiders.has(idx) })),
          votes: wmVoteMap
        } : null;
      } else {
        ps.forEach((p, idx) => {
          const isOut = roundData.outsiders.has(idx);
          priv[p.id] = { word: isOut ? wp.decoy : wp.majority, category: wp.category, isMole: isOut };
        });
        basePub.category = wp.category || '';
        basePub.clues = wmPublicClues.slice();
        basePub.reveal = phase === 'reveal' ? {
          caught: wmLastCaught,
          winnerBanner,
          majority: wp.majority,
          decoy: wp.decoy,
          roles: ps.map((p, idx) => ({ id: p.id, name: p.name, isMole: roundData.outsiders.has(idx) })),
          votes: wmVoteMap
        } : null;
      }
      liveBroadcast(ctx, game, liveSeq, basePub, priv);
    }

    function renderWmRemoteView() {
      const st = wmRemoteState || { variant, phase: 'deal', round: 1, players: wmSeatPlayers(), peekedIds: [], clues: [], voteLockedIds: [], reveal: null, locations16: [], answers: [] };
      const vMode = st.variant || variant;
      const psList = st.players || [];
      if (li.isTv || li.isAudience) {
        const titleStr = vMode === 'location_spy' ? t('PLACE SLEUTH','地点潜踪') : vMode === 'micro_mafia' ? t('NIGHT VILLAGE','月夜村庄') : vMode === 'odd_question' ? t('ODD QUESTION OUT','异题出局') : vMode === 'timed_insider' ? t('CLOCKWORK SPY','发条间谍') : t('WORD MOLE','词海卧底');
        let body = `<div style="text-align:center;"><span class="cl-badge">${esc(`${titleStr} · ${t(`ROUND ${st.round || 1}`,`第 ${st.round || 1} 轮`)}`)}</span>`;
        if (vMode === 'timed_insider') {
          body += `<h2 style="font-family:var(--font-display,Fraunces,Georgia,serif);font-size:clamp(24px,3.2vw,38px);margin:10px 0;">${esc(st.phase === 'vote' ? t('Word Found! Unmask the Clockwork Insider!','猜中词语！揪出发条内鬼！') : st.phase === 'reveal' && st.reveal ? st.reveal.winnerBanner : t('Ask Yes/No Questions Before Time Runs Out!','在倒计时结束前提问猜词！'))}</h2>`;
          if ((st.qaLog || []).length) body += `<div class="cl-dossier-card" style="max-width:740px;margin:12px auto;padding:14px;text-align:left;">${st.qaLog.map(q => `<div style="padding:6px 4px;border-bottom:1px dashed rgba(29,23,18,0.16);display:flex;justify-content:space-between;"><span><strong>${esc(q.name)}:</strong> ${esc(q.q)}</span><span class="cl-badge" style="background:${q.ans === 'yes' ? '#10B981' : q.ans === 'close' ? '#D97706' : q.ans === 'no' ? '#D94136' : '#64748B'};color:#FFFFFF;">${esc(q.ans ? q.ans.toUpperCase() : '?')}</span></div>`).join('')}</div>`;
          if (st.phase === 'reveal' && st.reveal) body += `<div class="cl-verdict-card" style="max-width:720px;margin:12px auto;"><h3>${esc(st.reveal.winnerBanner)}</h3><p>${esc(t('Word: ','秘密词：'))}<strong>${esc(st.reveal.secretWord)}</strong> · ${esc(t('Insider: ','内鬼：'))}<strong>${esc(st.reveal.insiderName)}</strong></p></div>`;
        } else if (vMode === 'location_spy') {
          body += `<h2 style="font-family:var(--font-display,Fraunces,Georgia,serif);font-size:clamp(24px,3.2vw,38px);margin:10px 0;">${esc(st.phase === 'deal' ? t('Check your phone for your secret location!','请看手机上的私密地点！') : st.phase === 'reveal' && st.reveal ? st.reveal.winnerBanner : t('Question the room — spot the Location Spy!','互相提问 — 揪出地点间谍！'))}</h2>`;
          body += `<div class="cl-locations-grid-16" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;max-width:780px;margin:12px auto;">${(st.locations16 || []).map(nm => `<div class="cl-dossier-card" style="padding:10px 6px;font-weight:800;font-size:13px;${st.phase === 'reveal' && st.reveal && st.reveal.location === nm ? 'border:2.5px solid #10B981;background:#ECFDF5;' : ''}">${esc(nm)}</div>`).join('')}</div>`;
          if (st.phase === 'reveal' && st.reveal) body += heatMeterHtml(st.reveal.votes, psList.length, psList);
        } else if (vMode === 'micro_mafia') {
          body += `<h2 style="font-family:var(--font-display,Fraunces,Georgia,serif);font-size:clamp(24px,3.2vw,38px);margin:10px 0;">${esc(st.phase === 'night' ? t('Night Falls — Act Silently on Your Phone','月夜降临 — 请在手机上秘密行动') : st.phase === 'deal' ? t('Check Your Secret Tarot Role','请查看你的私密塔罗身份') : st.phase === 'vote' ? t('Cast Your Village Vote!','请投出村庄放逐票！') : (st.reveal && st.reveal.winnerBanner) || t('Dawn Has Broken','黎明已至'))}</h2>`;
          if (st.dawnGazette) body += `<div class="cl-village-dawn-gazette cl-dossier-card" style="max-width:720px;margin:12px auto;padding:18px;text-align:center;"><span class="cl-dossier-stamp">${esc(t('MORNING VILLAGE GAZETTE','村庄晨报'))}</span><h3 style="margin:8px 0 4px;font-size:24px;">${esc(st.dawnGazette.headline)}</h3><p style="margin:0;color:#4A3F35;">${esc(st.dawnGazette.summary)}</p></div>`;
          if (st.phase === 'reveal' && st.reveal) body += `<div class="cl-verdict-card" style="max-width:720px;margin:12px auto;">${(st.reveal.roles || []).map(r => `<span class="cl-pill" style="margin:4px;">${esc(r.name)}: ${esc(r.role)}</span>`).join('')}</div>`;
        } else if (vMode === 'odd_question') {
          body += `<h2 style="font-family:var(--font-display,Fraunces,Georgia,serif);font-size:clamp(24px,3.2vw,38px);margin:10px 0;">${esc(st.mainQuestion || t('Answer your private question on your phone!','请在手机上回答你的私密问题！'))}</h2>`;
          if ((st.answers || []).length) body += `<div class="cl-soc-grid" style="max-width:780px;margin:12px auto;">${st.answers.map(a => `<div class="cl-dossier-card" style="padding:12px;"><strong>${esc(a.name)}</strong><div style="margin-top:4px;font-size:15px;">“${esc(a.text)}”</div></div>`).join('')}</div>`;
          if (st.phase === 'reveal' && st.reveal) body += `<div class="cl-verdict-card" style="max-width:720px;margin:12px auto;"><h3>${esc(st.reveal.winnerBanner)}</h3><p>${esc(t('Odd Question: ','异题：'))}<strong>${esc(st.reveal.decoyQuestion)}</strong></p></div>`;
        } else {
          const pubClues = st.clues || [];
          body += `<h2 style="font-family:var(--font-display,Fraunces,Georgia,serif);font-size:clamp(26px,3.6vw,42px);margin:10px 0;">${esc(st.phase === 'deal' ? t('Check your phone for your secret word!', '请看手机上的私密词语！') : st.phase === 'discuss' ? t('Live Clues From the Table', '全场实时线索') : st.phase === 'vote' ? t('Cast Your Votes on Your Phone!', '请在手机上投票！') : (st.reveal && st.reveal.winnerBanner) || t('Verdict Revealed!', '裁决揭晓！'))}</h2>`;
          if (st.phase === 'vote') body += heatMeterHtml(Object.fromEntries((st.voteLockedIds || []).map(id => [id, '_'])), psList.length, psList);
          if (pubClues.length) body += `<div class="cl-dossier-card" style="padding:16px;text-align:left;max-width:720px;margin:12px auto;">${pubClues.map(c => `<div style="padding:8px 4px;border-bottom:1px dashed rgba(29,23,18,0.18);font-size:18px;"><strong>${esc(c.name)}:</strong> “${esc(c.text)}”</div>`).join('')}</div>`;
          if (st.phase === 'reveal' && st.reveal) body += heatMeterHtml(st.reveal.votes, psList.length, psList) + `<div class="cl-verdict-card" style="max-width:760px;margin:14px auto;"><h3>${esc(st.reveal.winnerBanner)}</h3><p>${esc(t('Majority: ','平民词：'))}<strong>${esc(st.reveal.majority)}</strong> · ${esc(t('Decoy: ','卧底词：'))}<strong>${esc(st.reveal.decoy)}</strong></p></div>`;
        }
        body += `<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:14px 0;">${psList.map(p => `<span class="cl-pill">${esc(p.name)} ${(st.peekedIds || []).includes(p.id) || (st.nightActedIds || []).includes(p.id) || (st.answerLockedIds || []).includes(p.id) ? '✓' : '…'}${(st.voteLockedIds || []).includes(p.id) ? ' · ✓' : ''}</span>`).join('')}</div></div>`;
        const wmRows = psList.slice().sort((a, b) => (Number(b.score || 0) - Number(a.score || 0)));
        const wmRail = `<div class="cl-rail-block"><div class="cl-rail-title" style="margin-bottom:8px;">${esc(t('Detective Table', '侦探积分榜'))}</div>${wmRows.map((p, ri) => `<div class="cl-podium-row"><span class="cl-podium-rank">#${ri + 1}</span><span style="flex:1;font-weight:700;">${esc(p.name)}</span><span class="cl-podium-pts">${Number(p.score || 0)}</span></div>`).join('')}</div>`;
        areaEl.innerHTML = arenaWrap(body, wmRail, ctx, game);
        return;
      }

      // Phone Controller view
      let ctrlBody = '';
      if (vMode === 'timed_insider') {
        const myRole = (wmPrivate && wmPrivate.role) || 'common';
        const myWord = (wmPrivate && wmPrivate.word) || null;
        ctrlBody += `<div class="cl-dossier-card" data-role="private-word-card" style="padding:18px;text-align:center;" data-action="wm-toggle-peek">
          <div style="font-size:11px;font-weight:800;color:#9B2C2C;">${esc(t('PRIVATE ROLE','私密身份'))}</div>
          <div style="font-size:24px;font-weight:900;margin:8px 0;color:#1D1712;">${wmPeekOpen ? esc(myRole.toUpperCase()) : esc(t('TAP TO PEEK','点击偷看'))}</div>
          ${wmPeekOpen && myWord ? `<span class="cl-badge" style="background:#0F3D34;color:#FAF5EC;">${esc(myWord)}</span>` : ''}
        </div>`;
        if (st.phase === 'discuss') {
          if (myRole === 'master') ctrlBody += `<div class="cl-soc-row"><button type="button" class="cl-btn cl-btn-primary" data-ins-ctrl-ans="yes">${esc(t('Yes','是'))}</button><button type="button" class="cl-btn cl-btn-danger" data-ins-ctrl-ans="no">${esc(t('No','否'))}</button><button type="button" class="cl-btn cl-btn-gold" data-ins-ctrl-ans="close">${esc(t('Close','接近'))}</button></div>`;
          else ctrlBody += `<div class="cl-soc-row"><input id="insCtrlQ" class="cl-input" type="text" placeholder="${esc(t('Ask Yes/No question…','提一个是/否问题…'))}" style="flex:1;min-height:46px;"/><button type="button" class="cl-btn cl-btn-primary" data-action="ins-ctrl-ask">${esc(t('Ask','提问'))}</button></div><div class="cl-soc-row"><input id="insCtrlG" class="cl-input" type="text" placeholder="${esc(t('Guess word…','猜出秘密词…'))}" style="flex:1;min-height:46px;"/><button type="button" class="cl-btn cl-btn-gold" data-action="ins-ctrl-guess">${esc(t('Guess','猜词'))}</button></div>`;
        } else if (st.phase === 'vote') {
          ctrlBody += avatarVoteGridHtml(li, ctx, { players: psList, myId: li.myId, excludeSelf: true, pickedId: wmVotedId });
        }
      } else if (vMode === 'location_spy') {
        const isSpy = !!(wmPrivate && wmPrivate.isSpy);
        ctrlBody += `<div class="cl-dossier-card" data-role="private-word-card" style="padding:18px;text-align:center;" data-action="wm-toggle-peek">
          <div style="font-size:11px;font-weight:800;color:#9B2C2C;">${esc(t('PRIVATE DOSSIER — DO NOT SHOW','私密档案 — 切勿示人'))}</div>
          <div style="font-size:26px;font-weight:900;margin:10px 0;color:#1D1712;">${wmPeekOpen ? esc(isSpy ? t('YOU ARE THE SPY!','你是地点间谍！') : (wmPrivate && wmPrivate.location) || '…') : esc(t('TAP TO PEEK','点击偷看'))}</div>
          ${wmPeekOpen && wmPrivate && !isSpy ? `<span class="cl-badge" style="background:#0F3D34;color:#FAF5EC;">${esc(wmPrivate.role || '')}</span>` : ''}
        </div>`;
        if (isSpy && st.phase !== 'reveal') {
          ctrlBody += `<div class="cl-panel"><strong style="display:block;margin-bottom:6px;">${esc(t('Spy Panic Button — Guess Location','间谍盲猜地点'))}</strong><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;">${((wmPrivate && wmPrivate.locations16) || st.locations16 || []).map(nm => `<button type="button" class="cl-chip" data-ps-guess="${esc(nm)}" style="min-height:42px;">${esc(nm)}</button>`).join('')}</div></div>`;
        }
        if (st.phase === 'vote') ctrlBody += avatarVoteGridHtml(li, ctx, { players: psList, myId: li.myId, excludeSelf: true, pickedId: wmVotedId });
        if (st.phase === 'reveal' && st.reveal) ctrlBody += `<div class="cl-verdict-card"><h3>${esc(st.reveal.winnerBanner)}</h3><p>${esc(t('Location: ','地点：'))}<strong>${esc(st.reveal.location)}</strong></p></div>`;
      } else if (vMode === 'micro_mafia') {
        const myRole = (wmPrivate && wmPrivate.role) || 'villager';
        ctrlBody += `<div class="cl-tarot-card" data-role="private-word-card" style="padding:18px;text-align:center;" data-action="wm-toggle-peek">
          <div style="font-size:11px;font-weight:800;color:#93C5FD;">${esc(t('YOUR SECRET ROLE','你的秘密身份'))}</div>
          <div style="font-size:28px;font-weight:900;margin:8px 0;">${wmPeekOpen ? esc(myRole.toUpperCase()) : esc(t('TAP TO PEEK','点击偷看'))}</div>
          ${wmPrivate && wmPrivate.seerResult ? `<div class="cl-badge" style="background:#F4C35C;color:#181123;margin-top:6px;">${esc(t('Seer: ','先知结果：'))}${esc(wmPrivate.seerResult)}</div>` : ''}
        </div>`;
        if (st.phase === 'night') {
          const nLbl = myRole === 'shadow' ? t('Pick a night target','选择暗影目标') : myRole === 'seer' ? t('Inspect a villager','查验一名玩家') : myRole === 'guard' ? t('Shield an ally','守护一名同伴') : t('Tap a silent decoy','点击保持静默');
          ctrlBody += `<p style="font-weight:800;margin:4px 0;">${esc(nLbl)}</p>` + avatarVoteGridHtml(li, ctx, { players: psList, myId: li.myId, excludeSelf: true, pickedId: nvActionTarget });
        } else if (st.phase === 'vote') {
          ctrlBody += avatarVoteGridHtml(li, ctx, { players: psList, myId: li.myId, excludeSelf: true, pickedId: wmVotedId });
        } else if (st.phase === 'reveal' && st.reveal) {
          ctrlBody += `<div class="cl-verdict-card"><h3>${esc(st.reveal.winnerBanner)}</h3></div>`;
        }
      } else if (vMode === 'odd_question') {
        const myQ = (wmPrivate && wmPrivate.question) || '…';
        ctrlBody += `<div class="cl-dossier-card" data-role="private-word-card" style="padding:18px;text-align:center;">
          <div style="font-size:11px;font-weight:800;color:#9B2C2C;">${esc(t('YOUR PRIVATE QUESTION','你的私密问题'))}</div>
          <div style="font-size:19px;font-weight:900;margin:8px 0;color:#1D1712;">${esc(myQ)}</div>
        </div>`;
        if (st.phase === 'deal' || st.phase === 'discuss') {
          ctrlBody += `<div class="cl-soc-row"><input id="oqCtrlIn" class="cl-input" type="text" value="${esc(oqAnsDraft)}" style="flex:1;min-height:50px;" placeholder="${esc(t('Your honest answer…','写下你的回答…'))}"/><button type="button" class="cl-btn cl-btn-gold cl-btn-3d" data-action="oq-send-ans" style="min-height:50px;">${esc(t('Send','发送'))}</button></div>`;
        } else if (st.phase === 'vote') {
          ctrlBody += avatarVoteGridHtml(li, ctx, { players: psList, myId: li.myId, excludeSelf: true, pickedId: wmVotedId });
        } else if (st.phase === 'reveal' && st.reveal) {
          ctrlBody += `<div class="cl-verdict-card"><h3>${esc(st.reveal.winnerBanner)}</h3><p>${esc(t('Odd Question: ','异题：'))}<strong>${esc(st.reveal.decoyQuestion)}</strong></p></div>`;
        }
      } else {
        const privWord = wmPrivate && wmPrivate.word ? wmPrivate.word : '…';
        const privCat = wmPrivate && wmPrivate.category ? wmPrivate.category : '';
        ctrlBody += `<div class="cl-dossier-card" data-role="private-word-card" style="padding:22px 16px;cursor:pointer;text-align:center;" data-action="wm-toggle-peek">
          <div style="font-size:11px;font-weight:800;letter-spacing:0.12em;color:#9B2C2C;">${esc(t('YOUR PRIVATE WORD — DO NOT SHOW', '你的私密词语 — 切勿示人'))}</div>
          <div style="font-size:30px;font-weight:900;margin:12px 0;color:#1D1712;">${wmPeekOpen ? esc(privWord) : esc(t('TAP TO PEEK', '点击偷看'))}</div>
          ${wmPeekOpen && privCat ? `<span class="cl-badge" style="background:#0F3D34;color:#FAF5EC;">${esc(privCat)}</span>` : ''}
        </div>`;
        if (st.phase === 'discuss') ctrlBody += `<div class="cl-soc-row"><input id="wmCtrlClue" class="cl-input" type="text" value="${esc(wmClueDraft)}" style="flex:1;min-height:52px;" placeholder="${esc(t('Write one subtle clue…','写下你的微妙线索…'))}"/><button type="button" class="cl-btn cl-btn-gold cl-btn-3d" style="min-height:52px;" data-action="wm-send-clue">${esc(t('Send Clue','发送线索'))}</button></div>`;
        else if (st.phase === 'vote') ctrlBody += avatarVoteGridHtml(li, ctx, { players: psList, myId: li.myId, excludeSelf: true, pickedId: wmVotedId });
        else if (st.phase === 'reveal' && st.reveal) ctrlBody += `<div class="cl-verdict-card"><h3>${esc(st.reveal.winnerBanner)}</h3><p>${esc(t('Majority: ','平民词：'))}<strong>${esc(st.reveal.majority)}</strong> · ${esc(t('Decoy: ','卧底词：'))}<strong>${esc(st.reveal.decoy)}</strong></p></div>`;
      }
      areaEl.innerHTML = arenaWrap(ctrlShellHtml(li, ctx, game.name, st.phase, `<div style="display:grid;gap:12px;">${ctrlBody}</div>`), '', ctx, game);

      areaEl.querySelector('[data-action="wm-toggle-peek"]')?.addEventListener('click', () => {
        wmPeekOpen = !wmPeekOpen; sfx(ctx, 'waxCrack');
        if (wmPeekOpen) liveSendInput(ctx, game, 'peeked', {});
        renderWmRemoteView();
      });
      const ci = areaEl.querySelector('#wmCtrlClue');
      if (ci) ci.addEventListener('input', () => { wmClueDraft = ci.value; });
      areaEl.querySelector('[data-action="wm-send-clue"]')?.addEventListener('click', () => {
        const val = (areaEl.querySelector('#wmCtrlClue')?.value || wmClueDraft || '').trim();
        if (!val) return;
        wmClueDraft = ''; liveSendInput(ctx, game, 'submit_clue', { text: val });
        sfx(ctx, 'stamp'); renderWmRemoteView();
      });
      const oi = areaEl.querySelector('#oqCtrlIn');
      if (oi) oi.addEventListener('input', () => { oqAnsDraft = oi.value; });
      areaEl.querySelector('[data-action="oq-send-ans"]')?.addEventListener('click', () => {
        const val = (areaEl.querySelector('#oqCtrlIn')?.value || oqAnsDraft || '').trim();
        if (!val) return;
        oqAnsDraft = ''; liveSendInput(ctx, game, 'submit_answer', { text: val });
        sfx(ctx, 'stamp'); renderWmRemoteView();
      });
      areaEl.querySelectorAll('[data-ps-guess]').forEach(b => b.addEventListener('click', () => {
        liveSendInput(ctx, game, 'spy_guess_location', { location: b.getAttribute('data-ps-guess') });
        sfx(ctx, 'owlGavel'); renderWmRemoteView();
      }));
      areaEl.querySelectorAll('[data-ins-ctrl-ans]').forEach(b => b.addEventListener('click', () => {
        liveSendInput(ctx, game, 'insider_answer', { ans: b.getAttribute('data-ins-ctrl-ans') });
        sfx(ctx, 'press');
      }));
      areaEl.querySelector('[data-action="ins-ctrl-ask"]')?.addEventListener('click', () => {
        const val = (areaEl.querySelector('#insCtrlQ')?.value || '').trim();
        if (val) { liveSendInput(ctx, game, 'insider_ask', { q: val }); sfx(ctx, 'press'); }
      });
      areaEl.querySelector('[data-action="ins-ctrl-guess"]')?.addEventListener('click', () => {
        const val = (areaEl.querySelector('#insCtrlG')?.value || '').trim();
        if (val) { liveSendInput(ctx, game, 'insider_guess', { word: val }); sfx(ctx, 'stamp'); }
      });
      areaEl.querySelectorAll('[data-vote-player]').forEach(b => b.addEventListener('click', () => {
        const tid = b.getAttribute('data-vote-player');
        if (vMode === 'micro_mafia' && st.phase === 'night') {
          nvActionTarget = tid; liveSendInput(ctx, game, 'night_action', { targetId: tid });
        } else {
          wmVotedId = tid; liveSendInput(ctx, game, 'cast_vote', { targetId: tid });
        }
        sfx(ctx, 'stamp'); renderWmRemoteView();
      }));
    }

    if (liveE01) {
      tr.onLive('stage_sync', (ev) => {
        if (!ev || (ev.gameId !== game.slug && ev.slug !== game.slug) || li.isHost) return;
        wmRemoteState = ev.state || ev.publicPatch || wmRemoteState;
        if (ev.privateState !== undefined) wmPrivate = ev.privateState;
        renderWmRemoteView();
      }, ctx);
      if (li.isHost) {
        tr.onLive('controller_input', (ev) => {
          if (!ev || ev.gameId !== game.slug) return;
          if (ev.action === 'peeked' && ev.fromId) { wmPeekedIds.add(ev.fromId); broadcastWmHost(); render(); }
          else if (ev.action === 'submit_clue' && ev.payload && ev.payload.text) {
            const tx = String(ev.payload.text).slice(0, 80);
            wmPublicClues.push({ fromId: ev.fromId, name: ev.fromName, text: tx });
            const pIdx = seatIndex(ctx, names, ev);
            if (pIdx >= 0 && !clueEntries.some(c => c.playerIdx === pIdx)) clueEntries.push({ playerIdx: pIdx, name: ev.fromName, text: tx });
            broadcastWmHost(); render();
          } else if (ev.action === 'submit_answer' && ev.fromId && ev.payload && ev.payload.text) {
            const tx = String(ev.payload.text).slice(0, 80);
            oqAnswerMap[ev.fromId] = { fromId: ev.fromId, name: ev.fromName, text: tx };
            const pIdx = seatIndex(ctx, names, ev);
            if (pIdx >= 0) oddAnswers[pIdx] = tx;
            broadcastWmHost(); render();
          } else if (ev.action === 'spy_guess_location' && ev.payload && ev.payload.location) {
            psSpyGuess = String(ev.payload.location).slice(0, 60);
            const hit = roundData.loc && normText(psSpyGuess) === normText(roundData.loc.name);
            wmLastCaught = !hit;
            phase = 'reveal';
            winnerBanner = hit ? t(`Spy nailed ${roundData.loc.name}! Spy Wins!`,`间谍猜中 ${roundData.loc.name}！间谍胜！`) : t(`Spy guessed ${psSpyGuess} — Wrong! Crew Wins!`,`间谍猜错 ${psSpyGuess}！市民胜！`);
            sfx(ctx, hit ? 'buzzer' : 'crowdCheer');
            broadcastWmHost(); render();
          } else if (ev.action === 'night_action' && ev.fromId && ev.payload && ev.payload.targetId) {
            const ps = wmSeatPlayers();
            const fromIdx = ps.findIndex(p => p.id === ev.fromId);
            const targetObj = ps.find(p => p.id === ev.payload.targetId);
            const targetIdx = ps.findIndex(p => p.id === ev.payload.targetId);
            const rawR = fromIdx >= 0 ? nvState.origRoles[fromIdx] : 'villager';
            const role = rawR === 'medic' ? 'guard' : rawR;
            nvNightActs[ev.fromId] = { role, targetId: ev.payload.targetId };
            if (role === 'seer' && targetIdx >= 0) {
              nvSeerResults[ev.fromId] = `${targetObj ? targetObj.name : '?'}: ${nvState.origRoles[targetIdx] === 'shadow' ? t('SHADOW!','暗影！') : t('Innocent','好人')}`;
            }
            broadcastWmHost(); render();
          } else if (ev.action === 'insider_ask' && ev.payload && ev.payload.q) {
            insQA.push({ name: ev.fromName || 'P', q: String(ev.payload.q).slice(0, 80), ans: '' });
            broadcastWmHost(); render();
          } else if (ev.action === 'insider_answer' && ev.payload && ev.payload.ans) {
            const pend = insQA.slice().reverse().find(q => !q.ans);
            if (pend) pend.ans = String(ev.payload.ans).slice(0, 12);
            broadcastWmHost(); render();
          } else if (ev.action === 'insider_guess' && ev.payload && ev.payload.word) {
            const g = String(ev.payload.word).slice(0, 48);
            if (normText(g) === normText(insSecretWord)) { insGuessedRight = true; stopTimer(); phase = 'vote'; }
            else insQA.push({ name: ev.fromName || 'P', q: `${t('Guess: ','猜测：')}${g}`, ans: 'no' });
            broadcastWmHost(); render();
          } else if (ev.action === 'vote_player' && ev.fromId && ev.payload && ev.payload.targetId) {
            wmVoteMap[ev.fromId] = ev.payload.targetId;
            broadcastWmHost(); render();
          } else if (ev.action === 'cast_vote' && ev.fromId && ev.payload && ev.payload.targetId) {
            wmVoteMap[ev.fromId] = ev.payload.targetId;
            broadcastWmHost(); render();
          }
        }, ctx);
      }
      if (!li.isHost && li.lv && typeof li.lv.getLastStageSync === 'function') {
        const cached = li.lv.getLastStageSync(game.slug);
        if (cached) { wmRemoteState = cached.state || cached.publicPatch || null; wmPrivate = cached.privateState || null; }
        renderWmRemoteView();
        return () => { setDanger(ctx, 0); tr.cleanup(); };
      }
    }

    bindHostControlEvent(tr, (ev) => {
      if (ev.action !== 'timer_boost') return;
      if (ev.skipRound) { dealRound(); if (liveE01 && li.isHost) broadcastWmHost(); return; }
      if (typeof ev.deltaSec === 'number' && ev.deltaSec > 0) {
        timerLeft = Math.min(600, timerLeft + ev.deltaSec);
        const ringEl = areaEl.querySelector('[data-role="e01-timer-ring"]');
        if (ringEl) ringEl.innerHTML = timerRingSvg(timerLeft, Math.max(baseTimer, timerLeft), '#F4C35C');
      }
      if (ev.paused === true && timerRunning) { stopTimer(); render(); }
      else if (ev.paused === false && !timerRunning && timerLeft > 0) { toggleTimer(); }
    });

    dealRound();
    if (liveE01 && li.isHost) broadcastWmHost();
    return () => {
      if (variant === 'word_pair' && typeof window !== 'undefined' && window.__CL_ACTIVE_PRINT_PAYLOAD__ && window.__CL_ACTIVE_PRINT_PAYLOAD__.type === 'word-mole') {
        window.__CL_ACTIVE_PRINT_PAYLOAD__ = null;
      }
      setDanger(ctx, 0); tr.cleanup();
    };
  };

  /* ==========================================================================
   * ENGINE E02 — Comedy Club Prompts & Voting (12 games)
   * Uses real ctx.decks.botReplyMap + houseLine panic button + VS starburst
   * + animated avatar ballot stamps + 6 illustrated Caption Clash comic panels.
   * ========================================================================== */
  window.CL_ENGINES['E02'] = function (areaEl, game, ctx) {
    ensureFlipStyles();
    const tr = createTracker();
    const t = ctx.t;
    const esc = ctx.esc;
    const variant = (game.engineConfig && game.engineConfig.variant) || 'bluff_trivia';
    const names = playersOf(ctx);
    const totalRounds = Number(ruleVal(ctx, 'rounds', 3)) || 3;
    const roundTimerSec = Number(ruleVal(ctx, 'timer', (game.engineConfig && game.engineConfig.timerSeconds) || 45)) || 45;

    let round = 1;
    let phase = 'submit';
    let promptObj = null;
    let entries = [];
    let ballotOrder = [];
    let voterPicks = {};
    let currentVoter = 0;
    let storyLines = [];
    let duelPair = [0, 1];
    let duelQueue = [];
    let pollCounts = {};
    let binaryChoice = { a: 0, b: 0 };
    let dilemmaRoundId = '';
    let authorGuesses = {};
    let oracleIdx = 0;
    let oraclePick = '';
    let resultNote = '';
    let draftText = '';
    let timerLeft = roundTimerSec;
    let timerId = null;
    let paused = false;
    let stampedCount = 0;
    let e02BluffFools = 0;

    let asyncIncoming = ctx.activeAsync && ctx.activeAsync.slug === game.slug && ctx.activeAsync.boardState ? ctx.activeAsync : null;
    function lookupBotBank() {
      const zh = isZh(ctx);
      const map = (ctx.decks && ctx.decks.botReplyMap) || {};
      const mapZh = (ctx.decks && ctx.decks.botReplyMapZh) || {};
      if (variant === 'bluff_trivia' && promptObj && promptObj.q) {
        const entry = map.bluff && map.bluff[promptObj.q];
        return {
          houseLine: (zh && promptObj.houseLine) || (entry && entry.houseLine) || promptObj.houseLine || (promptObj.decoys && promptObj.decoys[0]) || t('Pocket Alpaca', '袖珍羊驼'),
          botReplies: (zh && Array.isArray(promptObj.decoys) && promptObj.decoys.length) ? promptObj.decoys : ((entry && entry.botReplies) || promptObj.decoys || [t('Desert Quokka','沙漠短尾矮袋鼠'), t('Royal Penguin','皇家企鹅'), t('Tiny Walrus','迷你海象'), t('Golden Badger','金毛獾')])
        };
      }
      const key = variant === 'pitch_vote' ? 'pitch' : variant === 'excuse_vote' ? 'excuse' : variant === 'acronym_vote' ? 'acronym' : 'wit';
      const pText = promptObj && (promptObj.text || promptObj.q);
      if (zh && pText && mapZh[pText]) {
        const zEntry = mapZh[pText];
        if (Array.isArray(zEntry) && zEntry.length) return { houseLine: zEntry[0], botReplies: zEntry };
        if (zEntry && Array.isArray(zEntry.botReplies) && zEntry.botReplies.length) {
          return { houseLine: zEntry.houseLine || zEntry.botReplies[0], botReplies: zEntry.botReplies };
        }
      }
      const entry = map[key] && pText ? map[key][pText] : null;
      if (entry) return entry;
      if (variant === 'acronym_vote' && promptObj && promptObj.text) {
        const L = promptObj.text.split('');
        return {
          houseLine: L.map(ch => ({ B:'Biscuits', R:'Raccoons', S:'Snacks', T:'Tacos', A:'Avocados', C:'Carrots', D:'Donuts', E:'Eagles', F:'Falcons', G:'Giraffes', H:'Hamsters', L:'Llamas', M:'Muffins', N:'Noodles', O:'Otters', P:'Pickles', W:'Waffles' }[ch] || 'Sparks')).join(' '),
          botReplies: ['Always Bringing Cookies', 'Better Remember Breakfast', 'Bold Robots Cheer', 'Cozy Llamas Snack']
        };
      }
      const FALLBACK_BANKS = {
        pitch: {
          houseLine: t('Includes a lifetime guarantee and two confused pigeons.', '附赠终身保修和两只一脸懵的鸽子。'),
          botReplies: [t('Battery lasts until your next nap.', '续航撑到你下次午睡。'), t('Pocket-sized, dishwasher safe, weirdly polite.', '口袋大小，可进洗碗机，还很有礼貌。'), t('Pairs effortlessly with sweatpants and confidence.', '搭配卫裤和自信心效果绝佳。'), t('Pre-order now for an extra mystery button.', '现在预订多送一个神秘按钮。'), t('Rated five stars by three sleepy neighbors.', '三位犯困的邻居一致五星好评。'), t('Fits in any carry-on and sparks mild debate.', '塞得进登机箱，还能引发热烈讨论。')]
        },
        excuse: {
          houseLine: t('My calendar app switched itself to vacation time.', '日历软件自己切换到了度假模式。'),
          botReplies: [t('A duck staged a peaceful protest in the crosswalk.', '一只鸭子在斑马线和平静坐了十分钟。'), t('My toast popped up and demanded an encore.', '烤面包弹出后居然要求再来一曲。'), t('I took a shortcut that turned into a scenic tour.', '我抄了条近路，结果变成环城观光。'), t('My umbrella refused to fold in front of strangers.', '雨伞在陌生人面前死活不肯收起来。'), t('GPS insisted my driveway was a toll bridge.', '导航坚称我家车道是收费大桥。'), t('The elevator stopped at every floor to build suspense.', '电梯每层都停，主打一个制造悬念。')]
        },
        wit: {
          houseLine: t('Quietly impressive until someone brings out a camera.', '平时挺像样，一掏相机就破功。'),
          botReplies: [t('Powered entirely by iced coffee and optimism.', '完全靠冰美式和盲目乐观驱动。'), t('Looks official enough to skip the line.', '看起来够专业，应该能免排队。'), t('Half genius idea, half Tuesday afternoon chaos.', '一半天才构想，一半周二下午的混乱。'), t('Best enjoyed slightly ahead of schedule.', '建议稍微提前一点体验更佳。'), t('Comes with confetti and zero instructions.', '附赠礼花，但完全没给说明书。'), t('Strong contender for the neighborhood newsletter.', '有望登上社区月报头版头条。')]
        }
      };
      return FALLBACK_BANKS[key] || FALLBACK_BANKS.wit;
    }

    function stopTimer() { if (timerId != null) { tr.clearInterval(timerId); timerId = null; } }
    function startSubmitTimer() {
      stopTimer();
      timerLeft = roundTimerSec;
      timerId = tr.setInterval(() => {
        if (paused || phase !== 'submit') return;
        timerLeft = Math.max(0, timerLeft - 1);
        const disp = areaEl.querySelector('[data-role="e02-timer"]');
        if (disp) disp.textContent = fmtClock(timerLeft);
        const vig = areaEl.querySelector('[data-role="e02-tension"]');
        if (vig) vig.style.opacity = timerLeft <= 5 && timerLeft > 0 ? '1' : '0';
        setDanger(ctx, timerLeft < 10 ? (10 - timerLeft) / 10 : 0);
        if (timerLeft <= 5 && timerLeft > 0) sfx(ctx, 'heartbeat');
        if (timerLeft === 0) {
          stopTimer(); setDanger(ctx, 0);
          if (phase === 'submit' && entries.length === 0) {
            const bank = lookupBotBank();
            entries.push({ authorIdx: 0, text: bank.houseLine, isTruth: false, votes: 0, stamps: [] });
            hostQuip(ctx, 'roast', 'Saved by the House Line!', '官方金句救场成功！');
          }
          if (phase === 'submit') { fillBotReplies(); openBallot(); }
        }
      }, 1000, true);
    }

    function loadRound() {
      stopTimer();
      tr.clearRoundTimers();
      phase = 'submit';
      entries = [];
      ballotOrder = [];
      voterPicks = {};
      currentVoter = 0;
      pollCounts = {};
      binaryChoice = { a: 0, b: 0 };
      authorGuesses = {};
      oraclePick = '';
      oracleIdx = (round - 1) % names.length;
      resultNote = '';
      draftText = '';
      paused = false;
      stampedCount = 0;

      const zh = isZh(ctx);
      const pickArr = (zhKey, enKey, fb) => (zh && Array.isArray(ctx.decks[zhKey]) && ctx.decks[zhKey].length) ? ctx.decks[zhKey] : (ctx.decks[enKey] || fb);
      if (variant === 'predict_answer') {
        const mlKey = zh && Array.isArray(ctx.decks.mostLikelyZh) && ctx.decks.mostLikelyZh.length ? 'mostLikelyZh' : 'mostLikely';
        promptObj = { text: customFirstPick(ctx, pickArr('mostLikelyZh', 'mostLikely', ['Best weekend snack?']), mlKey) };
        phase = 'oracle_set';
      }
      else if (variant === 'bluff_trivia') {
        if (asyncIncoming && asyncIncoming.boardState && asyncIncoming.boardState.promptObj) {
          const bs = asyncIncoming.boardState;
          promptObj = locBluff(bs.promptObj, zh);
          const bank = lookupBotBank();
          entries = [{ authorIdx: 0, text: bs.bluffText || bank.houseLine, isTruth: false, votes: 0, stamps: [], fromAsync: asyncIncoming.sender }];
          (bank.botReplies || []).slice(0, 2).forEach((r, i) => entries.push({ authorIdx: Math.min(i + 1, names.length - 1), text: r, isTruth: false, votes: 0, stamps: [] }));
          ballotOrder = ctx.shuffle(entries.concat([{ authorIdx: -1, text: promptObj.a, isTruth: true, votes: 0, stamps: [] }]));
          phase = 'vote';
        } else {
          promptObj = locBluff(ctx.pick(ctx.decks.bluffTrivia || [{ q: 'Which animal has cube-shaped droppings?', a: 'Wombat', decoys: ['Platypus','Koala','Quokka','Badger','Otter'] }]), zh);
        }
      }
      else if (variant === 'debate_vote') {
        const htKey = zh && Array.isArray(ctx.decks.hotTakesZh) && ctx.decks.hotTakesZh.length ? 'hotTakesZh' : 'hotTakes';
        promptObj = { text: customFirstPick(ctx, pickArr('hotTakesZh', 'hotTakes', ['Cereal is technically a cold soup.']), htKey) };
        phase = 'vote';
      }
      else if (variant === 'room_poll') {
        const rpKey = zh && Array.isArray(ctx.decks.mostLikelyZh) && ctx.decks.mostLikelyZh.length ? 'mostLikelyZh' : 'mostLikely';
        promptObj = { text: customFirstPick(ctx, pickArr('mostLikelyZh', 'mostLikely', ['Most likely to pack three chargers for a short trip']), rpKey) };
        phase = 'vote';
      }
      else if (variant === 'binary_poll') {
        const dKey = zh && Array.isArray(ctx.decks.dilemmasZh) && ctx.decks.dilemmasZh.length ? 'dilemmasZh' : 'dilemmas';
        promptObj = customFirstPick(ctx, pickArr('dilemmasZh', 'dilemmas', [{ a: 'Know tomorrow’s weather', b: 'Always hit green lights' }]), dKey);
        phase = 'vote';
      }
      else if (variant === 'acronym_vote') promptObj = { text: ctx.pick(ctx.decks.acronyms || ['BRB']) };
      else if (variant === 'pitch_vote') promptObj = { text: ctx.pick(pickArr('wildPitchesZh', 'wildPitches', ['Silent sneakers for midnight snack runs'])) };
      else if (variant === 'excuse_vote') promptObj = { text: ctx.pick(pickArr('excusesZh', 'excuses', ['You missed the morning video call by 15 minutes'])) };
      else if (variant === 'caption_vote') promptObj = ctx.pick(CAPTION_SCENES);
      else if (variant === 'story_chain') { const hook = ctx.pick(STORY_HOOKS); storyLines = [{ author: t('Starter', '开篇'), text: t(hook.en, hook.zh) }]; phase = 'submit'; }
      else {
        const witPool = (zh && Array.isArray(ctx.decks.witPromptsZh) && ctx.decks.witPromptsZh.length) ? ctx.decks.witPromptsZh : (ctx.decks.witPrompts || ['The worst slogan for a neighborhood bakery']);
        promptObj = { text: customFirstPick(ctx, witPool, zh ? 'witPromptsZh' : 'witPrompts') };
      }

      if (phase === 'submit' && variant !== 'story_chain') startSubmitTimer();
      if (liveE02Bin && e02Li.isHost) {
        // Round numbers and prompt text can repeat when a host restarts the game.
        dilemmaRoundId = crypto.getRandomValues(new Uint32Array(4)).join('-');
        e02BroadcastHost();
      }
      render();
    }

    function fillBotReplies() {
      const bank = lookupBotBank();
      const pool = ctx.shuffle(bank.botReplies.slice());
      while (entries.length < names.length) {
        const ai = entries.length;
        entries.push({ authorIdx: ai, text: pool[ai % pool.length] || bank.houseLine, isTruth: false, votes: 0, stamps: [] });
      }
      sfx(ctx, 'cardSlap');
    }

    function openBallot() {
      stopTimer();
      if (entries.length < 2) fillBotReplies();
      let list = entries.slice();
      if (variant === 'bluff_trivia' && promptObj) list.push({ authorIdx: -1, text: promptObj.a, isTruth: true, votes: 0, stamps: [] });
      ballotOrder = ctx.shuffle(list);
      currentVoter = 0;
      voterPicks = {};
      if (variant === 'head_to_head') {
        duelQueue = ballotOrder.map((_, i) => i);
        duelPair = [duelQueue.shift(), duelQueue.shift()];
      }
      phase = 'vote';
      sfx(ctx, 'cardSlap');
      liveEyesUp(ctx, 'Eyes Up — Time to Vote!', '抬头看大屏 — 开始投票！');
      liveSync(ctx, game.slug, { phase: 'vote', ballotCount: ballotOrder.length });
      render();
    }

    function finalizeTally() {
      const mult = round >= totalRounds ? 2 : 1;
      ballotOrder.forEach(b => { b.votes = 0; b.stamps = []; b.audVotes = 0; });
      Object.entries(voterPicks).forEach(([vStr, bIdx]) => {
        if (ballotOrder[bIdx]) {
          ballotOrder[bIdx].votes += 1;
          ballotOrder[bIdx].stamps.push(Number(vStr));
        }
      });
      Object.values(e02AudienceVotes || {}).forEach(cid => {
        const hit = ballotOrder.find(b => b.choiceId === cid);
        if (hit) hit.audVotes = (hit.audVotes || 0) + 1;
      });
      const maxAud = Math.max(0, ...ballotOrder.map(b => b.audVotes || 0));
      ballotOrder.forEach(b => { b.isCrowdFav = maxAud > 0 && (b.audVotes || 0) === maxAud; });
      phase = 'tally';
      if (variant === 'bluff_trivia') {
        const truthIdx = ballotOrder.findIndex(b => b.isTruth);
        Object.entries(voterPicks).forEach(([vStr, bIdx]) => {
          const v = Number(vStr);
          if (bIdx === truthIdx) award(ctx, v, 200 * mult);
          else if (ballotOrder[bIdx] && ballotOrder[bIdx].authorIdx >= 0) award(ctx, ballotOrder[bIdx].authorIdx, 100 * mult);
        });
        const maxFooled = Math.max(0, ...ballotOrder.filter(b => !b.isTruth).map(b => b.votes));
        e02BluffFools += ballotOrder.filter(b => !b.isTruth).reduce((a, b) => a + (b.votes || 0), 0);
        if (maxFooled >= 2) {
          const slick = ballotOrder.find(b => !b.isTruth && b.votes === maxFooled);
          hostQuip(ctx, 'hype', '{name} just sold the whole table!', '{name} 刚把全场都骗到了！', { name: (slick && names[slick.authorIdx]) || t('Someone', '有人') });
        }
        resultNote = mult > 1
          ? t('GRAND ROAST 2× · Truth: +400 · Fooled: +200', '终极双倍吐槽 · 真相 +400 · 骗人 +200')
          : t('Truth spot: +200 · Each fooled player: +100', '猜中真相 +200 · 每骗到一人 +100');
      } else {
        const maxV = Math.max(0, ...ballotOrder.map(b => b.votes));
        const winners = ballotOrder.filter(b => b.votes === maxV && maxV > 0);
        const sweep = maxV === names.length;
        winners.forEach(w => { if (w.authorIdx >= 0) award(ctx, w.authorIdx, (sweep ? 400 : 200) * mult); });
        if (sweep) {
          hostQuip(ctx, 'celebrate', 'Clean sweep! Give them the microphone!', '全票横扫！把麦克风颁给他！');
          announceMoment(ctx, 'streak', 'CLEAN SWEEP!', '全票横扫！');
        } else if (mult > 1 && winners.length) {
          announceMoment(ctx, 'comeback', 'GRAND ROAST 2×!', '终极双倍吐槽！');
        }
        resultNote = sweep
          ? t(`CLEAN SWEEP! +${400 * mult}`, `全票横扫！+${400 * mult}`)
          : (winners.length ? `${winners.map(w => names[w.authorIdx] || '').join(', ')} +${200 * mult}${mult > 1 ? ' (2×)' : ''}` : t('Votes tied!', '票数持平！'));
      }
      render();
      // 3-beat reveal: 180ms staggered voter stamps -> drumroll -> cheer + burst
      const stampEls = areaEl.querySelectorAll('.cl-stamp-drop');
      stampEls.forEach((el, idx) => {
        el.style.opacity = '0';
        tr.setTimeout(() => { el.style.opacity = '1'; sfx(ctx, 'stamp'); }, 180 * (idx + 1), true);
      });
      tr.setTimeout(() => sfx(ctx, 'drumroll'), Math.min(480, 180 * stampEls.length), true);
      tr.setTimeout(() => {
        sfx(ctx, 'crowdCheer');
        burst(ctx, null, 'gold');
        popConfetti(ctx, areaEl);
        liveSync(ctx, game.slug, { phase: 'tally', resultNote });
        if (typeof ctx.onRoundEnd === 'function') ctx.onRoundEnd({ variant, round });
      }, 550, true);
    }

    function renderPromptHeader() {
      if (variant === 'acronym_vote') {
        return `<div class="cl-prompt-card" style="text-align:center;margin-bottom:12px;">
          <span class="cl-pill" style="background:rgba(154,31,36,0.12);color:#7A1D21;border-color:rgba(154,31,36,0.24);">${esc(t('Acronym Lab', '缩写工坊'))}</span>
          <div style="display:flex;gap:10px;justify-content:center;margin-top:10px;">
            ${(promptObj.text || 'BRB').split('').map(l => `<span style="width:54px;height:58px;display:inline-flex;align-items:center;justify-content:center;font-size:28px;font-weight:900;background:linear-gradient(145deg,#FDE68A,#F4C35C);color:#181123;border-radius:14px;box-shadow:0 6px 0 #B45309;">${esc(l)}</span>`).join('')}
          </div>
        </div>`;
      }
      if (variant === 'caption_vote') {
        return `<div style="text-align:center;margin-bottom:12px;">
          <div class="cl-caption-overlay">
            ${promptObj.svg}
            ${draftText.trim() ? `<div class="cl-speech-bubble">“${esc(draftText.slice(0, 60))}”</div>` : ''}
          </div>
          <div style="font-size:12px;color:var(--cl-muted,#CBD5E1);margin-top:6px;">${esc(t(promptObj.labelEn, promptObj.labelZh))}</div>
        </div>`;
      }
      const label = variant === 'bluff_trivia' ? t('Bluff Trivia', '谎言百科')
        : variant === 'debate_vote' ? t('Hot Take Court', '热议辩论庭')
        : variant === 'room_poll' ? t('Most Likely To…', '最有可能……')
        : variant === 'binary_poll' ? t('Split Dilemma', '二选一困境')
        : variant === 'pitch_vote' ? t('Wild Pitch', '脑洞推销')
        : variant === 'excuse_vote' ? t('Excuses Inc.', '借口公司')
        : variant === 'head_to_head' ? t('Wit VS Showdown', '机智对决')
        : variant === 'story_chain' ? t('Story Stitch', '故事接龙')
        : variant === 'predict_answer' ? `${t('Room Oracle · ', '全场预言 · ')}${names[oracleIdx]}`
        : t('Comedy Club Stage', '喜剧俱乐部');
      const txt = variant === 'bluff_trivia' ? promptObj.q : (variant === 'binary_poll' ? t('Would the room rather…', '大家更愿意……') : (variant === 'story_chain' ? t('Add one vivid sentence to the tale!', '添上一句精彩情节！') : promptObj.text));
      const isGrand = round >= totalRounds && (variant === 'wit_duel' || variant === 'head_to_head' || variant === 'bluff_trivia');
      return `<div class="cl-prompt-card" style="text-align:center;margin-bottom:10px;padding:14px 18px;">
        <span class="cl-pill" style="background:${isGrand ? 'rgba(217,119,6,0.18)' : 'rgba(154,31,36,0.12)'};color:${isGrand ? '#92400E' : '#7A1D21'};border-color:${isGrand ? 'rgba(217,119,6,0.4)' : 'rgba(154,31,36,0.24)'};">${esc(label)} · ${round}/${totalRounds}${isGrand ? ` · ${esc(t('2× GRAND ROAST','2× 终极吐槽'))}` : ''}</span>
        <h2 style="font-family:var(--font-display,Fraunces,Georgia,serif);margin:6px 0 0;font-size:clamp(20px,2.5vw,27px);">${esc(txt)}</h2>
      </div>`;
    }

    function render() {
      if (tr.isDead()) return;
      let html = `<div class="cl-tension-vignette" data-role="e02-tension" style="opacity:${timerLeft <= 5 && phase === 'submit' ? 1 : 0};pointer-events:none;"></div>`;
      if (asyncIncoming) {
        html += `<div class="cl-async-banner" style="margin-bottom:10px;text-align:center;">⚔ ${esc(t(`Bluff Challenge from ${asyncIncoming.sender || 'a friend'} — Spot the Real Answer!`, `来自 ${asyncIncoming.sender || '好友'} 的谎言挑战 — 找出唯一真相！`))}</div>`;
      }
      html += renderPromptHeader();

      if (variant === 'binary_poll') {
        const tot = binaryChoice.a + binaryChoice.b;
        const pA = tot ? Math.round((binaryChoice.a / tot) * 100) : 50;
        const pB = tot ? 100 - pA : 50;
        html += `<div class="cl-tug-meter" style="margin-bottom:12px;"><div class="cl-tug-bar-a" style="width:${pA}%;"><span class="cl-cb-sym" aria-hidden="true">▲</span> ${pA}%</div><div class="cl-tug-bar-b" style="width:${pB}%;"><span class="cl-cb-sym" aria-hidden="true">◆</span> ${pB}%</div></div>
        <div class="cl-vs-grid" style="margin-bottom:14px;">
          <button type="button" class="cl-comedy-card" data-bin="a"><span class="cl-badge" style="background:#2563EB;color:#FFFFFF;"><span class="cl-cb-sym" aria-hidden="true">▲</span> A</span><strong style="display:block;font-size:18px;margin:10px 0;">${esc(promptObj.a)}</strong><div class="cl-vote-bar"><div class="cl-vote-fill" style="width:${tot ? pA : 0}%;background:#2563EB;"></div></div><small>${binaryChoice.a} (${pA}%)</small></button>
          <span class="cl-vs-starburst">VS</span>
          <button type="button" class="cl-comedy-card" data-bin="b"><span class="cl-badge" style="background:#D94136;color:#FFFFFF;"><span class="cl-cb-sym" aria-hidden="true">◆</span> B</span><strong style="display:block;font-size:18px;margin:10px 0;">${esc(promptObj.b)}</strong><div class="cl-vote-bar"><div class="cl-vote-fill" style="width:${tot ? pB : 0}%;background:#D94136;"></div></div><small>${binaryChoice.b} (${pB}%)</small></button>
        </div><div class="cl-soc-row"><button type="button" class="cl-btn cl-btn-gold cl-btn-sm cl-btn-3d" data-action="fill-poll">${esc(t('Auto-Vote Room', '模拟全场'))}</button><button type="button" class="cl-btn cl-btn-primary cl-btn-3d" data-action="next-round">${esc(t('Next Dilemma', '下一题'))}</button></div>`;
      } else if (variant === 'debate_vote') {
        const opts = [{ k:'agree', en:'Agree', zh:'赞成', col:'#10B981' }, { k:'nuanced', en:'Depends', zh:'看情况', col:'#F4C35C' }, { k:'disagree', en:'Disagree', zh:'反对', col:'#D94136' }];
        const tot = opts.reduce((a, o) => a + (pollCounts[o.k] || 0), 0);
        const courtRes = (pollCounts.agree || 0) >= (pollCounts.disagree || 0) ? t('SUSTAINED','支持成立') : t('OVERRULED','驳回否决');
        html += `${phase === 'tally' ? `<div style="text-align:center;margin-bottom:10px;"><span class="cl-verdict-stamp">${esc(courtRes)}</span></div>` : ''}
        <div class="cl-ballot-grid">${opts.map(o => { const c = pollCounts[o.k] || 0, pct = tot ? Math.round((c / tot) * 100) : 0; return `<button type="button" class="cl-comedy-card" data-poll-opt="${o.k}"><strong style="font-size:17px;">${esc(t(o.en, o.zh))}</strong><div class="cl-vote-bar" style="margin:8px 0;"><div class="cl-vote-fill" style="width:${pct}%;background:${o.col};"></div></div><small>${c} (${pct}%)</small></button>`; }).join('')}</div>
        ${Object.keys(e02Defenses || {}).length ? `<div class="cl-dossier-card" style="padding:12px;margin-top:10px;text-align:left;">${Object.values(e02Defenses).slice(0, 4).map(d => `<div style="padding:4px 0;font-size:13px;"><strong>${esc(d.name)}:</strong> “${esc(d.text)}”</div>`).join('')}</div>` : ''}
        <div class="cl-soc-row" style="margin-top:12px;"><button type="button" class="cl-btn cl-btn-gold cl-btn-sm cl-btn-3d" data-action="slam-gavel">${esc(t('Slam Gavel','敲槌宣判'))}</button><button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="fill-poll">${esc(t('Quick Poll', '模拟表态'))}</button><button type="button" class="cl-btn cl-btn-primary cl-btn-3d" data-action="next-round">${esc(t('Next Hot Take', '下一辩题'))}</button></div>`;
      } else if (variant === 'room_poll') {
        const tot = names.reduce((a, _, i) => a + (pollCounts[i] || 0), 0);
        const maxV = Math.max(0, ...names.map((_, i) => pollCounts[i] || 0));
        html += `<div class="cl-ballot-grid">${names.map((n, i) => { const c = pollCounts[i] || 0, pct = tot ? Math.round((c / tot) * 100) : 0, crown = tot > 0 && c === maxV, sym = ['▲','◆','●','✕'][i % 4]; return `<button type="button" class="cl-comedy-card ${crown ? 'is-selected' : ''}" data-poll-opt="${i}">${avatar(ctx, n, i, 44)}<strong style="display:block;font-size:16px;margin-top:6px;">${crown ? '👑 ' : ''}<span class="cl-cb-sym" aria-hidden="true">${sym}</span> ${esc(n)}</strong><div class="cl-vote-bar" style="margin:8px 0;"><div class="cl-vote-fill" style="width:${pct}%;background:#D94136;"></div></div><small>${c} (${pct}%)</small></button>`; }).join('')}</div>
        <div class="cl-soc-row" style="margin-top:12px;"><button type="button" class="cl-btn cl-btn-gold cl-btn-3d" data-action="crown-poll">${esc(t('Award Winner +200', '颁给最高票 +200'))}</button><button type="button" class="cl-btn cl-btn-primary cl-btn-3d" data-action="next-round">${esc(t('Next Card', '下一张'))}</button></div>`;
      } else if (variant === 'story_chain') {
        const nextAuthor = names[(storyLines.length - 1) % names.length];
        html += `<div class="cl-comedy-card" style="text-align:left;cursor:default;margin-bottom:12px;">
          ${storyLines.map((ln, idx) => `<div style="padding:8px 4px;border-bottom:${idx < storyLines.length - 1 ? '1px dashed rgba(29,23,18,0.2)' : 'none'};"><span class="cl-badge" style="background:#D94136;color:#FFFFFF;margin-right:8px;">${esc(ln.author)}</span>${esc(ln.text)}</div>`).join('')}
        </div>
        <div class="cl-soc-row"><span class="cl-pill">${esc(nextAuthor)}</span><input id="clStoryInput" class="cl-input" type="text" style="flex:1;min-width:210px;" placeholder="${esc(t('Next sentence…', '下一句…'))}"/><button type="button" class="cl-btn cl-btn-primary cl-btn-3d" data-action="story-add">${esc(t('Stitch', '接龙'))}</button><button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="story-twist">${esc(t('+ Twist', '+ 转折'))}</button></div>`;
      } else if (variant === 'predict_answer' && phase.startsWith('oracle_')) {
        const oracleName = names[oracleIdx];
        if (phase === 'oracle_set') html += `<div class="cl-ballot-grid">${names.map((n, i) => `<button type="button" class="cl-comedy-card" data-oracle-pick="${i}">${avatar(ctx, n, i, 44)}<strong style="display:block;margin-top:6px;">${esc(n)}</strong></button>`).join('')}</div>`;
        else if (phase === 'oracle_guess') html += `<div style="text-align:center;"><p>${esc(oracleName)} ${esc(t('locked a secret pick! Who was it?', '已锁定秘密人选，猜猜是谁？'))}</p><div class="cl-soc-row" style="margin:10px 0;">${names.map((n, i) => `<button type="button" class="cl-chip ${voterPicks[0] === i ? 'is-active' : ''}" data-oracle-guess="${i}">${esc(n)}</button>`).join('')}</div><button type="button" class="cl-btn cl-btn-gold cl-btn-3d" data-action="oracle-reveal">${esc(t('Reveal Oracle Pick', '揭晓预言'))}</button></div>`;
        else { const m = voterPicks[0] === Number(oraclePick); html += `<div class="cl-verdict-card" style="text-align:center;"><h3>${esc(oracleName)} → ${esc(names[Number(oraclePick)] || '')}</h3><p>${esc(m ? t('Exact Match! +200', '完全猜中！+200') : t('Surprise twist!', '意外答案！'))}</p><button type="button" class="cl-btn cl-btn-primary cl-btn-3d" data-action="next-round">${esc(t('Next Round', '下一轮'))}</button></div>`; }
      } else if (phase === 'submit') {
        const allIn = entries.length >= names.length;
        html += `<div class="cl-panel">
          <div class="cl-soc-between" style="margin-bottom:8px;">
            <strong>${allIn ? esc(t('All replies locked!', '全员已锁定！')) : esc(t(`${names[entries.length]}'s turn`, `${names[entries.length]} 的回合`))}</strong>
            <span class="cl-pill" data-role="e02-timer" style="font-variant-numeric:tabular-nums;font-weight:800;">${fmtClock(timerLeft)}</span>
          </div>
          ${!allIn ? `
            <div class="cl-soc-row" style="margin-bottom:8px;">
              <input id="clReplyInput" class="cl-input" type="text" maxlength="80" value="${esc(draftText)}" style="flex:1;min-width:210px;" placeholder="${esc(t('Drop your punchline…', '写下你的绝妙回答…'))}"/>
              <span id="clCharCount" style="font-size:11.5px;color:var(--cl-muted,#CBD5E1);font-variant-numeric:tabular-nums;">${draftText.length}/80</span>
              <button type="button" class="cl-btn cl-btn-primary cl-btn-3d" data-action="submit-reply">${esc(t('Lock In', '锁定'))}</button>
            </div>
            <div class="cl-soc-row" style="margin-bottom:10px;">
              <button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="use-house-line">${ico(ctx, 'spark')} ${esc(voice(ctx, 'cues.houseLine', 'Stuck? Use a house line', '没灵感？用官方金句'))}</button>
              <button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="fill-replies">${esc(t('Let Bots Lock In', '机器人快速作答'))}</button>
            </div>` : ''}
          <div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-bottom:10px;">
            ${names.map((n, i) => {
              const locked = entries.some(e => e.authorIdx === i);
              return `<span class="cl-badge" style="background:${locked ? '#10B981' : 'rgba(255,255,255,0.1)'};color:${locked ? '#FFFFFF' : '#CBD5E1'};">${esc(n)} ${locked ? '✓' : '…'}</span>`;
            }).join('')}
          </div>
          <div class="cl-soc-row"><button type="button" class="cl-btn cl-btn-gold cl-btn-lg cl-btn-3d" data-action="open-ballot">${esc(t('Open the Showdown!', '开启投票对决！'))}</button>${variant === 'bluff_trivia' && typeof ctx.openAsyncPass === 'function' ? `<button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="bluff-async-pass">${esc(t('Send Bluff Link', '发题给好友猜'))}</button>` : ''}</div>
        </div>`;
      } else if (phase === 'vote') {
        if (ballotOrder.length === 2 || (variant === 'head_to_head' && duelPair.length === 2 && ballotOrder[duelPair[0]] && ballotOrder[duelPair[1]])) {
          const [a, b] = variant === 'head_to_head' ? duelPair : [0, 1];
          html += `<div style="display:flex;align-items:center;gap:8px;max-width:440px;margin:0 auto 10px;font-size:11px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;opacity:0.85;"><span>${esc(t('Crowd Hype','现场热度'))}</span><div class="cl-vote-bar" style="flex:1;height:6px;"><div class="cl-vote-fill" style="width:${Math.min(100, 35 + round * 20)}%;background:linear-gradient(90deg,#F4C35C,#D94136);"></div></div></div>
          <div class="cl-vs-grid">
            <button type="button" class="cl-comedy-card" data-duel-win="${a}" style="min-height:142px;"><strong style="font-size:19px;">“${esc(ballotOrder[a].text)}”</strong></button>
            <span class="cl-vs-starburst">VS</span>
            <button type="button" class="cl-comedy-card" data-duel-win="${b}" style="min-height:142px;"><strong style="font-size:19px;">“${esc(ballotOrder[b].text)}”</strong></button>
          </div>`;
        } else if (variant === 'guess_author') {
          html += `<div style="display:grid;gap:8px;">${ballotOrder.map((b, bi) => `<div class="cl-comedy-card" style="cursor:default;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:12px 16px;"><strong>“${esc(b.text)}”</strong><div class="cl-soc-row">${names.map((n, pi) => `<button type="button" class="cl-chip ${authorGuesses[bi] === pi ? 'is-active' : ''}" data-auth-guess="${bi}:${pi}">${esc(n)}</button>`).join('')}</div></div>`).join('')}</div>
          <div class="cl-soc-row" style="margin-top:12px;"><button type="button" class="cl-btn cl-btn-gold cl-btn-3d" data-action="reveal-authors">${esc(t('Reveal Authors', '揭晓作者'))}</button></div>`;
        } else {
          html += `<div style="text-align:center;margin-bottom:8px;font-weight:700;">${esc(t('Voter: ', '投票人：'))}${esc(names[currentVoter] || names[0])} (${currentVoter + 1}/${names.length})</div>
          <div class="cl-ballot-grid">${ballotOrder.map((b, bi) => `<button type="button" class="cl-comedy-card" data-vote-ballot="${bi}"><strong style="font-size:17px;">“${esc(b.text)}”</strong></button>`).join('')}</div>
          <div class="cl-soc-row" style="margin-top:12px;"><button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="auto-finish-votes">${esc(t('Auto-Stamp Bot Votes', '自动落下机器人选票'))}</button></div>`;
        }
      } else if (phase === 'tally') {
        const tot = Math.max(1, ballotOrder.reduce((a, b) => a + b.votes, 0));
        const maxV = Math.max(0, ...ballotOrder.map(b => b.votes));
        html += `<div style="text-align:center;margin-bottom:12px;"><span class="cl-badge" style="background:#F4C35C;color:#181123;font-size:13px;padding:6px 14px;">${esc(resultNote)}</span></div>
        <div style="display:grid;gap:10px;">
          ${ballotOrder.slice().sort((a, b) => (b.isTruth ? 1 : 0) - (a.isTruth ? 1 : 0) || b.votes - a.votes).map(b => {
            const pct = Math.round((b.votes / tot) * 100);
            const col = b.isTruth ? '#10B981' : (b.votes === maxV && maxV > 0 ? '#F4C35C' : '#D94136');
            return `<div class="cl-comedy-card" style="cursor:default;text-align:left;padding:14px 16px;${b.isTruth ? 'border:2.5px solid #10B981;box-shadow:0 0 28px rgba(16,185,129,0.35);' : ''}">
              <div class="cl-soc-between" style="margin-bottom:6px;">
                <strong style="font-size:17px;">“${esc(b.text)}” ${b.isTruth ? `<span class="cl-badge" style="background:#10B981;color:#FFFFFF;">${esc(t('REAL ANSWER', '正确答案'))}</span>` : ''} ${b.isCrowdFav ? `<span class="cl-badge" style="background:#F4C35C;color:#181123;">${esc(t('CROWD FAV','观众最爱'))}</span>` : ''}</strong>
                <span style="font-size:12px;font-weight:800;color:#4A3F35;">${esc(b.authorIdx >= 0 ? names[b.authorIdx] : t('Fact', '真相'))}</span>
              </div>
              <div class="cl-vote-bar" style="margin-bottom:6px;"><div class="cl-vote-fill" style="width:${Math.max(5, pct)}%;background:${col};"></div></div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                ${(b.stamps || []).map(vi => `<span class="cl-stamp-drop" style="display:inline-flex;align-items:center;gap:4px;padding:2px 7px;border-radius:999px;background:#1D1712;color:#FFFFFF;font-size:10.5px;font-weight:800;">${avatar(ctx, names[vi], vi, 18)} ${esc(names[vi])}</span>`).join('')}
              </div>
            </div>`;
          }).join('')}
        </div>
        <div class="cl-soc-row" style="margin-top:14px;">
          <button type="button" class="cl-btn cl-btn-gold cl-btn-lg cl-btn-3d" data-action="next-round">${esc(round >= totalRounds ? t('Final Ceremony', '最终颁奖') : t('Next Matchup', '下一回合'))}</button>
        </div>`;
      }

      const rail = `${railStandingsHtml(ctx, -1, true, t('Comedy Standings', '喜剧积分榜'))}
        <div class="cl-rail-block" style="text-align:center;">
          <div class="cl-rail-title">${esc(t('Round', '回合'))}</div>
          <div style="font-size:44px;font-weight:800;font-variant-numeric:tabular-nums;">${round}<small style="font-size:18px;opacity:0.55;">/${totalRounds}</small></div>
        </div>`;
      areaEl.innerHTML = arenaWrap(html, rail, ctx, game);
      bindEvents();
    }

    function bindEvents() {
      bindQuickScoreButtons(areaEl, ctx, () => updateRailStandings(areaEl, ctx, -1, true, t('Comedy Standings', '喜剧积分榜')));
      areaEl.querySelectorAll('[data-bin]').forEach(b => b.addEventListener('click', () => { binaryChoice[b.getAttribute('data-bin')] += 1; sfx(ctx, 'stamp'); if (liveE02 && e02Li.isHost) e02BroadcastHost(); render(); }));
      areaEl.querySelectorAll('[data-poll-opt]').forEach(b => b.addEventListener('click', () => { const k = b.getAttribute('data-poll-opt'); pollCounts[k] = (pollCounts[k] || 0) + 1; sfx(ctx, 'stamp'); if (liveE02 && e02Li.isHost) e02BroadcastHost(); render(); }));
      areaEl.querySelectorAll('[data-vote-ballot]').forEach(b => b.addEventListener('click', () => {
        voterPicks[currentVoter] = Number(b.getAttribute('data-vote-ballot'));
        sfx(ctx, 'stamp');
        const autoBotVote = ctx.botMode !== false && ctx.playMode !== 'pass' && currentVoter === 0 && names.length > 1;
        if (autoBotVote) {
          for (let vi = 1; vi < names.length; vi++) {
            voterPicks[vi] = Math.floor(Math.random() * ballotOrder.length);
          }
          currentVoter = names.length;
          finalizeTally();
        } else if (currentVoter + 1 < names.length) { currentVoter += 1; render(); }
        else finalizeTally();
      }));
      areaEl.querySelectorAll('[data-duel-win]').forEach(b => b.addEventListener('click', () => {
        const pickIdx = Number(b.getAttribute('data-duel-win'));
        const [pa, pb] = variant === 'head_to_head' ? duelPair : [0, 1];
        const votes = { [pa]: 0, [pb]: 0 };
        const stamps = { [pa]: [], [pb]: [] };
        votes[pickIdx] = (votes[pickIdx] || 0) + 1; stamps[pickIdx].push(0);
        names.slice(1).forEach((_, off) => {
          const bi = off + 1;
          const choice = Math.random() < 0.5 ? pa : pb;
          votes[choice] = (votes[choice] || 0) + 1; stamps[choice].push(bi);
        });
        const winIdx = votes[pa] === votes[pb] ? pickIdx : (votes[pa] > votes[pb] ? pa : pb);
        ballotOrder[winIdx].votes = votes[winIdx];
        ballotOrder[winIdx].stamps = stamps[winIdx];
        sfx(ctx, 'stamp');
        if (duelQueue.length) { duelPair = [winIdx, duelQueue.shift()]; render(); }
        else { const champ = ballotOrder[winIdx]; if (champ.authorIdx >= 0) award(ctx, champ.authorIdx, 300); resultNote = `${t('Champion: ', '冠军：')}${names[champ.authorIdx] || ''} +300`; phase = 'tally'; popConfetti(ctx, areaEl); render(); }
      }));
      areaEl.querySelectorAll('[data-auth-guess]').forEach(b => b.addEventListener('click', () => { const [bi, pi] = b.getAttribute('data-auth-guess').split(':').map(Number); authorGuesses[bi] = pi; sfx(ctx, 'press'); render(); }));
      areaEl.querySelectorAll('[data-oracle-pick]').forEach(b => b.addEventListener('click', () => { oraclePick = b.getAttribute('data-oracle-pick'); phase = 'oracle_guess'; sfx(ctx, 'cardSlap'); render(); }));
      areaEl.querySelectorAll('[data-oracle-guess]').forEach(b => b.addEventListener('click', () => { voterPicks[0] = Number(b.getAttribute('data-oracle-guess')); sfx(ctx, 'press'); render(); }));

      const ri = areaEl.querySelector('#clReplyInput');
      if (ri) {
        ri.addEventListener('input', () => {
          draftText = ri.value;
          const cc = areaEl.querySelector('#clCharCount');
          if (cc) cc.textContent = `${draftText.length}/80`;
          const sb = areaEl.querySelector('.cl-speech-bubble');
          if (sb) sb.textContent = `“${draftText.slice(0, 60)}”`;
        });
        ri.addEventListener('keydown', e => { if (e.key === 'Enter') areaEl.querySelector('[data-action="submit-reply"]')?.click(); });
      }
      const si = areaEl.querySelector('#clStoryInput');
      if (si) si.addEventListener('keydown', e => { if (e.key === 'Enter') areaEl.querySelector('[data-action="story-add"]')?.click(); });

      areaEl.querySelectorAll('[data-action]').forEach(b => b.addEventListener('click', () => {
        const a = b.getAttribute('data-action');
        if (a === 'submit-reply') {
          const val = (areaEl.querySelector('#clReplyInput')?.value || draftText || '').trim();
          if (!val) return;
          entries.push({ authorIdx: entries.length, text: val, isTruth: false, votes: 0, stamps: [] });
          draftText = ''; sfx(ctx, 'cardSlap');
          const botAuto = ctx.botMode !== false && ctx.playMode !== 'pass' && entries.length === 1 && entries.length < names.length;
          if (botAuto) {
            fillBotReplies();
            render();
            tr.setTimeout(() => { if (!tr.isDead() && phase === 'submit') openBallot(); }, 550, true);
            return;
          }
          render();
        } else if (a === 'use-house-line') {
          const bank = lookupBotBank();
          draftText = bank.houseLine;
          sfx(ctx, 'press'); render();
        } else if (a === 'fill-replies') { fillBotReplies(); render(); }
        else if (a === 'open-ballot') { openBallot(); if (liveE02 && e02Li.isHost) e02BroadcastHost(); }
        else if (a === 'bluff-async-pass' && typeof ctx.openAsyncPass === 'function') {
          const myText = (areaEl.querySelector('#clReplyInput')?.value || draftText || (entries[0] && entries[0].text) || lookupBotBank().houseLine).trim();
          ctx.openAsyncPass({
            slug: game.slug,
            turn: 1,
            sender: names[0],
            boardState: { promptObj, bluffText: myText, authorName: names[0] },
            summaryEn: `${names[0]} sent a bluff trivia riddle — spot the real fact!`,
            summaryZh: `${names[0]} 发来一道谎言百科题 — 快来找出唯一真相！`
          });
        }
        else if (a === 'pause-read') { paused = !paused; sfx(ctx, 'press'); render(); }
        else if (a === 'auto-finish-votes') {
          while (currentVoter < names.length) {
            voterPicks[currentVoter] = Math.floor(Math.random() * ballotOrder.length);
            currentVoter += 1;
          }
          finalizeTally();
        } else if (a === 'fill-poll') {
          if (variant === 'binary_poll') names.forEach(() => { binaryChoice[Math.random() < 0.5 ? 'a' : 'b'] += 1; });
          else names.forEach(() => { const k = ctx.pick(['agree','nuanced','disagree']); pollCounts[k] = (pollCounts[k] || 0) + 1; });
          sfx(ctx, 'stamp'); if (liveE02 && e02Li.isHost) e02BroadcastHost(); render();
        } else if (a === 'crown-poll') {
          const maxV = Math.max(0, ...names.map((_, i) => pollCounts[i] || 0));
          const champs = [];
          if (maxV > 0) names.forEach((n, i) => { if ((pollCounts[i] || 0) === maxV) { award(ctx, i, 200); champs.push(n); } });
          if (champs.length) hostQuip(ctx, 'roast', '{name} got crowned by the whole room!', '{name} 被全场直接提名加冕！', { name: champs[0] });
          phase = 'tally';
          sfx(ctx, 'fanfare'); popConfetti(ctx, areaEl);
          if (liveE02 && e02Li.isHost) e02BroadcastHost();
          render();
        } else if (a === 'slam-gavel') {
          phase = 'tally';
          sfx(ctx, 'owlGavel');
          hostQuip(ctx, 'hype', 'Order in the court! The gavel has spoken!', '肃静！法槌已经落下！');
          if (liveE02 && e02Li.isHost) e02BroadcastHost();
          render();
        } else if (a === 'reveal-authors') {
          ballotOrder.forEach((b, bi) => { b.votes = authorGuesses[bi] === b.authorIdx ? 1 : 0; if (b.votes) award(ctx, b.authorIdx, 100); });
          resultNote = t('Author match bonuses awarded!', '猜对作者奖励已发放！'); phase = 'tally'; sfx(ctx, 'fanfare'); popConfetti(ctx, areaEl); render();
        } else if (a === 'oracle-reveal') {
          phase = 'oracle_reveal';
          if (voterPicks[0] === Number(oraclePick)) { award(ctx, 0, 200); sfx(ctx, 'fanfare'); popConfetti(ctx, areaEl); } else sfx(ctx, 'buzzer');
          render();
        } else if (a === 'story-add') {
          const val = (areaEl.querySelector('#clStoryInput')?.value || '').trim();
          if (!val) return;
          const ai = (storyLines.length - 1) % names.length;
          storyLines.push({ author: names[ai], text: val }); award(ctx, ai, 100); sfx(ctx, 'cardSlap'); render();
        } else if (a === 'story-twist') {
          const tw = ctx.pick(STORY_TWISTS);
          storyLines.push({ author: names[(storyLines.length - 1) % names.length], text: t(tw.en, tw.zh) }); sfx(ctx, 'flip'); render();
        } else if (a === 'next-round') {
          if (round >= totalRounds && phase === 'tally') {
            triggerVictory(ctx, game, {
              bluffFools: e02BluffFools,
              roundCount: totalRounds,
              winnerName: topWinnerName(ctx, names),
              headline: t('Curtain Call — Comedy Night Crowned!', '谢幕欢呼 — 喜剧之夜冠军诞生！'),
              statLabel: t('Rounds', '回合'),
              statValue: `${totalRounds}`,
              awardTitle: t('Headline Act', '压轴喜剧人'),
              onPlayAgain: () => { round = 1; e02BluffFools = 0; loadRound(); }
            });
            return;
          }
          round += 1; sfx(ctx, 'spin'); loadRound();
        }
      }));
    }

    const e02Li = liveInfo(ctx);
    const liveE02Poll = e02Li.isLive && (variant === 'room_poll' || variant === 'predict_answer' || game.slug === 'most-likely-deck');
    const liveE02Bin = e02Li.isLive && (variant === 'binary_poll' || game.slug === 'split-dilemma');
    const liveE02Court = e02Li.isLive && (variant === 'debate_vote' || game.slug === 'hot-take-court');
    const liveE02 = e02Li.isLive && (variant === 'wit_duel' || variant === 'head_to_head' || variant === 'bluff_trivia' || game.slug === 'wit-duel' || game.slug === 'bluffopedia' || liveE02Poll || liveE02Bin || liveE02Court);
    let e02Seq = 0, e02Remote = null, e02Priv = null, e02EntriesById = {}, e02VotesById = {}, e02AudienceVotes = {}, e02Defenses = {}, e02Draft = '', e02VotedChoice = '', e02SidePicked = '';

    function e02BroadcastHost() {
      if (!liveE02 || !e02Li.isHost) return;
      const pText = variant === 'bluff_trivia' ? (promptObj && promptObj.q) : (variant === 'binary_poll' ? t('Would the room rather…','大家更愿意…') : (promptObj && promptObj.text));
      const ps = liveSeatPlayers(e02Li, names);
      const ballotPub = ballotOrder.map((b, i) => ({ choiceId: b.choiceId || ('c' + i), text: b.text }));
      const priv = {};
      ps.forEach(p => {
        const ownEntry = e02EntriesById[p.id];
        const ownChoice = ballotOrder.find(b => b.fromId && b.fromId === p.id);
        priv[p.id] = { submitted: !!ownEntry, ownChoiceId: ownChoice ? ownChoice.choiceId : null };
      });
      e02Seq += 1;
      const pub = {
        variant, phase, round, totalRounds, grandRoast: round >= totalRounds,
        promptText: pText || '',
        players: ps.map(p => ({ id: p.id, name: p.name })),
        submittedIds: Object.keys(e02EntriesById),
        ballot: ballotPub,
        voteCount: Object.keys(e02VotesById).length,
        audienceVoteCount: Object.keys(e02AudienceVotes).length,
        tally: phase === 'tally' ? ballotOrder.map(b => ({ text: b.text, votes: b.votes, isTruth: !!b.isTruth, isCrowdFav: !!b.isCrowdFav, author: b.authorIdx >= 0 ? names[b.authorIdx] : (b.fromName || t('Fact','真相')) })) : null,
        resultNote: phase === 'tally' ? resultNote : ''
      };
      if (liveE02Bin) {
        pub.optionA = (promptObj && promptObj.a) || 'A';
        pub.optionB = (promptObj && promptObj.b) || 'B';
        pub.roundId = dilemmaRoundId;
        pub.binaryChoice = binaryChoice;
      } else if (liveE02Poll) {
        pub.pollCounts = pollCounts;
      } else if (liveE02Court) {
        pub.pollCounts = pollCounts;
        pub.defenses = Object.values(e02Defenses).slice(0, 6);
        pub.verdict = phase === 'tally' ? ((pollCounts.agree || 0) >= (pollCounts.disagree || 0) ? 'SUSTAINED' : 'OVERRULED') : null;
      }
      liveBroadcast(ctx, game, e02Seq, pub, priv);
    }

    function renderE02Remote() {
      const st = e02Remote || { variant, phase: 'submit', round: 1, totalRounds, promptText: '', players: [], submittedIds: [], ballot: [], tally: null, pollCounts: {}, binaryChoice: { a: 0, b: 0 }, defenses: [] };
      const vMode = st.variant || variant;
      const isPoll = vMode === 'room_poll' || vMode === 'predict_answer';
      const isBin = vMode === 'binary_poll';
      const isCourt = vMode === 'debate_vote';
      const psList = st.players && st.players.length ? st.players : liveSeatPlayers(e02Li, names);
      if (e02Li.isTv || e02Li.isAudience) {
        let b = `<div style="text-align:center;"><span class="cl-badge">${esc(game.name)} · ${esc(t(`Round ${st.round || 1}/${st.totalRounds || 3}`, `第 ${st.round || 1}/${st.totalRounds || 3} 轮`))}${st.grandRoast && !isPoll && !isBin && !isCourt ? ` · ${esc(t('2× GRAND ROAST','2× 终极吐槽'))}` : ''}</span><h2 style="font-family:var(--font-display,Fraunces,Georgia,serif);font-size:clamp(24px,3.2vw,38px);margin:12px 0;">${esc(st.promptText || '')}</h2>`;
        if (isBin) {
          const bc = st.binaryChoice || { a: 0, b: 0 };
          const tot = Math.max(1, bc.a + bc.b);
          const pA = bc.a + bc.b ? Math.round((bc.a / tot) * 100) : 50, pB = 100 - pA;
          const rebel = bc.a !== bc.b && bc.a + bc.b >= 3 ? (pA < pB ? st.optionA : st.optionB) : '';
          b += `<div class="cl-tug-meter" style="max-width:720px;margin:14px auto;"><div class="cl-tug-bar-a" style="width:${pA}%;"><span class="cl-cb-sym" aria-hidden="true">▲</span> ${pA}%</div><div class="cl-tug-bar-b" style="width:${pB}%;"><span class="cl-cb-sym" aria-hidden="true">◆</span> ${pB}%</div></div><div class="cl-soc-between" style="max-width:720px;margin:0 auto;font-weight:800;"><span>A: ${esc(st.optionA || 'A')} (${bc.a})</span><span>B: ${esc(st.optionB || 'B')} (${bc.b})</span></div>${rebel ? `<div class="cl-badge" style="margin-top:10px;background:#F4C35C;color:#181123;">${esc(t('Minority Rebel: ','少数派反骨：'))}${esc(rebel)}</div>` : ''}`;
          if (e02Li.isAudience) b += `<div style="max-width:440px;margin:14px auto;">${binaryPadsHtml(e02Li, ctx, { labelA: st.optionA || 'A', labelB: st.optionB || 'B', picked: e02SidePicked })}</div>`;
        } else if (isPoll) {
          const pc = st.pollCounts || {};
          const tot = Math.max(1, psList.reduce((a, _, i) => a + (pc[i] || 0), 0));
          const maxV = Math.max(0, ...psList.map((_, i) => pc[i] || 0));
          b += `<div style="max-width:680px;margin:12px auto;display:grid;gap:8px;">${psList.map((p, i) => { const c = pc[i] || 0, pct = Math.round((c / tot) * 100), sym = ['▲','◆','●','✕'][i % 4]; return `<div class="cl-vote-bar-row"><strong>${maxV > 0 && c === maxV ? '👑 ' : ''}<span class="cl-cb-sym" aria-hidden="true">${sym}</span> ${esc(p.name)}</strong><div class="cl-vote-bar"><div class="cl-vote-bar-fill cl-vote-fill" style="width:${pct}%;"></div></div><span>${pct}%</span></div>`; }).join('')}</div>`;
          if (e02Li.isAudience) b += `<div style="max-width:480px;margin:12px auto;">${avatarVoteGridHtml(e02Li, ctx, { players: psList, myId: e02Li.myId, excludeSelf: false, pickedId: e02VotedChoice })}</div>`;
        } else if (isCourt) {
          const pc = st.pollCounts || {};
          const tot = Math.max(1, (pc.agree || 0) + (pc.disagree || 0));
          const pA = Math.round(((pc.agree || 0) / tot) * 100), pD = (pc.agree || 0) + (pc.disagree || 0) ? 100 - pA : 0;
          b += `${st.verdict ? `<div style="margin:10px 0;"><span class="cl-verdict-stamp">${esc(st.verdict)}</span></div>` : ''}<div class="cl-tug-meter" style="max-width:680px;margin:12px auto;"><div class="cl-tug-bar-a" style="width:${pA || 50}%;">${esc(t('AGREE','赞成'))} ${pA}%</div><div class="cl-tug-bar-b" style="width:${pD || 50}%;">${esc(t('DISAGREE','反对'))} ${pD}%</div></div>${(st.defenses || []).length ? `<div class="cl-dossier-card" style="max-width:680px;margin:12px auto;padding:12px;text-align:left;">${st.defenses.map(d => `<div style="padding:4px 0;"><strong>${esc(d.name)}:</strong> “${esc(d.text)}”</div>`).join('')}</div>` : ''}`;
          if (e02Li.isAudience) b += `<div style="max-width:440px;margin:12px auto;">${binaryPadsHtml(e02Li, ctx, { labelA: t('AGREE','赞成'), labelB: t('DISAGREE','反对'), picked: e02SidePicked })}</div>`;
        } else if (st.phase === 'vote') {
          b += `<div class="cl-ballot-grid" style="max-width:780px;margin:14px auto;">${(st.ballot || []).map(c => `<div class="cl-comedy-card" style="cursor:default;font-size:20px;font-weight:800;">“${esc(c.text)}”</div>`).join('')}</div>`;
          if (e02Li.isAudience) b += `<div style="display:grid;gap:8px;max-width:480px;margin:12px auto;">${(st.ballot || []).map(c => `<button type="button" class="cl-btn cl-btn-gold cl-btn-3d" data-e02-vote-cid="${esc(c.choiceId)}" style="min-height:52px;">${esc(c.text)}</button>`).join('')}</div>`;
        } else if (st.phase === 'tally' && st.tally) {
          b += `<div style="display:grid;gap:10px;max-width:760px;margin:12px auto;">${st.tally.map(it => `<div class="cl-comedy-card" style="cursor:default;text-align:left;${it.isTruth ? 'border:2.5px solid #10B981;' : ''}"><strong>“${esc(it.text)}”</strong>${it.isCrowdFav ? ` <span class="cl-badge" style="background:#F4C35C;color:#181123;">${esc(t('CROWD FAV','观众最爱'))}</span>` : ''} — <span>${esc(it.author)} (${it.votes})</span></div>`).join('')}</div>`;
        } else {
          b += `<div style="opacity:0.82;margin-top:10px;">${(st.submittedIds || []).length} ${esc(t('locked in!','已锁定！'))}</div>`;
        }
        b += `</div>`;
        areaEl.innerHTML = arenaWrap(b, railStandingsHtml(ctx, -1, true, t('Comedy Standings','喜剧积分榜')), ctx, game);
        if (e02Li.isAudience) bindE02RemoteEvents(vMode, st);
        return;
      }

      // Phone Controller view
      let b = `<div class="cl-prompt-card"><h3>${esc(st.promptText || '')}</h3></div>`;
      if (isBin) b += binaryPadsHtml(e02Li, ctx, { labelA: st.optionA || 'A', labelB: st.optionB || 'B', picked: e02SidePicked });
      else if (isPoll) b += avatarVoteGridHtml(e02Li, ctx, { players: psList, myId: e02Li.myId, excludeSelf: false, pickedId: e02VotedChoice });
      else if (isCourt) b += `<input id="e02CourtDef" class="cl-input" type="text" maxlength="60" value="${esc(e02Draft)}" placeholder="${esc(t('Optional 1-line defense…','可选：一句话辩护…'))}" style="min-height:46px;"/>` + binaryPadsHtml(e02Li, ctx, { labelA: t('AGREE','赞成'), labelB: t('DISAGREE','反对'), picked: e02SidePicked });
      else if (st.phase === 'submit') {
        if (e02Priv && e02Priv.submitted) b += `<div class="cl-badge" style="background:#10B981;color:#FFFFFF;padding:10px;">${esc(t('Locked In! Eyes on the TV.', '已锁定！请看大屏。'))}</div>`;
        else b += `<input id="e02CtrlIn" class="cl-input" type="text" maxlength="80" value="${esc(e02Draft)}" style="min-height:54px;" placeholder="${esc(t('Drop your punchline…','写下你的绝妙回答…'))}"/><div class="cl-soc-row"><button type="button" class="cl-btn cl-btn-gold cl-btn-3d" data-action="e02-ctrl-send" style="min-height:54px;flex:1;">${esc(t('Lock In','锁定'))}</button><button type="button" class="cl-btn cl-btn-ghost" data-action="e02-ctrl-house" style="min-height:54px;">${esc(t('House Line','官方金句'))}</button></div>`;
      } else if (st.phase === 'vote') {
        const ownId = e02Priv && e02Priv.ownChoiceId;
        b += `<div style="display:grid;gap:10px;">${(st.ballot || []).map(c => `<button type="button" class="cl-comedy-card ${e02VotedChoice === c.choiceId ? 'is-selected' : ''}" data-e02-vote-cid="${esc(c.choiceId)}" ${ownId === c.choiceId ? 'disabled' : ''} style="min-height:64px;opacity:${ownId === c.choiceId ? 0.4 : 1};"><strong>“${esc(c.text)}”</strong>${ownId === c.choiceId ? ` <small>(${esc(t('Yours','你的'))})</small>` : ''}</button>`).join('')}</div>`;
      } else if (st.phase === 'tally' && st.tally) {
        b += `<div class="cl-badge" style="background:#F4C35C;color:#181123;padding:8px;">${esc(st.resultNote || t('Scores updated!','分数已更新！'))}</div>`;
      }
      areaEl.innerHTML = arenaWrap(ctrlShellHtml(e02Li, ctx, game.name, st.phase, `<div style="text-align:center;display:grid;gap:12px;">${b}</div>`), '', ctx, game);
      bindE02RemoteEvents(vMode, st);
    }

    function bindE02RemoteEvents(vMode, st) {
      const ci = areaEl.querySelector('#e02CtrlIn'); if (ci) ci.addEventListener('input', () => { e02Draft = ci.value; });
      const cd = areaEl.querySelector('#e02CourtDef'); if (cd) cd.addEventListener('input', () => { e02Draft = cd.value; });
      areaEl.querySelector('[data-action="e02-ctrl-house"]')?.addEventListener('click', () => { e02Draft = lookupBotBank().houseLine; renderE02Remote(); });
      areaEl.querySelector('[data-action="e02-ctrl-send"]')?.addEventListener('click', () => {
        const val = (areaEl.querySelector('#e02CtrlIn')?.value || e02Draft || '').trim();
        if (!val) return;
        e02Draft = ''; e02Priv = Object.assign({}, e02Priv || {}, { submitted: true });
        liveSendInput(ctx, game, 'submit_entry', { text: val });
        sfx(ctx, 'cardSlap'); renderE02Remote();
      });
      areaEl.querySelectorAll('[data-e02-vote-cid]').forEach(btn => btn.addEventListener('click', () => {
        e02VotedChoice = btn.getAttribute('data-e02-vote-cid');
        liveSendInput(ctx, game, 'vote_entry', { choiceId: e02VotedChoice });
        sfx(ctx, 'stamp'); if (!e02Li.isAudience) renderE02Remote();
      }));
      areaEl.querySelectorAll('[data-vote-player]').forEach(btn => btn.addEventListener('click', () => {
        e02VotedChoice = btn.getAttribute('data-vote-player');
        liveSendInput(ctx, game, 'vote_player', { targetId: e02VotedChoice });
        sfx(ctx, 'stamp'); if (!e02Li.isAudience) renderE02Remote();
      }));
      areaEl.querySelectorAll('[data-binary-pick]').forEach(btn => btn.addEventListener('click', () => {
        e02SidePicked = btn.getAttribute('data-binary-pick');
        if (vMode === 'debate_vote') {
          const def = (areaEl.querySelector('#e02CourtDef')?.value || e02Draft || '').trim();
          liveSendInput(ctx, game, 'court_verdict', { side: e02SidePicked, defense: def });
          sfx(ctx, 'owlGavel');
        } else {
          liveSendInput(ctx, game, 'pick_side', { side: e02SidePicked, roundId: st.roundId });
          sfx(ctx, 'stamp');
        }
        if (!e02Li.isAudience) renderE02Remote();
      }));
    }

    if (liveE02) {
      tr.onLive('stage_sync', (ev) => {
        if (!ev || (ev.gameId !== game.slug && ev.slug !== game.slug) || e02Li.isHost) return;
        const next = ev.state || ev.publicPatch || e02Remote;
        if (liveE02Bin && next?.roundId !== e02Remote?.roundId) e02SidePicked = '';
        e02Remote = next;
        if (ev.privateState !== undefined) e02Priv = ev.privateState;
        renderE02Remote();
      }, ctx);
      if (e02Li.isHost) {
        tr.onLive('controller_input', (ev) => {
          if (!ev || ev.gameId !== game.slug) return;
          if (ev.action === 'submit_entry' && ev.fromId && ev.payload && ev.payload.text) {
            const text = maybePgScrub(ctx, String(ev.payload.text).slice(0, 80));
            e02EntriesById[ev.fromId] = { fromId: ev.fromId, fromName: ev.fromName, text };
            const authorIdx = seatIndex(ctx, names, ev);
            if (authorIdx < 0) return;
            entries.push({ authorIdx, fromId: ev.fromId, fromName: ev.fromName, choiceId: 'c_' + ev.fromId, text, isTruth: false, votes: 0, stamps: [] });
            e02BroadcastHost(); render();
          } else if (ev.action === 'vote_entry' && ev.fromId && ev.payload && ev.payload.choiceId) {
            if (ev.fromRole === 'audience') e02AudienceVotes[ev.fromId] = ev.payload.choiceId;
            else {
              e02VotesById[ev.fromId] = ev.payload.choiceId;
              const bIdx = ballotOrder.findIndex(x => x.choiceId === ev.payload.choiceId);
              if (bIdx >= 0) voterPicks[ev.fromId] = bIdx;
            }
            e02BroadcastHost(); render();
          } else if (ev.action === 'vote_player' && ev.payload && ev.payload.targetId) {
            const ps = liveSeatPlayers(e02Li, names);
            const tIdx = ps.findIndex(p => p.id === ev.payload.targetId);
            if (tIdx >= 0) { pollCounts[tIdx] = (pollCounts[tIdx] || 0) + 1; e02BroadcastHost(); render(); }
          } else if (ev.action === 'pick_side') {
            const { roundId, side } = ev.payload || {};
            if (!liveE02Bin || phase !== 'vote' || !dilemmaRoundId || roundId !== dilemmaRoundId) return;
            if (side !== 'A' && side !== 'B') return;
            const k = side === 'B' ? 'b' : 'a';
            binaryChoice[k] = (binaryChoice[k] || 0) + 1;
            e02BroadcastHost(); render();
          } else if (ev.action === 'court_verdict' && ev.payload && ev.payload.side) {
            const k = ev.payload.side === 'B' ? 'disagree' : 'agree';
            pollCounts[k] = (pollCounts[k] || 0) + 1;
            if (ev.payload.defense) e02Defenses[ev.fromId || Date.now()] = { name: ev.fromName || t('Juror','陪审员'), text: String(ev.payload.defense).slice(0, 60) };
            e02BroadcastHost(); render();
          }
        }, ctx);
      }
      if (!e02Li.isHost && e02Li.lv && typeof e02Li.lv.getLastStageSync === 'function') {
        const cached = e02Li.lv.getLastStageSync(game.slug);
        if (cached) { e02Remote = cached.state || cached.publicPatch || null; e02Priv = cached.privateState || null; }
        renderE02Remote();
        return () => { setDanger(ctx, 0); tr.cleanup(); };
      }
    }

    bindHostControlEvent(tr, (ev) => {
      if (ev.action !== 'timer_boost') return;
      if (ev.skipRound) {
        round = round >= totalRounds ? 1 : round + 1;
        loadRound();
        if (liveE02 && e02Li.isHost) e02BroadcastHost();
        return;
      }
      if (typeof ev.deltaSec === 'number' && ev.deltaSec > 0) {
        timerLeft = Math.min(300, timerLeft + ev.deltaSec);
        const disp = areaEl.querySelector('[data-role="e02-timer"]');
        if (disp) disp.textContent = fmtClock(timerLeft);
      }
      if (typeof ev.paused === 'boolean') {
        paused = ev.paused;
        render();
      }
    });

    loadRound();
    if (liveE02 && e02Li.isHost && !liveE02Bin) e02BroadcastHost();
    return () => { setDanger(ctx, 0); tr.cleanup(); };
  };

  /* ==========================================================================
   * ENGINE E03 — Atelier Drawing & Sketch (10 games)
   * True turn-by-turn Fake Stroke w/ procedural vector bot strokes,
   * flood-fill bucket, quadratic curves, Levenshtein heat radar, flipbook relay.
   * ========================================================================== */
  window.CL_ENGINES['E03'] = function (areaEl, game, ctx) {
    ensureFlipStyles();
    const tr = createTracker();
    const t = ctx.t;
    const esc = ctx.esc;
    const variant = (game.engineConfig && game.engineConfig.variant) || 'speed_guess';
    const baseTimer = Number(ruleVal(ctx, 'timer', (game.engineConfig && game.engineConfig.timerSeconds) || 60)) || 60;
    const names = playersOf(ctx);

    let difficulty = String(ruleVal(ctx, 'difficulty', 'easy'));
    let secretWord = '';
    let wordHidden = true;
    let color = ENAMEL_SWATCHES[0];
    let size = 6;
    let tool = 'pen'; // pen | fill | erase
    let undoStack = [];
    let strokeCount = 0;
    let oneLineWarn = false;
    let blindRevealed = false;
    let timerLeft = baseTimer;
    let timerRunning = false;
    let timerId = null;
    let constraint = ctx.pick(DRAW_CONSTRAINTS);
    let drawerIdx = 0;
    let relayFrames = [];
    let flipPlaying = false;
    let heatInfo = null;
    let botChatLog = [];

    // True Fake Stroke turn-by-turn state
    let fakeIdx = Math.min(1, names.length - 1);
    let fsPhase = 'draw'; // draw | vote | reveal
    let fsTurn = 0;
    let fsMaxTurns = names.length * 2;
    let fsRecipe = VECTOR_RECIPES[0];
    let fsAccused = -1;

    // Pixel mode
    let pixels = Array(100).fill('#FFFFFF');
    let pixelUndo = [];
    let pixelColor = PIXEL_PALETTE[0];
    let pixelPainting = false;

    // Emoji mode
    let emojiItem = null;
    let emojiMode = 'guess';
    let builtEmojis = [];
    let emojiRevealed = false;
    let emojiFeedback = '';

    let offCanvas = null, offCtx = null, canvasEl = null, canvasCtx = null;
    let drawing = false, lastPt = null, midPt = null;

    function pickWord() {
      const zh = isZh(ctx);
      const dw = ctx.decks.drawWords || {};
      const zhMap = {
        easy: dw.easyZh || ctx.decks.drawEasyZh || ctx.decks.easyZh,
        medium: dw.mediumZh || ctx.decks.drawMediumZh || ctx.decks.mediumZh,
        hard: dw.hardZh || ctx.decks.drawHardZh || ctx.decks.hardZh
      };
      const pool = (zh && Array.isArray(zhMap[difficulty]) && zhMap[difficulty].length) ? zhMap[difficulty] : (dw[difficulty] || (Array.isArray(dw) && dw.length ? dw : ['Lighthouse', 'Waffle', 'Compass', 'Balloon']));
      constraint = ctx.pick(DRAW_CONSTRAINTS);
      const rIdx = Math.floor(Math.random() * VECTOR_RECIPES.length);
      fsRecipe = VECTOR_RECIPES[rIdx];
      if (variant === 'fake_stroke') {
        const rm = RECIPE_META[rIdx] || { en: 'Cozy Cottage', zh: '温馨小屋' };
        secretWord = t(rm.en, rm.zh);
      } else {
        secretWord = customFirstPick(ctx, pool, 'drawWords') || 'Lighthouse';
      }
      fakeIdx = Math.floor(Math.random() * names.length);
      if (variant === 'fake_stroke' && fakeIdx === 0 && names.length > 1) fakeIdx = 1;
      fsTurn = 0; fsPhase = 'draw'; fsAccused = -1;
      heatInfo = null;
    }

    function letterHint() {
      const w = secretWord || '';
      if (!w) return '';
      const elapsed = baseTimer > 0 ? (baseTimer - timerLeft) / baseTimer : 0;
      const showN = elapsed > 0.65 ? Math.ceil(w.length * 0.5) : elapsed > 0.32 ? 1 : 0;
      return w.split('').map((ch, idx) => (ch === ' ' ? '  ' : (idx < showN || idx === 0 && elapsed > 0.25 ? ch.toUpperCase() : '_'))).join(' ');
    }

    function stopTimer() { timerRunning = false; if (timerId != null) { tr.clearInterval(timerId); timerId = null; } }
    function startTimer() {
      if (timerRunning) { stopTimer(); updateTimerUi(); return; }
      if (timerLeft <= 0) timerLeft = baseTimer;
      timerRunning = true;
      sfx(ctx, 'press');
      timerId = tr.setInterval(() => {
        timerLeft = Math.max(0, timerLeft - (variant === 'ultra_fast' ? 0.2 : 1));
        if (timerLeft <= 5 && timerLeft > 0 && Math.abs(timerLeft - Math.round(timerLeft)) < 0.08) sfx(ctx, 'heartbeat');
        if (timerLeft <= 0) { timerLeft = 0; stopTimer(); sfx(ctx, 'buzzer'); if (variant === 'blind_ink' && !blindRevealed) revealBlindCanvas(); }
        updateTimerUi();
        const lh = areaEl.querySelector('[data-role="e03-hint"]');
        if (lh && wordHidden) lh.textContent = letterHint();
      }, variant === 'ultra_fast' ? 200 : 1000, true);
      updateTimerUi();
    }
    function updateTimerUi() {
      const box = areaEl.querySelector('[data-role="e03-timer"]');
      if (box) box.innerHTML = timerRingSvg(timerLeft, baseTimer, '#2563EB');
    }

    function hexToRgb(hex) {
      const h = hex.replace('#', '');
      return [parseInt(h.slice(0,2),16), parseInt(h.slice(2,4),16), parseInt(h.slice(4,6),16), 255];
    }

    function floodFillAt(c, w, h, startX, startY, fillHex) {
      const img = c.getImageData(0, 0, w, h);
      const data = img.data;
      const sx = clamp(Math.floor(startX), 0, w - 1);
      const sy = clamp(Math.floor(startY), 0, h - 1);
      const idx0 = (sy * w + sx) * 4;
      const tr0 = data[idx0], tg0 = data[idx0 + 1], tb0 = data[idx0 + 2];
      const [fr, fg, fb] = hexToRgb(fillHex);
      if (Math.abs(tr0 - fr) < 12 && Math.abs(tg0 - fg) < 12 && Math.abs(tb0 - fb) < 12) return;
      const stack = [[sx, sy]];
      const visited = new Uint8Array(w * h);
      let steps = 0;
      while (stack.length && steps < w * h) {
        const [x, y] = stack.pop();
        if (x < 0 || x >= w || y < 0 || y >= h) continue;
        const p = y * w + x;
        if (visited[p]) continue;
        const i = p * 4;
        if (Math.abs(data[i] - tr0) > 36 || Math.abs(data[i + 1] - tg0) > 36 || Math.abs(data[i + 2] - tb0) > 36) continue;
        visited[p] = 1;
        data[i] = fr; data[i + 1] = fg; data[i + 2] = fb; data[i + 3] = 255;
        steps++;
        stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
      }
      c.putImageData(img, 0, 0);
    }

    function animateBotVectorStroke(targetPlayerIdx) {
      if (!canvasCtx || !canvasEl || tr.isDead()) return;
      const isFake = targetPlayerIdx === fakeIdx;
      const path = isFake ? DECOY_STROKES[fsTurn % DECOY_STROKES.length] : fsRecipe[fsTurn % fsRecipe.length];
      if (!path || path.length < 2) return;
      const col = MARKER_COLORS[targetPlayerIdx % MARKER_COLORS.length];
      const w = canvasEl.width, h = canvasEl.height;
      let seg = 0;
      const id = tr.setInterval(() => {
        if (seg >= path.length - 1) {
          tr.clearInterval(id);
          fsTurn += 1;
          sfx(ctx, 'press');
          if (fsTurn >= fsMaxTurns) { fsPhase = 'vote'; renderCanvasStudio(); }
          else {
            const nextSeat = fsTurn % names.length;
            const nextEl = areaEl.querySelector('[data-role="fs-turn-lbl"]');
            if (nextEl) nextEl.textContent = `${names[nextSeat]} (${fsTurn + 1}/${fsMaxTurns}) · ${t('Draw ONE continuous stroke!','每次仅画一笔！')}`;
            const badgeEl = areaEl.querySelector('[data-role="e03-hint-chip"]');
            if (badgeEl) badgeEl.textContent = `${t('Fake Stroke · Turn','假画家 · 回合')} ${Math.min(fsTurn + 1, fsMaxTurns)}/${fsMaxTurns}`;
            if (nextSeat !== 0) {
              tr.setTimeout(() => { if (!tr.isDead() && fsPhase === 'draw') animateBotVectorStroke(nextSeat); }, 380, true);
            }
          }
          return;
        }
        canvasCtx.strokeStyle = col;
        canvasCtx.lineWidth = 7;
        canvasCtx.lineCap = 'round';
        canvasCtx.beginPath();
        canvasCtx.moveTo(path[seg][0] * w, path[seg][1] * h);
        canvasCtx.lineTo(path[seg + 1][0] * w, path[seg + 1][1] * h);
        canvasCtx.stroke();
        seg += 1;
      }, 170, true);
    }

    function revealBlindCanvas() {
      blindRevealed = true;
      if (canvasCtx && offCanvas) {
        canvasCtx.fillStyle = '#FFFFFF';
        canvasCtx.fillRect(0, 0, canvasEl.width, canvasEl.height);
        canvasCtx.drawImage(offCanvas, 0, 0);
      }
      sfx(ctx, 'correct');
    }

    function drawSplitGuide(c, w, h) {
      if (variant !== 'half_split') return;
      c.save(); c.strokeStyle = 'rgba(217,65,54,0.55)'; c.setLineDash([8, 8]); c.lineWidth = 2;
      c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.stroke(); c.restore();
    }

    function initCanvas() {
      canvasEl = areaEl.querySelector('canvas.cl-draw-pad');
      if (!canvasEl) return;
      canvasEl.width = 640; canvasEl.height = 360;
      canvasCtx = canvasEl.getContext('2d');
      canvasCtx.lineCap = 'round'; canvasCtx.lineJoin = 'round';
      canvasCtx.fillStyle = variant === 'blind_ink' ? '#E2E8F0' : '#FFFFFF';
      canvasCtx.fillRect(0, 0, 640, 360);
      drawSplitGuide(canvasCtx, 640, 360);

      if (variant === 'blind_ink') {
        offCanvas = document.createElement('canvas');
        offCanvas.width = 640; offCanvas.height = 360;
        offCtx = offCanvas.getContext('2d');
        offCtx.lineCap = 'round'; offCtx.lineJoin = 'round';
        offCtx.fillStyle = '#FFFFFF'; offCtx.fillRect(0, 0, 640, 360);
        canvasCtx.fillStyle = 'rgba(15,23,42,0.45)';
        canvasCtx.font = '700 18px system-ui, sans-serif';
        canvasCtx.textAlign = 'center';
        canvasCtx.fillText(t('Invisible Ink Active — Draw Here!', '隐形墨水模式 — 在此作画！'), 320, 180);
      }

      const activeCtx = () => (variant === 'blind_ink' && !blindRevealed ? offCtx : canvasCtx);
      const activeCanvas = () => (variant === 'blind_ink' && !blindRevealed ? offCanvas : canvasEl);
      const getPt = (e) => {
        const rect = canvasEl.getBoundingClientRect();
        const cx = e.touches ? e.touches[0].clientX : e.clientX;
        const cy = e.touches ? e.touches[0].clientY : e.clientY;
        return { x: (cx - rect.left) * (640 / rect.width), y: (cy - rect.top) * (360 / rect.height) };
      };

      let chunkPts = [];
      let strokeCol = color;
      let strokeW = size;
      const pushChunk = (finalFlush) => {
        if (chunkPts.length < 2) return;
        const pkt = chunkPts.slice(0, 60);
        chunkPts = finalFlush ? [] : chunkPts.slice(-2);
        if (e03Li.isLive) {
          if (e03Li.isHost) {
            e03Strokes.push({ c: strokeCol, w: strokeW, pts: pkt });
            if (e03Strokes.length > 60) e03Strokes.shift();
            e03BroadcastHost();
          } else {
            liveSendInput(ctx, game, 'draw_stroke', { c: strokeCol, w: strokeW, pts: pkt });
          }
        }
      };

      const begin = (e) => {
        if (variant === 'ultra_fast' && timerLeft <= 0 && !timerRunning) return;
        e.preventDefault();
        const pt = getPt(e);
        const c = activeCtx();
        if (undoStack.length > 20) undoStack.shift();
        undoStack.push(activeCanvas().toDataURL());
        if (tool === 'fill') {
          floodFillAt(c, 640, 360, pt.x, pt.y, color);
          sfx(ctx, 'press');
          return;
        }
        if (variant === 'one_line' && strokeCount >= 1) {
          oneLineWarn = true;
          const wb = areaEl.querySelector('[data-role="oneline-warn"]');
          if (wb) wb.textContent = t('Pen lifted! Stroke #', '已提笔！第 ') + (strokeCount + 1);
          sfx(ctx, 'wrong');
        }
        drawing = true;
        strokeCount += 1;
        lastPt = pt; midPt = pt;
        strokeCol = tool === 'erase' ? '#FFFFFF' : (variant === 'fake_stroke' ? MARKER_COLORS[fsTurn % MARKER_COLORS.length] : color);
        strokeW = tool === 'erase' ? size * 2.6 : size;
        chunkPts = [Math.round(pt.x * 1000 / 640), Math.round(pt.y * 1000 / 360)];
        c.strokeStyle = strokeCol;
        c.lineWidth = strokeW;
        c.beginPath(); c.moveTo(pt.x, pt.y); c.lineTo(pt.x + 0.1, pt.y + 0.1); c.stroke();
      };

      const move = (e) => {
        if (!drawing) return;
        e.preventDefault();
        const pt = getPt(e);
        const c = activeCtx();
        const nx = (lastPt.x + pt.x) / 2, ny = (lastPt.y + pt.y) / 2;
        c.beginPath();
        c.moveTo(midPt.x, midPt.y);
        c.quadraticCurveTo(lastPt.x, lastPt.y, nx, ny);
        c.stroke();
        chunkPts.push(Math.round(pt.x * 1000 / 640), Math.round(pt.y * 1000 / 360));
        if (chunkPts.length >= 40) pushChunk(false);
        lastPt = pt; midPt = { x: nx, y: ny };
      };

      const end = () => {
        if (!drawing) return;
        drawing = false; lastPt = null; midPt = null;
        pushChunk(true);
        if (variant === 'fake_stroke' && fsPhase === 'draw') {
          fsTurn += 1;
          if (fsTurn >= fsMaxTurns) { fsPhase = 'vote'; renderCanvasStudio(); }
          else if ((fsTurn % names.length) !== 0) animateBotVectorStroke(fsTurn % names.length);
        } else {
          const rivalBots = names.slice(1).length ? names.slice(1) : [t('Rival','对手')];
          const bot = rivalBots[strokeCount % rivalBots.length];
          const w = secretWord || '';
          let guessTxt = '';
          if (strokeCount <= 1) guessTxt = ctx.pick([t('Looks round-ish…','看起来圆圆的……'), t('Something from daily life?','像日常用品？'), t('Interesting outline!','轮廓很有意思！')]);
          else if (strokeCount === 2) guessTxt = t(`Maybe ${w.length} letters?`,`大概 ${w.length} 个字母？`);
          else if (strokeCount === 3) guessTxt = t(`Starts with "${(w[0] || '?').toUpperCase()}"?`,`是“${(w[0] || '?').toUpperCase()}”开头的吗？`);
          else if (strokeCount === 4) guessTxt = t(`Could it be a ${w.slice(0, Math.max(2, Math.ceil(w.length * 0.5)))}…?`,`难道是 ${w.slice(0, Math.max(2, Math.ceil(w.length * 0.5)))}……？`);
          else {
            guessTxt = t(`Oh! Is it ${w}?!`, `啊！是不是 ${w}？！`);
            if (!e03Li.isLive) {
              wordHidden = false;
              const sw = areaEl.querySelector('[data-role="e03-secret-word"]');
              if (sw) sw.textContent = w;
              award(ctx, Math.max(1, names.indexOf(bot)), 1);
              sfx(ctx, 'correct');
            }
          }
          botChatLog.push({ bot, text: guessTxt });
          if (botChatLog.length > 8) botChatLog.shift();
          const feed = areaEl.querySelector('[data-role="e03-chat-feed"]');
          if (feed) feed.innerHTML = botChatLog.map(m => `<div class="cl-bot-chatter-line" style="font-size:12px;"><strong>${esc(m.bot)}:</strong> “${esc(m.text)}”</div>`).join('');
        }
      };

      tr.clearSubListeners();
      tr.onSub(canvasEl, 'mousedown', begin);
      tr.onSub(canvasEl, 'mousemove', move);
      tr.onSub(canvasEl, 'touchstart', begin, { passive: false });
      tr.onSub(canvasEl, 'touchmove', move, { passive: false });
      tr.onSub(window, 'mouseup', end);
      tr.onSub(window, 'touchend', end);
    }

    function clearCanvas() {
      strokeCount = 0; oneLineWarn = false; blindRevealed = false;
      if (canvasCtx && canvasEl) {
        undoStack.push((variant === 'blind_ink' && offCanvas ? offCanvas : canvasEl).toDataURL());
        canvasCtx.fillStyle = variant === 'blind_ink' ? '#E2E8F0' : '#FFFFFF';
        canvasCtx.fillRect(0, 0, 640, 360);
        drawSplitGuide(canvasCtx, 640, 360);
      }
      sfx(ctx, 'press');
    }

    function undoCanvas() {
      if (!undoStack.length || !canvasCtx || !canvasEl) return;
      const url = undoStack.pop();
      const img = new Image();
      img.onload = () => {
        const tgt = (variant === 'blind_ink' && !blindRevealed && offCtx) ? offCtx : canvasCtx;
        tgt.clearRect(0, 0, 640, 360); tgt.drawImage(img, 0, 0); drawSplitGuide(tgt, 640, 360);
      };
      img.src = url;
      sfx(ctx, 'press');
    }

    function playFlipbook() {
      if (flipPlaying || relayFrames.length < 2) return;
      flipPlaying = true;
      let idx = 0;
      const el = areaEl.querySelector('[data-role="flipbook-view"]');
      const id = tr.setInterval(() => {
        if (!el) { tr.clearInterval(id); flipPlaying = false; return; }
        const f = relayFrames[idx];
        el.innerHTML = `<img src="${f.data}" alt="frame" style="width:100%;max-width:440px;border-radius:12px;background:#FFFFFF;border:1px solid rgba(0,0,0,0.12);"/><div style="font-size:12px;font-weight:700;margin-top:4px;">#${idx + 1} · ${esc(f.author)}</div>`;
        idx += 1;
        if (idx >= relayFrames.length) { tr.clearInterval(id); flipPlaying = false; sfx(ctx, 'correct'); }
      }, 900, true);
    }

    function renderPixelMode() {
      const pxMain = `
        <div class="cl-soc-between" style="margin-bottom:10px;">
          <div><span class="cl-badge">${esc(t('10×10 Pixel Studio', '10×10 像素画'))}</span><strong style="margin-left:8px;">${wordHidden ? '••••••••' : esc(secretWord)}</strong><button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="toggle-word" style="margin-left:6px;">${wordHidden ? esc(t('Show','显示')) : esc(t('Hide','隐藏'))}</button></div>
          <div class="cl-soc-row"><div data-role="e03-timer">${timerRingSvg(timerLeft, baseTimer, '#2563EB')}</div><button type="button" class="cl-btn cl-btn-primary cl-btn-sm cl-btn-3d" data-action="timer-toggle">${timerRunning ? esc(t('Pause','暂停')) : esc(t('Start','开始'))}</button></div>
        </div>
        <div class="cl-draw-toolbar" style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-bottom:10px;">
          ${PIXEL_PALETTE.map((c, idx) => `<button type="button" class="cl-swatch ${pixelColor === c ? 'is-active' : ''}" data-px-col="${c}" aria-label="Color ${idx + 1}" style="width:28px;height:28px;border-radius:50%;background:${c};border:${pixelColor === c ? '3px solid #F4C35C' : '1.5px solid rgba(29,23,18,0.28)'};"></button>`).join('')}
          <button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="px-undo">${esc(t('Undo','撤销'))}</button>
          <button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="px-fill">${esc(t('Fill','填充'))}</button>
          <button type="button" class="cl-btn cl-btn-danger cl-btn-sm" data-action="px-clear">${esc(t('Clear','清空'))}</button>
          <button type="button" class="cl-btn cl-btn-gold cl-btn-sm cl-btn-3d" data-action="new-word">${esc(t('New Word','换词'))}</button>
        </div>
        <div class="cl-pixel-grid" style="display:grid;grid-template-columns:repeat(10,1fr);gap:2px;max-width:440px;margin:0 auto;padding:10px;background:#1E293B;border-radius:16px;">
          ${pixels.map((c, i) => `<div class="cl-pixel-cell" data-px="${i}" style="aspect-ratio:1/1;background:${c};border-radius:2px;cursor:crosshair;"></div>`).join('')}
        </div>
        <div class="cl-soc-row" style="margin-top:14px;"><button type="button" class="cl-btn cl-btn-primary cl-btn-3d" data-action="guessed-win">${esc(t('Guessed! +2', '猜对了！+2'))}</button></div>`;
      areaEl.innerHTML = arenaWrap(pxMain, railStandingsHtml(ctx, drawerIdx, true, t('Atelier Standings', '画室积分榜')), ctx, game);
      bindQuickScoreButtons(areaEl, ctx, () => updateRailStandings(areaEl, ctx, drawerIdx, true));
      tr.clearSubListeners();
      tr.onSub(window, 'mouseup', () => { pixelPainting = false; });
      tr.onSub(window, 'touchend', () => { pixelPainting = false; });
      const paint = el => { const i = Number(el.getAttribute('data-px')); pixels[i] = pixelColor; el.style.background = pixelColor; };
      areaEl.querySelectorAll('.cl-pixel-cell').forEach(cell => {
        cell.addEventListener('mousedown', () => { pixelUndo.push(pixels.slice()); pixelPainting = true; paint(cell); sfx(ctx, 'press'); });
        cell.addEventListener('mouseenter', () => { if (pixelPainting) paint(cell); });
        cell.addEventListener('touchstart', e => { e.preventDefault(); pixelUndo.push(pixels.slice()); pixelPainting = true; paint(cell); }, { passive: false });
      });
      areaEl.querySelectorAll('[data-px-col]').forEach(b => b.addEventListener('click', () => { pixelColor = b.getAttribute('data-px-col'); sfx(ctx, 'press'); renderPixelMode(); }));
      areaEl.querySelectorAll('[data-action]').forEach(b => b.addEventListener('click', () => {
        const a = b.getAttribute('data-action');
        if (a === 'toggle-word') { wordHidden = !wordHidden; renderPixelMode(); }
        else if (a === 'timer-toggle') startTimer();
        else if (a === 'px-undo' && pixelUndo.length) { pixels = pixelUndo.pop(); renderPixelMode(); }
        else if (a === 'px-fill') { pixelUndo.push(pixels.slice()); pixels = Array(100).fill(pixelColor); renderPixelMode(); }
        else if (a === 'px-clear') { pixelUndo.push(pixels.slice()); pixels = Array(100).fill('#FFFFFF'); renderPixelMode(); }
        else if (a === 'new-word') { pickWord(); pixels = Array(100).fill('#FFFFFF'); timerLeft = baseTimer; stopTimer(); renderPixelMode(); }
        else if (a === 'guessed-win') { award(ctx, drawerIdx, 2); drawerIdx = (drawerIdx + 1) % names.length; sfx(ctx, 'correct'); popConfetti(ctx, areaEl); updateRailStandings(areaEl, ctx, drawerIdx, true); }
      }));
    }

    function locEmoji(item) {
      if (!item) return { emojis: '🌧️🌈', answer: t('Rainbow after rain', '雨后彩虹') };
      return isZh(ctx) && item.answerZh ? Object.assign({}, item, { answer: item.answerZh }) : item;
    }

    function renderEmojiMode() {
      if (!emojiItem) emojiItem = locEmoji(ctx.pick(ctx.decks.emojiClues || [{ emojis: '🌧️🌈', answer: 'Rainbow after rain' }]));
      const emMain = `<div style="text-align:center;">
        <div class="cl-soc-between" style="margin-bottom:10px;">
          <div class="cl-soc-row"><button type="button" class="cl-chip ${emojiMode === 'guess' ? 'is-active' : ''}" data-em-mode="guess">${esc(t('Guess Clue','看表情猜词'))}</button><button type="button" class="cl-chip ${emojiMode === 'build' ? 'is-active' : ''}" data-em-mode="build">${esc(t('Build Clue','自选表情出题'))}</button></div>
          <button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="em-next">${esc(t('Next','下一题'))}</button>
        </div>
        ${emojiMode === 'guess' ? `
          <div class="cl-prompt-card" style="padding:26px 16px;"><div style="font-size:50px;letter-spacing:8px;">${esc(emojiItem.emojis)}</div>${emojiRevealed ? `<div style="margin-top:12px;font-size:20px;font-weight:800;color:#10B981;">${esc(emojiItem.answer)}</div>` : ''}</div>
          <div class="cl-soc-row" style="margin-top:12px;"><input id="clEmojiGuess" class="cl-input" type="text" style="min-width:200px;" placeholder="${esc(t('Type your guess…','输入答案…'))}"/><button type="button" class="cl-btn cl-btn-primary cl-btn-3d" data-action="em-check">${esc(t('Check','核对'))}</button><button type="button" class="cl-btn cl-btn-gold cl-btn-3d" data-action="em-reveal">${esc(t('Reveal','揭晓'))}</button></div>
          ${heatInfo ? `<div class="cl-radar-strip" style="margin:10px auto;max-width:340px;"><div style="height:10px;border-radius:999px;background:${heatInfo.col};width:${heatInfo.pct}%;transition:width 0.3s ease;"></div><small style="font-weight:800;">${esc(t(heatInfo.labelEn, heatInfo.labelZh))}</small></div>` : ''}
          ${emojiFeedback ? `<div style="margin-top:8px;font-weight:800;">${esc(emojiFeedback)}</div>` : ''}
        ` : `
          <div class="cl-prompt-card" style="margin-bottom:10px;"><h3>${wordHidden ? '••••••' : esc(secretWord)}</h3><button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="toggle-word">${wordHidden ? esc(t('Show','显示')) : esc(t('Hide','隐藏'))}</button></div>
          <div style="min-height:58px;padding:10px;border:1.5px dashed rgba(29,23,18,0.3);border-radius:12px;background:#FFFFFF;font-size:34px;letter-spacing:6px;margin-bottom:10px;">${builtEmojis.length ? builtEmojis.join('') : `<span style="font-size:13px;color:#64748B;letter-spacing:0;">${esc(t('Pick up to 6 emojis…','最多选6个表情…'))}</span>`}</div>
          <div style="display:flex;flex-wrap:wrap;gap:4px;justify-content:center;max-height:170px;overflow-y:auto;padding:6px;">${EMOJI_PALETTE.map(em => `<button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-em-pick="${em}" style="font-size:20px;padding:4px 6px;">${em}</button>`).join('')}</div>
          <div class="cl-soc-row" style="margin-top:10px;"><button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="em-undo">${esc(t('Undo','退格'))}</button><button type="button" class="cl-btn cl-btn-danger cl-btn-sm" data-action="em-clear">${esc(t('Clear','清空'))}</button><button type="button" class="cl-btn cl-btn-primary cl-btn-3d" data-action="guessed-win">${esc(t('Guessed! +2','猜对了！+2'))}</button></div>
        `}
      </div>`;
      areaEl.innerHTML = arenaWrap(emMain, railStandingsHtml(ctx, drawerIdx, true, t('Atelier Standings', '画室积分榜')), ctx, game);
      bindQuickScoreButtons(areaEl, ctx, () => updateRailStandings(areaEl, ctx, drawerIdx, true));
      areaEl.querySelectorAll('[data-em-mode]').forEach(b => b.addEventListener('click', () => { emojiMode = b.getAttribute('data-em-mode'); renderEmojiMode(); }));
      areaEl.querySelectorAll('[data-em-pick]').forEach(b => b.addEventListener('click', () => { if (builtEmojis.length < 6) { builtEmojis.push(b.getAttribute('data-em-pick')); sfx(ctx, 'press'); renderEmojiMode(); } }));
      areaEl.querySelectorAll('[data-action]').forEach(b => b.addEventListener('click', () => {
        const a = b.getAttribute('data-action');
        if (a === 'em-next') { emojiItem = locEmoji(ctx.pick(ctx.decks.emojiClues)); emojiRevealed = false; emojiFeedback = ''; heatInfo = null; pickWord(); builtEmojis = []; renderEmojiMode(); }
        else if (a === 'em-reveal') { emojiRevealed = true; sfx(ctx, 'flip'); renderEmojiMode(); }
        else if (a === 'em-check') {
          const val = (areaEl.querySelector('#clEmojiGuess')?.value || '').trim();
          heatInfo = guessHeat(val, emojiItem.answer);
          if (heatInfo.pct === 100) { emojiRevealed = true; emojiFeedback = t('Spot on! +2', '猜中了！+2'); award(ctx, drawerIdx, 2); sfx(ctx, 'correct'); popConfetti(ctx, areaEl); }
          else { emojiFeedback = t(heatInfo.labelEn, heatInfo.labelZh); sfx(ctx, 'wrong'); }
          renderEmojiMode();
        } else if (a === 'toggle-word') { wordHidden = !wordHidden; renderEmojiMode(); }
        else if (a === 'em-undo') { builtEmojis.pop(); renderEmojiMode(); }
        else if (a === 'em-clear') { builtEmojis = []; renderEmojiMode(); }
        else if (a === 'guessed-win') { award(ctx, drawerIdx, 2); drawerIdx = (drawerIdx + 1) % names.length; sfx(ctx, 'correct'); popConfetti(ctx, areaEl); updateRailStandings(areaEl, ctx, drawerIdx, true); }
      }));
    }

    function renderCanvasStudio() {
      const hintChip = variant === 'fake_stroke' ? `${t('Fake Stroke · Turn','假画家 · 回合')} ${Math.min(fsTurn + 1, fsMaxTurns)}/${fsMaxTurns}`
        : variant === 'one_line' ? `${t('One-Line · Strokes:','一笔画 · 笔数:')} ${strokeCount}`
        : variant === 'half_split' ? t('Left: Artist A · Right: Artist B', '左：画手A · 右：画手B')
        : variant === 'coop_exclude' ? `${t('Rule: ', '限制：')}${t(constraint.en, constraint.zh)}`
        : variant === 'blind_ink' ? t('Invisible Ink — Reveal after!', '隐形墨水 — 画完揭晓！')
        : variant === 'ultra_fast' ? t('5-Second Lightning Doodle!', '5 秒极速涂鸦！')
        : t('Atelier Drafting Studio', '木桌绘板工作室');

      const isFakeVote = variant === 'fake_stroke' && (fsPhase === 'vote' || fsPhase === 'reveal');
      const canvasMain = isFakeVote ? `
        <div class="cl-panel" style="text-align:center;">
          <h3>${esc(fsPhase === 'vote' ? t('Vote the Fake Artist!', '投票指认假画家！') : (fsAccused === fakeIdx ? t('Caught the Fake Artist! Artists Win!', '揪出假画家！画家阵营胜！') : `${names[fakeIdx]} ${t('slipped away!', '成功溜走！')}`))}</h3>
          <div class="cl-ballot-grid" style="margin:12px 0;">
            ${names.map((n, i) => `<button type="button" class="cl-ballot-card ${fsAccused === i ? 'is-selected' : ''}" data-fs-accuse="${i}" style="${fsPhase === 'reveal' && i === fakeIdx ? 'border:2.5px solid #D94136;' : ''}">
              <span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${MARKER_COLORS[i % MARKER_COLORS.length]};margin-right:4px;"></span><strong>${esc(n)}</strong>
              ${fsPhase === 'reveal' ? `<div><span class="cl-badge" style="margin-top:4px;background:${i === fakeIdx ? '#D94136' : '#10B981'};color:#FFFFFF;">${esc(i === fakeIdx ? t('FAKE ARTIST','假画家') : t('ARTIST','真画家'))}</span></div>` : ''}
            </button>`).join('')}
          </div>
          <div class="cl-soc-row">
            ${fsPhase === 'vote' ? `<button type="button" class="cl-btn cl-btn-gold cl-btn-3d" data-action="fs-reveal" ${fsAccused < 0 ? 'disabled' : ''}>${esc(t('Reveal Fake Artist', '揭晓假画家'))}</button>` : `<button type="button" class="cl-btn cl-btn-primary cl-btn-3d" data-action="new-word">${esc(t('Next Sketch Round', '再来一局'))}</button>`}
          </div>
        </div>` : `
        <div class="cl-soc-between" style="margin-bottom:8px;">
          <div>
            <span class="cl-badge" data-role="e03-hint-chip">${esc(hintChip)}</span>
            <strong data-role="e03-secret-word" style="margin-left:8px;padding:3px 10px;background:var(--cl-card,#FFFDF8);border-radius:8px;border:1px solid var(--cl-border-strong,rgba(29,23,18,0.18));">${wordHidden ? '••••••••' : esc(secretWord)}</strong>
            <span data-role="e03-hint" style="margin-left:8px;font-family:monospace;font-size:13px;font-weight:800;letter-spacing:2px;opacity:0.75;">${wordHidden ? letterHint() : ''}</span>
            <button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="toggle-word" aria-label="${esc(wordHidden ? t('Show secret word','显示秘密词') : t('Hide secret word','隐藏秘密词'))}" title="${esc(wordHidden ? t('Show secret word','显示秘密词') : t('Hide secret word','隐藏秘密词'))}" style="margin-left:4px;">${wordHidden ? esc(t('Show','显示')) : esc(t('Hide','隐藏'))}</button>
          </div>
          <div class="cl-soc-row"><div data-role="e03-timer">${timerRingSvg(timerLeft, baseTimer, '#2563EB')}</div><button type="button" class="cl-btn cl-btn-primary cl-btn-sm cl-btn-3d" data-action="timer-toggle">${timerRunning ? esc(t('Pause','暂停')) : esc(t('Start','开始'))}</button></div>
        </div>
        ${variant === 'one_line' ? `<div data-role="oneline-warn" style="color:#D94136;font-size:12px;font-weight:800;margin-bottom:4px;">${oneLineWarn ? esc(t('Pen lifted!','已提笔！')) : ''}</div>` : ''}
        ${variant === 'fake_stroke' ? `<div style="font-size:12px;font-weight:700;margin-bottom:6px;" data-role="fs-turn-lbl">${esc(names[fsTurn % names.length])} (${fsTurn + 1}/${fsMaxTurns}) · ${esc(t('Draw ONE continuous stroke!','每次仅画一笔！'))}</div>` : ''}
        <div class="cl-canvas-wrap">
          <div class="cl-draw-toolbar cl-e03-toolbar-row">
            ${['easy','medium','hard'].map(d => `<button type="button" class="cl-chip ${difficulty === d ? 'is-active' : ''}" data-diff="${d}">${esc(d === 'easy' ? t('Easy','易') : d === 'medium' ? t('Med','中') : t('Hard','难'))}</button>`).join('')}
            ${ENAMEL_SWATCHES.map((c, idx) => `<button type="button" class="cl-swatch ${tool !== 'erase' && color === c ? 'is-active' : ''}" data-col="${c}" aria-label="${esc(t('Brush color ','画笔颜色 '))}${idx + 1}" title="${c}" style="width:22px;height:22px;min-width:22px;border-radius:50%;background:${c};border:${tool !== 'erase' && color === c ? '2.5px solid #F4C35C' : '1.5px solid rgba(29,23,18,0.28)'};"></button>`).join('')}
            <button type="button" class="cl-chip ${tool === 'pen' ? 'is-active' : ''}" data-tool="pen">${esc(t('Pen','笔'))}</button>
            <button type="button" class="cl-chip ${tool === 'fill' ? 'is-active' : ''}" data-tool="fill">${esc(t('Fill','填'))}</button>
            <button type="button" class="cl-chip ${tool === 'erase' ? 'is-active' : ''}" data-tool="erase">${esc(t('Erase','擦'))}</button>
            ${[3,7,14].map(sz => `<button type="button" class="cl-chip ${size === sz ? 'is-active' : ''}" data-size="${sz}">${sz === 3 ? 'S' : sz === 7 ? 'M' : 'L'}</button>`).join('')}
            <button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="undo" aria-label="${esc(t('Undo','撤销'))}">${ico(ctx, 'undo')} ${esc(t('Undo','撤'))}</button>
            <button type="button" class="cl-btn cl-btn-danger cl-btn-sm" data-action="clear" aria-label="${esc(t('Clear','清空'))}">${ico(ctx, 'trash')} ${esc(t('Clear','清'))}</button>
          </div>
          <div class="cl-paper-frame" style="padding:8px;"><canvas class="cl-draw-pad" style="border-radius:10px;background:#FFFFFF;cursor:crosshair;width:100%;max-width:720px;height:auto;max-height:360px;aspect-ratio:16/9;margin:0 auto;"></canvas></div>
          <div class="cl-bot-ticker" data-role="e03-bot-ticker"></div>
        </div>
        <div class="cl-soc-row" style="margin-top:10px;">
          ${variant !== 'fake_stroke' ? `<input id="clDrawGuessIn" class="cl-input" type="text" style="flex:1;min-width:170px;" placeholder="${esc(t('Type a guess…','输入猜测…'))}"/>
          <button type="button" class="cl-btn cl-btn-gold cl-btn-sm cl-btn-3d" data-action="draw-check-guess">${esc(t('Check','核对'))}</button>
          <button type="button" class="cl-btn cl-btn-primary cl-btn-sm cl-btn-3d" data-action="guessed-win">${esc(t('Correct! +1','猜对了！+1'))}</button>` : ''}
          ${variant === 'blind_ink' ? `<button type="button" class="cl-btn cl-btn-gold cl-btn-sm cl-btn-3d" data-action="reveal-blind">${esc(t('Reveal Drawing','揭晓画作'))}</button>` : ''}
          ${variant === 'relay_chain' ? `<button type="button" class="cl-btn cl-btn-gold cl-btn-sm cl-btn-3d" data-action="relay-save">${esc(t('Save Frame','保存画帧'))}</button>` : ''}
          ${variant === 'fake_stroke' ? `<button type="button" class="cl-btn cl-btn-gold cl-btn-sm cl-btn-3d" data-action="fs-go-vote">${esc(t('Vote Now','立即投票'))}</button>` : ''}
          <button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="new-word">${esc(t('New Word','换词'))}</button>
        </div>
        <div data-role="e03-radar-wrap" style="min-height:4px;">${heatInfo ? `<div class="cl-radar-strip" style="margin:8px auto 0;max-width:420px;padding:6px 10px;border-radius:10px;background:var(--cl-card,#FFFDF8);border:1px solid var(--cl-border,rgba(29,23,18,0.12));"><div style="height:8px;border-radius:999px;background:${heatInfo.col};width:${heatInfo.pct}%;transition:width 0.3s ease;"></div><small style="font-weight:800;">${esc(t(heatInfo.labelEn, heatInfo.labelZh))}</small></div>` : ''}</div>
        ${variant === 'relay_chain' && relayFrames.length ? `<div style="margin-top:12px;text-align:center;">
          <button type="button" class="cl-btn cl-btn-primary cl-btn-sm cl-btn-3d" data-action="play-flipbook">${esc(t('Play Flipbook','播放翻页动画'))} (${relayFrames.length})</button>
          <div data-role="flipbook-view" style="margin-top:8px;"></div>
        </div>` : ''}`;

      const e03Rail = `
        <div class="cl-rail-block">
          <div class="cl-rail-title" style="margin-bottom:8px;">${esc(t('Live Guess Feed', '实时猜测'))}</div>
          <div data-role="e03-chat-feed" class="cl-bot-chatter" style="display:grid;gap:5px;max-height:200px;overflow-y:auto;">
            ${botChatLog.length ? botChatLog.map(m => `<div class="cl-bot-chatter-line" style="font-size:12px;"><strong>${esc(m.bot)}:</strong> “${esc(m.text)}”</div>`).join('') : `<div style="font-size:12px;opacity:0.68;">${esc(t(`Draw a stroke to wake up ${names.slice(1,3).join(' & ') || 'the room'}.`, '落笔即可触发实时竞猜。'))}</div>`}
          </div>
        </div>
        ${railStandingsHtml(ctx, drawerIdx, true, t('Atelier Standings', '画室积分榜'))}`;

      areaEl.innerHTML = arenaWrap(canvasMain, e03Rail, ctx, game);
      if (!isFakeVote) initCanvas();
      bindQuickScoreButtons(areaEl, ctx, () => updateRailStandings(areaEl, ctx, drawerIdx, true));
      areaEl.querySelectorAll('[data-col]').forEach(b => b.addEventListener('click', () => { color = b.getAttribute('data-col'); if (tool === 'erase') tool = 'pen'; sfx(ctx, 'press'); areaEl.querySelectorAll('[data-col]').forEach(x => x.style.border = x === b ? '3px solid #F4C35C' : '1.5px solid rgba(29,23,18,0.28)'); }));
      areaEl.querySelectorAll('[data-tool]').forEach(b => b.addEventListener('click', () => { tool = b.getAttribute('data-tool'); sfx(ctx, 'press'); areaEl.querySelectorAll('[data-tool]').forEach(x => x.classList.toggle('is-active', x === b)); }));
      areaEl.querySelectorAll('[data-size]').forEach(b => b.addEventListener('click', () => { size = Number(b.getAttribute('data-size')); sfx(ctx, 'press'); areaEl.querySelectorAll('[data-size]').forEach(x => x.classList.toggle('is-active', x === b)); }));
      areaEl.querySelectorAll('[data-diff]').forEach(b => b.addEventListener('click', () => { difficulty = b.getAttribute('data-diff'); pickWord(); renderCanvasStudio(); }));
      areaEl.querySelectorAll('[data-fs-accuse]').forEach(b => b.addEventListener('click', () => { fsAccused = Number(b.getAttribute('data-fs-accuse')); sfx(ctx, 'stamp'); renderCanvasStudio(); }));
      const gi = areaEl.querySelector('#clDrawGuessIn');
      if (gi) gi.addEventListener('keydown', e => { if (e.key === 'Enter') areaEl.querySelector('[data-action="draw-check-guess"]')?.click(); });
      areaEl.querySelectorAll('[data-action]').forEach(b => b.addEventListener('click', () => {
        const a = b.getAttribute('data-action');
        if (a === 'clear') clearCanvas();
        else if (a === 'undo') undoCanvas();
        else if (a === 'reveal-blind') revealBlindCanvas();
        else if (a === 'timer-toggle') startTimer();
        else if (a === 'toggle-word') {
          wordHidden = !wordHidden;
          const sw = areaEl.querySelector('[data-role="e03-secret-word"]');
          if (sw) sw.textContent = wordHidden ? '••••••••' : secretWord;
          const lh = areaEl.querySelector('[data-role="e03-hint"]');
          if (lh) lh.textContent = wordHidden ? letterHint() : '';
          const lbl = wordHidden ? t('Show', '显示') : t('Hide', '隐藏');
          const aria = wordHidden ? t('Show secret word', '显示秘密词') : t('Hide secret word', '隐藏秘密词');
          b.textContent = lbl; b.setAttribute('aria-label', aria); b.setAttribute('title', aria);
          sfx(ctx, 'press');
        }
        else if (a === 'new-word') { pickWord(); stopTimer(); timerLeft = baseTimer; botChatLog = []; renderCanvasStudio(); sfx(ctx, 'spin'); }
        else if (a === 'fs-go-vote') { fsPhase = 'vote'; renderCanvasStudio(); }
        else if (a === 'fs-reveal') {
          fsPhase = 'reveal';
          const caught = fsAccused === fakeIdx;
          if (caught) { names.forEach((_, i) => { if (i !== fakeIdx) award(ctx, i, 2); }); sfx(ctx, 'crowdCheer'); popConfetti(ctx, areaEl); burst(ctx, null, 'gold'); shake(ctx, 4, 200); }
          else { award(ctx, fakeIdx, 3); sfx(ctx, 'buzzer'); burst(ctx, null, 'crimson'); shake(ctx, 7, 260); }
          renderCanvasStudio();
          tr.setTimeout(() => triggerVictory(ctx, game, {
            won: caught,
            headline: caught ? t('Fake Artist Caught!', '假画家被揪出！') : t('Fake Artist Escaped!', '假画家成功逃脱！'),
            statLabel: t('Secret Word','秘密词'), statValue: secretWord,
            awardTitle: caught ? t('Sharp Eyes','火眼金睛') : t('Smooth Faker','灵魂画手'),
            onPlayAgain: () => { pickWord(); renderCanvasStudio(); }
          }), 650, true);
        } else if (a === 'relay-save' && canvasEl) {
          relayFrames.push({ data: canvasEl.toDataURL(), author: names[drawerIdx] });
          drawerIdx = (drawerIdx + 1) % names.length; pickWord(); timerLeft = baseTimer; stopTimer(); sfx(ctx, 'cardSlap'); renderCanvasStudio();
        } else if (a === 'play-flipbook') playFlipbook();
        else if (a === 'draw-check-guess') {
          const val = (areaEl.querySelector('#clDrawGuessIn')?.value || '').trim();
          heatInfo = guessHeat(val, secretWord);
          if (heatInfo.pct === 100) {
            wordHidden = false;
            const sw = areaEl.querySelector('[data-role="e03-secret-word"]');
            if (sw) sw.textContent = secretWord;
            const lh = areaEl.querySelector('[data-role="e03-hint"]');
            if (lh) lh.textContent = '';
            award(ctx, drawerIdx, 1); sfx(ctx, 'correct'); popConfetti(ctx, areaEl);
            updateRailStandings(areaEl, ctx, drawerIdx, true);
          } else sfx(ctx, 'wrong');
          const rw = areaEl.querySelector('[data-role="e03-radar-wrap"]');
          if (rw) rw.innerHTML = `<div class="cl-radar-strip" style="margin:8px auto 0;max-width:420px;padding:6px 10px;border-radius:10px;background:var(--cl-card,#FFFDF8);border:1px solid var(--cl-border,rgba(29,23,18,0.12));"><div style="height:8px;border-radius:999px;background:${heatInfo.col};width:${heatInfo.pct}%;transition:width 0.3s ease;"></div><small style="font-weight:800;">${esc(t(heatInfo.labelEn, heatInfo.labelZh))}</small></div>`;
        } else if (a === 'guessed-win') { award(ctx, drawerIdx, 1); drawerIdx = (drawerIdx + 1) % names.length; sfx(ctx, 'correct'); popConfetti(ctx, areaEl); updateRailStandings(areaEl, ctx, drawerIdx, true); }
      }));
    }

    const e03Li = liveInfo(ctx);
    const liveE03 = e03Li.isLive && ['quick-sketch','fake-stroke','sketch-relay','blind-canvas','five-sec-doodle','pixel-sketch','emoji-act'].includes(game.slug);
    let e03Seq = 0, e03Strokes = [], e03Remote = null, e03Priv = null, e03GuessFeed = [], e03RelayGallery = [], e03GuessDraft = '';

    function replayStrokesToCanvas(cEl, strokes) {
      if (!cEl || !Array.isArray(strokes)) return;
      const cc = cEl.getContext('2d');
      cc.fillStyle = '#FFFFFF'; cc.fillRect(0, 0, cEl.width, cEl.height);
      strokes.forEach(s => {
        if (!s || !Array.isArray(s.pts) || s.pts.length < 2) return;
        cc.strokeStyle = s.c || '#0F172A'; cc.lineWidth = Number(s.w) || 5; cc.lineCap = 'round'; cc.lineJoin = 'round';
        cc.beginPath();
        for (let i = 0; i + 1 < s.pts.length; i += 2) {
          const px = (s.pts[i] / 1000) * cEl.width, py = (s.pts[i + 1] / 1000) * cEl.height;
          if (i === 0) cc.moveTo(px, py); else cc.lineTo(px, py);
        }
        cc.stroke();
      });
    }

    function e03BroadcastHost() {
      if (!liveE03 || !e03Li.isHost) return;
      const ps = liveSeatPlayers(e03Li, names);
      const priv = {};
      ps.forEach((p, idx) => {
        if (variant === 'fake_stroke') priv[p.id] = { isFake: idx === fakeIdx, word: idx === fakeIdx ? null : secretWord };
        else priv[p.id] = { isArtist: idx === drawerIdx, word: idx === drawerIdx ? secretWord : null };
      });
      e03Seq += 1;
      liveBroadcast(ctx, game, e03Seq, {
        variant, phase: variant === 'fake_stroke' ? fsPhase : 'draw',
        artistName: names[drawerIdx] || names[0],
        hint: letterHint(),
        strokes: e03Strokes.slice(-50),
        pixels: variant === 'pixel_10x10' ? pixels : undefined,
        emojis: variant === 'emoji_only' ? builtEmojis : undefined,
        guesses: e03GuessFeed.slice(-8),
        relayCount: e03RelayGallery.length
      }, priv);
    }

    function renderE03Remote() {
      const st = e03Remote || { variant, phase: 'draw', artistName: '', hint: '', strokes: [], guesses: [] };
      const isFake = !!(e03Priv && e03Priv.isFake);
      const myWord = (e03Priv && e03Priv.word) || '';
      if (e03Li.isTv || e03Li.isAudience) {
        let body = `<div style="text-align:center;"><span class="cl-badge">${esc(game.name)} · ${esc(st.hint || '')}</span><div class="cl-paper-frame" style="margin:10px auto;max-width:680px;">`;
        if (variant === 'pixel_10x10' && Array.isArray(st.pixels)) {
          body += `<div class="cl-pixel-grid" style="display:grid;grid-template-columns:repeat(10,1fr);gap:2px;max-width:380px;margin:0 auto;">${st.pixels.map(c => `<div style="aspect-ratio:1/1;background:${esc(c)};"></div>`).join('')}</div>`;
        } else if (variant === 'emoji_only') {
          body += `<div style="font-size:48px;letter-spacing:8px;padding:24px;">${esc((st.emojis || []).join(''))}</div>`;
        } else {
          body += `<canvas id="e03TvCanvas" width="640" height="360" style="width:100%;max-width:640px;height:auto;border-radius:10px;background:#FFFFFF;"></canvas>`;
        }
        body += `</div>${(st.guesses || []).length ? `<div class="cl-soc-row">${st.guesses.map(g => `<span class="cl-pill">${esc(g.name)}: ${esc(g.text)}</span>`).join('')}</div>` : ''}</div>`;
        areaEl.innerHTML = arenaWrap(body, railStandingsHtml(ctx, -1, false, t('Atelier Standings','画室积分榜')), ctx, game);
        replayStrokesToCanvas(areaEl.querySelector('#e03TvCanvas'), st.strokes);
        return;
      }
      let body = `${myWord ? `<div class="cl-badge" style="background:#0F3D34;color:#FAF5EC;padding:6px 12px;">${esc(myWord)}</div>` : (isFake ? `<div class="cl-badge" style="background:#D94136;color:#FFFFFF;padding:6px 12px;">${esc(t('YOU ARE THE FAKE ARTIST','你是假画家'))}</div>` : `<span class="cl-pill">${esc(st.hint || '')}</span>`)}`;
      if (variant === 'pixel_10x10' && Array.isArray(st.pixels)) {
        body += `<div class="cl-pixel-grid" style="display:grid;grid-template-columns:repeat(10,1fr);gap:2px;max-width:300px;margin:0 auto;">${st.pixels.map(c => `<div style="aspect-ratio:1/1;background:${esc(c)};"></div>`).join('')}</div>`;
      } else if (variant === 'emoji_only') {
        body += `<div style="font-size:40px;letter-spacing:6px;padding:12px;">${esc((st.emojis || []).join(''))}</div>`;
      } else {
        body += `<div class="cl-paper-frame" style="padding:6px;margin:0 auto;max-width:460px;"><canvas id="e03CtrlCanvas" width="640" height="360" style="width:100%;max-width:440px;height:auto;border-radius:10px;background:#FFFFFF;display:block;margin:0 auto;"></canvas></div>`;
      }
      body += `<div class="cl-soc-row"><input id="e03CtrlGuess" class="cl-input" type="text" value="${esc(e03GuessDraft)}" placeholder="${esc(t('Type your guess…','输入你的猜测…'))}" style="flex:1;min-height:48px;"/><button type="button" class="cl-btn cl-btn-gold" data-action="e03-ctrl-send-guess">${esc(t('Guess','猜词'))}</button></div>`;
      body += `<div class="cl-soc-row"><button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="e03-ctrl-undo">${esc(t('Undo','撤销'))}</button><button type="button" class="cl-btn cl-btn-danger cl-btn-sm" data-action="e03-ctrl-clear">${esc(t('Clear','清空'))}</button></div>`;
      areaEl.innerHTML = arenaWrap(ctrlShellHtml(e03Li, ctx, game.name, st.phase, `<div style="display:grid;gap:10px;text-align:center;">${body}</div>`), '', ctx, game);
      replayStrokesToCanvas(areaEl.querySelector('#e03CtrlCanvas'), st.strokes);
      const gi = areaEl.querySelector('#e03CtrlGuess'); if (gi) gi.addEventListener('input', () => { e03GuessDraft = gi.value; });
      areaEl.querySelector('[data-action="e03-ctrl-send-guess"]')?.addEventListener('click', () => {
        const val = (areaEl.querySelector('#e03CtrlGuess')?.value || e03GuessDraft || '').trim();
        if (!val) return;
        e03GuessDraft = ''; liveSendInput(ctx, game, 'draw_guess', { text: val }); sfx(ctx, 'stamp');
      });
      areaEl.querySelector('[data-action="e03-ctrl-undo"]')?.addEventListener('click', () => { liveSendInput(ctx, game, 'draw_undo', {}); });
      areaEl.querySelector('[data-action="e03-ctrl-clear"]')?.addEventListener('click', () => { liveSendInput(ctx, game, 'draw_clear', {}); });
    }

    if (liveE03) {
      tr.onLive('stage_sync', (ev) => {
        if (!ev || (ev.gameId !== game.slug && ev.slug !== game.slug) || e03Li.isHost) return;
        e03Remote = ev.state || ev.publicPatch || e03Remote;
        if (ev.privateState !== undefined) e03Priv = ev.privateState;
        renderE03Remote();
      }, ctx);
      if (e03Li.isHost) {
        tr.onLive('controller_input', (ev) => {
          if (!ev || ev.gameId !== game.slug) return;
          if (ev.action === 'draw_stroke' && ev.payload && Array.isArray(ev.payload.pts)) {
            e03Strokes.push({ c: String(ev.payload.c || '#0F172A').slice(0, 16), w: Number(ev.payload.w) || 5, pts: ev.payload.pts.slice(0, 60) });
            if (e03Strokes.length > 60) e03Strokes.shift();
            replayStrokesToCanvas(canvasEl, e03Strokes);
            e03BroadcastHost();
          } else if (ev.action === 'draw_clear') { e03Strokes = []; clearCanvas(); e03BroadcastHost(); }
          else if (ev.action === 'draw_undo') { e03Strokes.pop(); replayStrokesToCanvas(canvasEl, e03Strokes); e03BroadcastHost(); }
          else if (ev.action === 'px_set' && ev.payload && typeof ev.payload.idx === 'number') {
            pixels[clamp(ev.payload.idx, 0, 99)] = String(ev.payload.color || '#0F172A').slice(0, 16);
            e03BroadcastHost();
          } else if (ev.action === 'em_set' && ev.payload && Array.isArray(ev.payload.emojis)) {
            builtEmojis = ev.payload.emojis.slice(0, 6); e03BroadcastHost();
          } else if (ev.action === 'relay_submit' && ev.payload) {
            e03RelayGallery.push({ name: ev.fromName || 'P', label: String(ev.payload.label || '').slice(0, 48), strokes: Array.isArray(ev.payload.strokes) ? ev.payload.strokes.slice(0, 20) : [] });
            e03BroadcastHost();
          } else if (ev.action === 'draw_guess' && ev.payload && ev.payload.text) {
            const gTxt = String(ev.payload.text).slice(0, 48);
            const h = guessHeat(gTxt, secretWord);
            e03GuessFeed.push({ name: ev.fromName || 'P', text: h.pct === 100 ? `★ ${gTxt}` : `${gTxt}${h.pct >= 80 ? ' (So close!)' : ''}` });
            if (h.pct === 100) {
              const pIdx = seatIndex(ctx, names, ev);
              if (pIdx >= 0) award(ctx, pIdx, Math.max(1, Math.round(timerLeft / 10)));
              sfx(ctx, 'correct'); popConfetti(ctx, areaEl);
            }
            e03BroadcastHost();
          }
        }, ctx);
      }
      if (!e03Li.isHost && e03Li.lv && typeof e03Li.lv.getLastStageSync === 'function') {
        const cached = e03Li.lv.getLastStageSync(game.slug);
        if (cached) { e03Remote = cached.state || cached.publicPatch || null; e03Priv = cached.privateState || null; }
        renderE03Remote();
        return () => { setDanger(ctx, 0); tr.cleanup(); };
      }
    }

    bindHostControlEvent(tr, (ev) => {
      if (ev.action !== 'timer_boost') return;
      if (ev.skipRound) {
        pickWord();
        if (variant === 'pixel_10x10') renderPixelMode();
        else if (variant === 'emoji_only') renderEmojiMode();
        else renderCanvasStudio();
        if (liveE03 && e03Li.isHost) e03BroadcastHost();
        return;
      }
      if (typeof ev.deltaSec === 'number' && ev.deltaSec > 0) {
        timerLeft = Math.min(300, timerLeft + ev.deltaSec);
      }
      if (ev.paused === true && timerRunning) { timerRunning = false; if (timerId != null) { tr.clearInterval(timerId); timerId = null; } }
    });

    pickWord();
    if (variant === 'pixel_10x10') renderPixelMode();
    else if (variant === 'emoji_only') renderEmojiMode();
    else renderCanvasStudio();
    if (liveE03 && e03Li.isHost) e03BroadcastHost();
    return () => { setDanger(ctx, 0); tr.cleanup(); };
  };

  /* ==========================================================================
   * ENGINE E04 — Brass Studio Spectrum & Blind Rank (10 games)
   * Uses topic-matched blindTopicItems (30/30!), calibrated scale.clueBands,
   * 640px brushed-brass dial with pegTick SFX, and odometer number-line reveal.
   * ========================================================================== */
  window.CL_ENGINES['E04'] = function (areaEl, game, ctx) {
    ensureFlipStyles();
    const tr = createTracker();
    const t = ctx.t;
    const esc = ctx.esc;
    const variant = (game.engineConfig && game.engineConfig.variant) || 'dial_spectrum';
    const names = playersOf(ctx);

    let round = 1;
    let scale = ctx.pick(ctx.decks.scales || [{ left: 'Hot', right: 'Cold' }]);
    let targetVal = 65;
    let needleVal = 50;
    let p2NeedleVal = 50;
    let activeNeedle = 1;
    let targetHidden = true;
    let revealed = false;
    let clue = '';
    let hcTries = [];
    let activePlayer = 0;
    let dialHistory = [];
    let editingClue = false;
    let psychicStreak = 0;
    let e04LastOffDeg = null;
    let e04HerdHit = false;
    let e04GuessMap = {}; // { [fromId]: { name, value } }
    let e04MajById = {};  // { [fromId]: { name, val } }
    let e04EstById = {};  // { [fromId]: { name, val, wager } }
    let e04RankById = {}; // { [fromId]: { name, slots } }
    let e04HerdDraft = '';
    let e04EstDraft = '';
    let e04WagerDraft = 25;
    let e04DraftSubmitted = false;
    let e04SubmittedRound = null;

    let slotCount = variant === 'tier_sync' ? 5 : 10;
    let rankTopic = '';
    let rankPool = [];
    let rankCurrent = '';
    let rankSlots = [];
    let tierP2Slots = [];
    let tierPhase = 'p1';

    let factItem = null, priceItem = null, guesses = [], guessInput = '', wagerAmt = 2;
    let majPrompt = '', majEntries = [], majInput = '';

    function calibratedClueForTarget(sc, val) {
      const cb = sc && sc.clueBands;
      if (cb) {
        if (val < 20 && cb.low) return cb.low;
        if (val < 40 && cb.midLow) return cb.midLow;
        if (val < 60 && cb.mid) return cb.mid;
        if (val < 80 && cb.midHigh) return cb.midHigh;
        if (cb.high) return cb.high;
      }
      return val < 35 ? sc.left : val > 65 ? sc.right : t('Right in the middle', '正好居中');
    }

    let asyncIncoming = ctx.activeAsync && ctx.activeAsync.slug === game.slug && ctx.activeAsync.boardState ? ctx.activeAsync : null;
    function resetRound() {
      tr.clearRoundTimers();
      revealed = false; targetHidden = true;
      targetVal = Math.floor(8 + Math.random() * 84);
      needleVal = 50; p2NeedleVal = 50; activeNeedle = 1;
      hcTries = []; guesses = []; guessInput = ''; wagerAmt = 2; majEntries = []; majInput = '';
      e04GuessMap = {}; e04MajById = {}; e04EstById = {}; e04RankById = {}; e04DraftSubmitted = false; e04SubmittedRound = null;
      const zh = isZh(ctx);
      if (asyncIncoming && asyncIncoming.boardState && asyncIncoming.boardState.scale && ['dial_spectrum', 'hot_cold_100', 'scale_1_10', 'pair_dial'].includes(variant)) {
        const bs = asyncIncoming.boardState;
        scale = locScale(bs.scale, zh);
        if (typeof bs.target === 'number') targetVal = clamp(bs.target, 2, 98);
        clue = bs.clue || '';
        editingClue = false;
      } else {
        scale = locScale(ctx.pick(ctx.decks.scales || [{ left: 'Hot', right: 'Cold' }]), zh);
        clue = ruleVal(ctx, 'coopMode', false) ? calibratedClueForTarget(scale, targetVal) : '';
        editingClue = false;
      }

      if (variant === 'blind_rank' || variant === 'tier_sync') {
        const zhTopics = zh && Array.isArray(ctx.decks.blindTopicsZh) && ctx.decks.blindTopicsZh.length ? ctx.decks.blindTopicsZh : null;
        const topics = zhTopics || ctx.decks.blindTopics || Object.keys((ctx.decks.blindTopicItems) || { 'Breakfast Foods': ['Waffles'] });
        rankTopic = ctx.pick(topics);
        const map = (zh && ctx.decks.blindTopicItemsZh && ctx.decks.blindTopicItemsZh[rankTopic]) ? ctx.decks.blindTopicItemsZh : (ctx.decks.blindTopicItems || {});
        const pool = (Array.isArray(map[rankTopic]) && map[rankTopic].length) ? map[rankTopic] : ['Classic Choice A','Classic Choice B','Classic Choice C','Classic Choice D','Classic Choice E','Classic Choice F','Classic Choice G','Classic Choice H','Classic Choice I','Classic Choice J','Classic Choice K','Classic Choice L'];
        rankPool = ctx.shuffle(pool.slice());
        rankSlots = Array(slotCount).fill('');
        tierP2Slots = Array(slotCount).fill('');
        tierPhase = 'p1';
        rankCurrent = rankPool.pop() || 'Item 1';
      } else if (variant === 'year_estimate') {
        const yrs = (ctx.decks.facts || []).filter(f => f.unit === 'year');
        factItem = ctx.pick(yrs.length ? yrs : [{ item: 'Opening of the Eiffel Tower', year: 1889, metric: 1889, unit: 'year' }]);
      } else if (variant === 'number_wager') {
        const nums = (ctx.decks.facts || []).filter(f => f.unit !== 'year');
        factItem = ctx.pick(nums.length ? nums : [{ item: 'Mount Everest elevation (m)', metric: 8849, unit: 'm' }]);
      } else if (variant === 'price_range') priceItem = ctx.pick(PRICE_ITEMS);
      else if (variant === 'majority_match') {
        const catPool = (zh && Array.isArray(ctx.decks.categoriesZh) && ctx.decks.categoriesZh.length) ? ctx.decks.categoriesZh : (ctx.decks.categories || ['Fruits']);
        const nextCats = catPool.length > 1 && majPrompt ? catPool.filter(c => c !== majPrompt) : catPool;
        majPrompt = ctx.pick(nextCats.length ? nextCats : catPool);
      }
      render();
    }

    function polar(cx, cy, r, deg) { const rad = (deg * Math.PI) / 180; return { x: cx + r * Math.cos(rad), y: cy - r * Math.sin(rad) }; }
    function wedgePath(cx, cy, r, vStart, vEnd) {
      const p1 = polar(cx, cy, r, 180 - clamp(vStart, 0, 100) * 1.8);
      const p2 = polar(cx, cy, r, 180 - clamp(vEnd, 0, 100) * 1.8);
      return `M ${cx} ${cy} L ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} A ${r} ${r} 0 0 1 ${p2.x.toFixed(1)} ${p2.y.toFixed(1)} Z`;
    }
    function wedgeLabelSvg(cx, cy, r, v, text, fill) {
      if (v < 2 || v > 98) return '';
      const pt = polar(cx, cy, r, 180 - v * 1.8);
      return `<text x="${pt.x.toFixed(1)}" y="${pt.y.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="14" font-weight="900" fill="${fill}" style="pointer-events:none;">${text}</text>`;
    }

    function dialSvg() {
      const cx = 200, cy = 186, r = 152;
      const showWedge = revealed || !targetHidden;
      const needleDeg = 180 - needleVal * 1.8;
      const nEnd = polar(cx, cy, r - 10, needleDeg);
      const nShEnd = polar(cx + 3, cy + 4, r - 10, needleDeg);
      const p2End = polar(cx, cy, r - 14, 180 - p2NeedleVal * 1.8);
      const clipId = 'cl-dial-clip-' + String(game && game.id ? game.id : 'dial');
      const handlePt = polar(cx, cy, r - 24, 90);
      const ticks = [];
      for (let d = 0; d <= 180; d += 5) {
        const major = d % 45 === 0, mid = d % 15 === 0, len = major ? 12 : (mid ? 8 : 4.5);
        const pA = polar(cx, cy, r - len, 180 - d), pB = polar(cx, cy, r, 180 - d);
        ticks.push(`<line x1="${pA.x.toFixed(1)}" y1="${pA.y.toFixed(1)}" x2="${pB.x.toFixed(1)}" y2="${pB.y.toFixed(1)}" stroke="${major ? '#3F3528' : 'rgba(63,53,40,0.48)'}" stroke-width="${major ? '2.2' : (mid ? '1.4' : '0.9')}" stroke-linecap="round"/>`);
      }
      return `<svg class="cl-dial-svg" viewBox="0 0 400 214" data-role="mind-dial-svg" style="max-width:640px;width:100%;height:auto;display:block;margin:0 auto;">
        <defs>
          <clipPath id="${clipId}"><path d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy} Z"/></clipPath>
          <linearGradient id="${clipId}-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#F6DC96"/><stop offset="35%" stop-color="#C89B42"/><stop offset="70%" stop-color="#8A6120"/><stop offset="100%" stop-color="#ECCB7B"/></linearGradient>
          <radialGradient id="${clipId}-face" cx="50%" cy="100%" r="100%"><stop offset="0%" stop-color="#FFFDF8"/><stop offset="76%" stop-color="#F3EBDA"/><stop offset="100%" stop-color="#DDD0B8"/></radialGradient>
          <linearGradient id="${clipId}-w1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FCE07A"/><stop offset="100%" stop-color="#DDA626"/></linearGradient>
          <linearGradient id="${clipId}-w2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#F6964B"/><stop offset="100%" stop-color="#D15E18"/></linearGradient>
          <linearGradient id="${clipId}-w3" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#34D399"/><stop offset="100%" stop-color="#059669"/></linearGradient>
          <linearGradient id="${clipId}-w4" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#F87171"/><stop offset="100%" stop-color="#B91C1C"/></linearGradient>
          <linearGradient id="${clipId}-shutter" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#273244"/><stop offset="100%" stop-color="#0B1018"/></linearGradient>
          <radialGradient id="${clipId}-knob" cx="35%" cy="32%" r="72%"><stop offset="0%" stop-color="#FFF2C2"/><stop offset="50%" stop-color="#D4A442"/><stop offset="100%" stop-color="#6F4C14"/></radialGradient>
        </defs>
        <path d="M ${cx - r - 11} ${cy + 5} A ${r + 11} ${r + 11} 0 0 1 ${cx + r + 11} ${cy + 5} Z" fill="url(#${clipId}-brass)" stroke="#5E4012" stroke-width="1.5"/>
        <g clip-path="url(#${clipId})">
          <path d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy} Z" fill="url(#${clipId}-face)"/>
          <path d="${wedgePath(cx, cy, r, targetVal - 22, targetVal + 22)}" fill="url(#${clipId}-w1)"/>
          <path d="${wedgePath(cx, cy, r, targetVal - 15, targetVal + 15)}" fill="url(#${clipId}-w2)"/>
          <path d="${wedgePath(cx, cy, r, targetVal - 9, targetVal + 9)}" fill="url(#${clipId}-w3)"/>
          <path d="${wedgePath(cx, cy, r, targetVal - 4, targetVal + 4)}" fill="url(#${clipId}-w4)"/>
          ${wedgeLabelSvg(cx, cy, r - 30, targetVal - 18.5, '1', '#1E1B18')}
          ${wedgeLabelSvg(cx, cy, r - 30, targetVal + 18.5, '1', '#1E1B18')}
          ${wedgeLabelSvg(cx, cy, r - 30, targetVal - 12, '2', '#FFFFFF')}
          ${wedgeLabelSvg(cx, cy, r - 30, targetVal + 12, '2', '#FFFFFF')}
          ${wedgeLabelSvg(cx, cy, r - 30, targetVal - 6.5, '3', '#FFFFFF')}
          ${wedgeLabelSvg(cx, cy, r - 30, targetVal + 6.5, '3', '#FFFFFF')}
          ${wedgeLabelSvg(cx, cy, r - 56, targetVal, '4', '#FFFFFF')}
          <g class="cl-dial-shutter ${showWedge ? 'is-open' : ''}" data-role="dial-shutter">
            <path d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy} Z" fill="url(#${clipId}-shutter)"/>
            <path d="M ${cx - r + 14} ${cy - 4} A ${r - 14} ${r - 14} 0 0 1 ${cx + r - 14} ${cy - 4}" fill="none" stroke="rgba(244,195,92,0.5)" stroke-width="1.8" stroke-dasharray="6 6"/>
            <circle cx="${handlePt.x.toFixed(1)}" cy="${handlePt.y.toFixed(1)}" r="10" fill="url(#${clipId}-knob)" stroke="#3F2A0A" stroke-width="1.8"/>
            <text x="${cx}" y="${cy - 68}" text-anchor="middle" font-size="11.5" font-weight="800" letter-spacing="2.4" fill="rgba(247,240,228,0.82)">${esc(t('SHUTTER CLOSED', '目标已遮盖'))}</text>
          </g>
        </g>
        ${ticks.join('')}
        <line x1="${cx - r - 10}" y1="${cy + 3}" x2="${cx + r + 10}" y2="${cy + 3}" stroke="url(#${clipId}-brass)" stroke-width="6" stroke-linecap="round"/>
        ${Object.values(e04GuessMap || {}).map((g, gi) => {
          const gp = polar(cx, cy, r - 16, 180 - clamp(Number(g.value || 50), 0, 100) * 1.8);
          const gcol = ['#38BDF8','#A78BFA','#34D399','#F472B6'][gi % 4];
          return `<g class="cl-ghost-needle"><line x1="${cx}" y1="${cy}" x2="${gp.x.toFixed(1)}" y2="${gp.y.toFixed(1)}" stroke="${gcol}" stroke-width="3" stroke-dasharray="5 4" opacity="0.72"/><circle cx="${gp.x.toFixed(1)}" cy="${gp.y.toFixed(1)}" r="5" fill="${gcol}"/></g>`;
        }).join('')}
        ${variant === 'pair_dial' ? `<line data-role="dial-needle-2" x1="${cx}" y1="${cy}" x2="${p2End.x.toFixed(1)}" y2="${p2End.y.toFixed(1)}" stroke="#2563EB" stroke-width="6" stroke-linecap="round" style="opacity:${revealed ? 1 : 0.5};"/>` : ''}
        <line data-role="dial-needle-shadow" x1="${cx + 3}" y1="${cy + 4}" x2="${nShEnd.x.toFixed(1)}" y2="${nShEnd.y.toFixed(1)}" stroke="rgba(15,23,42,0.28)" stroke-width="8.5" stroke-linecap="round"/>
        <line data-role="dial-needle-1" x1="${cx}" y1="${cy}" x2="${nEnd.x.toFixed(1)}" y2="${nEnd.y.toFixed(1)}" stroke="#D93822" stroke-width="6.5" stroke-linecap="round"/>
        <circle cx="${cx}" cy="${cy}" r="17" fill="url(#${clipId}-knob)" stroke="#4E3510" stroke-width="2"/>
        <circle cx="${cx}" cy="${cy}" r="4.5" fill="#FFFDF5" stroke="#6F4C14" stroke-width="1.2"/>
      </svg>`;
    }

    function dialPoints(diff) { if (diff <= 4) return 4; if (diff <= 9) return 3; if (diff <= 15) return 2; if (diff <= 22) return 1; return 0; }

    function semanticBotGuessVal(clueText) {
      const nc = normText(clueText);
      const nl = normText(scale.left), nr = normText(scale.right);
      let bias = 0;
      if (nc && (nc.includes(nl) || nc.includes('very') || nc.includes('extreme'))) bias -= 12;
      if (nc && nc.includes(nr)) bias += 12;
      return clamp(targetVal + bias * 0.2 + Math.round((Math.random() - 0.5) * 16), 4, 96);
    }

    function renderDialMode() {
      const displayVal = variant === 'scale_1_10' ? Math.round(1 + (needleVal / 100) * 9) : Math.round(needleVal);
      const diff = Math.abs(needleVal - targetVal);
      const pts = variant === 'pair_dial' ? dialPoints(Math.abs(needleVal - p2NeedleVal)) : dialPoints(diff);

      const dialMain = `<div class="cl-dial-open-stage">
        ${asyncIncoming ? `<div class="cl-async-banner" style="margin-bottom:8px;text-align:center;">⚔ ${esc(t(`Async Dial Challenge from ${asyncIncoming.sender || 'a friend'} — Tune the Needle!`, `来自 ${asyncIncoming.sender || '好友'} 的心电接力 — 旋转指针猜靶心！`))}</div>` : ''}
        <div class="cl-soc-between" style="margin-bottom:8px;">
          <div class="cl-soc-row">
            <span class="cl-badge">${esc(variant === 'hot_cold_100' ? t('Hot / Cold 100','冷暖 1–100') : variant === 'scale_1_10' ? t('Scale 1–10 Sync','1–10 刻度') : variant === 'pair_dial' ? t('2P Sync Dial','双人同步') : `${!clue ? t('Step 1: Give Clue','第 1 步：给出线索') : t('Step 2: Tune & Drop Shutter','第 2 步：调盘揭晓')} · ${t(`Round ${round}`,`第 ${round} 轮`)}`)}</span>
            ${psychicStreak > 0 ? `<span class="cl-badge" style="background:#F4C35C;color:#181123;">${esc(t(`Streak ×${psychicStreak}`,`连中 ×${psychicStreak}`))}</span>` : ''}
          </div>
          <div class="cl-soc-row">
            ${variant === 'pair_dial' ? `<button type="button" class="cl-chip ${activeNeedle === 1 ? 'is-active' : ''}" data-needle="1">${esc(names[0])}</button><button type="button" class="cl-chip ${activeNeedle === 2 ? 'is-active' : ''}" data-needle="2">${esc(names[1] || 'P2')}</button>` : ''}
            <button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="bot-clue">${ico(ctx, 'spark')} ${esc(t('Psychic Clue','自动线索'))}</button>
            <button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="peek-target">${targetHidden ? ico(ctx, 'eye') + ' ' + esc(t('Peek','偷看')) : ico(ctx, 'eyeOff') + ' ' + esc(t('Hide','遮盖'))}</button>
          </div>
        </div>
        <div class="cl-clue-marquee" style="color:#FAF5EC;text-shadow:0 2px 12px rgba(0,0,0,0.4);">${clue ? `“${esc(clue)}”` : esc(t('Name a clue between these poles.','给出介于两极间的线索。'))}</div>
        <div class="cl-soc-between" style="margin-bottom:6px;">
          <span class="cl-endpoint-plaque" style="border-left:5px solid #60A5FA;background:rgba(15,34,46,0.88);color:#E0F2FE;border-color:rgba(147,197,253,0.4);">← ${esc(scale.left)}</span>
          <span class="cl-endpoint-plaque" style="border-right:5px solid #F87171;background:rgba(46,18,22,0.88);color:#FEE2E2;border-color:rgba(252,165,165,0.4);">${esc(scale.right)} →</span>
        </div>
        <div class="cl-dial-wrap" style="text-align:center;">
          ${dialSvg()}
          <div style="margin:10px auto 4px;max-width:520px;display:flex;align-items:center;gap:10px;">
            <input id="clDialRange" class="cl-parlor-range" type="range" min="0" max="100" value="${Math.round(activeNeedle === 2 ? p2NeedleVal : needleVal)}" aria-label="${esc(t('Dial needle position','指针刻度'))}" style="flex:1;"/>
          </div>
          <div data-role="dial-readout" style="font-size:13.5px;font-weight:800;color:#FAF5EC;font-variant-numeric:tabular-nums;">${revealed ? `${Math.round(diff)}° ${esc(t('Off Dead Center','偏离靶心'))}` : `${esc(t('Needle: ','指针：'))}${displayVal}${variant === 'scale_1_10' ? ' / 10' : ''}`}</div>
          <div data-role="dial-bot-notes" style="font-size:12px;color:#FDE68A;margin-top:4px;min-height:16px;"></div>
        </div>
        <div class="cl-soc-row" style="margin-top:10px;">
          ${(!clue || editingClue) ? `<input id="clClueIn" class="cl-input" type="text" value="${esc(clue)}" style="flex:1;min-width:190px;" placeholder="${esc(t('Write a custom clue…','输入自定义线索…'))}"/><button type="button" class="cl-btn cl-btn-primary cl-btn-sm" data-action="save-clue">${esc(t('Set Clue','锁定线索'))}</button>` : `<button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="edit-clue">${esc(t('Edit Clue','修改线索'))}</button>`}
          ${!revealed ? `<button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="bot-dial-guess">${esc(t('Bot Guess','机器人猜'))}</button>` : ''}
          ${variant === 'hot_cold_100' && !revealed ? `<button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="hc-check">${esc(t('Test Temp','测冷暖'))}</button>` : ''}
          ${!revealed ? `<button type="button" class="cl-btn cl-btn-gold cl-btn-3d" data-action="reveal-dial">${esc(voice(ctx, 'announcer.E04.revealTarget', 'Drop the Shutter', '揭开刻度计分'))}</button>` : `${round >= (Number(ruleVal(ctx, 'rounds', 5)) || 5) ? `<button type="button" class="cl-btn cl-btn-gold cl-btn-3d" data-action="open-dial-victory">${ico(ctx, 'trophy')} ${esc(t('Final Podium','最终颁奖'))}</button>` : ''}<button type="button" class="cl-btn cl-btn-primary cl-btn-3d" data-action="next-round">${esc(t('Next Spectrum','下一组光谱'))}</button>`}
          ${!revealed && clue && typeof ctx.openAsyncPass === 'function' ? `<button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="async-pass">${esc(t('Pass Turn via Link','异步接力链接'))}</button>` : ''}
        </div>
        ${hcTries.length ? `<div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:8px;">${hcTries.map(trItem => `<span class="cl-badge" style="background:${trItem.col};color:#FFFFFF;">${trItem.val} · ${esc(trItem.label)}</span>`).join('')}</div>` : ''}
        ${revealed ? `<div style="text-align:center;margin-top:12px;"><div class="cl-score-medal ${pts === 0 ? 'is-miss' : ''}"><span style="font-size:17px;">${esc(pts === 4 ? voice(ctx, 'announcer.E04.bullseye', 'Mind Read! Dead Center · +4', '心灵感应！正中靶心 · +4') : pts > 0 ? voice(ctx, 'announcer.E04.near', '{deg}° Off Dead Center · +{pts}', '偏离 {deg}° · +{pts}', { deg: Math.round(diff), pts }) : voice(ctx, 'announcer.E04.miss', 'Signal Lost — Blame the Clue-Giver.', '信号丢失 — 这锅归出题人。'))}</span></div></div>` : ''}
      </div>`;

      const dialRail = `${railStandingsHtml(ctx, activePlayer, false, t('Studio Podium', '演播室积分榜'))}
        <div class="cl-rail-block">
          <div class="cl-rail-title" style="margin-bottom:8px;">${esc(t('Round History', '回合记录'))}</div>
          <div style="display:grid;gap:6px;max-height:220px;overflow-y:auto;">
            ${dialHistory.length ? dialHistory.slice(-6).reverse().map(h => `<div class="cl-soc-between" style="font-size:12px;padding:6px 8px;border-radius:8px;background:rgba(244,195,92,0.12);border:1px solid rgba(244,195,92,0.22);color:#FAF5EC;"><strong>${esc(h.clue || h.pair)}</strong><span class="cl-badge" style="background:${h.pts >= 3 ? '#176B53' : h.pts > 0 ? '#B86B14' : '#475569'};color:#FFFFFF;">+${h.pts}</span></div>`).join('') : `<div style="font-size:12px;color:rgba(250,245,236,0.72);">${esc(t('Each locked spectrum logs here.','每轮得分记录于此。'))}</div>`}
          </div>
        </div>`;

      areaEl.innerHTML = arenaWrap(dialMain, dialRail, ctx, game);
      tr.clearSubListeners();
      let lastTickBucket = Math.floor(needleVal / 10);
      const svgEl = areaEl.querySelector('[data-role="mind-dial-svg"]');
      const range = areaEl.querySelector('#clDialRange');
      const readout = areaEl.querySelector('[data-role="dial-readout"]');
      let dragging = false;

      function syncDialVisual() {
        const lineSel = activeNeedle === 2 ? '[data-role="dial-needle-2"]' : '[data-role="dial-needle-1"]';
        const lineEl = areaEl.querySelector(lineSel);
        const val = activeNeedle === 2 ? p2NeedleVal : needleVal;
        if (lineEl) {
          const end = polar(200, 186, activeNeedle === 2 ? 138 : 142, 180 - val * 1.8);
          lineEl.setAttribute('x2', end.x.toFixed(1)); lineEl.setAttribute('y2', end.y.toFixed(1));
          if (activeNeedle !== 2) {
            const shEnd = polar(203, 190, 142, 180 - val * 1.8);
            const shEl = areaEl.querySelector('[data-role="dial-needle-shadow"]');
            if (shEl) { shEl.setAttribute('x2', shEnd.x.toFixed(1)); shEl.setAttribute('y2', shEnd.y.toFixed(1)); }
          }
        }
        if (range) range.value = String(Math.round(val));
        if (readout) readout.textContent = revealed ? `${Math.round(Math.abs(needleVal - targetVal))}° ${t('Off Dead Center','偏离靶心')}` : `${t('Needle: ','指针：')}${variant === 'scale_1_10' ? Math.round(1 + (needleVal / 100) * 9) + ' / 10' : Math.round(needleVal)}`;
      }
      function updateFromPointer(e) {
        if (!svgEl || revealed) return;
        const rect = svgEl.getBoundingClientRect();
        const cxC = e.touches ? e.touches[0].clientX : e.clientX;
        const cyC = e.touches ? e.touches[0].clientY : e.clientY;
        const sx = (cxC - rect.left) * (400 / rect.width), sy = (cyC - rect.top) * (214 / rect.height);
        const ang = Math.atan2(186 - sy, sx - 200) * (180 / Math.PI);
        const val = clamp(clamp(180 - ang, 0, 180) / 1.8, 0, 100);
        if (activeNeedle === 2) p2NeedleVal = val; else needleVal = val;
        const bucket = Math.floor(val / 10);
        if (bucket !== lastTickBucket) { lastTickBucket = bucket; sfx(ctx, 'pegTick'); }
        syncDialVisual();
      }
      if (svgEl) {
        svgEl.addEventListener('pointerdown', e => { dragging = true; updateFromPointer(e); });
        tr.onSub(window, 'pointermove', e => { if (dragging) updateFromPointer(e); });
        tr.onSub(window, 'pointerup', () => { dragging = false; });
      }
      if (range) range.addEventListener('input', () => {
        const v = Number(range.value);
        if (activeNeedle === 2) p2NeedleVal = v; else needleVal = v;
        const bucket = Math.floor(v / 10);
        if (bucket !== lastTickBucket) { lastTickBucket = bucket; sfx(ctx, 'pegTick'); }
        syncDialVisual();
      });
      areaEl.querySelectorAll('[data-nudge]').forEach(b => b.addEventListener('click', () => { if (!revealed) { const d = Number(b.getAttribute('data-nudge')); if (activeNeedle === 2) p2NeedleVal = clamp(p2NeedleVal + d, 0, 100); else needleVal = clamp(needleVal + d, 0, 100); sfx(ctx, 'pegTick'); syncDialVisual(); } }));
      const ci = areaEl.querySelector('#clClueIn'); if (ci) ci.addEventListener('input', () => { clue = ci.value; });
      areaEl.querySelectorAll('[data-needle]').forEach(b => b.addEventListener('click', () => { activeNeedle = Number(b.getAttribute('data-needle')); renderDialMode(); }));
      areaEl.querySelectorAll('[data-action]').forEach(b => b.addEventListener('click', () => {
        const a = b.getAttribute('data-action');
        if (a === 'bot-clue') { clue = calibratedClueForTarget(scale, targetVal); editingClue = false; sfx(ctx, 'flip'); renderDialMode(); }
        else if (a === 'edit-clue') { editingClue = true; renderDialMode(); }
        else if (a === 'save-clue') { clue = (areaEl.querySelector('#clClueIn')?.value || clue || '').trim(); editingClue = false; sfx(ctx, 'press'); renderDialMode(); }
        else if (a === 'async-pass' && typeof ctx.openAsyncPass === 'function') {
          ctx.openAsyncPass({
            slug: game.slug,
            turn: 1,
            sender: names[0],
            boardState: { target: targetVal, scale, clue },
            summaryEn: `${names[0]} set the dial between ${scale.left} and ${scale.right} with clue "${clue}"!`,
            summaryZh: `${names[0]} 在“${scale.left} ↔ ${scale.right}”间给出了线索“${clue}”！`
          });
        }
        else if (a === 'bot-dial-guess') {
          tr.clearRoundTimers();
          const goal = semanticBotGuessVal(clue);
          const start = needleVal; let step = 0;
          const b1 = names[1] || 'Leo', b2 = names[2] || 'Sam';
          const noteEl = areaEl.querySelector('[data-role="dial-bot-notes"]');
          if (noteEl) noteEl.textContent = `${b1} & ${b2} ${t('are tuning the brass dial…', '正在旋转指针…')}`;
          const anim = tr.setInterval(() => {
            step += 1;
            const p = step / 16;
            const spring = 1 - Math.exp(-5 * p) * Math.cos(6 * p);
            needleVal = clamp(start + (goal - start) * spring, 0, 100);
            syncDialVisual();
            if (step % 4 === 0) sfx(ctx, 'pegTick');
            if (step >= 16) {
              tr.clearInterval(anim);
              const bp = dialPoints(Math.abs(goal - targetVal));
              if (noteEl) noteEl.textContent = `${b1} ${t('locked ','锁定 ')}${Math.round(goal)} (${bp} ${t('pts','分')})`;
              sfx(ctx, 'press');
            }
          }, 32, true);
        } else if (a === 'peek-target') {
          targetHidden = !targetHidden;
          areaEl.querySelector('[data-role="dial-shutter"]')?.classList.toggle('is-open', !targetHidden);
          b.innerHTML = targetHidden ? `${ico(ctx, 'eye')} ${esc(t('Peek','偷看'))}` : `${ico(ctx, 'eyeOff')} ${esc(t('Hide','遮盖'))}`;
          sfx(ctx, 'flip');
        } else if (a === 'hc-check') {
          if (hcTries.length >= 3) return;
          const d = Math.abs(Math.round(needleVal) - targetVal);
          const temp = d <= 5 ? { label: t('Scorching!','滚烫！'), col:'#D94136' } : d <= 12 ? { label: t('Hot','很热'), col:'#F07C2E' } : d <= 22 ? { label: t('Warm','偏暖'), col:'#D97706' } : d <= 36 ? { label: t('Cold','偏冷'), col:'#2563EB' } : { label: t('Freezing!','冰点！'), col:'#1E3A8A' };
          hcTries.push({ val: Math.round(needleVal), ...temp });
          sfx(ctx, d <= 12 ? 'correct' : 'press');
          if (hcTries.length >= 3 && !revealed) {
            revealed = true; targetHidden = false;
            const ptsH = dialPoints(d);
            if (ptsH > 0) award(ctx, activePlayer, ptsH);
            sfx(ctx, ptsH >= 3 ? 'crowdCheer' : 'flip');
          }
          renderDialMode();
        } else if (a === 'open-dial-victory') {
          const lastPts = dialHistory.length ? dialHistory[dialHistory.length - 1].pts : 0;
          triggerVictory(ctx, game, { dialOffDeg: e04LastOffDeg, streak: psychicStreak, herdHit: e04HerdHit, winnerName: topWinnerName(ctx, names), headline: t('Mind Dial Session Complete!', '光谱心灵挑战完成！'), statLabel: t('Last Score','本轮得分'), statValue: `+${lastPts}`, awardTitle: t('Telepathy Ace','心灵感应大师'), onPlayAgain: () => { round = 1; psychicStreak = 0; resetRound(); } });
        } else if (a === 'reveal-dial') {
          // Real-time 0.85s mechanical brass shutter sweep with drumroll (no opaque overlay!)
          sfx(ctx, 'drumroll');
          const shutter = areaEl.querySelector('[data-role="dial-shutter"]');
          if (shutter) { shutter.style.transition = 'transform 0.85s cubic-bezier(.22,.68,.2,1.08), opacity 0.6s ease'; shutter.classList.add('is-open'); }
          tr.setTimeout(() => {
            if (tr.isDead()) return;
            revealed = true; targetHidden = false;
            const dOff = Math.abs(needleVal - targetVal);
            const scPts = variant === 'pair_dial' ? dialPoints(Math.abs(needleVal - p2NeedleVal)) : dialPoints(dOff);
            dialHistory.push({ clue, pair: `${scale.left} / ${scale.right}`, pts: scPts });
            e04LastOffDeg = Math.round(dOff);
            if (scPts >= 3) psychicStreak += 1;
            else if (scPts === 0) psychicStreak = 0;
            if (scPts === 4) announceMoment(ctx, 'streak', 'DEAD-CENTER BULLSEYE! +4', '正中靶心！+4');
            if (scPts > 0) {
              award(ctx, activePlayer, scPts);
              if (scPts === 4) {
                sfx(ctx, 'crowdCheer'); shake(ctx, 5, 220); burst(ctx, areaEl.querySelector('[data-role="mind-dial-svg"]'), 'gold', { minR: 72 });
                hostQuip(ctx, 'celebrate', 'Dead center! Are you reading each other’s minds?', '正中靶心！你们是不是会读心术？');
              } else {
                sfx(ctx, scPts >= 3 ? 'fanfare' : 'correct');
                if (scPts >= 3) burst(ctx, areaEl.querySelector('[data-role="mind-dial-svg"]'), 'gold', { minR: 72 });
                if (dOff <= 3) hostQuip(ctx, 'shock', 'So close it hurts!', '就差毫厘！');
              }
              if (scPts >= 3) popConfetti(ctx, areaEl);
            } else {
              sfx(ctx, 'wrong');
              hostQuip(ctx, 'roast', 'Signal lost. Blame the Psychic.', '信号丢失，这锅归灵媒。');
            }
            if (liveE04 && e04Li.isHost) e04BroadcastHost();
            renderDialMode();
          }, 850, true);
        } else if (a === 'next-round') { asyncIncoming = null; round += 1; activePlayer = (activePlayer + 1) % names.length; sfx(ctx, 'spin'); resetRound(); if (liveE04 && e04Li.isHost) e04BroadcastHost(); }
      }));
    }

    function renderRankMode() {
      const isTier = variant === 'tier_sync';
      const slots = isTier && tierPhase === 'p2' ? tierP2Slots : rankSlots;
      const done = slots.filter(Boolean).length >= slotCount;
      const labels = isTier ? ['S','A','B','C','D'] : Array.from({ length: slotCount }, (_, i) => `#${i + 1}`);
      let syncScore = 0;
      if (isTier && tierPhase === 'done') { for (let i = 0; i < slotCount; i++) { if (rankSlots[i] && tierP2Slots.indexOf(rankSlots[i]) === i) syncScore += 2; else if (rankSlots[i] && Math.abs(tierP2Slots.indexOf(rankSlots[i]) - i) === 1) syncScore += 1; } }
      const rkMain = `<div>
        <div class="cl-soc-between" style="margin-bottom:10px;">
          <div><span class="cl-badge">${esc(rankTopic)}</span>${!isTier ? `<button type="button" class="cl-chip ${slotCount === 5 ? 'is-active' : ''}" data-slots="5" style="margin-left:6px;">Top 5</button><button type="button" class="cl-chip ${slotCount === 10 ? 'is-active' : ''}" data-slots="10">Top 10</button>` : ''}</div>
          <button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="next-round">${esc(t('New Topic','换主题'))}</button>
        </div>
        ${!done ? `<div class="cl-prompt-card" style="text-align:center;margin-bottom:12px;"><span class="cl-pill">${esc(t('Place in an open rank slot (locked forever!):','放入空位（锁定后不可更改！）：'))}</span><h2 style="margin:8px 0 0;">${esc(rankCurrent)}</h2></div>` : `<div class="cl-score-medal" style="display:flex;margin:0 auto 12px;max-width:340px;">${isTier && tierPhase === 'done' ? `${t('Tier Sync: ','梯队同步：')}${syncScore}` : t('Board Locked!','榜单已锁定！')}</div>`}
        <div class="cl-rank-slots" style="display:grid;gap:6px;">
          ${labels.map((lbl, i) => `<button type="button" class="cl-rank-slot cl-panel" data-rank-slot="${i}" ${slots[i] || done ? 'disabled' : ''} style="display:flex;align-items:center;gap:12px;padding:10px 14px;text-align:left;">
            <span class="cl-badge" style="min-width:36px;text-align:center;background:${isTier ? ['#D94136','#F07C2E','#F4C35C','#10B981','#2563EB'][i] : '#181123'};color:${isTier && i === 2 ? '#181123' : '#FFFFFF'};">${lbl}</span>
            <strong style="flex:1;">${slots[i] ? esc(slots[i]) : `<span style="opacity:0.45;">${esc(t('Tap to lock here','点击锁定于此'))}</span>`}</strong>
            ${isTier && tierPhase === 'done' ? `<span class="cl-pill">${esc(tierP2Slots[i])}</span>` : ''}
          </button>`).join('')}
        </div>
        ${done && isTier && tierPhase === 'p1' ? `<div class="cl-soc-row" style="margin-top:12px;"><button type="button" class="cl-btn cl-btn-gold cl-btn-3d" data-action="tier-p2">${esc(t('Pass to ','轮到 '))}${esc(names[1] || 'P2')}</button></div>` : ''}
        ${done && isTier && tierPhase === 'p2' ? `<div class="cl-soc-row" style="margin-top:12px;"><button type="button" class="cl-btn cl-btn-primary cl-btn-3d" data-action="tier-compare">${esc(t('Compare Sync','对比同步'))}</button></div>` : ''}
        ${done && !isTier ? `<div class="cl-soc-row" style="margin-top:12px;"><button type="button" class="cl-btn cl-btn-gold cl-btn-3d" data-action="rank-celebrate">${esc(t('Rate Chaos vs Harmony +2','评分奖励 +2'))}</button></div>` : ''}
      </div>`;
      areaEl.innerHTML = arenaWrap(rkMain, railStandingsHtml(ctx, -1, true, t('Ranking Table','榜单积分')), ctx, game);
      bindQuickScoreButtons(areaEl, ctx, () => updateRailStandings(areaEl, ctx, -1, true));
      areaEl.querySelectorAll('[data-slots]').forEach(b => b.addEventListener('click', () => { slotCount = Number(b.getAttribute('data-slots')); resetRound(); }));
      areaEl.querySelectorAll('[data-rank-slot]').forEach(b => b.addEventListener('click', () => { const i = Number(b.getAttribute('data-rank-slot')); if (slots[i] || !rankCurrent) return; slots[i] = rankCurrent; rankCurrent = rankPool.pop() || ''; sfx(ctx, 'stamp'); renderRankMode(); }));
      areaEl.querySelectorAll('[data-action]').forEach(b => b.addEventListener('click', () => {
        const a = b.getAttribute('data-action');
        if (a === 'next-round') { resetRound(); sfx(ctx, 'spin'); }
        else if (a === 'tier-p2') { tierPhase = 'p2'; rankPool = ctx.shuffle(rankSlots.slice()); rankCurrent = rankPool.pop() || ''; renderRankMode(); }
        else if (a === 'tier-compare') { tierPhase = 'done'; award(ctx, 0, 3); sfx(ctx, 'fanfare'); popConfetti(ctx, areaEl); renderRankMode(); }
        else if (a === 'rank-celebrate') { award(ctx, 0, 2); sfx(ctx, 'fanfare'); popConfetti(ctx, areaEl); triggerVictory(ctx, game, { headline: t('Top Ten Locked!','十强榜单完成！'), statLabel: t('Topic','主题'), statValue: rankTopic, awardTitle: t('Tastemaker','品位总监'), onPlayAgain: () => resetRound() }); }
      }));
    }

    function renderEstimateMode() {
      const target = variant === 'price_range' ? priceItem.price : factItem.metric;
      const unit = variant === 'price_range' ? 'USD' : factItem.unit;
      const title = variant === 'price_range' ? t(priceItem.name, priceItem.nameZh) : factItem.item;
      const vals = guesses.map(g => g.val).concat([target]);
      const minV = Math.min(...vals), maxV = Math.max(...vals), span = Math.max(1, maxV - minV);
      const posOf = v => `${clamp(((v - minV) / span) * 86 + 7, 5, 95).toFixed(1)}%`;

      const estMain = `<div style="text-align:center;">
        <div class="cl-prompt-card" style="margin-bottom:14px;"><span class="cl-pill">${esc(variant === 'price_range' ? priceItem.hint : unit)}</span><h2 style="margin:8px 0 0;">${esc(title)}</h2></div>
        ${!revealed ? `
          <div class="cl-soc-row" style="margin-bottom:10px;">
            <span class="cl-badge">${esc(names[guesses.length % names.length])}</span>
            <input id="clEstInput" class="cl-input" type="number" step="any" value="${esc(guessInput)}" style="max-width:160px;" placeholder="${variant === 'price_range' ? '$' : variant === 'year_estimate' ? '1950' : '100'}"/>
            ${variant === 'number_wager' ? `<div class="cl-soc-row">${[1,2,3].map(w => `<button type="button" class="cl-wager-chip ${wagerAmt === w ? 'is-active' : ''}" data-wager="${w}">${w}</button>`).join('')}</div>` : ''}
            <button type="button" class="cl-btn cl-btn-primary cl-btn-3d" data-action="est-add">${esc(t('Lock','锁定'))}</button>
          </div>
          <div class="cl-soc-row">
            <button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="est-auto">${esc(t('Auto-Fill Bots','机器人猜数'))}</button>
            <button type="button" class="cl-btn cl-btn-gold cl-btn-3d" data-action="est-reveal" ${guesses.length ? '' : 'disabled'}>${esc(t('Reveal Answer','揭晓答案'))}</button>
          </div>
        ` : `
          <div class="cl-odometer" data-role="est-odo" style="font-size:44px;font-weight:900;color:#10B981;font-variant-numeric:tabular-nums;margin-bottom:6px;">0</div>
          <div class="cl-numline">
            <span class="cl-numline-pin" style="left:${posOf(target)};background:#10B981;color:#FFFFFF;z-index:3;">★ ${target}</span>
            ${guesses.map((g, i) => `<span class="cl-numline-pin" style="left:${posOf(g.val)};top:${i % 2 === 0 ? '18%' : '82%'};background:#181123;color:#F7F0E4;">${esc(names[g.playerIdx])}: ${g.val}</span>`).join('')}
          </div>
          <button type="button" class="cl-btn cl-btn-primary cl-btn-3d" data-action="next-round">${esc(t('Next Estimate','下一题'))}</button>
        `}
      </div>`;
      areaEl.innerHTML = arenaWrap(estMain, railStandingsHtml(ctx, -1, true, t('Studio Podium','演播室积分')), ctx, game);
      if (revealed) animateOdometer(areaEl.querySelector('[data-role="est-odo"]'), Math.round(target * 0.65), target, 720, v => variant === 'price_range' ? `$${Math.round(v)}` : `${Math.round(v)}${unit !== 'year' ? ' ' + unit : ''}`, tr);
      bindQuickScoreButtons(areaEl, ctx, () => updateRailStandings(areaEl, ctx, -1, true));
      const inp = areaEl.querySelector('#clEstInput'); if (inp) inp.addEventListener('input', () => { guessInput = inp.value; });
      areaEl.querySelectorAll('[data-wager]').forEach(b => b.addEventListener('click', () => { wagerAmt = Number(b.getAttribute('data-wager')); sfx(ctx, 'press'); renderEstimateMode(); }));
      areaEl.querySelectorAll('[data-action]').forEach(b => b.addEventListener('click', () => {
        const a = b.getAttribute('data-action');
        if (a === 'est-add') { const v = Number(guessInput); if (!Number.isFinite(v) || guessInput === '') return; guesses.push({ playerIdx: guesses.length % names.length, val: v, wager: wagerAmt }); guessInput = ''; sfx(ctx, 'stamp'); renderEstimateMode(); }
        else if (a === 'est-auto') { while (guesses.length < names.length) guesses.push({ playerIdx: guesses.length, val: Math.max(1, Math.round(target + (Math.random() - 0.5) * (variant === 'year_estimate' ? 40 : Math.max(8, target * 0.4)) * 2)), wager: 2 }); renderEstimateMode(); }
        else if (a === 'est-reveal') { revealed = true; const bd = Math.min(...guesses.map(g => Math.abs(g.val - target))); guesses.forEach(g => { if (Math.abs(g.val - target) === bd) award(ctx, g.playerIdx, variant === 'number_wager' ? g.wager : 2); }); sfx(ctx, 'fanfare'); popConfetti(ctx, areaEl); if (liveE04 && e04Li.isHost) e04BroadcastHost(); renderEstimateMode(); }
        else if (a === 'next-round') { resetRound(); sfx(ctx, 'spin'); if (liveE04 && e04Li.isHost) e04BroadcastHost(); }
      }));
    }

    function renderMajorityMode() {
      const prevIn = areaEl.querySelector('#clMajIn');
      const keepMajFocus = !!prevIn && typeof document !== 'undefined' && document.activeElement === prevIn;
      const selStart = keepMajFocus ? prevIn.selectionStart : null;
      const selEnd = keepMajFocus ? prevIn.selectionEnd : null;
      const hId = e04Li.myId || 'host_local';
      const hSeat = seatIndex(ctx, names, { fromId: hId, fromName: names[0] || t('Host', '主持') });
      const hP = hSeat >= 0 ? hSeat : 0;
      const hName = names[hP] || names[0] || t('Host', '主持');
      const majBadgeName = (liveMaj && e04Li.isHost) ? hName : names[majEntries.length % names.length];
      const counts = {}; majEntries.forEach(e => { const k = normText(e.val); counts[k] = (counts[k] || 0) + 1; });
      const maxC = Math.max(0, ...Object.values(counts));
      const majMain = `<div style="text-align:center;">
        <div class="cl-prompt-card" style="margin-bottom:12px;"><span class="cl-pill">${esc(t('Think Like the Herd','和多数人想的一样'))}</span><h2 style="margin:8px 0 0;">${esc(majPrompt)}</h2></div>
        ${!revealed ? `<div class="cl-soc-row" style="margin-bottom:10px;"><span class="cl-badge">${esc(majBadgeName)}</span><input id="clMajIn" class="cl-input" type="text" value="${esc(majInput)}" placeholder="${esc(t('Most common answer…','最常见的答案…'))}"/><button type="button" class="cl-btn cl-btn-primary cl-btn-3d" data-action="maj-add">${esc(t('Lock','锁定'))}</button></div><button type="button" class="cl-btn cl-btn-gold cl-btn-3d" data-action="maj-reveal" ${majEntries.length ? '' : 'disabled'}>${esc(t('Reveal Herd','揭晓结果'))}</button>`
          : `<div style="display:grid;gap:6px;margin-bottom:12px;">${majEntries.map(e => { const cnt = counts[normText(e.val)] || 0; const hit = cnt === maxC && maxC >= 2; const sheep = cnt === 1 && majEntries.length >= 2; return `<div class="cl-soc-between ${hit ? 'cl-herd-cluster' : ''}" style="padding:10px 14px;border-radius:12px;background:${hit ? '#10B981' : 'var(--cl-card,#FFFDF8)'};color:${hit ? '#FFFFFF' : 'var(--cl-ink,#1D1712)'};"><strong>${hit ? `<span class="cl-cb-sym" aria-hidden="true">▲</span> ` : ''}${esc(names[e.p] || e.name || '?')}</strong><span>${esc(e.val)}${sheep ? ` <span class="cl-black-sheep-tag"><span class="cl-cb-sym" aria-hidden="true">✕</span> ${esc(t('Black Sheep','孤狼'))}</span>` : (hit ? ` <span class="cl-badge" style="background:#F4C35C;color:#181123;">+1</span>` : '')}</span></div>`; }).join('')}</div><button type="button" class="cl-btn cl-btn-primary cl-btn-3d" data-action="next-round">${esc(t('Next Category','下一类别'))}</button>`}
      </div>`;
      areaEl.innerHTML = arenaWrap(majMain, railStandingsHtml(ctx, -1, true, t('Studio Podium','演播室积分')), ctx, game);
      bindQuickScoreButtons(areaEl, ctx, () => updateRailStandings(areaEl, ctx, -1, true));
      const majInEl = areaEl.querySelector('#clMajIn');
      if (majInEl) {
        majInEl.addEventListener('input', () => { majInput = majInEl.value; });
        if (keepMajFocus) {
          majInEl.focus();
          if (selStart != null && selEnd != null) { try { majInEl.setSelectionRange(selStart, selEnd); } catch (_) {} }
        }
      }
      areaEl.querySelectorAll('[data-action]').forEach(b => b.addEventListener('click', () => {
        const a = b.getAttribute('data-action');
        if (a === 'maj-add') {
          if (revealed) return;
          const v = (areaEl.querySelector('#clMajIn')?.value || majInput || '').trim();
          if (!v) return;
          majInput = '';
          if (liveMaj && e04Li.isHost) {
            e04MajById[hId] = { name: hName, val: v };
            const existIdx = majEntries.findIndex(e => e.fromId === hId);
            if (existIdx >= 0) majEntries[existIdx] = { p: hP, fromId: hId, name: hName, val: v };
            else majEntries.push({ p: hP, fromId: hId, name: hName, val: v });
            e04BroadcastHost();
          } else {
            majEntries.push({ p: majEntries.length % names.length, val: v });
          }
          sfx(ctx, 'stamp'); renderMajorityMode();
        }
        else if (a === 'maj-reveal') {
          if (revealed) return;
          revealed = true;
          const c = {}; majEntries.forEach(e => { c[normText(e.val)] = (c[normText(e.val)] || 0) + 1; });
          const mc = Math.max(0, ...Object.values(c));
          const hasSheep = Object.values(c).some(n => n === 1) && majEntries.length >= 2;
          if (mc >= 2) { e04HerdHit = true; majEntries.forEach(e => { if (c[normText(e.val)] === mc && e.p >= 0) award(ctx, e.p, 1); }); sfx(ctx, 'herdCheer'); popConfetti(ctx, areaEl); }
          if (hasSheep) sfx(ctx, 'blackSheep');
          if (liveE04 && e04Li.isHost) e04BroadcastHost();
          renderMajorityMode();
        }
        else if (a === 'next-round') { round += 1; sfx(ctx, 'spin'); resetRound(); if (liveE04 && e04Li.isHost) e04BroadcastHost(); }
      }));
    }

    function render() {
      if (tr.isDead()) return;
      if (variant === 'blind_rank' || variant === 'tier_sync') renderRankMode();
      else if (variant === 'year_estimate' || variant === 'price_range' || variant === 'number_wager') renderEstimateMode();
      else if (variant === 'majority_match') renderMajorityMode();
      else renderDialMode();
    }

    const e04Li = liveInfo(ctx);
    const liveDial = e04Li.isLive && variant === 'dial_spectrum';
    const liveMaj = e04Li.isLive && (variant === 'majority_match' || game.slug === 'majority-mind');
    const liveEst = e04Li.isLive && (variant === 'year_estimate' || variant === 'price_range' || game.slug === 'closer-year');
    const liveRank = e04Li.isLive && (variant === 'blind_rank' || game.slug === 'blind-top-ten');
    const liveE04 = liveDial || liveMaj || liveEst || liveRank;
    let e04Seq = 0, e04Remote = null, e04Priv = null, e04ClueDraft = '', e04LastEmit = 0;

    function buildConsensusRanking() {
      const sums = {}, cnts = {};
      Object.values(e04RankById).forEach(entry => {
        (entry.slots || []).forEach((item, idx) => {
          if (!item) return;
          sums[item] = (sums[item] || 0) + (idx + 1);
          cnts[item] = (cnts[item] || 0) + 1;
        });
      });
      return Object.keys(sums).map(item => ({ item, avgRank: sums[item] / cnts[item] })).sort((a, b) => a.avgRank - b.avgRank);
    }

    function e04BroadcastHost() {
      if (!liveE04 || !e04Li.isHost) return;
      const ps = liveSeatPlayers(e04Li, names);
      const priv = {};
      e04Seq += 1;
      if (liveMaj) {
        const counts = {};
        const list = Object.values(e04MajById);
        list.forEach(e => { const k = normText(e.val); counts[k] = (counts[k] || 0) + 1; });
        const maxC = Math.max(0, ...Object.values(counts));
        liveBroadcast(ctx, game, e04Seq, {
          variant: 'majority_match', round, prompt: majPrompt, revealed,
          lockedCount: list.length, lockedIds: Object.keys(e04MajById),
          results: revealed ? list.map(e => { const c = counts[normText(e.val)] || 0; return { name: e.name, val: e.val, isHerd: c === maxC && maxC >= 2, isSheep: c === 1 && list.length >= 2 }; }) : null
        }, priv);
        return;
      }
      if (liveEst) {
        const target = variant === 'price_range' ? (priceItem && priceItem.price) : (factItem && factItem.metric);
        const unit = variant === 'price_range' ? 'USD' : (factItem && factItem.unit) || '';
        const title = variant === 'price_range' ? t(priceItem.name, priceItem.nameZh) : (factItem && factItem.item) || '';
        const list = Object.values(e04EstById);
        const bestDiff = list.length ? Math.min(...list.map(g => Math.abs(g.val - target))) : 0;
        liveBroadcast(ctx, game, e04Seq, {
          variant, round, title, unit, revealed,
          target: revealed ? target : null,
          lockedCount: list.length, lockedIds: Object.keys(e04EstById),
          results: revealed ? list.map(g => ({ name: g.name, val: g.val, wager: g.wager, isWinner: Math.abs(g.val - target) === bestDiff })) : null
        }, priv);
        return;
      }
      if (liveRank) {
        ps.forEach(p => { priv[p.id] = { slots: (e04RankById[p.id] && e04RankById[p.id].slots) || Array(slotCount).fill('') }; });
        const done = Object.values(e04RankById).filter(r => (r.slots || []).filter(Boolean).length >= slotCount).length;
        liveBroadcast(ctx, game, e04Seq, {
          variant: 'blind_rank', round, rankTopic, rankCurrent, slotCount,
          lockedCount: Object.keys(e04RankById).length, finishedCount: done,
          consensus: (revealed || done >= ps.length) ? buildConsensusRanking() : null
        }, priv);
        return;
      }
      const psychic = ps[activePlayer % Math.max(1, ps.length)] || { id: e04Li.myId, name: names[activePlayer] || names[0] };
      if (psychic && psychic.id) priv[psychic.id] = { isPsychic: true, target: targetVal };
      liveBroadcast(ctx, game, e04Seq, {
        variant: 'dial_spectrum',
        phase: revealed ? 'reveal' : (clue ? 'guess' : 'clue'),
        round, psychicId: psychic.id || '', psychicName: psychic.name || names[0],
        psychicStreak, scale, clue, needleVal: Math.round(needleVal), revealed,
        ghostNeedles: Object.values(e04GuessMap),
        target: revealed ? targetVal : null,
        pts: revealed ? dialPoints(Math.abs(needleVal - targetVal)) : 0
      }, priv);
    }

    function renderE04Remote() {
      const st = e04Remote || { variant, phase: 'clue', round: 1, psychicName: '', scale: { left: 'Cold', right: 'Hot' }, clue: '', needleVal: 50, revealed: false, target: null, pts: 0, ghostNeedles: [] };
      const vMode = st.variant || variant;
      const isPsychic = !!(e04Priv && e04Priv.isPsychic);
      if (e04Li.isTv || e04Li.isAudience) {
        let b = '';
        if (vMode === 'majority_match') {
          b = `<div style="text-align:center;"><span class="cl-badge">${esc(t('MAJORITY MIND','多数共识'))}</span><h2 style="margin:10px 0;">${esc(st.prompt || '')}</h2>`;
          if (!st.revealed) b += `<p style="font-size:20px;font-weight:800;">${st.lockedCount || 0} ${esc(t('locked in!','已锁定！'))}</p>`;
          else b += `<div style="display:grid;gap:8px;max-width:680px;margin:12px auto;">${(st.results || []).map(r => `<div class="cl-soc-between ${r.isHerd ? 'cl-herd-cluster' : ''}" style="padding:12px 16px;border-radius:12px;background:${r.isHerd ? '#10B981' : '#FDF6E9'};color:${r.isHerd ? '#FFFFFF' : '#1D1712'};"><strong>${r.isHerd ? `<span class="cl-cb-sym" aria-hidden="true">▲</span> ` : ''}${esc(r.name)}</strong><span>${esc(r.val)}${r.isSheep ? ` <span class="cl-black-sheep-tag"><span class="cl-cb-sym" aria-hidden="true">✕</span> ${esc(t('Black Sheep','孤狼'))}</span>` : (r.isHerd ? ' +1' : '')}</span></div>`).join('')}</div>`;
          b += `</div>`;
        } else if (vMode === 'year_estimate' || vMode === 'price_range') {
          b = `<div style="text-align:center;"><span class="cl-badge">${esc(t('CLOSER ESTIMATE','精准竞猜'))}</span><h2 style="margin:10px 0;">${esc(st.title || '')}</h2>`;
          if (!st.revealed) b += `<p style="font-size:20px;font-weight:800;">${st.lockedCount || 0} ${esc(t('estimates locked!','已锁定猜测！'))}</p>`;
          else b += `<div class="cl-odometer" data-role="e04-remote-odo" style="font-size:48px;font-weight:900;color:#10B981;margin:10px 0;">${esc(String(st.target))}</div><div style="display:grid;gap:6px;max-width:640px;margin:10px auto;">${(st.results || []).map(r => `<div class="cl-soc-between" style="padding:10px 14px;border-radius:12px;background:${r.isWinner ? '#F4C35C' : '#FDF6E9'};color:#1D1712;"><strong>${r.isWinner ? '★ ' : ''}${esc(r.name)}</strong><span>${esc(String(r.val))} ${esc(st.unit || '')}</span></div>`).join('')}</div>`;
          b += `</div>`;
        } else if (vMode === 'blind_rank') {
          b = `<div style="text-align:center;"><span class="cl-badge">${esc(st.rankTopic || t('BLIND TOP TEN','盲排十强'))}</span><h2 style="margin:10px 0;">${esc(st.rankCurrent || '')}</h2>${(st.consensus || []).length ? `<div style="max-width:600px;margin:12px auto;display:grid;gap:6px;">${st.consensus.map((c, i) => `<div class="cl-soc-between cl-dossier-card" style="padding:10px 14px;"><strong>#${i + 1} · ${esc(c.item)}</strong><span>${c.avgRank.toFixed(1)}</span></div>`).join('')}</div>` : `<p>${st.lockedCount || 0} ${esc(t('players ranking live','位玩家实时盲排中'))}</p>`}</div>`;
        } else {
          const ghosts = (st.ghostNeedles || []).map((g, gi) => {
            const p = polar(200, 186, 136, 180 - clamp(Number(g.value || 50), 0, 100) * 1.8);
            const gcol = ['#38BDF8','#A78BFA','#34D399','#F472B6'][gi % 4];
            return `<g class="cl-ghost-needle"><line x1="200" y1="186" x2="${p.x.toFixed(1)}" y2="${p.y.toFixed(1)}" stroke="${gcol}" stroke-width="3" stroke-dasharray="5 4" opacity="0.78"/><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5" fill="${gcol}"/></g>`;
          }).join('');
          const np = polar(200, 186, 142, 180 - clamp(Number(st.needleVal || 50), 0, 100) * 1.8);
          b = `<div class="cl-dial-open-stage" style="text-align:center;">
            ${st.psychicStreak > 0 ? `<span class="cl-badge" style="background:#F4C35C;color:#181123;">${esc(t(`Streak ×${st.psychicStreak}`,`连中 ×${st.psychicStreak}`))}</span>` : ''}
            <div class="cl-clue-marquee" style="color:#FAF5EC;">${st.clue ? `“${esc(st.clue)}”` : esc(t(`${st.psychicName || 'Psychic'} is thinking…`, `${st.psychicName || '灵媒'}正在思考线索…`))}</div>
            <div class="cl-soc-between" style="margin-bottom:8px;"><span class="cl-endpoint-plaque" style="color:#E0F2FE;background:rgba(15,34,46,0.88);">← ${esc(st.scale.left)}</span><span class="cl-endpoint-plaque" style="color:#FEE2E2;background:rgba(46,18,22,0.88);">${esc(st.scale.right)} →</span></div>
            <svg class="cl-dial-svg" viewBox="0 0 400 214" style="max-width:560px;width:100%;"><path d="M 48 186 A 152 152 0 0 1 352 186 Z" fill="#1E293B" stroke="#C89B42" stroke-width="6"/>${st.revealed && st.target != null ? `<path d="${wedgePath(200,186,152,st.target-12,st.target+12)}" fill="#10B981"/><path d="${wedgePath(200,186,152,st.target-4,st.target+4)}" fill="#D94136"/>` : ''}${ghosts}<line x1="200" y1="186" x2="${np.x.toFixed(1)}" y2="${np.y.toFixed(1)}" stroke="#D93822" stroke-width="6" stroke-linecap="round"/><circle cx="200" cy="186" r="14" fill="#F4C35C"/></svg>
            <div style="font-size:26px;font-weight:900;color:#F4C35C;">${esc(t('Needle','指针'))}: ${st.needleVal}${st.revealed ? ` · ${esc(t('Target','靶心'))}: ${st.target} (+${st.pts})` : ''}</div>
          </div>`;
        }
        areaEl.innerHTML = arenaWrap(b, railStandingsHtml(ctx, -1, false, t('Studio Podium','演播室积分榜')), ctx, game);
        if ((vMode === 'year_estimate' || vMode === 'price_range') && st.revealed && st.target != null) {
          animateOdometer(areaEl.querySelector('[data-role="e04-remote-odo"]'), Math.round(st.target * 0.65), st.target, 700, v => vMode === 'price_range' ? `$${Math.round(v)}` : `${Math.round(v)}`, tr);
        }
        return;
      }

      // Phone Controller view
      const prevHerdIn = areaEl.querySelector('#e04HerdIn');
      const keepHerdFocus = !!prevHerdIn && typeof document !== 'undefined' && document.activeElement === prevHerdIn;
      const herdSelStart = keepHerdFocus ? prevHerdIn.selectionStart : null;
      const herdSelEnd = keepHerdFocus ? prevHerdIn.selectionEnd : null;
      let b = '';
      if (vMode === 'majority_match') {
        b = `<div class="cl-prompt-card"><h3>${esc(st.prompt || '')}</h3></div>` + (e04DraftSubmitted ? `<div class="cl-badge" style="background:#10B981;color:#FFFFFF;padding:10px;">${esc(t('Locked In! Eyes on TV.','已锁定！请看大屏。'))}</div>` : (st.revealed ? `<div class="cl-badge" style="background:#475569;color:#FFFFFF;padding:10px;">${esc(t('Round Revealed! Eyes on TV.','本轮已揭晓！请看大屏。'))}</div>` : `<input id="e04HerdIn" class="cl-input" type="text" value="${esc(e04HerdDraft)}" placeholder="${esc(t('Think like the herd…','写下最常见的答案…'))}" style="min-height:52px;"/><button type="button" class="cl-btn cl-btn-gold cl-btn-3d" data-action="e04-send-herd" style="min-height:52px;">${esc(t('Lock Herd Answer','锁定答案'))}</button>`));
      } else if (vMode === 'year_estimate' || vMode === 'price_range') {
        b = `<div class="cl-prompt-card"><h3>${esc(st.title || '')}</h3></div>` + numpadHtml(e04Li, ctx, { value: e04EstDraft, unit: st.unit || '', min: 0, max: 1000000, wager: e04WagerDraft, showWager: true, submitted: e04DraftSubmitted, submitLabel: t('Lock Estimate','锁定竞猜') });
      } else if (vMode === 'blind_rank') {
        const mySlots = (e04Priv && e04Priv.slots) || Array(st.slotCount || 10).fill('');
        b = `<div class="cl-prompt-card"><span class="cl-pill">${esc(st.rankTopic || '')}</span><h3>${esc(st.rankCurrent || '')}</h3></div><div style="display:grid;gap:6px;">${mySlots.map((it, si) => `<button type="button" class="cl-rank-slot cl-panel" data-e04-rank="${si}" ${it ? 'disabled' : ''} style="display:flex;align-items:center;gap:10px;padding:10px;"><span class="cl-badge">#${si + 1}</span><strong>${it ? esc(it) : esc(t('Tap to lock','点击锁定'))}</strong></button>`).join('')}</div>`;
      } else if (isPsychic && !st.revealed) {
        b = `<div class="cl-prompt-card" data-role="private-target-card"><strong>${esc(t('ONLY YOU SEE THIS TARGET','仅你可见的靶心'))}</strong><div style="font-size:44px;font-weight:900;color:#9E2A2B;">${e04Priv.target}</div><small>${esc(st.scale.left)} ↔ ${esc(st.scale.right)}</small></div>
        <input id="e04CtrlClue" class="cl-input" type="text" value="${esc(e04ClueDraft)}" style="min-height:52px;" placeholder="${esc(t('Type your clue…','输入你的线索…'))}"/>
        <button type="button" class="cl-btn cl-btn-gold cl-btn-3d" data-action="e04-send-clue" style="min-height:54px;">${esc(t('Send Clue to TV','发送线索到大屏'))}</button>`;
      } else {
        b = `<div class="cl-clue-marquee" style="color:#FAF5EC;">${st.clue ? `“${esc(st.clue)}”` : esc(t('Waiting for Psychic clue…','等待灵媒线索…'))}</div>
        <input id="e04CtrlDial" class="cl-parlor-range" type="range" min="0" max="100" value="${st.needleVal}" ${st.revealed ? 'disabled' : ''}/>
        <div style="font-size:20px;font-weight:800;color:#F4C35C;">${st.needleVal}</div>`;
      }
      areaEl.innerHTML = arenaWrap(ctrlShellHtml(e04Li, ctx, game.name, st.phase || (st.revealed ? 'reveal' : 'live'), `<div style="text-align:center;display:grid;gap:12px;">${b}</div>`), '', ctx, game);
      const ci = areaEl.querySelector('#e04CtrlClue'); if (ci) ci.addEventListener('input', () => { e04ClueDraft = ci.value; });
      areaEl.querySelector('[data-action="e04-send-clue"]')?.addEventListener('click', () => {
        const val = (areaEl.querySelector('#e04CtrlClue')?.value || e04ClueDraft || '').trim();
        if (!val) return;
        e04ClueDraft = ''; liveSendInput(ctx, game, 'submit_clue', { clue: val }); sfx(ctx, 'stamp');
      });
      const hi = areaEl.querySelector('#e04HerdIn');
      if (hi) {
        hi.addEventListener('input', () => { e04HerdDraft = hi.value; });
        if (keepHerdFocus) {
          hi.focus();
          if (herdSelStart != null && herdSelEnd != null) { try { hi.setSelectionRange(herdSelStart, herdSelEnd); } catch (_) {} }
        }
      }
      areaEl.querySelector('[data-action="e04-send-herd"]')?.addEventListener('click', () => {
        if (e04DraftSubmitted || (e04Remote && e04Remote.revealed)) return;
        const val = (areaEl.querySelector('#e04HerdIn')?.value || e04HerdDraft || '').trim();
        if (!val) return;
        const submitRound = (e04Remote && e04Remote.round != null) ? e04Remote.round : 1;
        e04HerdDraft = ''; e04DraftSubmitted = true; e04SubmittedRound = submitRound;
        liveSendInput(ctx, game, 'submit_herd', { text: val, round: submitRound });
        sfx(ctx, 'stamp'); renderE04Remote();
      });
      const npv = areaEl.querySelector('[data-numpad-val]'); if (npv) npv.addEventListener('input', () => { e04EstDraft = npv.value; });
      const npw = areaEl.querySelector('[data-numpad-wager]'); if (npw) npw.addEventListener('input', () => { e04WagerDraft = Number(npw.value || 0); });
      areaEl.querySelector('[data-numpad-submit]')?.addEventListener('click', () => {
        const val = Number(areaEl.querySelector('[data-numpad-val]')?.value || e04EstDraft);
        if (!Number.isFinite(val)) return;
        e04DraftSubmitted = true; liveSendInput(ctx, game, 'submit_estimate', { value: val, wager: e04WagerDraft }); sfx(ctx, 'stamp'); renderE04Remote();
      });
      areaEl.querySelectorAll('[data-e04-rank]').forEach(btn => btn.addEventListener('click', () => {
        liveSendInput(ctx, game, 'place_rank', { slot: Number(btn.getAttribute('data-e04-rank')) }); sfx(ctx, 'stamp');
      }));
      const di = areaEl.querySelector('#e04CtrlDial');
      if (di) di.addEventListener('input', () => {
        const now = Date.now();
        if (now - e04LastEmit > 100) { e04LastEmit = now; liveSendInput(ctx, game, 'set_dial', { value: Number(di.value) }); }
      });
    }

    if (liveE04) {
      tr.onLive('stage_sync', (ev) => {
        if (!ev || (ev.gameId !== game.slug && ev.slug !== game.slug) || e04Li.isHost) return;
        const prevRound = e04Remote && e04Remote.round;
        e04Remote = ev.state || ev.publicPatch || e04Remote;
        const nextRound = e04Remote && e04Remote.round;
        const roundChanged = nextRound != null && ((prevRound != null && nextRound !== prevRound) || (e04SubmittedRound != null && nextRound !== e04SubmittedRound));
        if (roundChanged) {
          e04DraftSubmitted = false;
          e04SubmittedRound = null;
          e04HerdDraft = '';
          e04EstDraft = '';
        }
        if (e04Remote && e04Li.myId && Array.isArray(e04Remote.lockedIds) && e04Remote.lockedIds.includes(e04Li.myId)) {
          e04DraftSubmitted = true;
          if (nextRound != null) e04SubmittedRound = nextRound;
        }
        if (ev.privateState !== undefined) e04Priv = ev.privateState;
        renderE04Remote();
      }, ctx);
      if (e04Li.isHost) {
        tr.onLive('controller_input', (ev) => {
          if (!ev || ev.gameId !== game.slug) return;
          if (ev.action === 'submit_clue' && ev.payload && ev.payload.clue) {
            clue = String(ev.payload.clue).slice(0, 60); editingClue = false; e04BroadcastHost(); render();
          } else if (ev.action === 'set_dial' && ev.payload && typeof ev.payload.value === 'number') {
            const v = clamp(ev.payload.value, 0, 100);
            if (ev.fromId) e04GuessMap[ev.fromId] = { name: ev.fromName || 'P', value: v };
            needleVal = v; e04BroadcastHost(); render();
          } else if (ev.action === 'submit_herd' && ev.fromId && ev.payload && ev.payload.text) {
            if (revealed) return;
            if (ev.payload.round != null && Number(ev.payload.round) !== round) return;
            if (Object.prototype.hasOwnProperty.call(e04MajById, ev.fromId)) return;
            const tx = String(ev.payload.text).trim().slice(0, 50);
            if (!tx) return;
            e04MajById[ev.fromId] = { name: ev.fromName || 'P', val: tx };
            const pIdx = seatIndex(ctx, names, ev);
            majEntries.push({ p: pIdx >= 0 ? pIdx : -1, fromId: ev.fromId, name: ev.fromName || 'P', val: tx });
            e04BroadcastHost(); render();
          } else if (ev.action === 'submit_estimate' && ev.fromId && ev.payload && Number.isFinite(Number(ev.payload.value))) {
            const val = Number(ev.payload.value);
            e04EstById[ev.fromId] = { name: ev.fromName || 'P', val, wager: Number(ev.payload.wager || 0) };
            const pIdx = seatIndex(ctx, names, ev);
            if (pIdx >= 0) guesses.push({ playerIdx: pIdx, val, wager: Number(ev.payload.wager || 2) });
            e04BroadcastHost(); render();
          } else if (ev.action === 'place_rank' && ev.fromId && ev.payload && typeof ev.payload.slot === 'number') {
            const si = clamp(ev.payload.slot, 0, slotCount - 1);
            if (!e04RankById[ev.fromId]) e04RankById[ev.fromId] = { name: ev.fromName || 'P', slots: Array(slotCount).fill('') };
            if (!e04RankById[ev.fromId].slots[si] && rankCurrent) e04RankById[ev.fromId].slots[si] = rankCurrent;
            e04BroadcastHost(); render();
          }
        }, ctx);
      }
      if (!e04Li.isHost && e04Li.lv && typeof e04Li.lv.getLastStageSync === 'function') {
        const cached = e04Li.lv.getLastStageSync(game.slug);
        if (cached) {
          e04Remote = cached.state || cached.publicPatch || null;
          e04Priv = cached.privateState || null;
          if (e04Remote && e04Li.myId && Array.isArray(e04Remote.lockedIds) && e04Remote.lockedIds.includes(e04Li.myId)) {
            e04DraftSubmitted = true;
            if (e04Remote.round != null) e04SubmittedRound = e04Remote.round;
          }
        }
        renderE04Remote();
        return () => { setDanger(ctx, 0); tr.cleanup(); };
      }
    }

    resetRound();
    if (liveE04 && e04Li.isHost) e04BroadcastHost();
    return () => { setDanger(ctx, 0); tr.cleanup(); };
  };

  /* ==========================================================================
   * ENGINE E05 — Broadcast Neon Buzzer & Speed Trivia (12 games)
   * Features: 4×4 Point Grid + Bonus Double + Quiz Showdown (40 bilingual Qs,
   * "Read it — tap when ready", shape plaques ▲◆●✕, speed bonus bar),
   * circular Word Bomb ring w/ 3 hearts & A-Z bar & letter-by-letter bot typing,
   * Category Sprint rolling die + Duplicate Cross-Out scoring,
   * Flash Buzzer shockwave + ms reaction time.
   * ========================================================================== */
  window.CL_ENGINES['E05'] = function (areaEl, game, ctx) {
    ensureFlipStyles();
    const tr = createTracker();
    const t = ctx.t;
    const esc = ctx.esc;
    const variant = (game.engineConfig && game.engineConfig.variant) || 'buzzer_only';
    const baseTimer = (game.engineConfig && game.engineConfig.timerSeconds) || 30;
    const names = playersOf(ctx);

    let buzzLocked = -1, buzzArmedAt = Date.now(), buzzMs = 0, shockwave = false;
    let streak = 0, e05StartAt = Date.now(), timerLeft = baseTimer || 15, timerRunning = false, timerId = null;

    // Trivia / Showdown state
    let fmItem = null, fmPicked = null;
    let hlA = null, hlB = null, hlPicked = null, hlStreak = 0, hlBest = 0;
    let oddItem = null, oddPickIdx = -1;
    let emItem = null, emRev = false;
    let fiveChecks = [false, false, false], fiveCat = '';
    let letter = 'S', dieRolling = false, cats5 = [], catInputs = ['','','','',''], catStopped = false, catBotMap = {}, catBotCounts = {};
    let syllable = 'TH', bombTurn = 0, bombHearts = names.map(() => Number(ruleVal(ctx, 'hearts', 3)) || 3), bombClearedAlpha = new Set(), usedWords = [], bombMsg = '', bombBotTyping = '', bombLastWords = {};
    let rareQ = null, rareTried = [], rareLast = null, rareShowAll = false;
    let boardTiles = [], boardOpen = -1, boardRev = false, doubleIdx = 5;
    const e05Li = liveInfo(ctx);
    const liveQuiz = e05Li.isLive && variant === 'board_trivia';
    const liveBuzz = e05Li.isLive && (variant === 'buzzer_only' || variant === 'emoji_buzzer');
    let e05Seq = 0, e05Remote = null, e05CtrlPicked = -1, e05HostPeekAns = false;
    let buzzState = 'go', buzzArmTimer = null, buzzPenaltyMsg = ''; // idle|ready|go
    let autoReadLeft = 0, autoReadId = null;
    let quizMode = (liveQuiz || ruleVal(ctx, 'quizMode', 'board') === 'showdown'), quizDeck = [], quizQ = null, quizReady = false, quizPicked = -1, quizBonus = 1000, quizIdx = 0, quizTotal = Number(ruleVal(ctx, 'questions', 8)) || 8, quizBotPicks = {}, quizLiveAns = {};
    let bingoGrid = [], bingoMarks = new Set([12]), bingoCaller = '', bingoWin = false, bingoPool = [];
    let hostPrompt = null;

    function showdownList() {
      const s = ctx.decks && ctx.decks.showdownQuestions;
      return Array.isArray(s) && s.length ? s : [{ cat:'Science', catZh:'科学', q:'Which planet has the longest day compared to its year?', qZh:'哪颗行星的自转一天比公转一年还长？', options:['Venus','Mercury','Mars','Neptune'], optionsZh:['金星','水星','火星','海王星'], ans:0, fact:'Venus spins once every 243 Earth days.', factZh:'金星自转周期约243地球日。' }];
    }

    function stopTimer() { timerRunning = false; if (timerId != null) { tr.clearInterval(timerId); timerId = null; } }
    function startTimer(total, stepMs, onTick, onDone) {
      stopTimer(); timerLeft = total; timerRunning = true;
      timerId = tr.setInterval(() => {
        timerLeft = Math.max(0, timerLeft - stepMs / 1000);
        if (onTick) onTick(timerLeft);
        if (timerLeft <= 0) { stopTimer(); sfx(ctx, 'buzzer'); if (onDone) onDone(); }
      }, stepMs, true);
    }

    function triggerBuzz(playerIdx) {
      if (buzzLocked >= 0) return;
      const isReady = buzzState === 'ready';
      if (isReady) {
        award(ctx, playerIdx, -50);
        buzzPenaltyMsg = `${names[playerIdx]} ${t('FALSE START! -50','抢跑犯规！-50')}`;
        sfx(ctx, 'wrong'); shake(ctx, 5, 180);
        hostQuip(ctx, 'roast', 'Jumped the gun — minus 50!', '抢跑啦 — 扣 50 分！');
        render(); e05BroadcastHost();
        return;
      }
      buzzLocked = playerIdx;
      buzzPenaltyMsg = '';
      buzzMs = Math.max(12, Date.now() - buzzArmedAt);
      if (buzzMs < 350) hostQuip(ctx, 'shock', 'Sub-350ms reflexes! Unreal!', '反应快过 350 毫秒！神速！');
      shockwave = true;
      sfx(ctx, 'buzzer');
      haptic(ctx, 24);
      burst(ctx, areaEl.querySelector('.cl-buzzer-dome') || areaEl.querySelector(`[data-key-buzz="${playerIdx}"]`), 'spark');
      if (liveBuzz && e05Li.isHost) e05BroadcastHost();
      else liveSync(ctx, game.slug, { buzzLocked, winner: names[playerIdx], buzzMs });
      tr.setTimeout(() => { shockwave = false; }, 500, true);
      render();
    }

    tr.on(window, 'keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT')) return;
      const k = e.key.toLowerCase();
      if (variant === 'board_trivia' && quizMode && quizReady && quizPicked < 0) {
        const pi = ['1','2','3','4'].indexOf(k);
        if (pi >= 0) { e.preventDefault(); answerQuiz(pi); }
      }
      if (variant === 'buzzer_only' || variant === 'emoji_buzzer') {
        const hit = BUZZ_KEYS.findIndex(b => b.key === k);
        if (hit >= 0 && hit < names.length) { e.preventDefault(); triggerBuzz(hit); }
        else if (k === ' ' && buzzLocked < 0) { e.preventDefault(); triggerBuzz(0); }
      }
    });

    function isValidCatWord(raw, ltr) {
      const s = String(raw || '').trim();
      if (s.length < 2 || !s.toUpperCase().startsWith(ltr)) return false;
      if (!/^[A-Za-z\s'-]+$/.test(s)) return false;
      if (/(.)\1{2,}/i.test(s)) return false;
      const d = (typeof window !== 'undefined' && window.CL_DICT && window.CL_DICT.ready) ? window.CL_DICT : null;
      if (d) {
        const toks = s.toUpperCase().split(/\s+/).filter(Boolean);
        return toks.some(tok => tok.length >= 2 && d.has(tok));
      }
      return true;
    }

    function categoryResult(row) {
      const answer = (catInputs[row] || '').trim();
      const valid = isValidCatWord(answer, letter);
      const duplicate = !!answer && names.slice(1).some((_, i) =>
        normText(catBotMap[i + 1]?.[row]) === normText(answer));
      const words = answer.split(/\s+/);
      const bonus = words.length > 1 && words.every(word => word.toUpperCase().startsWith(letter));
      return { answer, valid, duplicate, points: !valid || duplicate ? 0 : bonus ? 2 : 1 };
    }

    function finishCategories() {
      if (catStopped || dieRolling) return;
      catStopped = true;
      stopTimer();
      const score = cats5.reduce((sum, _, row) => sum + categoryResult(row).points, 0);
      if (score > 0) {
        award(ctx, 0, score);
        sfx(ctx, 'fanfare');
        popConfetti(ctx, areaEl);
      } else {
        sfx(ctx, 'buzzer');
      }
      render();
    }

    function stopAutoRead() { if (autoReadId != null) { tr.clearInterval(autoReadId); autoReadId = null; } }
    function loadNextQuizQ() {
      stopAutoRead();
      if (!quizDeck.length) quizDeck = ctx.shuffle(showdownList().slice());
      quizQ = quizDeck.shift();
      quizPicked = -1;
      quizBonus = 1000;
      quizBotPicks = {};
      quizLiveAns = {};
      e05CtrlPicked = -1;
      const skipRead = ruleVal(ctx, 'readFirst', true) === false;
      if (skipRead) { quizReady = true; startQuizBonusTimer(); }
      else {
        quizReady = false;
        autoReadLeft = 1.6;
        autoReadId = tr.setInterval(() => {
          autoReadLeft = Math.max(0, autoReadLeft - 0.1);
          const bar = areaEl.querySelector('[data-role="auto-read-bar"]');
          if (bar) bar.style.width = `${Math.round(((1.6 - autoReadLeft) / 1.6) * 100)}%`;
          if (autoReadLeft <= 0) {
            stopAutoRead();
            quizReady = true;
            if (liveQuiz && e05Li.isHost) e05BroadcastHost();
            render();
            startQuizBonusTimer();
          }
        }, 100, true);
      }
      if (liveQuiz && e05Li.isHost) e05BroadcastHost();
    }

    function startQuizBonusTimer() {
      if (ruleVal(ctx, 'speedBonus', true) === false) return;
      startTimer(10.0, 100, (left) => {
        quizBonus = Math.round(500 + (left / 10) * 500);
        const bar = areaEl.querySelector('[data-role="quiz-bonus-bar"]');
        const lbl = areaEl.querySelector('[data-role="quiz-bonus-num"]');
        if (bar) bar.style.width = `${clamp((left / 10) * 100, 0, 100)}%`;
        if (lbl) lbl.textContent = `+${quizBonus}`;
      }, () => {
        if (quizPicked < 0 && quizQ) {
          quizPicked = 99; // timeout lock
          streak = 0;
          hostQuip(ctx, 'roast', 'Time is up! Faster thumbs next time!', '时间到！下题手速要更快啦！');
          if (liveQuiz && e05Li.isHost) e05BroadcastHost();
          render();
        }
      });
    }

    function answerQuiz(optIdx) {
      if (quizPicked >= 0 || !quizQ) return;
      stopTimer();
      quizPicked = optIdx;
      names.slice(1).forEach((_, off) => {
        const bi = off + 1;
        quizBotPicks[bi] = Math.random() < 0.65 ? quizQ.ans : Math.floor(Math.random() * 4);
      });
      if (optIdx === quizQ.ans) {
        streak += 1;
        award(ctx, 0, ruleVal(ctx, 'speedBonus', true) === false ? 500 : quizBonus);
        sfx(ctx, 'crowdCheer'); popConfetti(ctx, areaEl);
        burst(ctx, areaEl.querySelector(`[data-quiz-ans="${optIdx}"]`), 'gold');
        if (streak >= 3) {
          hostQuip(ctx, 'hype', 'On fire! {n} in a row!', '手感滚烫！连对 {n} 题！', { n: streak });
          announceMoment(ctx, 'streak', `ON FIRE! ${streak}× STREAK`, `连对 ${streak} 题！`);
        }
      } else { streak = 0; sfx(ctx, 'wrong'); shake(ctx, 4, 180); }
      names.slice(1).forEach((_, off) => { const bi = off + 1; if (quizBotPicks[bi] === quizQ.ans) award(ctx, bi, 500); });
      if (liveQuiz && e05Li.isHost) e05BroadcastHost();
      else liveSync(ctx, game.slug, { quizIdx, picked: optIdx, ans: quizQ.ans, streak });
      render();
    }

    function runBombBotTurn() {
      const seat = bombTurn % names.length;
      if (seat === 0 || bombHearts[seat] <= 0) return;
      const matches = WORD_BOMB_BANK.filter(w => w.includes(syllable) && !usedWords.includes(w));
      const word = matches.length ? ctx.pick(matches) : '';
      if (!word || Math.random() < 0.14) {
        tr.setTimeout(() => {
          bombHearts[seat] = Math.max(0, bombHearts[seat] - 1);
          bombMsg = `${names[seat]} ${t('BOOM! Lost 1 heart!','砰！失去1颗心！')}`;
          sfx(ctx, 'buzzer'); haptic(ctx, [40, 30, 80]); shake(ctx, 10, 340);
          burst(ctx, areaEl.querySelector('.cl-bomb-ring'), 'crimson');
          setDanger(ctx, 0);
          advanceBombSeat();
          render();
          if (bombHearts.filter(h => h > 0).length > 1) startBombFuse();
        }, 1200, true);
        return;
      }
      let chIdx = 0;
      bombBotTyping = '';
      const typer = tr.setInterval(() => {
        if (phaseIsBombDead()) { tr.clearInterval(typer); return; }
        chIdx += 1;
        bombBotTyping = word.slice(0, chIdx);
        const disp = areaEl.querySelector('[data-role="bomb-typing"]');
        if (disp) disp.textContent = `${names[seat]}: ${bombBotTyping}`;
        if (chIdx >= word.length) {
          tr.clearInterval(typer);
          usedWords.push(word);
          bombLastWords[seat] = word;
          word.split('').forEach(c => bombClearedAlpha.add(c));
          award(ctx, seat, 1);
          bombBotTyping = '';
          bombMsg = `${names[seat]} → ${word}!`;
          syllable = ctx.pick(SYLLABLES);
          sfx(ctx, 'correct');
          advanceBombSeat();
          render();
          startBombFuse();
        }
      }, 115, true);
    }

    function phaseIsBombDead() { return tr.isDead() || bombHearts.filter(h => h > 0).length <= 1; }
    function advanceBombSeat() {
      let guard = 0;
      do { bombTurn = (bombTurn + 1) % names.length; guard++; } while (bombHearts[bombTurn] <= 0 && guard < names.length);
      if (bombHearts.filter(h => h > 0).length <= 1) {
        const winIdx = bombHearts.findIndex(h => h > 0);
        if (winIdx >= 0) tr.setTimeout(() => triggerVictory(ctx, game, { headline: `${names[winIdx]} ${t('Survived the Bomb!','炸弹幸存冠军！')}`, statLabel: t('Words Used','已用单词'), statValue: String(usedWords.length), awardTitle: t('Word Sprinter','拼词闪电'), onPlayAgain: () => { initVariant(); render(); } }), 500, true);
      }
    }

    function bombFuseSec() {
      return ruleVal(ctx, 'fusePace', 'normal') === 'fast' ? 8 : (baseTimer || 12);
    }
    function startBombFuse() {
      const fSec = bombFuseSec();
      startTimer(fSec, 200, (left) => {
        const el = areaEl.querySelector('[data-role="e05-ring"]');
        if (el) el.innerHTML = timerRingSvg(left, fSec, '#D94136');
        setDanger(ctx, left < 6 ? (6 - left) / 6 : 0);
        if (left <= 4 && left > 0 && Math.abs(left - Math.round(left)) < 0.08) sfx(ctx, 'heartbeat');
      }, () => {
        const s = bombTurn % names.length;
        bombHearts[s] = Math.max(0, bombHearts[s] - 1);
        bombMsg = `${names[s]} ${t('BOOM! Fuse ran out!','砰！引线烧完！')}`;
        haptic(ctx, [40, 30, 80]); shake(ctx, 10, 340);
        burst(ctx, areaEl.querySelector('.cl-bomb-ring'), 'crimson');
        setDanger(ctx, 0);
        advanceBombSeat();
        render();
        if (bombHearts.filter(h => h > 0).length > 1) startBombFuse();
      });
      if ((bombTurn % names.length) !== 0 && bombHearts.filter(h => h > 0).length > 1) runBombBotTurn();
    }

    function initVariant() {
      stopTimer(); buzzLocked = -1; buzzArmedAt = Date.now(); buzzMs = 0;
      const zh = isZh(ctx);
      if (variant === 'buzzer_only') hostPrompt = ctx.pick(showdownList());
      else if (variant === 'true_false') {
        const rawFm = ctx.pick(ctx.decks.factMyth || [{ statement:'Honey stays edible for centuries.', isTrue:true, why:'Low moisture and acidity stop bacteria.' }]);
        fmItem = zh ? Object.assign({}, rawFm, { statement: rawFm.statementZh || rawFm.statement, why: rawFm.whyZh || rawFm.why }) : rawFm;
        fmPicked = null;
      }
      else if (variant === 'higher_lower') { const f = ctx.decks.facts || []; hlA = ctx.pick(f); hlB = ctx.pick(f.filter(x => x.item !== (hlA && hlA.item) && x.unit === (hlA && hlA.unit))) || ctx.pick(f); hlPicked = null; }
      else if (variant === 'odd_pick') { oddItem = ctx.pick(ODD_SETS); oddPickIdx = -1; }
      else if (variant === 'emoji_buzzer') {
        const rawEm = ctx.pick(ctx.decks.emojiClues || [{ emojis:'🌧️🌈', answer:'Rainbow after rain' }]);
        emItem = zh && rawEm.answerZh ? Object.assign({}, rawEm, { answer: rawEm.answerZh }) : rawEm;
        emRev = false;
      }
      else if (variant === 'five_sec_three') {
        const catPool = (zh && Array.isArray(ctx.decks.categoriesZh) && ctx.decks.categoriesZh.length) ? ctx.decks.categoriesZh : (ctx.decks.categories || ['Fruits']);
        fiveCat = customFirstPick(ctx, catPool, 'categories') || 'Fruits';
        fiveChecks = [false,false,false]; timerLeft = 5.0;
      }
      else if (variant === 'letter_categories' || variant === 'stop_ten_letters') {
        const alpha = 'ABCDEFGHIJKLMNOPRSTW';
        letter = alpha[Math.floor(Math.random() * alpha.length)];
        const catPool = (zh && Array.isArray(ctx.decks.categoriesZh) && ctx.decks.categoriesZh.length) ? ctx.decks.categoriesZh : (ctx.decks.categories || ['Fruits','Animals','Cities','Hobbies','Foods']);
        const customCats = ctx.decks._customPriority && Array.isArray(ctx.decks._customPriority.categories) ? ctx.decks._customPriority.categories : [];
        cats5 = customCats.slice(0, 5).concat(ctx.shuffle(catPool.slice()).filter(c => !customCats.includes(c))).slice(0, 5);
        catInputs = ['','','','','']; catStopped = false; catBotMap = {}; catBotCounts = {};
        const lBank = LETTER_BANK[letter] || LETTER_BANK.S;
        names.slice(1).forEach((_, off) => {
          const bi = off + 1;
          const pool = ctx.shuffle(lBank.slice());
          catBotMap[bi] = cats5.map((__, ci) => pool[ci % pool.length]);
          catBotCounts[bi] = Math.min(5, 3 + Math.floor(Math.random() * 2));
        });
        timerLeft = baseTimer || 60;
      } else if (variant === 'syllable_bomb') {
        const hCount = Math.max(1, Math.min(4, Number(ruleVal(ctx, 'hearts', 3)) || 3));
        syllable = ctx.pick(SYLLABLES); usedWords = []; bombMsg = ''; bombHearts = names.map(() => hCount); bombClearedAlpha = new Set(); bombTurn = 0; bombBotTyping = ''; bombLastWords = {}; timerLeft = bombFuseSec();
      } else if (variant === 'rare_scoring') {
        const rawR = ctx.pick(ctx.decks.rarityQs || ctx.decks.rarityQuestions || [{ prompt:'Name a country starting with M', tiers:{ common:['mexico'], uncommon:['malta'], rare:['mali'] } }]);
        rareQ = zh ? Object.assign({}, rawR, { prompt: rawR.promptZh || rawR.prompt }) : rawR;
        rareTried = []; rareLast = null; rareShowAll = false;
      }
      else if (variant === 'board_trivia') {
        const sd = ctx.shuffle(showdownList().slice());
        doubleIdx = Math.floor(Math.random() * 16);
        const pts = [100, 200, 300, 400];
        const cats = [t('Science','科学'), t('World','世界'), t('Food','美食'), t('Nature','自然')];
        boardTiles = Array.from({ length: 16 }, (_, i) => {
          const sq = sd[i % sd.length];
          return { cat: cats[i % 4], pts: pts[Math.floor(i / 4)], isDouble: i === doubleIdx, q: ctx.lang === 'zh' ? (sq.qZh || sq.q) : sq.q, a: ctx.lang === 'zh' ? (sq.optionsZh?.[sq.ans] || sq.options[sq.ans]) : sq.options[sq.ans], fact: ctx.lang === 'zh' ? (sq.factZh || sq.fact) : sq.fact, done: false };
        });
        boardOpen = -1; boardRev = false; quizIdx = 0;
        if (quizMode) loadNextQuizQ();
      } else if (variant === 'bingo_cards') {
        const sh = ctx.shuffle(BINGO_PROMPTS.slice());
        bingoGrid = sh.slice(0, 25); bingoGrid[12] = t('FREE ★', '免费 ★');
        bingoPool = ctx.shuffle(BINGO_PROMPTS.slice()); bingoMarks = new Set([12]); bingoCaller = ''; bingoWin = false;
      }
    }

    function checkBingo() {
      const lines = [];
      for (let r = 0; r < 5; r++) lines.push([0,1,2,3,4].map(c => r * 5 + c));
      for (let c = 0; c < 5; c++) lines.push([0,1,2,3,4].map(r => r * 5 + c));
      lines.push([0,6,12,18,24], [4,8,12,16,20]);
      return lines.some(ln => ln.every(i => bingoMarks.has(i)));
    }

    function renderBuzzerDeck() {
      const lockedName = buzzLocked >= 0 ? names[buzzLocked] : null;
      return `<div class="cl-buzzer-stage" style="text-align:center;padding:12px 0;">
        <div style="position:relative;display:inline-flex;align-items:center;justify-content:center;">
          ${shockwave ? `<span class="cl-shockwave-ring" style="position:absolute;inset:-20px;border-radius:50%;border:3px solid #F4C35C;pointer-events:none;"></span>` : ''}
          <button type="button" class="cl-buzzer-dome" data-action="center-buzz" ${buzzLocked >= 0 ? 'disabled' : ''}
            style="width:200px;height:200px;border-radius:50%;border:2px solid rgba(255,255,255,0.3);background:${buzzLocked >= 0 ? 'radial-gradient(circle at 32% 28%,#34D399,#10B981 62%,#047857)' : 'radial-gradient(circle at 32% 28%,#FF8B72,#D94136 62%,#881337)'};color:#FFFFFF;font-size:26px;font-weight:900;box-shadow:${buzzLocked >= 0 ? '0 0 54px rgba(16,185,129,0.6),0 18px 34px -8px rgba(0,0,0,0.58)' : '0 0 50px rgba(217,65,54,0.55),0 18px 34px -8px rgba(0,0,0,0.58)'};cursor:pointer;">
            ${lockedName ? `${esc(lockedName)}<div style="font-size:13px;font-weight:700;opacity:0.9;">${buzzMs} ms</div>` : esc(t('BUZZ!','抢答！'))}
          </button>
        </div>
        <div class="cl-contestant-grid">
          ${names.slice(0, 4).map((n, i) => `<button type="button" class="cl-contestant-podium ${buzzLocked === i ? 'is-lit' : ''}" data-key-buzz="${i}" style="border-color:${BUZZ_KEYS[i].color};">${avatar(ctx, n, i, 42)}<strong>${esc(n)}</strong><span class="cl-keycap" style="background:${BUZZ_KEYS[i].color};color:${i === 3 ? '#181123' : '#FFFFFF'};">[${BUZZ_KEYS[i].label}]</span></button>`).join('')}
        </div>
        ${buzzLocked >= 0 ? `<div class="cl-soc-row" style="margin-top:14px;"><button type="button" class="cl-btn cl-btn-primary cl-btn-3d" data-action="buzz-right">${esc(t('Award +100','加 100 分'))}</button><button type="button" class="cl-btn cl-btn-danger" data-action="buzz-wrong">${esc(t('Wrong -50','答错 -50'))}</button><button type="button" class="cl-btn cl-btn-ghost" data-action="buzz-reset">${esc(t('Re-Arm','重新抢答'))}</button></div>` : `<div style="font-size:12px;opacity:0.75;margin-top:10px;">${esc(t('Press [A]/[F]/[J]/[L] or Space to buzz.','按 [A]/[F]/[J]/[L] 或空格抢答。'))}</div>`}
      </div>`;
    }

    function render() {
      if (tr.isDead()) return;
      let html = '';

      if (variant === 'buzzer_only') {
        const ansTxt = hostPrompt ? (ctx.lang === 'zh' ? (hostPrompt.optionsZh?.[hostPrompt.ans] || hostPrompt.options[hostPrompt.ans]) : hostPrompt.options[hostPrompt.ans]) : '';
        html = `${hostPrompt ? `<div class="cl-prompt-card" style="text-align:center;margin-bottom:10px;"><span class="cl-pill">${esc(t('Host Trivia Prompt','主持题卡'))} · ${esc(ctx.lang === 'zh' ? hostPrompt.catZh : hostPrompt.cat)}</span><h3 style="margin:8px 0 0;">${esc(ctx.lang === 'zh' ? hostPrompt.qZh : hostPrompt.q)}</h3>${e05HostPeekAns ? `<div style="margin-top:6px;font-weight:900;color:#176B53;">${esc(t('Answer: ','答案：'))}${esc(ansTxt)}</div>` : ''}<div class="cl-soc-row" style="margin-top:8px;"><button type="button" class="cl-btn cl-btn-gold cl-btn-sm cl-btn-3d" data-action="arm-buzzer">${esc(buzzState === 'ready' ? t('HOLD… READY!','屏息等待…') : t('Arm Buzzer','蓄力开抢'))}</button><button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="host-peek-ans">${esc(e05HostPeekAns ? t('Hide Answer','隐藏答案') : t('Host: Peek Answer','主持偷看答案'))}</button><button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="next-host-q">${esc(t('Next Prompt','换题'))}</button></div></div>` : ''}${buzzPenaltyMsg ? `<div style="text-align:center;color:#FCA5A5;font-weight:900;margin-bottom:6px;">${esc(buzzPenaltyMsg)}</div>` : ''}${renderBuzzerDeck()}`;
      } else if (variant === 'true_false') {
        const right = fmPicked === fmItem.isTrue;
        html = `<div style="text-align:center;"><div class="cl-prompt-card" style="margin-bottom:14px;"><span class="cl-pill">${esc(t('Fact or Myth','真伪判断'))} · ${streak}</span><h2 style="margin:10px 0 0;">${esc(fmItem.statement)}</h2></div>
          ${fmPicked === null ? `<div class="cl-soc-row"><button type="button" class="cl-btn cl-btn-primary cl-btn-lg cl-btn-3d" data-fm="true" style="background:#10B981;min-width:140px;">${esc(t('FACT','真事实'))}</button><button type="button" class="cl-btn cl-btn-danger cl-btn-lg cl-btn-3d" data-fm="false" style="min-width:140px;">${esc(t('MYTH','假误区'))}</button></div>`
            : `<div class="cl-score-medal ${right ? '' : 'is-miss'}" style="margin-bottom:12px;"><strong>${esc(right ? t('Correct! +1','答对！+1') : t('Oops!','答错！'))}</strong><small>${esc(fmItem.why)}</small></div><div><button type="button" class="cl-btn cl-btn-gold cl-btn-3d" data-action="next-item">${esc(t('Next Statement','下一题'))}</button></div>`}
        </div>`;
      } else if (variant === 'higher_lower') {
        const isHigh = hlB.metric >= hlA.metric;
        const ok = hlPicked !== null && ((hlPicked === 'high' && isHigh) || (hlPicked === 'low' && !isHigh));
        const maxM = Math.max(hlA.metric, hlB.metric, 1);
        html = `<div style="text-align:center;">
          <div style="display:flex;justify-content:center;gap:8px;align-items:center;margin-bottom:12px;">
            <span class="cl-badge" style="background:rgba(244,195,92,0.18);border:1px solid rgba(244,195,92,0.45);color:#FDE68A;">${esc(t('BROADCAST STAT DUEL','演播数据对决'))}</span>
            <span class="cl-pill" style="font-variant-numeric:tabular-nums;">🔥 ${esc(t('Streak','连胜'))}: <strong>${hlStreak}</strong> · ${esc(t('Best','最佳'))}: ${hlBest}</span>
          </div>
          <div style="display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:10px;align-items:stretch;margin-bottom:14px;">
            <div class="cl-prompt-card" style="padding:22px 16px;display:flex;flex-direction:column;justify-content:center;">
              <div style="font-size:11px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#1E4D8C;margin-bottom:4px;">${esc(t('BENCHMARK','基准值'))}</div>
              <div style="font-size:16px;font-weight:800;margin-bottom:8px;">${esc(hlA.item)}</div>
              <div style="font-size:38px;font-weight:900;font-variant-numeric:tabular-nums;margin:4px 0 8px;">${hlA.metric} <small style="font-size:14px;opacity:0.7;">${esc(hlA.unit)}</small></div>
              <div class="cl-vote-bar" style="height:10px;"><div class="cl-vote-fill" style="width:${Math.round((hlA.metric/maxM)*100)}%;background:linear-gradient(90deg,#1E4D8C,#3B82F6);"></div></div>
            </div>
            <span class="cl-hl-vs-crest">VS</span>
            <div class="cl-prompt-card" style="padding:22px 16px;display:flex;flex-direction:column;justify-content:center;">
              <div style="font-size:11px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#9E2A2B;margin-bottom:4px;">${esc(t('CHALLENGER','挑战值'))}</div>
              <div style="font-size:16px;font-weight:800;margin-bottom:8px;">${esc(hlB.item)}</div>
              <div class="cl-odometer" data-role="hl-odo" style="font-size:38px;font-weight:900;font-variant-numeric:tabular-nums;margin:4px 0 8px;color:${hlPicked === null ? '#64748B' : (ok ? '#176B53' : '#9E2A2B')};">${hlPicked === null ? '???' : hlB.metric}</div>
              <div class="cl-vote-bar" style="height:10px;"><div class="cl-vote-fill" style="width:${hlPicked === null ? 0 : Math.round((hlB.metric/maxM)*100)}%;background:${ok ? 'linear-gradient(90deg,#176B53,#34D399)' : 'linear-gradient(90deg,#9E2A2B,#E65D56)'};"></div></div>
            </div>
          </div>
          ${hlPicked === null ? `<div class="cl-soc-row"><button type="button" class="cl-btn cl-btn-primary cl-btn-lg cl-btn-3d" data-hl="high">▲ ${esc(t('HIGHER','更高'))}</button><button type="button" class="cl-btn cl-btn-gold cl-btn-lg cl-btn-3d" data-hl="low">▼ ${esc(t('LOWER','更低'))}</button></div>` : `<button type="button" class="cl-btn cl-btn-gold cl-btn-lg cl-btn-3d" data-action="hl-next">${esc(t('Next Stat Duel','下一组对决'))}</button>`}
        </div>`;
      } else if (variant === 'odd_pick') {
        html = `<div style="text-align:center;"><div class="cl-prompt-card" style="margin-bottom:12px;"><span class="cl-pill">${esc(t('Spot the Odd One Out','找出不同项'))}</span></div><div class="cl-ballot-grid">${oddItem.items.map((it, i) => { const rev = oddPickIdx >= 0, isOdd = i === oddItem.odd; return `<button type="button" class="cl-ballot-card" data-odd-pick="${i}" style="background:${rev ? (isOdd ? '#10B981' : (i === oddPickIdx ? '#D94136' : 'var(--cl-card)')) : 'var(--cl-card)'};color:${rev && (isOdd || i === oddPickIdx) ? '#FFFFFF' : 'var(--cl-ink)'};font-size:18px;font-weight:800;">${esc(it)}</button>`; }).join('')}</div>${oddPickIdx >= 0 ? `<div style="margin-top:12px;font-weight:800;">${esc(t(oddItem.why, oddItem.whyZh))}</div><button type="button" class="cl-btn cl-btn-gold cl-btn-3d" data-action="next-item" style="margin-top:10px;">${esc(t('Next Set','下一组'))}</button>` : ''}</div>`;
      } else if (variant === 'rare_scoring') {
        html = `<div style="text-align:center;"><div class="cl-prompt-card" style="margin-bottom:12px;"><span class="cl-pill">${esc(t('Common +1 · Uncommon +3 · Rare +5','常见+1 · 少见+3 · 稀有+5'))}</span><h2 style="margin:8px 0 0;">${esc(rareQ.prompt)}</h2></div><div class="cl-soc-row" style="margin-bottom:10px;"><input id="clRareIn" class="cl-input" type="text" style="min-width:220px;" placeholder="${esc(t('Type an answer…','输入答案…'))}"/><button type="button" class="cl-btn cl-btn-gold cl-btn-3d" data-action="rare-submit">${esc(t('Score','判分'))}</button><button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="rare-toggle">${esc(t('Show Tiers','查看分级'))}</button><button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="next-item">${esc(t('Next','换题'))}</button></div>${rareLast ? `<div style="padding:10px;border-radius:10px;background:${rareLast.col};color:#FFFFFF;font-weight:800;margin-bottom:8px;">${esc(rareLast.msg)}</div>` : ''}${rareShowAll ? `<div style="display:grid;gap:6px;text-align:left;"><div class="cl-pill"><strong>+1:</strong> ${esc((rareQ.tiers.common || []).join(', '))}</div><div class="cl-pill"><strong>+3:</strong> ${esc((rareQ.tiers.uncommon || []).join(', '))}</div><div class="cl-pill"><strong>+5:</strong> ${esc((rareQ.tiers.rare || []).join(', '))}</div></div>` : ''}</div>`;
      } else if (variant === 'five_sec_three') {
        html = `<div style="text-align:center;"><div class="cl-prompt-card" style="margin-bottom:12px;"><span class="cl-pill">${esc(t('Name 3 in 5 Seconds','5 秒说出 3 个'))}</span><h2 style="margin:8px 0 0;">${esc(fiveCat)}</h2></div><div data-role="e05-ring" style="margin-bottom:12px;">${timerRingSvg(timerLeft, 5, '#D94136')}</div><div class="cl-soc-row" style="margin-bottom:12px;">${[0,1,2].map(i => `<button type="button" class="cl-btn ${fiveChecks[i] ? 'cl-btn-primary' : 'cl-btn-ghost'} cl-btn-lg cl-btn-3d" data-five-ck="${i}" style="min-width:86px;">${fiveChecks[i] ? '✓' : i + 1}</button>`).join('')}</div><div class="cl-soc-row"><button type="button" class="cl-btn cl-btn-danger cl-btn-3d" data-action="five-start">${esc(t('Start 5s!','开始 5 秒！'))}</button><button type="button" class="cl-btn cl-btn-ghost" data-action="next-item">${esc(t('Next','下一题'))}</button></div></div>`;
      } else if (variant === 'letter_categories' || variant === 'stop_ten_letters') {
        const allAnswers = {};
        if (catStopped) {
          cats5.forEach((_, ci) => {
            const counts = {};
            const row = [catInputs[ci] || ''].concat(names.slice(1).map((__, off) => (catBotMap[off + 1] && catBotMap[off + 1][ci]) || ''));
            row.forEach(v => { const k = normText(v); if (k) counts[k] = (counts[k] || 0) + 1; });
            allAnswers[ci] = { row, counts };
          });
        }
        html = `<div>
          <div class="cl-soc-between" style="margin-bottom:10px;">
            <div class="cl-soc-row"><span class="cl-die-roll cl-die-3d" style="width:58px;height:58px;font-size:28px;">${dieRolling ? '…' : letter}</span><button type="button" class="cl-btn cl-btn-gold cl-btn-sm cl-btn-3d" data-action="spin-letter" ${catStopped || dieRolling || timerRunning ? 'disabled' : ''}>${esc(t('Roll D20 Letter','掷字母骰'))}</button></div>
            <div class="cl-soc-row"><div data-role="e05-ring">${timerRingSvg(timerLeft, baseTimer || 60, '#1E4D8C')}</div><button type="button" class="cl-btn cl-btn-primary cl-btn-sm cl-btn-3d" data-action="cat-start" ${catStopped || dieRolling ? 'disabled' : ''}>${timerRunning ? esc(t('Pause','暂停')) : esc(t('Start','开始'))}</button><button type="button" class="cl-btn cl-btn-danger cl-btn-sm cl-btn-3d" data-action="cat-stop" ${catStopped || dieRolling ? 'disabled' : ''}>${esc(t('STOP!','停！'))}</button></div>
          </div>
          <div style="display:grid;gap:8px;">
            ${cats5.map((c, i) => {
              const { answer: v, valid, duplicate: dup, points: pts } = categoryResult(i);
              return `<div class="cl-soc-row" style="justify-content:stretch;"><span class="cl-pill" style="flex:0 0 164px;justify-content:center;">${esc(c)}</span><input class="cl-input" type="text" aria-label="${esc(c)}" data-cat-in="${i}" value="${esc(v)}" ${catStopped || dieRolling ? 'disabled' : ''} style="flex:1;${dup || (catStopped && v && !valid) ? 'text-decoration:line-through;opacity:0.65;' : ''}" placeholder="${esc(t('Starts with ','以 '))}${letter}…"/>${catStopped ? `<span class="cl-badge" style="background:${pts > 0 ? '#10B981' : '#D94136'};color:#FFFFFF;">${dup ? t('DUP 0','重复 0') : (!valid && v ? t('INVALID','无效') : `+${pts}`)}</span>` : ''}</div>`;
            }).join('')}
          </div>
          ${!catStopped ? `<div style="display:flex;gap:8px;justify-content:center;margin-top:8px;font-size:11.5px;opacity:0.78;">${names.slice(1).map((n, off) => `<span>${esc(n)}: ${catBotCounts[off + 1] || 3}/5</span>`).join(' · ')}</div>` : `<div style="margin-top:12px;overflow-x:auto;border-radius:12px;border:1px solid var(--cl-border,rgba(255,255,255,0.14));"><table style="width:100%;border-collapse:collapse;font-size:12px;text-align:left;"><thead><tr style="background:rgba(244,195,92,0.14);"><th style="padding:7px 9px;">${esc(t('Category','分类'))}</th>${names.map(n => `<th style="padding:7px 9px;">${esc(n)}</th>`).join('')}</tr></thead><tbody>${cats5.map((c, ci) => `<tr style="border-top:1px solid var(--cl-border,rgba(255,255,255,0.08));"><td style="padding:6px 9px;font-weight:700;">${esc(c)}</td>${allAnswers[ci].row.map(ans => { const dup = ans && (allAnswers[ci].counts[normText(ans)] || 0) > 1; return `<td style="padding:6px 9px;${dup ? 'text-decoration:line-through;color:#F87171;' : ''}">${esc(ans || '—')}${dup ? ' <small>(0)</small>' : ''}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div><div class="cl-soc-row" style="margin-top:12px;"><button type="button" class="cl-btn cl-btn-gold cl-btn-3d" data-action="next-item">${esc(t('Next Letter Round','下一轮'))}</button></div>`}
        </div>`;
      } else if (variant === 'syllable_bomb') {
        const ringR = 138;
        const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
        const fMax = bombFuseSec();
        const maxHearts = Math.max(2, Number(ruleVal(ctx, 'hearts', 3)) || 3);
        const bombSvg = `<svg viewBox="0 0 110 110" width="96" height="96" style="display:block;margin:0 auto;filter:drop-shadow(0 12px 22px rgba(0,0,0,0.58));">
          <defs>
            <radialGradient id="clBombShell" cx="35%" cy="30%" r="68%">
              <stop offset="0%" stop-color="#525B70"/><stop offset="45%" stop-color="#222634"/><stop offset="100%" stop-color="#0B0D14"/>
            </radialGradient>
            <radialGradient id="clBombGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#FEF08A"/><stop offset="55%" stop-color="#F97316"/><stop offset="100%" stop-color="rgba(220,38,38,0)"/>
            </radialGradient>
          </defs>
          <path d="M55 24 C56 11, 70 6, 80 12" fill="none" stroke="#C69B65" stroke-width="4" stroke-linecap="round"/>
          <g class="cl-bomb-svg-spark">
            <circle cx="81" cy="12" r="10" fill="url(#clBombGlow)"/>
            <polygon points="81,3 83.5,9.5 90,12 83.5,14.5 81,21 78.5,14.5 72,12 78.5,9.5" fill="#FEF08A"/>
          </g>
          <rect x="44" y="21" width="22" height="9" rx="3" fill="#3B4254" stroke="#64748B" stroke-width="1"/>
          <circle cx="55" cy="64" r="38" fill="url(#clBombShell)" stroke="rgba(244,195,92,0.38)" stroke-width="1.5"/>
          <ellipse cx="42" cy="48" rx="11" ry="6" transform="rotate(-30 42 48)" fill="rgba(255,255,255,0.18)"/>
          <text x="55" y="72" text-anchor="middle" font-size="25" font-weight="900" letter-spacing="2" fill="#F4C35C" font-family="ui-monospace,monospace">${syllable}</text>
        </svg>`;
        html = `<div style="text-align:center;">
          <div class="cl-bomb-ring" style="position:relative;width:336px;height:336px;margin:18px auto 30px;">
            ${names.map((n, i) => {
              const ang = (i / names.length) * Math.PI * 2 - Math.PI / 2;
              const x = 168 + ringR * Math.cos(ang), y = 168 + ringR * Math.sin(ang);
              const active = (bombTurn % names.length) === i && bombHearts[i] > 0;
              const lastW = bombLastWords[i];
              const isBottom = Math.sin(ang) > 0.45;
              return `<div class="cl-bomb-seat ${active ? 'is-active' : ''} ${bombHearts[i] <= 0 ? 'is-out' : ''}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;">
                ${lastW ? `<span class="cl-bomb-bubble"${isBottom ? ' style="top:auto;bottom:-24px;"' : ''}>“${esc(lastW)}”</span>` : ''}
                ${avatar(ctx, n, i, 34)}<strong style="font-size:11px;">${esc(n)}</strong>
                <span style="font-size:10px;color:#F87171;">${'♥'.repeat(bombHearts[i])}${'♡'.repeat(Math.max(0, maxHearts - bombHearts[i]))}</span>
              </div>`;
            }).join('')}
            <div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);text-align:center;">
              ${bombSvg}
              <div data-role="e05-ring" style="margin-top:-6px;">${timerRingSvg(timerLeft, fMax, '#D94136')}</div>
            </div>
          </div>
          <div data-role="bomb-typing" style="min-height:20px;font-weight:800;color:#F4C35C;margin-bottom:6px;">${esc(bombBotTyping)}</div>
          <div class="cl-soc-row">
            <input id="clBombIn" class="cl-input" type="text" style="min-width:190px;max-width:340px;" placeholder="${esc(t('Word with ','输入含 '))}${syllable}…"/>
            <button type="button" class="cl-btn cl-btn-primary cl-btn-3d" data-action="bomb-submit">${esc(t('Pass Bomb','传递炸弹'))}</button>
            <button type="button" class="cl-btn cl-btn-gold cl-btn-sm cl-btn-3d" data-action="bomb-start">${esc(t('Light Fuse','点燃引线'))}</button>
          </div>
          ${bombMsg ? `<div style="margin-top:8px;font-weight:800;color:#FDE68A;">${esc(bombMsg)}</div>` : ''}
          <div style="display:flex;flex-wrap:wrap;gap:3px;justify-content:center;margin-top:10px;">
            ${alpha.map(ch => `<span style="width:18px;height:18px;font-size:10px;font-weight:800;display:inline-flex;align-items:center;justify-content:center;border-radius:4px;background:${bombClearedAlpha.has(ch) ? '#176B53' : 'rgba(255,255,255,0.08)'};color:${bombClearedAlpha.has(ch) ? '#FFFFFF' : 'rgba(255,255,255,0.45)'};">${ch}</span>`).join('')}
          </div>
        </div>`;
      } else if (variant === 'emoji_buzzer') {
        html = `<div style="text-align:center;"><div class="cl-prompt-card" style="margin-bottom:10px;"><div style="font-size:46px;letter-spacing:8px;">${esc(emItem.emojis)}</div>${emRev ? `<div style="font-size:20px;font-weight:800;color:#10B981;margin-top:8px;">${esc(emItem.answer)}</div>` : ''}</div>${renderBuzzerDeck()}<div class="cl-soc-row" style="margin-top:10px;"><button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="em-rev">${esc(t('Reveal','揭晓'))}</button><button type="button" class="cl-btn cl-btn-gold cl-btn-sm cl-btn-3d" data-action="next-item">${esc(t('Next','下一题'))}</button></div></div>`;
      } else if (variant === 'board_trivia') {
        const modeBar = `<div class="cl-soc-row" style="margin-bottom:8px;"><button type="button" class="cl-chip ${!quizMode ? 'is-active' : ''}" data-qt-mode="grid">${esc(t('4×4 Point Board','4×4 积分题板'))}</button><button type="button" class="cl-chip ${quizMode ? 'is-active' : ''}" data-qt-mode="showdown">${esc(t('Quiz Showdown','限时竞答秀'))}</button></div>`;
        if (quizMode && quizQ) {
          const opts = ctx.lang === 'zh' ? (quizQ.optionsZh || quizQ.options) : quizQ.options;
          html = `${modeBar}<div style="text-align:center;">
            <div class="cl-prompt-card" style="margin-bottom:10px;padding:16px 20px;">
              <span class="cl-pill">${esc(ctx.lang === 'zh' ? quizQ.catZh : quizQ.cat)} · Q${quizIdx + 1}/${quizTotal}</span>
              <h2 style="margin:8px 0 0;font-size:clamp(20px,2.4vw,26px);">${esc(ctx.lang === 'zh' ? (quizQ.qZh || quizQ.q) : quizQ.q)}</h2>
            </div>
            ${!quizReady ? `<button type="button" class="cl-btn cl-btn-gold cl-btn-lg cl-btn-3d" data-action="quiz-ready" style="min-width:260px;position:relative;overflow:hidden;"><span data-role="auto-read-bar" style="position:absolute;left:0;top:0;bottom:0;width:0%;background:rgba(255,255,255,0.28);pointer-events:none;"></span><span style="position:relative;z-index:1;">${esc(t('Starting in 1.6s — tap to answer now', '1.6秒后自动开答 — 点击立即跳过'))}</span></button>` : `
              <div style="display:flex;align-items:center;gap:10px;max-width:480px;margin:0 auto 10px;">
                <div class="cl-vote-bar" style="flex:1;"><div data-role="quiz-bonus-bar" class="cl-vote-fill" style="width:100%;background:linear-gradient(90deg,#F4C35C,#9E2A2B);"></div></div>
                <strong data-role="quiz-bonus-num" style="font-variant-numeric:tabular-nums;color:#F4C35C;">+${quizBonus}</strong>
              </div>
              <div class="cl-plaque-grid" style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;">
                ${opts.map((opt, oi) => {
                  const ps = PLAQUE_SHAPES[oi];
                  const rev = quizPicked >= 0;
                  const stateStyle = rev
                    ? (oi === quizQ.ans ? 'box-shadow:0 0 0 3px #F4C35C,0 0 28px rgba(244,195,92,0.5);' : (oi === quizPicked ? 'opacity:0.72;filter:grayscale(0.3);' : 'opacity:0.42;'))
                    : '';
                  const pins = rev ? Object.entries(quizBotPicks).filter(([, p]) => p === oi).map(([bi]) => avatar(ctx, names[Number(bi)], Number(bi), 20)).join('') : '';
                  return `<button type="button" class="cl-plaque-btn ${ps.cls}" data-quiz-ans="${oi}" ${rev ? 'disabled' : ''} style="color:#FFFFFF;padding:15px 14px;border-radius:14px;font-weight:800;font-size:15px;display:flex;align-items:center;gap:10px;text-align:left;${stateStyle}">
                    <span class="cl-plaque-emblem">${ps.sym}</span><span class="cl-cb-sym" aria-hidden="true">${String.fromCharCode(65 + oi)}</span><span style="flex:1;">${esc(opt)}</span><span style="display:inline-flex;gap:3px;">${pins}</span>
                  </button>`;
                }).join('')}
              </div>
              ${quizPicked >= 0 ? `<div style="margin-top:12px;padding:10px 14px;border-radius:12px;background:rgba(244,195,92,0.14);border:1px solid #F4C35C;"><strong>${esc(quizPicked === quizQ.ans ? t('Correct!','答对！') : t('Nice try!','继续加油！'))}</strong> ${esc(ctx.lang === 'zh' ? (quizQ.factZh || quizQ.fact) : quizQ.fact)}</div>
              <button type="button" class="cl-btn cl-btn-gold cl-btn-3d" data-action="quiz-next" style="margin-top:10px;">${esc(quizIdx + 1 >= quizTotal ? t('Final Ceremony','最终颁奖') : t('Next Question','下一题'))}</button>` : ''}
            `}
          </div>`;
        } else if (boardOpen >= 0) {
          const tl = boardTiles[boardOpen];
          html = `${modeBar}<div style="text-align:center;"><div class="cl-prompt-card" style="margin-bottom:12px;"><span class="cl-badge" style="background:${tl.isDouble ? '#F4C35C' : '#2563EB'};color:${tl.isDouble ? '#181123' : '#FFFFFF'};">${tl.isDouble ? t('BONUS DOUBLE! ','双倍奖励！') : ''}${esc(tl.cat)} · ${tl.pts * (tl.isDouble ? 2 : 1)}</span><h2 style="margin:10px 0 0;">${esc(tl.q)}</h2>${boardRev ? `<div style="margin-top:10px;font-weight:800;color:#10B981;">${esc(tl.a)}</div><small style="opacity:0.8;">${esc(tl.fact)}</small>` : ''}</div><div class="cl-soc-row"><button type="button" class="cl-btn cl-btn-gold cl-btn-3d" data-action="bt-reveal">${esc(t('Reveal','揭晓'))}</button><button type="button" class="cl-btn cl-btn-primary cl-btn-3d" data-action="bt-done">${esc(t('Award Points','计分完成'))}</button><button type="button" class="cl-btn cl-btn-ghost" data-action="bt-back">${esc(t('Back','返回'))}</button></div></div>`;
        } else {
          html = `${modeBar}<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;">${boardTiles.map((tl, i) => `<button type="button" class="cl-ballot-card" data-bt-open="${i}" ${tl.done ? 'disabled' : ''} style="opacity:${tl.done ? 0.3 : 1};background:${tl.done ? 'var(--cl-surface)' : 'linear-gradient(145deg,#2563EB,#1E3A8A)'};color:#FFFFFF;padding:16px 6px;"><div style="font-size:10px;opacity:0.82;">${esc(tl.cat)}</div><div style="font-size:22px;font-weight:900;">${tl.done ? '✓' : tl.pts}</div></button>`).join('')}</div>`;
        }
      } else if (variant === 'bingo_cards') {
        html = `<div style="text-align:center;"><div class="cl-soc-between" style="margin-bottom:10px;"><span class="cl-badge">${bingoWin ? esc(t('BINGO!','宾果！')) : esc(t('5×5 Party Bingo','5×5 派对宾果'))}</span><div class="cl-soc-row"><button type="button" class="cl-btn cl-btn-gold cl-btn-sm cl-btn-3d" data-action="bingo-call">${esc(t('Draw Clue','抽取提示'))}</button><button type="button" class="cl-btn cl-btn-ghost cl-btn-sm" data-action="next-item">${esc(t('New Card','换卡'))}</button></div></div>${bingoCaller ? `<div style="margin-bottom:8px;font-weight:800;color:#F4C35C;">${esc(bingoCaller)}</div>` : ''}<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px;">${bingoGrid.map((cell, i) => { const mk = bingoMarks.has(i); return `<button type="button" data-bingo="${i}" style="padding:8px 3px;min-height:56px;border-radius:10px;border:1px solid ${mk ? '#10B981' : 'rgba(255,255,255,0.14)'};font-size:10.5px;font-weight:700;background:${mk ? '#10B981' : 'var(--cl-card)'};color:${mk ? '#FFFFFF' : 'var(--cl-ink)'};">${esc(cell)}</button>`; }).join('')}</div></div>`;
      }

      const railMetricTitle = variant === 'syllable_bomb' ? t('Alive','存活') : (variant === 'board_trivia' && quizMode) ? t('Progress','进度') : t('Streak','连胜');
      const railMetricVal = variant === 'syllable_bomb' ? `${bombHearts.filter(h => h > 0).length}/${names.length}` : (variant === 'board_trivia' && quizMode) ? `Q${Math.min(quizIdx + 1, quizTotal)}/${quizTotal}` : String(variant === 'higher_lower' ? hlStreak : streak);
      const rail = `${railStandingsHtml(ctx, buzzLocked, true, t('Showdown Standings', '竞答积分榜'))}
        <div class="cl-rail-block" style="text-align:center;"><div class="cl-rail-title">${esc(railMetricTitle)}</div><div style="font-size:38px;font-weight:800;font-variant-numeric:tabular-nums;">${esc(railMetricVal)}</div></div>`;
      const sprint = game.slug === 'category-sprint' && !isZh(ctx);
      if (sprint) {
        html = `<p style="margin:0 0 12px;line-height:1.45" id="sprint-hint">${esc(game.tagline)}</p>` + html;
      }
      areaEl.innerHTML = arenaWrap(html, rail, ctx, game);
      if (sprint) {
        areaEl.insertAdjacentHTML('beforeend', `
          <article class="cl-rail-block" style="max-width:64ch;margin:24px auto 96px;line-height:1.6" aria-labelledby="sprint-how">
            <h2 id="sprint-how">How to play a round</h2>
            <ol style="padding-left:1.25em">${game.howToPlay.map(step => `<li>${esc(step)}</li>`).join('')}</ol>
            <h2>Which answers count?</h2>
            ${game.tips.map(tip => `<p>${esc(tip)}</p>`).join('')}
            <p>${esc(game.exampleRound.setup)}</p>
            <label for="sprint-example">Practice with a fruit beginning with A</label>
            <input class="cl-input" id="sprint-example" value="Apricot" autocomplete="off" maxlength="48"
                   style="display:block;margin:8px 0;width:100%;max-width:22rem;font-size:16px;">
            <output style="display:block;min-height:3em" id="sprint-feedback" for="sprint-example" aria-live="polite"></output>
            <p>Try Apple, Banana or Apricot. Practice leaves the scoreboard unchanged.</p>
            <h2>Play another round</h2>
            <p>${esc(game.exampleRound.outcome)}</p>
            <a href="#stageHead" style="text-decoration:underline;color:inherit;">Back to the game</a>
          </article>`);
        const input = areaEl.querySelector('#sprint-example');
        const check = () => {
          const word = input.value.trim().toLowerCase();
          const output = areaEl.querySelector('#sprint-feedback');
          if (!word) output.textContent = 'Try a fruit starting with A.';
          else if (!word.startsWith('a')) output.textContent = 'Wrong first letter. This round needs A.';
          else if (word === 'apple') output.textContent = 'Duplicate. Apple is already taken, so it scores zero.';
          else if (['apricot', 'avocado', 'acerola', 'ackee', 'asian pear'].includes(word)) {
            output.textContent = 'Valid. It fits the category, starts with A and is unique.';
          } else output.textContent = 'Check with your group. Is it a fruit, and has it already been used?';
        };
        input.addEventListener('input', check);
        check();
      }
      if (variant === 'higher_lower' && hlPicked !== null) animateOdometer(areaEl.querySelector('[data-role="hl-odo"]'), Math.round(hlB.metric * 0.5), hlB.metric, 550, v => `${Math.round(v)} ${hlB.unit}`, tr);
      bindEvents();
    }

    function bindEvents() {
      bindQuickScoreButtons(areaEl, ctx, () => updateRailStandings(areaEl, ctx, buzzLocked, true, t('Showdown Standings', '竞答积分榜'), e05BroadcastHost));
      areaEl.querySelectorAll('[data-key-buzz]').forEach(b => b.addEventListener('click', () => triggerBuzz(Number(b.getAttribute('data-key-buzz')))));
      areaEl.querySelectorAll('[data-fm]').forEach(b => b.addEventListener('click', () => { fmPicked = b.getAttribute('data-fm') === 'true'; if (fmPicked === fmItem.isTrue) { streak += 1; award(ctx, 0, 1); sfx(ctx, 'correct'); } else { streak = 0; sfx(ctx, 'wrong'); } render(); }));
      areaEl.querySelectorAll('[data-hl]').forEach(b => b.addEventListener('click', () => { hlPicked = b.getAttribute('data-hl'); const ok = (hlPicked === 'high' && hlB.metric >= hlA.metric) || (hlPicked === 'low' && hlB.metric <= hlA.metric); if (ok) { hlStreak += 1; hlBest = Math.max(hlBest, hlStreak); award(ctx, 0, 1); sfx(ctx, 'correct'); } else { hlStreak = 0; sfx(ctx, 'wrong'); } render(); }));
      areaEl.querySelectorAll('[data-odd-pick]').forEach(b => b.addEventListener('click', () => { if (oddPickIdx >= 0) return; oddPickIdx = Number(b.getAttribute('data-odd-pick')); if (oddPickIdx === oddItem.odd) { award(ctx, 0, 1); sfx(ctx, 'correct'); popConfetti(ctx, areaEl); } else sfx(ctx, 'wrong'); render(); }));
      areaEl.querySelectorAll('[data-five-ck]').forEach(b => b.addEventListener('click', () => { const i = Number(b.getAttribute('data-five-ck')); fiveChecks[i] = !fiveChecks[i]; sfx(ctx, 'press'); if (fiveChecks.every(Boolean)) { stopTimer(); award(ctx, 0, 2); sfx(ctx, 'fanfare'); popConfetti(ctx, areaEl); } render(); }));
      areaEl.querySelectorAll('[data-cat-in]').forEach(inp => inp.addEventListener('input', () => { catInputs[Number(inp.getAttribute('data-cat-in'))] = inp.value; }));
      areaEl.querySelectorAll('[data-bt-open]').forEach(b => b.addEventListener('click', () => { boardOpen = Number(b.getAttribute('data-bt-open')); boardRev = false; sfx(ctx, 'flip'); render(); }));
      areaEl.querySelectorAll('[data-qt-mode]').forEach(b => b.addEventListener('click', () => { quizMode = b.getAttribute('data-qt-mode') === 'showdown'; if (quizMode) loadNextQuizQ(); sfx(ctx, 'press'); render(); }));
      areaEl.querySelectorAll('[data-quiz-ans]').forEach(b => b.addEventListener('click', () => answerQuiz(Number(b.getAttribute('data-quiz-ans')))));
      areaEl.querySelectorAll('[data-bingo]').forEach(b => b.addEventListener('click', () => { const i = Number(b.getAttribute('data-bingo')); if (i === 12) return; if (bingoMarks.has(i)) bingoMarks.delete(i); else bingoMarks.add(i); sfx(ctx, 'stamp'); if (!bingoWin && checkBingo()) { bingoWin = true; award(ctx, 0, 5); sfx(ctx, 'fanfare'); popConfetti(ctx, areaEl); } render(); }));

      const bi = areaEl.querySelector('#clBombIn'); if (bi) bi.addEventListener('keydown', e => { if (e.key === 'Enter') areaEl.querySelector('[data-action="bomb-submit"]')?.click(); });
      const ri = areaEl.querySelector('#clRareIn'); if (ri) ri.addEventListener('keydown', e => { if (e.key === 'Enter') areaEl.querySelector('[data-action="rare-submit"]')?.click(); });

      areaEl.querySelectorAll('[data-action]').forEach(b => b.addEventListener('click', () => {
        const a = b.getAttribute('data-action');
        if (a === 'center-buzz') triggerBuzz(0);
        else if (a === 'buzz-right') { award(ctx, buzzLocked, 100); buzzLocked = -1; buzzArmedAt = Date.now(); sfx(ctx, 'correct'); popConfetti(ctx, areaEl); render(); e05BroadcastHost(); }
        else if (a === 'buzz-wrong') { award(ctx, buzzLocked, -50); buzzLocked = -1; buzzArmedAt = Date.now(); sfx(ctx, 'wrong'); render(); e05BroadcastHost(); }
        else if (a === 'host-peek-ans') { e05HostPeekAns = !e05HostPeekAns; sfx(ctx, 'flip'); render(); }
        else if (a === 'arm-buzzer') {
          buzzLocked = -1; buzzState = 'ready'; buzzPenaltyMsg = '';
          if (buzzArmTimer) tr.clearInterval(buzzArmTimer);
          const delay = 1200 + Math.floor(Math.random() * 1300);
          sfx(ctx, 'drumroll'); render();
          if (liveBuzz && e05Li.isHost) e05BroadcastHost();
          tr.setTimeout(() => {
            if (tr.isDead() || buzzState !== 'ready') return;
            buzzState = 'go'; buzzArmedAt = Date.now();
            sfx(ctx, 'press'); render();
            if (liveBuzz && e05Li.isHost) e05BroadcastHost();
          }, delay, true);
        }
        else if (a === 'buzz-reset') { buzzLocked = -1; buzzState = 'go'; buzzPenaltyMsg = ''; buzzArmedAt = Date.now(); sfx(ctx, 'press'); render(); if (liveBuzz && e05Li.isHost) e05BroadcastHost(); }
        else if (a === 'next-host-q') { hostPrompt = ctx.pick(showdownList()); buzzLocked = -1; buzzArmedAt = Date.now(); sfx(ctx, 'flip'); render(); e05BroadcastHost(); }
        else if (a === 'next-item') { initVariant(); sfx(ctx, 'spin'); render(); }
        else if (a === 'hl-next') { hlA = hlB; const f = (ctx.decks.facts || []).filter(x => x.item !== hlA.item && x.unit === hlA.unit); hlB = f.length ? ctx.pick(f) : hlA; hlPicked = null; render(); }
        else if (a === 'rare-submit') {
          const raw = (areaEl.querySelector('#clRareIn')?.value || '').trim();
          const nw = normText(raw); if (!nw) return;
          const tiers = rareQ.tiers || {};
          let pts = 0, col = '#64748B', msg = t('Not listed — try another!','暂未收录！');
          if ((tiers.rare || []).map(normText).includes(nw)) { pts = 5; col = '#7C3AED'; msg = t('RARE! +5','超稀有！+5'); popConfetti(ctx, areaEl); sfx(ctx, 'fanfare'); }
          else if ((tiers.uncommon || []).map(normText).includes(nw)) { pts = 3; col = '#2563EB'; msg = t('Uncommon! +3','少见！+3'); sfx(ctx, 'correct'); }
          else if ((tiers.common || []).map(normText).includes(nw)) { pts = 1; col = '#10B981'; msg = t('Common! +1','常见！+1'); sfx(ctx, 'press'); }
          else sfx(ctx, 'wrong');
          if (pts > 0 && !rareTried.some(r => r.norm === nw)) { award(ctx, 0, pts); rareTried.push({ word: raw, norm: nw, pts, col }); }
          rareLast = { msg, col }; render();
        } else if (a === 'rare-toggle') { rareShowAll = !rareShowAll; render(); }
        else if (a === 'five-start') { fiveChecks = [false,false,false]; startTimer(5.0, 100, left => { const el = areaEl.querySelector('[data-role="e05-ring"]'); if (el) el.innerHTML = timerRingSvg(left, 5, '#D94136'); }, () => render()); render(); }
        else if (a === 'spin-letter') {
          if (timerRunning || dieRolling || catStopped) return;
          dieRolling = true; render();
          let ticks = 0; const alpha = 'ABCDEFGHIJKLMNOPRSTW';
          const rid = tr.setInterval(() => {
            letter = alpha[Math.floor(Math.random() * alpha.length)]; sfx(ctx, 'pegTick'); ticks++;
            const dr = areaEl.querySelector('.cl-die-roll'); if (dr) dr.textContent = letter;
            if (ticks >= 8) { tr.clearInterval(rid); dieRolling = false; initVariant(); render(); }
          }, 70, true);
        } else if (a === 'cat-start') {
          if (catStopped || dieRolling) return;
          if (timerRunning) { stopTimer(); render(); return; }
          startTimer(timerLeft || baseTimer, 1000, left => {
            const ring = areaEl.querySelector('[data-role="e05-ring"]');
            if (ring) ring.innerHTML = timerRingSvg(left, baseTimer, '#2563EB');
          }, finishCategories);
          render();
        } else if (a === 'cat-stop') {
          finishCategories();
        } else if (a === 'bomb-start') { startBombFuse(); render(); }
        else if (a === 'bomb-submit') {
          const w = (areaEl.querySelector('#clBombIn')?.value || '').trim().toUpperCase();
          if (usedWords.includes(w)) { bombMsg = t('Already used! Try another word.', '这个词已经用过啦！'); sfx(ctx, 'wrong'); render(); return; }
          if (!w.includes(syllable) || w.length < 3) { bombMsg = t(`Must contain "${syllable}" (3+ letters)!`, `必须包含 “${syllable}”（至少3个字母）！`); sfx(ctx, 'wrong'); render(); return; }
          const _dict = (typeof window !== 'undefined' && window.CL_DICT && window.CL_DICT.ready) ? window.CL_DICT : null;
          const _validBomb = _dict ? _dict.has(w) : WORD_BOMB_SET.has(w);
          if (!_validBomb) { bombMsg = t('Not a real word in our dictionary!', '词典中未收录该单词！'); sfx(ctx, 'wrong'); render(); return; }
          usedWords.push(w);
          bombLastWords[0] = w;
          w.split('').forEach(c => bombClearedAlpha.add(c));
          if (bombClearedAlpha.size >= 26) { bombHearts[0] = Math.min(4, bombHearts[0] + 1); bombClearedAlpha.clear(); }
          award(ctx, 0, 1); syllable = ctx.pick(SYLLABLES); bombMsg = `${w} ✓`; sfx(ctx, 'correct');
          advanceBombSeat(); render(); startBombFuse();
        } else if (a === 'em-rev') { emRev = true; sfx(ctx, 'flip'); render(); }
        else if (a === 'bt-reveal') { boardRev = true; sfx(ctx, 'flip'); render(); }
        else if (a === 'bt-done') { const tl = boardTiles[boardOpen]; tl.done = true; award(ctx, 0, tl.pts * (tl.isDouble ? 2 : 1)); boardOpen = -1; boardRev = false; sfx(ctx, 'fanfare'); popConfetti(ctx, areaEl); render(); }
        else if (a === 'bt-back') { boardOpen = -1; boardRev = false; render(); }
        else if (a === 'quiz-ready') { stopAutoRead(); quizReady = true; sfx(ctx, 'press'); render(); startQuizBonusTimer(); if (liveQuiz && e05Li.isHost) e05BroadcastHost(); }
        else if (a === 'quiz-next') {
          quizIdx += 1;
          if (quizIdx >= quizTotal) {
            triggerVictory(ctx, game, { streak, elapsedSec: Math.max(1, Math.round((Date.now() - e05StartAt) / 1000)), winnerName: topWinnerName(ctx, names), headline: t('Quiz Showdown Champion!','限时竞答冠军！'), statLabel: t('Questions','题数'), statValue: `${quizTotal}`, awardTitle: t('Speed Genius','竞答闪电'), onPlayAgain: () => { quizIdx = 0; streak = 0; e05StartAt = Date.now(); loadNextQuizQ(); render(); } });
            return;
          }
          loadNextQuizQ(); render();
        } else if (a === 'bingo-call') { if (bingoPool.length) { bingoCaller = bingoPool.pop(); sfx(ctx, 'spin'); render(); } }
      }));
    }

    function e05BroadcastHost() {
      if ((!liveQuiz && !liveBuzz) || !e05Li.isHost) return;
      e05Seq += 1;
      const points = scoresOf(ctx, names.length);
      const raceScores = names.map((name, i) => ({ name, score: points[i] || 0 }));
      if (liveQuiz && quizQ) {
        const opts = ctx.lang === 'zh' ? (quizQ.optionsZh || quizQ.options) : quizQ.options;
        liveBroadcast(ctx, game, e05Seq, {
          mode: 'showdown', quizIdx, quizTotal,
          question: ctx.lang === 'zh' ? (quizQ.qZh || quizQ.q) : quizQ.q,
          options: opts, ready: quizReady, revealed: quizPicked >= 0,
          correctIdx: quizPicked >= 0 ? quizQ.ans : null,
          lockedCount: Object.keys(quizLiveAns).length,
          lockedIds: Object.keys(quizLiveAns),
          raceScores
        }, {});
      } else if (liveBuzz) {
        liveBroadcast(ctx, game, e05Seq, {
          mode: 'buzzer', buzzState, buzzLocked,
          winner: buzzLocked >= 0 ? names[buzzLocked] : null,
          buzzMs, prompt: hostPrompt ? (ctx.lang === 'zh' ? hostPrompt.qZh : hostPrompt.q) : '',
          raceScores
        }, {});
      }
    }

    function renderE05Remote() {
      const st = e05Remote || { mode: liveQuiz ? 'showdown' : 'buzzer', quizIdx: 0, quizTotal: 8, question: '', options: ['A','B','C','D'], ready: false, revealed: false, buzzState: 'go', winner: null, buzzMs: 0 };
      const shellFn = e05Li.lv && typeof e05Li.lv.renderControllerShell === 'function' ? e05Li.lv.renderControllerShell : null;
      const buildRaceRail = () => {
        const rows = Array.isArray(st.raceScores) && st.raceScores.length
          ? st.raceScores.slice().sort((a, b) => Number(b.score || 0) - Number(a.score || 0))
          : null;
        if (!rows) return railStandingsHtml(ctx, -1, true, t('Showdown Standings','竞答积分榜'));
        return `<div class="cl-rail-block"><div class="cl-rail-title" style="margin-bottom:8px;">${esc(t('Showdown Standings','竞答积分榜'))}</div>${rows.map((r, ri) => `<div class="cl-podium-row"><span class="cl-podium-rank">#${ri + 1}</span><span style="flex:1;font-weight:700;">${esc(r.name)}</span><span class="cl-podium-pts">${Number(r.score || 0)}</span></div>`).join('')}</div>`;
      };
      if (st.mode === 'buzzer') {
        if (e05Li.isTv || e05Li.isAudience) {
          areaEl.innerHTML = arenaWrap(`<div style="text-align:center;padding:24px;"><span class="cl-badge">${esc(t('FLASH BUZZER','极速抢答器'))}</span><h2 style="font-size:clamp(28px,4vw,44px);margin:14px 0;">${esc(st.winner ? `${st.winner} · ${st.buzzMs} ms` : (st.buzzState === 'ready' ? t('HOLD…','准备…') : t('BUZZ OPEN!','开抢！')))}</h2><div style="font-size:18px;opacity:0.85;">${esc(st.prompt || '')}</div></div>`, buildRaceRail(), ctx, game);
          return;
        }
        const header = shellFn ? shellFn({ title: t('Flash Buzzer','极速抢答器'), role: 'controller' }) : '';
        areaEl.innerHTML = arenaWrap(`${header}<div class="cl-phone-ctrl" style="display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px 12px;"><button type="button" class="cl-buzzer-dome" data-action="e05-ctrl-buzz" style="width:240px;height:240px;border-radius:50%;background:radial-gradient(circle at 32% 28%,#FF8B72,#D94136 62%,#881337);color:#FFFFFF;font-size:34px;font-weight:900;box-shadow:0 0 56px rgba(217,65,54,0.65);border:3px solid rgba(255,255,255,0.4);">${esc(st.winner ? st.winner : (st.buzzState === 'ready' ? t('HOLD','等待') : t('BUZZ!','抢答！')))}</button></div>`, '', ctx, game);
        areaEl.querySelector('[data-action="e05-ctrl-buzz"]')?.addEventListener('click', () => {
          liveSendInput(ctx, game, 'buzz', { ts: Date.now() });
          haptic(ctx, 28); sfx(ctx, 'buzzer');
        });
        return;
      }
      if (e05Li.isTv || e05Li.isAudience) {
        const lk = Number(st.lockedCount || (Array.isArray(st.lockedIds) ? st.lockedIds.length : 0));
        areaEl.innerHTML = arenaWrap(`<div style="text-align:center;"><div class="cl-soc-row" style="margin-bottom:6px;"><span class="cl-badge">Q${(st.quizIdx || 0) + 1}/${st.quizTotal || 8}</span><span class="cl-pill" data-role="tv-locked-count">${lk} ${esc(t('locked','已锁'))}</span></div><h2 style="font-size:clamp(24px,3.2vw,38px);margin:12px 0;">${esc(st.question || '')}</h2><div class="cl-plaque-grid" style="display:grid;grid-template-columns:repeat(2,1fr);gap:12px;">${(st.options || []).map((o, i) => `<div class="cl-plaque-btn ${PLAQUE_SHAPES[i].cls}" style="padding:18px;border-radius:14px;color:#FFFFFF;font-weight:800;font-size:18px;display:flex;align-items:center;gap:10px;${st.revealed && st.correctIdx === i ? 'box-shadow:0 0 0 4px #F4C35C;' : ''}"><span class="cl-plaque-emblem">${PLAQUE_SHAPES[i].sym}</span><span class="cl-cb-sym" aria-hidden="true">${String.fromCharCode(65 + i)}</span><span>${esc(o)}</span></div>`).join('')}</div></div>`, buildRaceRail(), ctx, game);
        return;
      }
      const header = shellFn ? shellFn({ title: t('Quiz Showdown','限时竞答秀'), role: 'controller' }) : '';
      areaEl.innerHTML = arenaWrap(`${header}<div class="cl-phone-ctrl" style="display:grid;gap:12px;"><div class="cl-prompt-card" style="text-align:center;"><strong>Q${(st.quizIdx || 0) + 1}/${st.quizTotal || 8}</strong><div style="font-weight:700;margin-top:4px;">${esc(st.question || '')}</div></div><div class="cl-plaque-grid" style="display:grid;grid-template-columns:repeat(2,1fr);gap:12px;">${(st.options || []).map((o, i) => `<button type="button" class="cl-plaque-btn ${PLAQUE_SHAPES[i].cls}" data-e05-ans="${i}" ${st.revealed || e05CtrlPicked >= 0 ? 'disabled' : ''} style="min-height:96px;border-radius:16px;color:#FFFFFF;font-weight:900;font-size:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;${e05CtrlPicked === i ? 'box-shadow:0 0 0 4px #F4C35C;' : ''}"><span class="cl-plaque-emblem">${PLAQUE_SHAPES[i].sym}</span><span class="cl-cb-sym" aria-hidden="true">${i + 1}</span><span>${esc(String.fromCharCode(65 + i))}</span></button>`).join('')}</div></div>`, '', ctx, game);
      areaEl.querySelectorAll('[data-e05-ans]').forEach(btn => btn.addEventListener('click', () => {
        e05CtrlPicked = Number(btn.getAttribute('data-e05-ans'));
        liveSendInput(ctx, game, 'submit_answer', { answerIdx: e05CtrlPicked, ts: Date.now() });
        haptic(ctx, 18); sfx(ctx, 'stamp'); renderE05Remote();
      }));
    }

    if (liveQuiz || liveBuzz) {
      tr.onLive('stage_sync', (ev) => {
        if (!ev || (ev.gameId !== game.slug && ev.slug !== game.slug) || e05Li.isHost) return;
        const nextSt = ev.state || ev.publicPatch;
        if (nextSt && nextSt.quizIdx !== e05Remote?.quizIdx) e05CtrlPicked = -1;
        e05Remote = nextSt || e05Remote;
        renderE05Remote();
      }, ctx);
      if (e05Li.isHost) {
        tr.onLive('controller_input', (ev) => {
          if (!ev || ev.gameId !== game.slug) return;
          if (liveBuzz && ev.action === 'buzz') {
            const pIdx = seatIndex(ctx, names, ev);
            if (pIdx >= 0) triggerBuzz(pIdx);
          } else if (liveQuiz && ev.action === 'submit_answer' && ev.payload && typeof ev.payload.answerIdx === 'number' && quizQ && quizPicked < 0) {
            const pIdx = seatIndex(ctx, names, ev);
            if (pIdx >= 0 && quizLiveAns[ev.fromId] === undefined) {
              quizLiveAns[ev.fromId] = ev.payload.answerIdx;
              if (ev.payload.answerIdx === quizQ.ans) award(ctx, pIdx, quizBonus);
              e05BroadcastHost(); render();
            }
          }
        }, ctx);
      }
      if (!e05Li.isHost && e05Li.lv && typeof e05Li.lv.getLastStageSync === 'function') {
        const cached = e05Li.lv.getLastStageSync(game.slug);
        if (cached) e05Remote = cached.state || cached.publicPatch || null;
        renderE05Remote();
        return () => { setDanger(ctx, 0); tr.cleanup(); };
      }
    }

    initVariant();
    render();
    if ((liveQuiz || liveBuzz) && e05Li.isHost) e05BroadcastHost();
    return () => { stopAutoRead(); setDanger(ctx, 0); tr.cleanup(); };
  };
})();
